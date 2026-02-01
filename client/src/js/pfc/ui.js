const statusEl = document.getElementById("status");
const roundEl = document.getElementById("round");
const scoreEl = document.getElementById("score");
const resultEl = document.getElementById("resultText");

const btnRock = document.getElementById("btn-rock");
const btnPaper = document.getElementById("btn-paper");
const btnScissors = document.getElementById("btn-scissors");
const btnRestart = document.getElementById("btn-restart");

export function setStatus(text) {
  statusEl.textContent = text;
}

export function setRound(round) {
  roundEl.textContent = round ? `Manche : ${round}` : "";
}

export function setScore(score) {
  scoreEl.textContent = score
    ? `Score — J1 ${score[1]} : ${score[2]} J2`
    : "";
}

export function setResult(text) {
  resultEl.textContent = text || "";
}

export function setCanPlay(canPlay) {
  btnRock.disabled = !canPlay;
  btnPaper.disabled = !canPlay;
  btnScissors.disabled = !canPlay;
}

export function setCanRestart(canRestart) {
  btnRestart.disabled = !canRestart;
}

export function onMoveClick(callback) {
  btnRock.onclick = () => callback("rock");
  btnPaper.onclick = () => callback("paper");
  btnScissors.onclick = () => callback("scissors");
}

export function onRestartClick(callback) {
  btnRestart.onclick = callback;
}
