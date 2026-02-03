const { MongoClient } = require("mongodb");

let client;
let db;

const connectDB = async () => {
  if (db) return db;

  try {
    const uri = process.env.MONGO_URL || "mongodb://mongo:27017/rinha";

    client = new MongoClient(uri, {
      maxPoolSize: 50,
      minPoolSize: 5,
      maxIdleTimeMS: 30000,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    await client.connect();
    db = client.db();

    console.log("✅ MongoDB conectado");

    // Criar índices
    await db
      .collection("pessoas")
      .createIndex({ apelido: 1 }, { unique: true });
    await db.collection("pessoas").createIndex({
      nome: "text",
      apelido: "text",
      stack: "text",
    });

    console.log("✅ Índices criados");

    return db;
  } catch (error) {
    console.error("❌ Erro MongoDB:", error);
    process.exit(1);
  }
};

module.exports = { connectDB };
