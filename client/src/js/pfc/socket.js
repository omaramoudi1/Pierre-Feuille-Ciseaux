import { io } from "socket.io-client";
import { EVENTS } from "./constants.js";
import {
  setStatus,
  setRound,
  setScore,
  setResult,
  setCanPlay,
  setCanRestart,
  onMoveClick,
  onRestartClick,
} from "./ui.js";

export function initPfcPage() {
  const socket = io();
const mode = document.body.dataset.mode === "ai" ? "ai" : "pvp";
socket.emit(EVENTS.JOIN, { mode });

  socket.on("connect", () => {
    setStatus("Connecté au serveur.");
  });

  socket.on(EVENTS.ROLE, ({ playerIndex }) => {
    console.log("Je suis le joueur", playerIndex);
  });

  socket.on(EVENTS.STATE, ({ message, canPlay, canRestart }) => {
    setStatus(message);
    setCanPlay(canPlay);
    setCanRestart(canRestart);
  });

  socket.on(EVENTS.RESULT, (data) => {
    setResult(data.message);
    setRound(data.round);
    setScore(data.score);

    if (data.matchOver) {
      setResult(`Match terminé ! Victoire du joueur ${data.matchWinner}`);
    }
  });

  socket.on(EVENTS.OPP_LEFT, ({ message }) => {
    setStatus(message);
    setCanPlay(false);
    setCanRestart(false);
    setRound("");
    setScore("");
  });

  socket.on(EVENTS.REFUSED, () => {
    setStatus("Connexion refusée : deux joueurs sont déjà connectés.");
    setCanPlay(false);
  });

  onMoveClick((move) => {
    socket.emit(EVENTS.PLAY, { move });
  });

  onRestartClick(() => {
    socket.emit(EVENTS.RESTART);
    setResult("");
  });
}
