import { initPfcPage } from "./pfc/socket.js";

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("status")) {
    initPfcPage();
  }
});
