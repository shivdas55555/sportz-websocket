import express from "express";
import { createServer } from "node:http";
import {matchRouter} from "./routes/matches.js"
import { attachWebSocketServer } from "./ws/server.js";
import { securityMiddleware } from "./arcjet.js";
const app = express();
const PORT= process.env.PORT||3005;
const HOST=process.env.HOST||'0.0.0.0'
const server=createServer(app);

app.use(express.json());
app.get("/", (req, res) => {
  res.send("Hello from Express!");
});

const {broadCastMatchCreated}=attachWebSocketServer(server);
app.locals.broadCastMatchCreated=broadCastMatchCreated;

app.use(securityMiddleware());

app.use('/matches',matchRouter);
server.listen(PORT,HOST, () => {
  const baseurl= HOST=='0.0.0.0'?`http://localhost:${PORT}`:`http://${HOST}:${PORT}`
  console.log(`Server is running on port ${baseurl}`);
  console.log(`webSocket is running on ${baseurl.replace('http','ws')}/ws`);
});
