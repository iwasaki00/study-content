import { describe, expect, it } from "vitest";
import {
  candidatesFor,
  generateAll,
  generateOne,
  generatedText,
  newGenerativeProgress,
  nextRandom,
  resetGeneration,
  runStory,
  samplingDistribution,
  storyCandidateTable,
  temperatureDistribution,
} from "./generative";
import { generativeQuestions } from "../data/generative";
import { beginGenerative, completeGenerative, emptyBackup, mergeBackups, validateBackup } from "./learning";

const settings = { temperature: 1, topK: 0 as const, topP: 1 };
describe("L011の確率計算", () => {
  it("すべての元確率表が合計1", () => {
    for (const candidates of Object.values(storyCandidateTable))
      expect(candidates.reduce((sum, item) => sum + item.probability, 0)).toBeCloseTo(1, 12);
  });
  it("T=1で元の分布を維持", () => {
    expect(temperatureDistribution(storyCandidateTable.first, 1)).toEqual([0.55, 0.3, 0.15]);
  });
  it("T=0で定義順の最大候補だけを残す", () => {
    expect(temperatureDistribution(storyCandidateTable.first, 0)).toEqual([1, 0, 0]);
    expect(temperatureDistribution([{ token: "A", probability: 0.5 }, { token: "B", probability: 0.5 }], 0)).toEqual([1, 0]);
  });
  it("T<1で上位へ集中し、T>1で平坦化", () => {
    const low = temperatureDistribution(storyCandidateTable.first, 0.5);
    const high = temperatureDistribution(storyCandidateTable.first, 2);
    expect(low[0]).toBeGreaterThan(0.55);
    expect(high[0]).toBeLessThan(0.55);
    expect(high[2]).toBeGreaterThan(0.15);
  });
  it("Top-k=1/2で上位候補だけを残し合計1", () => {
    const one = samplingDistribution(storyCandidateTable.first, { ...settings, topK: 1 });
    const two = samplingDistribution(storyCandidateTable.first, { ...settings, topK: 2 });
    expect(one.rows.filter((row) => row.included).map((row) => row.token)).toEqual(["猫が"]);
    expect(two.rows.filter((row) => row.included).map((row) => row.token)).toEqual(["猫が", "時計が"]);
    expect(two.rows.reduce((sum, row) => sum + row.final, 0)).toBeCloseTo(1, 12);
  });
  it("Top-p=0.8で55%と30%まで残す", () => {
    const result = samplingDistribution(storyCandidateTable.first, { ...settings, topP: 0.8 });
    expect(result.rows.filter((row) => row.included).map((row) => row.token)).toEqual(["猫が", "時計が"]);
    expect(result.rows[0].final).toBeCloseTo(0.55 / 0.85, 12);
  });
  it("Top-k後に正規化してからTop-pを適用し最低1候補を残す", () => {
    const result = samplingDistribution(storyCandidateTable.first, { temperature: 2, topK: 2, topP: 0.1 });
    expect(result.rows.filter((row) => row.included)).toHaveLength(1);
    expect(result.rows.reduce((sum, row) => sum + row.final, 0)).toBeCloseTo(1, 12);
  });
  it("0確率を安全に除外しNaN/Infinityを出さない", () => {
    const result = samplingDistribution([{ token: "A", probability: 1 }, { token: "B", probability: 0 }], settings);
    expect(result.rows.map((row) => row.final)).toEqual([1, 0]);
    expect(result.rows.flatMap((row) => [row.base, row.temperature, row.afterTopK, row.final]).every(Number.isFinite)).toBe(true);
  });
  it("異常値を拒否する", () => {
    expect(() => temperatureDistribution([], 1)).toThrow();
    expect(() => temperatureDistribution([{ token: "A", probability: -1 }], 1)).toThrow();
    expect(() => temperatureDistribution([{ token: "A", probability: 1 }], Infinity)).toThrow();
    expect(() => samplingDistribution(storyCandidateTable.first, { temperature: 1, topK: 0, topP: 0 })).toThrow();
  });
});

