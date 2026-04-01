import { randomUUID } from "node:crypto";
import { appendRun } from "@agnost-bench/core";
import { trackRunWithAgnost } from "@agnost-bench/agnost";
import type { RunData } from "@agnost-bench/types";

export type { RunData, Step } from "@agnost-bench/types";

export async function logRun(input: Omit<RunData, "id" | "timestamp"> & Partial<Pick<RunData, "id" | "timestamp">>): Promise<RunData> {
  const run: RunData = {
    ...input,
    id: input.id ?? randomUUID(),
    timestamp: input.timestamp ?? Date.now()
  };

  await trackRunWithAgnost(run);
  await appendRun(run);
  return run;
}
