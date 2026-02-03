import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 500,
  duration: "30s",
};

const BASE_URL = "http://localhost:9999";

export default function () {
  const res = http.get(`${BASE_URL}/pessoas?t=tes`);

  check(res, {
    "status é 200": (r) => r.status === 200,
    "retorna array": (r) => {
      try {
        const body = JSON.parse(r.body);
        return Array.isArray(body);
      } catch {
        return false;
      }
    },
  });

  sleep(0.01);
}
