export function getPredictionBucket(runs) {
  if (runs <= 5) return "RUNS_0_5";
  if (runs <= 10) return "RUNS_6_10";
  return "RUNS_11_PLUS";
}

export function calculatePredictionPoints(predictedBucket, actualBucket) {
  const values = { RUNS_0_5: 0, RUNS_6_10: 1, RUNS_11_PLUS: 2 };
  const difference = Math.abs(values[predictedBucket] - values[actualBucket]);
  if (difference === 0) return 10;
  if (difference === 1) return 3;
  return 0;
}
