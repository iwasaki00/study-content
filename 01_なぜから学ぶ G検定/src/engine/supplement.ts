import type { Backup } from "../types";
import { supplementCardIds, supplementQuestions } from "../data/supplementQuestions";
const timestamp=(value:unknown):value is string => typeof value==="string" &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString()===value;
export function validSupplement(value: Backup["supplement"]) {
  if (value === undefined) return true;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  if (!supplementCardIds.includes(value.currentCard) || !Array.isArray(value.readIds) ||
    !value.readIds.every((id) => supplementCardIds.includes(id)) || new Set(value.readIds).size !== value.readIds.length ||
    value.readIds.length > 28 || typeof value.sessionId !== "string" || !value.sessionId ||
    !timestamp(value.updatedAt) || !Array.isArray(value.attempts) ||
    !Array.isArray(value.reviews) || value.reviews.length > 5 || value.attempts.length > 100000 ||
    new Set(value.reviews.map((r)=>r.id)).size !== value.reviews.length ||
    new Set(value.attempts.map((a) => a.id)).size !== value.attempts.length) return false;
  return value.attempts.every((a) => {
    const q = supplementQuestions.find((q) => q.id === a.questionId);
    return q && a.version === q.version && Number.isInteger(a.selected) && a.selected >= 0 && a.selected < 4 &&
      a.correct === (q.answer === a.selected) && typeof a.id === "string" && !!a.id &&
      typeof a.sessionId === "string" && !!a.sessionId && timestamp(a.answeredAt);
  }) && value.reviews.every((r) => supplementQuestions.some((q) => q.id === r.questionId) &&
    r.id === "review-"+r.questionId && ["correct","incorrect","manual"].includes(r.reason) &&
    timestamp(r.dueAt) && timestamp(r.updatedAt));
}
export function mergeSupplement(a: Backup["supplement"], b: Backup["supplement"]) {
  if (!a || !b) return a ?? b;
  const attempts = new Map(a.attempts.map((item) => [item.id,item]));
  for (const item of b.attempts) {
    const old = attempts.get(item.id);
    if (old && (["id","questionId","version","selected","correct","answeredAt","sessionId"] as const)
      .some((key)=>old[key]!==item[key])) throw Error("補完演習の履歴IDに矛盾があります");
    attempts.set(item.id,item);
  }
  const reviews = new Map(a.reviews.map((item) => [item.id,item]));
  for (const item of b.reviews) if (!reviews.has(item.id) || reviews.get(item.id)!.updatedAt < item.updatedAt) reviews.set(item.id,item);
  return { ...(a.updatedAt > b.updatedAt ? a : b), readIds: [...new Set([...a.readIds,...b.readIds])],
    attempts: [...attempts.values()], reviews: [...reviews.values()] };
}
