const express = require("express");
const { ObjectId } = require("mongodb");
const { connectDB } = require("../config/database");

const router = express.Router();

/**
 * CREATE /pessoas
 */
router.post("/pessoas", async (req, res) => {
  try {
    const { nome, apelido, nascimento, stack } = req.body;

    if (
      typeof nome !== "string" ||
      nome.length < 1 ||
      nome.length > 100 ||
      typeof apelido !== "string" ||
      apelido.length < 1 ||
      apelido.length > 32 ||
      typeof nascimento !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(nascimento) ||
      (stack &&
        (!Array.isArray(stack) || stack.some((s) => typeof s !== "string")))
    ) {
      return res.sendStatus(422);
    }

    const db = await connectDB();

    const pessoa = {
      nome,
      apelido,
      nascimento,
      stack: stack ?? [],
    };

    const result = await db.collection("pessoas").insertOne(pessoa);

    return res
      .status(201)
      .set("Location", `/pessoas/${result.insertedId}`)
      .send();
  } catch (error) {
    // apelido duplicado
    if (error.code === 11000) {
      return res.sendStatus(422);
    }

    return res.sendStatus(500);
  }
});

/**
 * GET /pessoas/:id
 */
router.get("/pessoas/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.sendStatus(404);
    }

    const db = await connectDB();

    const pessoa = await db
      .collection("pessoas")
      .findOne({ _id: new ObjectId(id) });

    if (!pessoa) {
      return res.sendStatus(404);
    }

    return res.status(200).json({
      id: pessoa._id,
      nome: pessoa.nome,
      apelido: pessoa.apelido,
      nascimento: pessoa.nascimento,
      stack: pessoa.stack,
    });
  } catch {
    return res.sendStatus(500);
  }
});

/**
 * GET /pessoas?t=
 */
router.get("/pessoas", async (req, res) => {
  try {
    const { t } = req.query;

    if (!t) {
      return res.sendStatus(422);
    }

    const db = await connectDB();

    const pessoas = await db
      .collection("pessoas")
      .find({ $text: { $search: t } })
      .limit(50)
      .toArray();

    return res.status(200).json(
      pessoas.map((p) => ({
        id: p._id,
        nome: p.nome,
        apelido: p.apelido,
        nascimento: p.nascimento,
        stack: p.stack,
      })),
    );
  } catch {
    return res.sendStatus(500);
  }
});

module.exports = router;