describe("L011の生成処理", () => {
  it("シード付き乱数が同じ状態から同じ値を返す", () => {
    expect(nextRandom(12345)).toEqual(nextRandom(12345));
    expect(nextRandom(12345).value).toBeGreaterThanOrEqual(0);
    expect(nextRandom(12345).value).toBeLessThan(1);
  });
  it("1トークン生成し、直前の結果で次候補が変わる", () => {
    const first = generateOne(newGenerativeProgress());
    expect(first.tokens).toHaveLength(1);
    expect(first.history).toHaveLength(1);
    expect(candidatesFor(first.tokens).map((item) => item.token)).toEqual(
      first.tokens[0] === "猫が"
        ? ["鳴いた", "眠っていた", "駆け出した"]
        : first.tokens[0] === "時計が"
          ? ["鳴った", "止まった", "動き出した"]
          : ["響いた", "消えた", "近づいた"],
    );
  });
  it("履歴の抽選値と選択候補が一致する", () => {
    const result = generateOne(newGenerativeProgress()), history = result.history[0];
    const ranked = history.probabilities.filter((row) => row.included).sort((a, b) => b.final - a.final);
    let cumulative = 0, expected = ranked.at(-1)!.token;
    for (const row of ranked) { cumulative += row.final; if (history.randomValue < cumulative) { expected = row.token; break; } }
    expect(history.token).toBe(expected);
  });
  it("同じシード・設定で全文が再現する", () => {
    const a = runStory(2026, settings), b = runStory(2026, settings);
    expect(a.tokens).toEqual(b.tokens);
    expect(a.history).toEqual(b.history);
  });
  it("異なるシードでは異なる可能性があるが同一も許す", () => {
    const texts = new Set([1, 2, 3, 4, 5, 6].map((seed) => generatedText(runStory(seed, settings).tokens)));
    expect(texts.size).toBeGreaterThan(1);
  });
  it("途中の設定変更を次のステップから履歴へ反映", () => {
    let p = generateOne(newGenerativeProgress());
    p = generateOne({ ...p, temperature: 0.5, topK: 2, topP: 0.8 });
    expect(p.history[0]).toMatchObject({ temperature: 1, topK: 0, topP: 1 });
    expect(p.history[1]).toMatchObject({ temperature: 0.5, topK: 2, topP: 0.8 });
  });
  it("最後まで6トークン生成して句点を2回含む", () => {
    const result = generateAll(newGenerativeProgress());
    expect(result.step).toBe(6);
    expect(result.tokens).toHaveLength(6);
    expect(result.tokens.filter((token) => token === "。")).toHaveLength(2);
    expect(generatedText(result.tokens)).toMatch(/^閉館後、図書館の奥で.+。.+。$/);
    expect(generateOne(result)).toEqual(result);
  });
  it("リセットで設定を保ち文章・履歴・乱数を初期化", () => {
    const generated = generateAll({ ...newGenerativeProgress(), temperature: 0.7, topK: 2, topP: 0.8 });
    const reset = resetGeneration(generated, 99);
    expect(reset).toMatchObject({ initialSeed: 99, rngState: 99, tokens: [], step: 0, history: [], temperature: 0.7, topK: 2, topP: 0.8 });
  });
  it("T=0では乱数状態を進めず最大候補を決定的に選ぶ", () => {
    const result = generateOne({ ...newGenerativeProgress(), temperature: 0 });
    expect(result.tokens).toEqual(["猫が"]);
    expect(result.rngState).toBe(result.initialSeed);
    expect(result.history[0].randomValue).toBe(0);
  });
});

it("任意演習5問の全20選択肢に解説がある", () => {
  expect(generativeQuestions).toHaveLength(5);
  for (const question of generativeQuestions) {
    expect(question.options).toHaveLength(4);
    expect(question.options.every((option) => option.explanation.length > 0)).toBe(true);
  }
});

describe("L011の保存と旧データ互換", () => {
  it("L011のない旧バックアップも検証できる", () => {
    const legacy = emptyBackup();
    delete legacy.generative;
    delete legacy.generativeAttempts;
    expect(validateBackup(legacy)).toEqual(legacy);
  });
  it("生成途中の乱数・履歴を検証し、そのまま復元できる", () => {
    const backup = beginGenerative(emptyBackup());
    backup.generative = generateOne(backup.generative!);
    const restored = validateBackup(structuredClone(backup));
    expect(restored.generative).toEqual(backup.generative);
  });
  it("第9話のやり直しと統合が既存レッスン状態を変えない", () => {
    const original = beginGenerative(emptyBackup());
    original.progress.started = true;
    original.generative = generateAll(original.generative!);
    original.generative!.visited = ["intro", "candidates", "generation", "temperature", "sampling", "comparison", "ending"];
    original.generative!.stage = "ending";
    const completed = completeGenerative(original);
    const restarted = beginGenerative(completed, true);
    expect(restarted.progress).toEqual(completed.progress);
    expect(restarted.generative!.stage).toBe("intro");
    expect(restarted.completions?.some((item) => item.lessonId === "L011")).toBe(true);
    const merged = mergeBackups(completed, restarted);
    expect(merged.progress).toEqual(completed.progress);
  });
});
