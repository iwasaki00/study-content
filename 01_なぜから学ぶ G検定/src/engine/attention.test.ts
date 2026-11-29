import { describe, expect, it } from "vitest";
import { calculateAttention, dot, multiply, stableSoftmax } from "./attention";
import { languageQuestions, languageSentences } from "../data/language";

describe("L010 Scaled Dot-Product Attention", () => {
  it("単位行列ならQ/K/Vは入力ベクトルと一致する", () => {
    expect(multiply([[1, 0], [0, 1]], [1, 2])).toEqual([1, 2]);
    expect(dot([1, 1], [2, 0])).toBe(2);
  });
  it("安定化Softmaxは大きな値でも有限で合計1になる", () => {
    const result = stableSoftmax([1000, 1001, 999]);
    expect(result.every(Number.isFinite)).toBe(true);
    expect(result.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(result[1]).toBeGreaterThan(result[0]);
  });
  it("文章Aの『はし』は出力の第1成分が大きい", () => {
    const result = calculateAttention(languageSentences.A.tokens, 0);
    expect(result.output[0]).toBeCloseTo(1.560329, 5);
    expect(result.output[0]).toBeGreaterThan(result.output[1]);
    expect(result.rows.reduce((sum, r) => sum + r.weight, 0)).toBeCloseTo(1, 12);
  });
  it("文章Bの同じ入力『はし』は出力の第2成分が大きい", () => {
    const result = calculateAttention(languageSentences.B.tokens, 0);
    expect(languageSentences.A.tokens[0].vector).toEqual(languageSentences.B.tokens[0].vector);
    expect(result.output[1]).toBeCloseTo(1.434213, 5);
    expect(result.output[1]).toBeGreaterThan(result.output[0]);
  });
  it("文章の切替で出力が再計算される", () => {
    const a = calculateAttention(languageSentences.A.tokens, 0).output;
    const b = calculateAttention(languageSentences.B.tokens, 0).output;
    expect(a).not.toEqual(b);
  });
  it("同じ表記の『を』を位置IDで区別する", () => {
    const os = languageSentences.A.tokens.filter((t) => t.text === "を");
    expect(os.map((t) => t.position)).toEqual([1, 4]);
    expect(new Set(os.map((t) => t.id)).size).toBe(2);
  });
  it("トークン範囲を連結すると原文へ戻る", () => {
    for (const sentence of Object.values(languageSentences))
      expect(sentence.tokens.map((t) => sentence.text.slice(t.start, t.end)).join(""))
        .toBe(sentence.text);
  });
  it("不正な入力を拒否する", () => {
    expect(() => stableSoftmax([])).toThrow();
    expect(() => calculateAttention(languageSentences.A.tokens, 99)).toThrow();
  });
  it("5問すべてに4選択肢と全解説がある", () => {
    expect(languageQuestions).toHaveLength(5);
    for (const q of languageQuestions) {
      expect(q.options).toHaveLength(4);
      expect(q.options.every((o) => o.explanation.length > 0)).toBe(true);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
    }
  });
});
