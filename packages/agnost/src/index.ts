import { AgnostAnalytics, createConfig } from "agnost";
import type { RunData } from "@agnost-bench/types";

export interface AgnostTrackerOptions {
  orgId?: string;
  endpoint?: string;
}

export class AgnostTracker {
  private readonly client: AgnostAnalytics;

  constructor(options: AgnostTrackerOptions = {}) {
    const orgId = options.orgId ?? process.env.AGNOST_ORG_ID;
    if (!orgId) {
      throw new Error("AGNOST_ORG_ID is required to log runs.");
    }

    this.client = new AgnostAnalytics();
    const initialized = this.client.initialize(
      {},
      orgId,
      createConfig({
        endpoint: options.endpoint ?? process.env.AGNOST_ENDPOINT ?? "https://api.agnost.ai"
      })
    );

    if (!initialized) {
      throw new Error("Failed to initialize Agnost SDK.");
    }
  }

  async trackRun(run: RunData): Promise<void> {
    await this.client.startSession(run.id);
    await this.client.recordEvent(
      "tool",
      run.agent,
      {
        runId: run.id,
        task: run.task,
        latency: run.latency,
        success: run.success,
        timestamp: run.timestamp
      },
      run.latency,
      run.success,
      {
        output: run.output ?? null,
        stepCount: run.steps.length
      },
      run.steps.map((step, index) => ({
        name: step.name,
        timestamp: step.latency,
        metadata: {
          index,
          success: step.success,
          latency: step.latency
        }
      })),
      {
        source: "agnost-bench"
      }
    );
  }
}

export async function trackRunWithAgnost(run: RunData, options?: AgnostTrackerOptions): Promise<void> {
  const tracker = new AgnostTracker(options);
  await tracker.trackRun(run);
}
