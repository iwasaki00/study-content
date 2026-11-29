import { useState } from "react";
import "./supplement.css";
import { supplementCards, supplementSources, supplementUnits } from "../data/supplement";
import { supplementQuestions, supplementQuestionUnits } from "../data/supplementQuestions";
import { Quiz } from "./Learning";
import type { Backup } from "../types";
import type { LessonRefId } from "../data/syllabusCoverage";
import { lessonCatalog } from "../data/syllabusCoverage";
export function Supplement({ state, initialCard, exercise, busy, onChange, onAnswer, onLesson, onClose }: {
  state: NonNullable<Backup["supplement"]>; initialCard?: string; exercise?: boolean; busy: boolean;
  onChange: (change: Partial<NonNullable<Backup["supplement"]>>) => void;
  onAnswer: (index: number, choice: number) => void; onLesson: (id: LessonRefId) => void; onClose: () => void;
}) {
  const [quiz, setQuiz] = useState(!!exercise), [index,setIndex] = useState(0);
  const [selected,setSelected] = useState(initialCard ?? state.currentCard);
  const card = supplementCards.find((c) => c.id === selected) ?? supplementCards[0];
  const position = supplementCards.indexOf(card);
  function move(id: string) { setSelected(id); onChange({currentCard:id}); window.scrollTo({top:0,behavior:"instant"}); }
  return <section className="card supplement" aria-label="不足分野の補完カード">
    <button onClick={onClose}>← 元の画面へ戻る</button>
    <h1>知識の道具箱</h1>
    <p>6ユニット・28枚で、物語の先の全体像を整理します。読んだ記録は理解度や合格力の判定ではありません。</p>
    <p>読んだ記録：{state.readIds.length}/28枚</p>
    <details><summary>ユニット・カードを選ぶ</summary>
      {supplementUnits.map((unit) => <div key={unit.id}><h2>{unit.id} {unit.title}</h2><ul>
        {supplementCards.filter((c) => c.unit === unit.id).map((c) => <li key={c.id}>
          <button onClick={(event) => {event.currentTarget.closest("details")!.open=false;setQuiz(false);move(c.id);}} aria-current={c.id===card.id?"page":undefined}>
            {c.id} {c.title}{state.readIds.includes(c.id)?"（読んだ記録あり）":""}
          </button></li>)}</ul></div>)}
    </details>
    {quiz ? <>
      <p>任意の確認問題5問です。回答せずカードへ戻れます。</p>
      <p>対象：{supplementQuestionUnits[index]}</p>
      <Quiz index={index} attempts={state.attempts} sessionId={state.sessionId} onAnswer={(choice) => onAnswer(index,choice)}
        onIndex={setIndex} busy={busy} items={supplementQuestions} relatedLabel="補完カードU01・U02・U06" sourceLabel="各カードに記載の一次資料" />
      <p>復習候補：{state.reviews.length}問（回答後に登録）</p>
      {state.reviews.map((r) => <button key={r.id} onClick={() => setIndex(supplementQuestions.findIndex((q) => q.id===r.questionId))}>{r.questionId}を復習</button>)}
      <button onClick={() => setQuiz(false)}>カードへ戻る</button>
    </> : <article data-testid="supplement-card" data-card-id={card.id}>
      <p className="eyebrow">{card.unit} · {card.id} · {position+1}/28</p>
      <h2>{card.title}</h2>
      <p><strong>なぜ知る？</strong> {card.why}</p>
      <p>{card.easy}</p>
      <div className="supplement-example"><strong>例えば</strong><p>{card.example}</p></div>
      <figure className="supplement-diagram" aria-label={card.title+"の図解"}>
        <figcaption>考え方の図解</figcaption>
        {card.diagram.map((line,i) => <div key={line}><span>{i+1}</span><p>{line}</p></div>)}
      </figure>
      {card.id==="CARD-P06" && <figure className="supplement-diagram" aria-label="AIプロジェクトの全工程">
        <figcaption>現場で使い続けるための工程</figcaption>
        <ol>{[
          "目的設定：責任者が成功基準を合意（L003・出荷の目的）",
          "データ収集：担当者が条件・権利を確認（L006・照明の違い）",
          "前処理：分析者と検査員が品質・分割を確認（L003の見本・L005の新着）",
          "PoC・評価：開発者と現場が成績と負担を比較（L004・試運転）",
          "導入：現場責任者が再確認・停止手順を承認（L004・良品の再検査）",
          "運用監視・改善：運用担当が変化を調べ、再評価へ（L006・条件別成績）",
        ].map((step)=><li key={step}>{step}</li>)}</ol>
        <p>見直しが必要なら前の工程へ戻ります。</p>
      </figure>}
      {card.unit==="U05" && <div className="supplement-law-comparison"><h3>法律・契約の見比べ</h3>
        <dl><dt>個人情報保護法</dt><dd>誰のどんな情報を守るか</dd><dt>著作権法</dt><dd>何の利用に権利が関係するか</dd>
        <dt>開発委託契約</dt><dd>誰が何を作り、何を負担するか</dd><dt>サービス利用契約</dt><dd>何をどの条件で使えるか</dd></dl>
      </div>}
      <p className="notice"><strong>ここに注意</strong><br />{card.caution}</p>
      <details><summary>もう少し詳しく・試験での用語</summary><p>{card.detail}</p>
        <p>{card.terms.map((term) => <span className="tag" key={term}>{term} </span>)}</p>
      </details>
      <details><summary>関連レッスン・一次資料と確認日</summary>
        <p>保存された開始・再開位置を開きます。</p>
        {card.lessons.map((id) => <button key={id} onClick={() => onLesson(id)}>{lessonCatalog[id].title}へ</button>)}
        <ul>{card.sources.map((id) => {const s=supplementSources[id];return <li key={id}><a href={s.url} target="_blank" rel="noreferrer">{s.agency}：{s.title} ↗</a><p>{s.version}／確認日 {s.checkedAt}<br />{s.verification}</p></li>;})}</ul>
      </details>
      <button className="primary" disabled={busy} onClick={() => onChange({readIds:[...new Set([...state.readIds,card.id])]})}>
        {state.readIds.includes(card.id)?"読んだ記録済み":"このカードを読んだと記録"}
      </button>
      <div className="quiz-nav">
        <button disabled={position===0} onClick={() => move(supplementCards[position-1].id)}>前のカード</button>
        {position<27 ? <button onClick={() => move(supplementCards[position+1].id)}>次のカード</button> : <button onClick={onClose}>ここで終える</button>}
      </div>
      <button onClick={() => setQuiz(true)}>任意の5問で確認する</button>
      <p>入門教材の補完です。G検定の全範囲を完全に網羅するものではありません。</p>
    </article>}
  </section>;
}
