const outcomes = [
  { runs: 0, weight: 30 }, { runs: 1, weight: 25 }, { runs: 2, weight: 10 },
  { runs: 3, weight: 3 }, { runs: 4, weight: 15 }, { runs: 6, weight: 7 },
  { extras: 1, legalDelivery: false, weight: 5 }, { wicket: true, wicketType: "bowled", weight: 5 }
];

export function generateDelivery(random = Math.random) {
  const total = outcomes.reduce((sum, item) => sum + item.weight, 0);
  let cursor = random() * total;
  for (const outcome of outcomes) {
    cursor -= outcome.weight;
    if (cursor <= 0) return { ...outcome };
  }
  return { runs: 0 };
}
