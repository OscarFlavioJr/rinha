const express = require("express");
const pessoasRoutes = require("./routes/user.routes");

const app = express();

app.use(express.json({ limit: "1kb" }));

app.get("/health", (req, res) => res.sendStatus(200));

app.get("/", (_, res) => res.sendStatus(200));

app.use(pessoasRoutes);

module.exports = app;
