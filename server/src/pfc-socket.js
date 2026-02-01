const PHASE = {
  WAITING_PLAYER: "waiting_player",
  WAITING_MOVE: "waiting_move",
  ROUND_DONE: "round_done",
};

const MOVE = ["rock", "paper", "scissors"];
const AI_ID = "__AI__";
function randomMove() {
  return MOVE[Math.floor(Math.random() * MOVE.length)];
}

function computeWinner(m1, m2) {
  //0 égalité, 1 joueur1 gagne, 2 joueur2 gagne
  if (m1 === m2) return 0;
  if (
    (m1 === "rock" && m2 === "scissors") ||
    (m1 === "paper" && m2 === "rock") ||
    (m1 === "scissors" && m2 === "paper")
  )
    return 1;
  return 2;
}

function makeState({ phase, message, canPlay, canRestart }) {
  return { phase, message, canPlay, canRestart };
}

function installPfcSocketController(io) {
  let aiEnabled = false;
  const slots = [null, null];
  const moves = new Map();
  let phase = PHASE.WAITING_PLAYER;

  let round = 0; 
  let score = { 1: 0, 2: 0 };
  let matchOver = false;

  function connectedCount() {
    return slots.filter(Boolean).length;
  }

  function otherSocketId(id) {
    if (slots[0] === id) return slots[1];
    if (slots[1] === id) return slots[0];
    return null;
  }

function broadcastToPlayers(event, payload) {
  slots.forEach((id) => {
    if (id && id !== AI_ID) io.to(id).emit(event, payload);
  });
}


  function setPhase(newPhase) {
    phase = newPhase;
  }

  function resetMatch() {
    round = 0;
    score = { 1: 0, 2: 0 };
    matchOver = false;
    resetRound();
  }

  function resetRound() {
    moves.clear();

    if (connectedCount() < 2) {
      round = 0;
      score = { 1: 0, 2: 0 };
      matchOver = false;
    }

    if (connectedCount() === 2) {
      setPhase(PHASE.WAITING_MOVE);
      broadcastToPlayers(
        "pfc:state",
        makeState({
          phase,
          message: `Match: manche ${round + 1} — Score J1 ${score[1]} / J2 ${score[2]}. Choisis ton coup !`,
          canPlay: true,
          canRestart: false,
        })
      );
    } else if (connectedCount() === 1) {
      setPhase(PHASE.WAITING_PLAYER);
      const remaining = slots[0] || slots[1];
      if(remaining && remaining !== AI_ID){
      io.to(remaining).emit(
        "pfc:state",
        makeState({
          phase,
          message: "En attente d'un second joueur…",
          canPlay: false,
          canRestart: false,
        })
      );}
    } else {
      setPhase(PHASE.WAITING_PLAYER);
    }
  }

  function assignSlot(socketId) {
    if (!slots[0]) {
      slots[0] = socketId;
      return 1;
    }
    if (!slots[1]) {
      slots[1] = socketId;
      return 2;
    }
    return null;
  }

  function removeSlot(socketId) {
    if (slots[0] === socketId) slots[0] = null;
    if (slots[1] === socketId) slots[1] = null;
  }

  io.on("connection", (socket) => {
    console.log("new connection:", socket.id);

    if (connectedCount() >= 2) {
      socket.emit("pfc:connection_refused", { reason: "room_full" });
      socket.disconnect(true);
      return;
    }

    const playerIndex = assignSlot(socket.id);
    socket.emit("pfc:role", { playerIndex });
    socket.on("pfc:join", ({ mode }) => {
  if (mode === "ai") {
    aiEnabled = true;
    if (!slots[1]) slots[1] = AI_ID;
    if (slots[0] !== socket.id) {
      if (slots[1] === socket.id) slots[1] = AI_ID;
      slots[0] = socket.id;
    }
    resetMatch();
  }
});

    if (connectedCount() === 1) {
      setPhase(PHASE.WAITING_PLAYER);
      socket.emit(
        "pfc:state",
        makeState({
          phase,
          message: "Connecté. En attente d'un second joueur…",
          canPlay: false,
          canRestart: false,
        })
      );
    } else if (connectedCount() === 2) {
      resetMatch(); 
    }

    socket.on("pfc:play_move", (payload) => {
      const move = payload?.move;
      if (!MOVE.includes(move)) return;

      if (connectedCount() !== 2) return;
      if (phase !== PHASE.WAITING_MOVE) return;
      if (moves.has(socket.id)) return;

      moves.set(socket.id, move);
if (aiEnabled && slots[1] === AI_ID && !moves.has(AI_ID)) {
  moves.set(AI_ID, randomMove());
}
      if (moves.size === 1) {
        socket.emit(
          "pfc:state",
          makeState({
            phase,
            message: "Coup enregistré. En attente du second joueur…",
            canPlay: false,
            canRestart: false,
          })
        );
        return;
      }

      if (moves.size === 2) {
        const p1 = slots[0];
        const p2 = slots[1];
        const m1 = moves.get(p1);
        const m2 = moves.get(p2);

        const winner = computeWinner(m1, m2);

        if (winner === 1 || winner === 2) {
          score[winner] += 1;
        }
        round += 1;

        if (round >= 5) {
          if (score[1] !== score[2]) {
            matchOver = true;
          } else {

            matchOver = false;
          }
        }
        if (round > 5 && winner !== 0 && score[1] !== score[2]) {
          matchOver = true;
        }

        setPhase(PHASE.ROUND_DONE);

        const matchWinner =
          matchOver ? (score[1] > score[2] ? 1 : 2) : null;

        broadcastToPlayers("pfc:round_result", {
          p1: m1,
          p2: m2,
          winner,
          round,
          score,
          matchOver,
          matchWinner,
          message:
            winner === 0 ? "Égalité !" : `Joueur ${winner} gagne la manche !`,
        });

        broadcastToPlayers(
          "pfc:state",
          makeState({
            phase,
            message: matchOver
              ? `Match terminé ! Victoire du joueur ${matchWinner} (Score ${score[1]}-${score[2]}). Clique sur “Nouvelle partie” pour recommencer un match.`
              : `Manche terminée (Score ${score[1]}-${score[2]}). Clique sur “Nouvelle partie” pour la manche suivante.`,
            canPlay: false,
            canRestart: true,
          })
        );
      }
    });

    socket.on("pfc:restart", () => {
      if (phase !== PHASE.ROUND_DONE) return;

      if (matchOver) {
        resetMatch();
      } else {
        resetRound();
      }
    });

    socket.on("disconnect", () => {
      console.log("disconnected:", socket.id);
      const other = otherSocketId(socket.id);

      removeSlot(socket.id);
      moves.delete(socket.id);

      if (other) {
        io.to(other).emit("pfc:opponent_left", {
          message: "L'autre joueur s'est déconnecté.",
        });
      }

      round = 0;
      score = { 1: 0, 2: 0 };
      matchOver = false;
      aiEnabled = false;
if (slots[1] === AI_ID) slots[1] = null;
moves.delete(AI_ID);

      resetRound();
    });
  });
}

module.exports = { installPfcSocketController };
