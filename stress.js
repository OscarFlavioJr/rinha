import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "10s", target: 100 },
    { duration: "20s", target: 500 },
    { duration: "30s", target: 1000 },
    { duration: "20s", target: 1000 },
    { duration: "10s", target: 0 },
  ],
};

const BASE_URL = "http://localhost:9999";

export default function () {
  // Gera apelido único sem usar randomUUID
  const apelido =
    `user${Date.now()}${Math.floor(Math.random() * 1000000)}`.slice(0, 32);

  const payload = JSON.stringify({
    nome: "Pessoa Teste",
    apelido: apelido,
    nascimento: "1990-01-01",
    stack: ["node", "mongo", "nginx"],
  });

  const headers = { "Content-Type": "application/json" };

  const res = http.post(`${BASE_URL}/pessoas`, payload, { headers });

  check(res, {
    "status é 201": (r) => r.status === 201,
  });

  sleep(0.01);
}
