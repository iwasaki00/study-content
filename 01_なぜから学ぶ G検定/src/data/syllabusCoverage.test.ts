import { describe, expect, it } from "vitest";
import { coverage, coverageCounts, lessonCatalog, syllabus } from "./syllabusCoverage";

describe("G検定公式シラバス対応表", () => {
  const topics = syllabus.domains.flatMap((domain) => domain.topics);

  it("10分野・55項目を安定IDで登録している", () => {
    expect(syllabus.domains).toHaveLength(10);
    expect(topics).toHaveLength(55);
    expect(new Set(topics.map((topic) => topic.topicId)).size).toBe(55);
  });

  it("55項目すべてを4状態のいずれかに分類し理由を持つ", () => {
    expect(coverage).toHaveLength(55);
    expect(new Set(coverage.map((item) => item.topicId))).toEqual(
      new Set(topics.map((topic) => topic.topicId)),
    );
    for (const item of coverage) {
      expect(["A", "B", "C", "D"]).toContain(item.status);
      expect(item.reviewNote.length).toBeGreaterThan(0);
      expect(item.learnedContent.length).toBeGreaterThan(0);
      expect(item.missingPoints.length).toBeGreaterThan(0);
    }
  });

  it("A・B判定には実在レッスンの根拠があり、集計は12/13/30/0", () => {
    for (const item of coverage.filter((entry) => ["A", "B"].includes(entry.status))) {
      expect(item.evidence.length).toBeGreaterThan(0);
      expect(item.lessonRefs.length).toBeGreaterThan(0);
      for (const proof of item.evidence) {
        expect(lessonCatalog[proof.lessonId]).toBeDefined();
        expect(proof.locationId).not.toBe("");
        expect(proof.summary).not.toBe("");
      }
    }
    const counts = coverageCounts();
    expect(counts).toEqual({ A: 12, B: 13, C: 30, D: 0 });
    expect(Object.values(counts).reduce((sum, count) => sum + count, 0)).toBe(55);
  });
});
