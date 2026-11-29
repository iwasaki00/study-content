import { expect,it } from "vitest";
import { supplementCards, supplementUnits, supplementSources } from "../data/supplement";
import { supplementCardIds,supplementQuestions,supplementQuestionUnits } from "../data/supplementQuestions";
import { coverage,previousCoverage,coverageCounts } from "../data/syllabusCoverage";
import { emptyBackup, grade,mergeBackups,reviewFor,validateBackup } from "./learning";
it("6ユニット28枚が必須本文・図解・一次資料・関連先を持つ",()=>{
  expect(supplementUnits).toHaveLength(6);expect(supplementCards).toHaveLength(28);
  expect(new Set(supplementCards.map(c=>c.id)).size).toBe(28);
  expect(supplementCards.map(c=>c.id).sort()).toEqual([...supplementCardIds].sort());
  expect(supplementUnits.map(u=>supplementCards.filter(c=>c.unit===u.id).length)).toEqual([5,3,4,6,4,6]);
  for(const c of supplementCards) {
    for(const text of [c.title,c.why,c.easy,c.example,c.caution,c.detail])expect(text.length).toBeGreaterThan(5);
    expect(c.diagram.length).toBeGreaterThan(1);expect(c.terms.length).toBeGreaterThan(0);
    for(const id of c.sources)expect(supplementSources[id].checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for(const id of c.lessons)expect(["CH0",...Array.from({length:9},(_,i)=>"L"+String(i+3).padStart(3,"0"))]).toContain(id);
  }
});
it("問題はU01が2、U02が1、U06が2問で全選択肢を採点・説明",()=>{
  expect(supplementQuestionUnits).toEqual(["U01","U01","U02","U06","U06"]);
  supplementQuestions.forEach(q=>q.options.forEach((o,i)=>{
    expect(o.explanation.length).toBeGreaterThan(5);
    expect(grade(q.id,i,"session",supplementQuestions).correct).toBe(i===q.answer);
  }));
});
it("旧データ互換・カード保存・履歴/復習/閲覧の統合・不正データ拒否",()=>{
  const old=emptyBackup();expect(validateBackup(old)).toEqual(old);
  const a=structuredClone(old); const attempt=grade("SUP-Q01",0,"s",supplementQuestions);
  a.supplement={currentCard:"CARD-H01",readIds:["CARD-H01"],attempts:[attempt],reviews:[reviewFor(attempt)],sessionId:"s",updatedAt:new Date().toISOString()};
  const b=structuredClone(a);b.supplement!.readIds=["CARD-E01"];
  const merged=mergeBackups(a,b);
  expect(merged.supplement!.readIds).toEqual(["CARD-H01","CARD-E01"]);
  expect(merged.supplement!.attempts).toHaveLength(1);expect(merged.progress).toEqual(old.progress);
  expect(validateBackup(JSON.parse(JSON.stringify(merged)))).toEqual(merged);
  b.supplement!.currentCard="unknown";expect(()=>validateBackup(b)).toThrow();
});
it("55項目を維持し変更根拠は実在カードを指す",()=>{
  expect(coverage).toHaveLength(55);
  expect(coverageCounts(previousCoverage)).toEqual({A:12,B:13,C:30,D:0});
  expect(coverageCounts()).toEqual({A:21,B:17,C:17,D:0});
  for(const item of coverage)for(const e of item.evidence.filter(e=>e.lessonId==="SUP"))expect(supplementCardIds).toContain(e.locationId);
  expect(coverage.find(c=>c.topicId==="G-09-03")!.status).toBe("C");
});
it("同じ回答をキー順の違うJSONから復元しても統合でき、矛盾した回答は拒否する",()=>{
  const a=emptyBackup(),attempt=grade("SUP-Q01",0,"session",supplementQuestions);
  a.supplement={currentCard:"CARD-H01",readIds:[],attempts:[attempt],reviews:[],sessionId:"session",updatedAt:new Date().toISOString()};
  const b=structuredClone(a);
  b.supplement!.attempts=[Object.fromEntries(Object.entries(attempt).reverse()) as typeof attempt];
  expect(mergeBackups(a,b).supplement!.attempts).toHaveLength(1);
  b.supplement!.attempts[0]={...attempt,selected:1,correct:false};
  expect(()=>mergeBackups(a,b)).toThrow();
});
it("補完記録が未指定なら旧版として許可し、不正なfalsy値や配列は拒否する",()=>{
  expect(()=>validateBackup(emptyBackup())).not.toThrow();
  for(const value of [null,false,0,"",[],{}])
    expect(()=>validateBackup({...emptyBackup(),supplement:value})).toThrow();
});
it("補完記録の日時型と復習IDを検証する",()=>{
  const a=emptyBackup(),attempt=grade("SUP-Q01",0,"session",supplementQuestions);
  a.supplement={currentCard:"CARD-H01",readIds:[],attempts:[attempt],reviews:[reviewFor(attempt)],sessionId:"session",updatedAt:new Date().toISOString()};
  expect(()=>validateBackup({...a,supplement:{...a.supplement,updatedAt:0}})).toThrow();
  const b=structuredClone(a);b.supplement!.reviews[0].id="wrong";
  expect(()=>validateBackup(b)).toThrow();
});
