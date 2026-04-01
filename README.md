# Agnost Bench

Measure your agents. Compare them. Improve them.

## What it does

Agnost Bench adds a benchmarking and regression-analysis layer on top of Agnost observability:

- Log agent runs locally for analytics and comparison
- Mirror every run into Agnost via the `agnost` SDK
- Benchmark configured agents from the CLI
- Compare versions across latency, success rate, p95, and step-level stats
- Serve a dashboard with charts, timelines, and run history

## Monorepo layout

```text
apps/
  cli/
  dashboard/
packages/
  agnost/
  core/
  types/
data/
  runs.json
```

## Requirements

- Node.js 20+
- `AGNOST_ORG_ID` set for any command that writes runs

Optional:

- `AGNOST_ENDPOINT` to override the API endpoint
- `AGNOST_BENCH_DATA_FILE` to change the local storage file

## Install

```bash
npm install
```

## Build

```bash
npm run build
```

## CLI

```bash
npm run cli -- report
npm run cli -- compare --agent-a yeri-v1 --agent-b yeri-v2
npm run cli -- bench --agent yeri-v1 --task "build express api" --runs 5
npm run cli -- serve
```

## Benchmark configuration

Create `agnost-bench.config.json` in the repo root:

```json
{
  "agents": {
    "yeri-v1": {
      "command": "node",
      "args": ["scripts/agent-runner.js"],
      "cwd": ".",
      "env": {
        "MODEL": "v1"
      }
    }
  }
}
```

During `bench`, Agnost Bench passes:

- `AGNOST_BENCH_AGENT`
- `AGNOST_BENCH_TASK`
- `AGNOST_BENCH_RUN_INDEX`

The command can optionally print JSON to stdout:

```json
{
  "success": true,
  "steps": [
    { "name": "plan", "latency": 120, "success": true },
    { "name": "generate", "latency": 800, "success": true }
  ],
  "output": "Created the API"
}
```

If no JSON is returned, the CLI still records latency and success from the process exit code.

## Agnost integration

This project uses the official `agnost` npm package. The wrapper initializes the SDK with your org ID, starts an interaction for each run, records step metadata as properties, and ends the interaction with the run outcome.

Reference docs used for this integration:

- https://docs.agnost.ai/
- https://docs.agnost.ai/typescript-sdk
- https://docs.agnost.ai/api-reference
