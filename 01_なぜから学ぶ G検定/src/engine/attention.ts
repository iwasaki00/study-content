import type { LanguageProgress } from "../types";
import { languageStages } from "../data/language";

export type Vector2 = readonly [number, number];
export type Matrix2 = readonly [Vector2, Vector2];
export interface AttentionToken {
  id: string;
  text: string;
  position: number;
  start: number;
  end: number;
  vector: Vector2;
}
export const identityMatrix: Matrix2 = [[1, 0], [0, 1]];
export const multiply = (m: Matrix2, v: Vector2): Vector2 => [
  m[0][0] * v[0] + m[0][1] * v[1],
  m[1][0] * v[0] + m[1][1] * v[1],
];
export const dot = (a: Vector2, b: Vector2) => a[0] * b[0] + a[1] * b[1];
export function stableSoftmax(values: readonly number[]) {
  if (!values.length || values.some((v) => !Number.isFinite(v)))
    throw Error("Softmaxに使う値が不正です");
  const max = Math.max(...values);
  const exp = values.map((v) => Math.exp(v - max));
  const total = exp.reduce((sum, v) => sum + v, 0);
  return exp.map((v) => v / total);
}
export function calculateAttention(
  tokens: readonly AttentionToken[],
  queryIndex: number,
  matrices: { q: Matrix2; k: Matrix2; v: Matrix2 } = {
    q: identityMatrix,
    k: identityMatrix,
    v: identityMatrix,
  },
) {
  if (!tokens.length || !Number.isInteger(queryIndex) || !tokens[queryIndex])
    throw Error("Attentionの対象トークンが不正です");
  if (tokens.some((t) => t.vector.some((n) => !Number.isFinite(n))))
    throw Error("トークンベクトルが不正です");
  const q = multiply(matrices.q, tokens[queryIndex].vector);
  const rows = tokens.map((token) => {
    const k = multiply(matrices.k, token.vector);
    const v = multiply(matrices.v, token.vector);
    const product = dot(q, k);
    return { token, k, v, dot: product, score: product / Math.sqrt(2) };
  });
  const weights = stableSoftmax(rows.map((row) => row.score));
  const weightedRows = rows.map((row, i) => ({
    ...row,
    weight: weights[i],
    weighted: [row.v[0] * weights[i], row.v[1] * weights[i]] as Vector2,
  }));
  const output = weightedRows.reduce<Vector2>(
    (sum, row) => [sum[0] + row.weighted[0], sum[1] + row.weighted[1]],
    [0, 0],
  );
  return { q, rows: weightedRows, output };
}
export const newLanguageProgress = (): LanguageProgress => ({
  id: "progress-L010",
  lessonId: "L010",
  stage: "intro",
  visited: ["intro"],
  sentence: "A",
  tokenIndex: 0,
  embeddingOpen: false,
  calculationOpen: false,
  transformerStep: 0,
  openDives: [],
  questionIndex: 0,
  sessionId: crypto.randomUUID(),
  updatedAt: new Date().toISOString(),
  completed: false,
});
export const languageFinished = (p: LanguageProgress) =>
  languageStages.every((stage) => p.visited.includes(stage));
