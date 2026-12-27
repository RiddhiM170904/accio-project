export function calculateScore(balls) {
  const totalRuns = balls.reduce((sum, ball) => sum + ball.runs + ball.extras, 0);
  const wickets = balls.filter((ball) => ball.wicket).length;
  const legalBalls = balls.filter((ball) => ball.legalDelivery !== false).length;
  const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
  const runRate = legalBalls === 0 ? 0 : Number((totalRuns / (legalBalls / 6)).toFixed(2));
  return { totalRuns, wickets, legalBalls, overs, runRate };
}

export function nextDeliveryPosition(balls) {
  const legalBalls = balls.filter((ball) => ball.legalDelivery !== false).length;
  return { over: Math.floor(legalBalls / 6), ball: (legalBalls % 6) + 1 };
}
