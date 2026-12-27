import { env } from "../config/env.js";

async function callAI(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(`${env.AI_SERVICE_URL}${path}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.AI_SERVICE_TOKEN}` }, body: JSON.stringify(body), signal: controller.signal });
    if (!response.ok) throw new Error(`AI service returned ${response.status}`);
    return await response.json();
  } finally { clearTimeout(timer); }
}

const blockedTerms = /(?:kill|threaten|die|racist|nigger|rape|fag|cunt|whore)/i;
function localModeration(text) { return { allowed: !blockedTerms.test(text), reason: blockedTerms.test(text) ? "abusive_content" : null }; }
function localCommentary(data) {
  const ball = data.ball || data;
  if (ball.wicket) return `Wicket! A wicket falls on delivery ${Number(ball.over) + 1}.${ball.ball}.`;
  if (Number(ball.extras) > 0) return `${ball.legalDelivery === false ? "Extra" : "Delivery"}: ${ball.extras} extra run${Number(ball.extras) === 1 ? "" : "s"} added.`;
  if (Number(ball.runs) === 0) return "A dot ball. No runs scored from the delivery.";
  if (Number(ball.runs) === 4) return "Four runs! A boundary adds four to the total.";
  if (Number(ball.runs) === 6) return "Six runs! The ball clears the boundary.";
  return `${ball.runs} run${Number(ball.runs) === 1 ? "" : "s"} scored from the delivery.`;
}

export async function moderateChat(text) {
  try { return await callAI("/moderate", { text }); } catch (error) { if (env.AI_ALLOW_LOCAL_FALLBACK) return localModeration(text); throw error; }
}

export async function generateBallCommentary(data) {
  try { return await callAI("/commentary", data); } catch (error) { if (env.AI_ALLOW_LOCAL_FALLBACK) return { commentary: localCommentary(data) }; throw error; }
}
