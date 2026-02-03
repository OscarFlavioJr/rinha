const express = require("express");
const { ObjectId } = require("mongodb");
const { connectDB } = require("../config/database");

const router = express.Router();

let db;
(async () => {
  db = await connectDB();
})();

/**
 * CREATE /pessoas
 */
router.post("/pessoas", async (req, res) => {
  try {
    const { nome, apelido, nascimento, stack } = req.body;

    // Validações
    if (
      !nome ||
      typeof nome !== "string" ||
      nome.length > 100 ||
      !apelido ||
      typeof apelido !== "string" ||
      apelido.length > 32 ||
      !nascimento ||
      !/^\d{4}-\d{2}-\d{2}$/.test(nascimento) ||
      (stack !== null &&
        stack !== undefined &&
        (!Array.isArray(stack) ||
          stack.some((s) => typeof s !== "string" || s.length > 32)))
    ) {
      return res.sendStatus(422);
    }

    const pessoa = {
      nome,
      apelido,
      nascimento,
      stack: stack || null, // IMPORTANTE: null, não []
    };

    const result = await db.collection("pessoas").insertOne(pessoa);

    return res
      .status(201)
      .set("Location", `/pessoas/${result.insertedId}`)
      .end();
  } catch (error) {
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

    const pessoa = await db
      .collection("pessoas")
      .findOne({ _id: new ObjectId(id) });

    if (!pessoa) {
      return res.sendStatus(404);
    }

    return res.status(200).json({
      id: pessoa._id,
      apelido: pessoa.apelido,
      nome: pessoa.nome,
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
      return res.sendStatus(400);
    }

    const pessoas = await db
      .collection("pessoas")
      .find({ $text: { $search: t } })
      .limit(50)
      .toArray();

    return res.status(200).json(
      pessoas.map((p) => ({
        id: p._id,
        apelido: p.apelido,
        nome: p.nome,
        nascimento: p.nascimento,
        stack: p.stack,
      })),
    );
  } catch {
    return res.sendStatus(500);
  }
});

/**
 * GET /contagem-pessoas - Endpoint especial da Rinha
 */
router.get("/contagem-pessoas", async (req, res) => {
  try {
    const count = await db.collection("pessoas").countDocuments();
    return res.status(200).send(String(count));
  } catch {
    return res.sendStatus(500);
  }
});

module.exports = router;
