import express from "express";
import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compareAgents, filterRunsByAgent, readRuns, summarizeAgent } from "@agnost-bench/core";

const currentDir = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(currentDir, "dist", "public");

export interface DashboardServerOptions {
  port?: number;
}

export async function startDashboardServer(options: DashboardServerOptions = {}) {
  const app = express();

  app.get("/api/runs", async (_request, response) => {
    const runs = await readRuns();
    response.json(runs.sort((left, right) => right.timestamp - left.timestamp));
  });

  app.get("/api/agents", async (_request, response) => {
    const runs = await readRuns();
    const agents = [...new Set(runs.map((run) => run.agent))];
    response.json(
      agents.map((agent) => summarizeAgent(agent, filterRunsByAgent(runs, agent)))
    );
  });

  app.get("/api/compare", async (request, response) => {
    const agentA = String(request.query.agentA ?? "");
    const agentB = String(request.query.agentB ?? "");
    const runs = await readRuns();
    response.json(
      compareAgents(agentA, filterRunsByAgent(runs, agentA), agentB, filterRunsByAgent(runs, agentB))
    );
  });

  if (existsSync(publicDir)) {
    app.use(express.static(publicDir));
    app.use((_request, response) => {
      response.sendFile(resolve(publicDir, "index.html"));
    });
  } else {
    app.use((_request, response) => {
      response.status(503).json({
        message: "Dashboard client has not been built yet. Run `npm run build` first."
      });
    });
  }

  const port = options.port ?? 4000;
  const server = createServer(app);
  await new Promise<void>((resolvePromise) => {
    server.listen(port, resolvePromise);
  });
  return server;
}
