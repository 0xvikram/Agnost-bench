const runIndex = Number.parseInt(process.env.AGNOST_BENCH_RUN_INDEX ?? "0", 10);
const task = process.env.AGNOST_BENCH_TASK ?? "demo task";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const researchLatency = 170 + (runIndex % 3) * 30;
  const synthesizeLatency = 420 + (runIndex % 4) * 50;
  const reviewLatency = 180 + (runIndex % 2) * 35;
  const success = runIndex % 7 !== 5;

  await sleep(researchLatency);
  await sleep(synthesizeLatency);
  await sleep(reviewLatency);

  const steps = [
    { name: "research", latency: researchLatency, success: true },
    { name: "synthesize", latency: synthesizeLatency, success },
    { name: "review", latency: reviewLatency, success }
  ];

  const payload = {
    success,
    steps,
    output: success
      ? `Careful agent completed "${task}" with extra review`
      : `Careful agent rejected the result for "${task}" during review`
  };

  process.stdout.write(JSON.stringify(payload));
  process.exit(success ? 0 : 1);
}

main().catch((error) => {
  process.stderr.write(String(error));
  process.exit(1);
});
