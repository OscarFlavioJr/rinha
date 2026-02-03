const { MongoClient } = require("mongodb");

const uri = process.env.mongo_uri;

const client = new MongoClient(uri, {
  maxPoolSize: 20,
  minPoolSize: 5,
});

let db;

async function connectDB() {
  if (!db) {
    await client.connect();
    db = client.db("rinha_backend");

    await db
      .collection("pessoas")
      .createIndex({ apelido: 1 }, { unique: true });
  }

  return db;
}

module.exports = { connectDB };
