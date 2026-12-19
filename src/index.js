import express from "express";
import {matchRouter} from "./routes/matches.js"
const app = express();
const port = 3005;

app.use(express.json());
app.get("/", (req, res) => {
  res.send("Hello from Express!");
});

app.use('/matches',matchRouter);
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
