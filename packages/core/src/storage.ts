import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { RunData } from "@agnost-bench/types";

const DEFAULT_DATA_FILE = resolve(process.cwd(), "data", "runs.json");

export function resolveDataFile(customPath?: string): string {
  return customPath ? resolve(process.cwd(), customPath) : resolve(process.env.AGNOST_BENCH_DATA_FILE ?? DEFAULT_DATA_FILE);
}

export async function readRuns(dataFile = resolveDataFile()): Promise<RunData[]> {
  try {
    const content = await readFile(dataFile, "utf8");
    const parsed = JSON.parse(content) as RunData[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("ENOENT")) {
      return [];
    }

    throw error;
  }
}

export async function writeRuns(runs: RunData[], dataFile = resolveDataFile()): Promise<void> {
  await mkdir(dirname(dataFile), { recursive: true });
  await writeFile(dataFile, `${JSON.stringify(runs, null, 2)}\n`, "utf8");
}

export async function appendRun(run: RunData, dataFile = resolveDataFile()): Promise<void> {
  const runs = await readRuns(dataFile);
  runs.push(run);
  await writeRuns(runs, dataFile);
}

export function filterRunsByAgent(runs: RunData[], agent: string): RunData[] {
  return runs.filter((run) => run.agent === agent);
}
