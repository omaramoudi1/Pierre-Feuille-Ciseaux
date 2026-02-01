const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const path = require("path");
const { installPfcSocketController } = require("./pfc-socket");

const app = express();

const server = http.createServer(app);

const io = new Server(server);

const PUBLIC_DIR = path.join(__dirname, "..", "public");
app.use(express.static(PUBLIC_DIR));

app.get("/", (req, res) => res.sendFile(path.join(PUBLIC_DIR, "index.html")));
app.get("/about", (req, res) => res.sendFile(path.join(PUBLIC_DIR, "about.html")));
app.get("/pfc", (req, res) => res.sendFile(path.join(PUBLIC_DIR, "pfc.html")));
app.get("/pfcia", (req, res) => res.sendFile(path.join(PUBLIC_DIR, "pfcia.html")));

app.use((req, res) => res.status(404).sendFile(path.join(PUBLIC_DIR, "404.html")));

installPfcSocketController(io);

server.listen(8080, () => {
  console.log("Server listening on http://localhost:8080");
});
