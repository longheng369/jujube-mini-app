import { randomUUID } from "node:crypto";

// Next prerenders the worker entry once per production build.
const version = randomUUID();

export async function GET() {
  return new Response(`const version = ${JSON.stringify(version)};\nimportScripts("/offline-worker.js");\n`, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
