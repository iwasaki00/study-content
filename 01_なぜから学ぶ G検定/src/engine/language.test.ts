import { describe, expect, it } from "vitest";
import "fake-indexeddb/auto";
import { languageQuestions, languageStages } from "../data/language";
import {
  beginLanguage,
  completeLanguage,
  emptyBackup,
  grade,
  mergeBackups,
  validateBackup,
} from "./learning";
import { loadState, saveState } from "./storage";

describe("L010の保存・再開・やり直し", () => {
  it("文章・位置・詳細表示を保存して同じ計算状態へ戻る", async () => {
    let b = beginLanguage(emptyBackup());
    b.language = {
      ...b.language!,
      stage: "attention",
      visited: languageStages.slice(0, 5),
      sentence: "B",
      tokenIndex: 2,
      calculationOpen: true,
      embeddingOpen: true,
      openDives: ["L010-D03"],
    };
    expect(validateBackup(structuredClone(b))).toEqual(b);
    await saveState(b);
    expect((await loadState()).language).toMatchObject({
      stage: "attention", sentence: "B", tokenIndex: 2, calculationOpen: true,
    });
  });
  it("最初からやり直しても他話と回答履歴を保持する", () => {
    let b = beginLanguage(emptyBackup());
    b.cnn = undefined;
    b.languageAttempts = [grade("L010-Q1", 1, b.language!.sessionId, languageQuestions)];
    b.language = { ...b.language!, stage: "tokens", visited: languageStages.slice(0, 3), sentence: "B", tokenIndex: 3 };
    const oldSession = b.language.sessionId;
    const restarted = beginLanguage(b, true);
    expect(restarted.language).toMatchObject({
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
      completed: false,
    });
    expect(restarted.language!.sessionId).not.toBe(oldSession);
    expect(restarted.languageAttempts).toEqual(b.languageAttempts);
    expect(restarted.progress).toEqual(b.progress);
  });
  it("7場面だけで完了でき、演習は必須ではない", () => {
    let b = beginLanguage(emptyBackup());
    b.language = { ...b.language!, stage: "ending", visited: [...languageStages] };
    b = completeLanguage(b);
    expect(b.language?.completed).toBe(true);
    expect(b.languageAttempts).toBeUndefined();
    expect(b.completions?.some((c) => c.lessonId === "L010")).toBe(true);
  });
  it("旧バックアップは第8話フィールドなしで有効", () => {
    const old = emptyBackup();
    expect(validateBackup(structuredClone(old))).toEqual(old);
    expect(validateBackup(structuredClone(old)).language).toBeUndefined();
  });
  it("新旧バックアップを統合し第8話だけ最新状態を採用する", () => {
    const a = beginLanguage(emptyBackup());
    const b = structuredClone(a);
    b.language = { ...b.language!, updatedAt: "2099-01-01T00:00:00.000Z", stage: "contexts", visited: ["intro", "contexts"] };
    expect(mergeBackups(a, b).language?.stage).toBe("contexts");
  });
  it("不正なトークン位置・履歴を拒否する", () => {
    const b = beginLanguage(emptyBackup());
    expect(() => validateBackup({ ...b, language: { ...b.language!, tokenIndex: 99 } })).toThrow();
    const bad = grade("L010-Q1", 1, b.language!.sessionId, languageQuestions);
    expect(() => validateBackup({ ...b, languageAttempts: [{ ...bad, correct: !bad.correct }] })).toThrow();
  });
});
