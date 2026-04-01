const runIndex = Number.parseInt(process.env.AGNOST_BENCH_RUN_INDEX ?? "0", 10);
const task = process.env.AGNOST_BENCH_TASK ?? "demo task";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const planLatency = 90 + (runIndex % 3) * 15;
  const generateLatency = 320 + (runIndex % 4) * 35;
  const verifyLatency = 110 + (runIndex % 2) * 20;
  const success = runIndex % 6 !== 4;

  await sleep(planLatency);
  await sleep(generateLatency);
  if (success) {
    await sleep(verifyLatency);
  }

  const steps = [
    { name: "plan", latency: planLatency, success: true },
    { name: "generate", latency: generateLatency, success },
    ...(success ? [{ name: "verify", latency: verifyLatency, success: true }] : [])
  ];

  const payload = {
    success,
    steps,
    output: success
      ? `Fast agent completed "${task}" successfully`
      : `Fast agent failed while generating output for "${task}"`
  };

  process.stdout.write(JSON.stringify(payload));
  process.exit(success ? 0 : 1);
}

main().catch((error) => {
  process.stderr.write(String(error));
  process.exit(1);
});
