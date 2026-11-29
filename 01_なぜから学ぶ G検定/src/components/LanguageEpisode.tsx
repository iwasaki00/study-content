import { useEffect, useMemo, useRef } from "react";
import type { LanguageProgress, QuestionAttempt } from "../types";
import {
  languageDives,
  languageQuestions,
  languageSentences,
  languageSources,
  languageStages,
  languageTitles,
  transformerFlow,
} from "../data/language";
import { calculateAttention, type AttentionToken } from "../engine/attention";
import { Quiz } from "./Learning";

const base = import.meta.env.BASE_URL;
const fmt = (n: number) => (Math.abs(n) < 0.00005 ? "0.000" : n.toFixed(3));
function Picture({ name, alt, caption }: { name: string; alt: string; caption?: string }) {
  return <figure className="language-picture"><img src={`${base}illustrations/l010/${name}.png`} alt={alt} />{caption && <figcaption>{caption}</figcaption>}</figure>;
}
function Librarian({ children }: { children: React.ReactNode }) {
  return <blockquote className="inspector-speech"><span>新しい司書</span><p>「{children}」</p></blockquote>;
}
function SentenceChoice({ p, change }: { p: LanguageProgress; change: (v: Partial<LanguageProgress>) => void }) {
  return <div className="language-sentence-choice" aria-label="文章を切り替える">
    {(["A", "B"] as const).map((id) => <button key={id} aria-pressed={p.sentence === id} onClick={() => change({ sentence: id, tokenIndex: 0 })}>{languageSentences[id].label}<small>{languageSentences[id].text}</small></button>)}
  </div>;
}
function TokenStrip({ p, change, showPosition = false }: { p: LanguageProgress; change: (v: Partial<LanguageProgress>) => void; showPosition?: boolean }) {
  const sentence = languageSentences[p.sentence];
  return <>
    <p className="language-original" aria-label="選んだトークンを原文で強調">
      {sentence.tokens.map((token, i) => p.tokenIndex === i ? <mark key={token.id}>{token.text}</mark> : <span key={token.id}>{token.text}</span>)}
    </p>
    <div className="language-tokens" aria-label={`${sentence.label}のトークン`}>
      {sentence.tokens.map((token, i) => <button key={token.id} aria-pressed={p.tokenIndex === i} onClick={() => change({ tokenIndex: i })}><span>{token.text}</span>{showPosition && <small>位置 {token.position}</small>}</button>)}
    </div>
  </>;
}
function Vector({ v }: { v: readonly number[] }) { return <span className="language-vector">[{v.map(fmt).join(", ")}]</span>; }
function Calculation({ tokens, index }: { tokens: readonly AttentionToken[]; index: number }) {
  const result = calculateAttention(tokens, index);
  return <div className="language-calculation" data-testid="attention-calculation">
    <p>選択トークンの Q = <Vector v={result.q} />。Wq・Wk・Wv はこのデモでは単位行列です。</p>
    <div className="table-scroll"><table><thead><tr><th>相手</th><th>K / V</th><th>Q・K</th><th>÷ √2</th><th>Softmax重み</th><th>重み × V</th></tr></thead><tbody>
      {result.rows.map((row) => <tr key={row.token.id}><th>{row.token.text}<small>位置{row.token.position}</small></th><td><Vector v={row.k} /></td><td>{fmt(row.dot)}</td><td>{fmt(row.score)}</td><td>{fmt(row.weight)}</td><td><Vector v={row.weighted} /></td></tr>)}
    </tbody></table></div>
    <p>出力 = 重み付きVの合計 = <strong><Vector v={result.output} /></strong></p>
    <p className="muted">Softmaxは最大スコアを引いてから指数を計算し、合計が1になるよう割っています。</p>
  </div>;
}
function AttentionLab({ p, change, compact = false }: { p: LanguageProgress; change: (v: Partial<LanguageProgress>) => void; compact?: boolean }) {
  const sentence = languageSentences[p.sentence], result = useMemo(() => calculateAttention(sentence.tokens, Math.min(p.tokenIndex, sentence.tokens.length - 1)), [p.sentence, p.tokenIndex]);
  const selected = sentence.tokens[Math.min(p.tokenIndex, sentence.tokens.length - 1)];
  return <div className={`attention-lab ${compact ? "compact" : ""}`} data-testid="attention-lab" data-sentence={p.sentence} data-query={selected.id}>
    <SentenceChoice p={p} change={change} />
    <TokenStrip p={p} change={change} showPosition />
    <p><strong>選択：</strong>{selected.text}（位置 {selected.position}）をQueryにする</p>
    <svg className="attention-links" viewBox="0 0 640 220" role="img" aria-label={`${selected.text}から各トークンへのAttentionの重み`}>
      <text x="320" y="28" textAnchor="middle" className="attention-query">Q：{selected.text}</text>
      {result.rows.map((row, i) => { const x = 55 + i * (530 / Math.max(1, result.rows.length - 1)); return <g key={row.token.id} data-token={row.token.id} data-weight={row.weight.toFixed(6)}><line x1="320" y1="43" x2={x} y2="156" strokeWidth={2 + row.weight * 20} /><circle cx={x} cy="168" r="27" /><text x={x} y="173" textAnchor="middle">{row.token.text}</text><text x={x} y="211" textAnchor="middle">{fmt(row.weight)}</text></g>; })}
    </svg>
    <ol className="attention-values" aria-label="Attention重みの数値一覧">{result.rows.map((row) => <li key={row.token.id}><span>{row.token.text}（位置{row.token.position}）</span><progress max="1" value={row.weight} /><strong>{fmt(row.weight)}</strong></li>)}</ol>
    <div className="attention-output" data-testid="attention-output" data-x={result.output[0]} data-y={result.output[1]}><span>重み付き和の出力</span><strong><Vector v={result.output} /></strong></div>
    {!compact && <><p>文章Aでは出力の1つ目、文章Bでは2つ目の成分が大きくなります。同じ「はし」<Vector v={[1, 1]} />でも、周りにあるトークンが変わると計算結果が変わりました。</p>
      <p className="notice">これはSelf-Attentionの計算を小さくした概念デモです。重みが大きいことを、そのまま人間が考える「意味」や判断理由の完全な説明とはみなしません。</p></>}
    <details className="episode-details" open={p.calculationOpen} onToggle={(e) => change({ calculationOpen: e.currentTarget.open })}><summary>計算を詳しく見る（Q・K・V、Softmax）</summary><Calculation tokens={sentence.tokens} index={p.tokenIndex} /></details>
    {!compact && <button onClick={() => change({ sentence: "A", tokenIndex: 0, calculationOpen: false })}>初期状態に戻す</button>}
  </div>;
}
function Dive({ item, p, change }: { item: (typeof languageDives)[number]; p: LanguageProgress; change: (v: Partial<LanguageProgress>) => void }) {
  const ref = useRef<HTMLDetailsElement>(null), scroll = useRef(0), open = p.openDives.includes(item.id);
  const set = (value: boolean) => change({ openDives: value ? [...new Set([...p.openDives, item.id])] : p.openDives.filter((id) => id !== item.id) });
  return <details ref={ref} className="deep-dive" open={open} onToggle={(e) => { if (e.currentTarget.open !== open) { if (e.currentTarget.open) scroll.current = window.scrollY; set(e.currentTarget.open); } }}>
    <summary>{item.title}<small>開くと「やさしい説明 → 具体例 → 詳細説明」の順に読めます</small></summary>
    <h3>やさしい説明</h3><p>{item.easy}</p><h3>具体例</h3><p>{item.example}</p>
    {item.id === "L010-D03" && <AttentionLab p={p} change={change} compact />}
    {item.id === "L010-D04" && <div className="language-order-example"><span>犬が猫を追う</span><span>猫が犬を追う</span></div>}
    <h3>詳細説明</h3><p>{item.detail}</p><h3>関連するG検定用語・出典</h3><p>{item.terms}</p>
    <ul>{item.sources.map((id) => { const s = languageSources.find((source) => source.id === id)!; return <li key={id}><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗（オンライン）</a></li>; })}</ul>
    <button onClick={() => { set(false); requestAnimationFrame(() => { window.scrollTo({ top: scroll.current, behavior: "instant" }); ref.current?.querySelector("summary")?.focus({ preventScroll: true }); }); }}>解説を閉じて元の項目に戻る</button>
  </details>;
}
export function LanguageEpisode({ progress: p, attempts, onChange, onMove, onAnswer, onFinish, onNext, onGuide, busy }: {
  progress: LanguageProgress; attempts: QuestionAttempt[]; onChange: (v: Partial<LanguageProgress>) => void; onMove: (s: LanguageProgress["stage"]) => void; onAnswer: (n: number) => void; onFinish: () => void; onNext: () => void; onGuide: (e: React.MouseEvent<HTMLButtonElement>) => void; busy: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); }, [p.stage]);
  const index = languageStages.indexOf(p.stage as (typeof languageStages)[number]);
  const next = (stage: LanguageProgress["stage"], text: string) => <button className="primary story-action" disabled={busy} onClick={() => onMove(stage)}>{text}</button>;
  const selectedSentence = languageSentences[p.sentence];
  return <div className="lesson-wrap story-intro language-lesson" data-lesson="L010">
    <button className="guide-link" onClick={onGuide}>第0章でAI・ディープラーニングを確認</button>
    <p className="eyebrow">第8話 · L010 · {index >= 0 ? `${index + 1} / 7 場面` : "任意の振り返り"}</p>
    <h1 ref={heading} tabIndex={-1}>{languageTitles[p.stage]}</h1>
    <section className="card scene-body">
      {p.stage === "intro" && <><Picture name="library-intro" alt="新しい図書館で、来館者の質問に答えるAIを準備する新しい司書" /><Librarian>新しい図書館でも、来館者の言葉に合う案内ができるAIを試したいんです。でも、日本語には同じ音でも意味が違う言葉がありますよね</Librarian><p>今回は、文章を数値へ変え、周りの言葉との関係を計算する小さな実験をします。最初にクイズや用語暗記はありません。</p>{next("contexts", "どんな言葉？")}</>}
      {p.stage === "contexts" && <><Picture name="librarian-problem" alt="同じ『はし』を含む二つの文章カードを見比べる司書" /><p>次の2文の「はし」は、同じ文字ですが意味が違います。文章を押して絵と意味を見比べてください。</p><SentenceChoice p={p} change={onChange} /><Picture name={selectedSentence.image} alt={selectedSentence.alt} caption={`${selectedSentence.label}：${selectedSentence.text} → ${selectedSentence.meaning}`} /><p className="notice">ここで示した意味は、人が文章を読んだ例です。AIが自動で橋・箸を正解した結果ではありません。</p>{next("tokens", "文章を分けてみる")}</>}
      {p.stage === "tokens" && <><p>文章をモデルが処理する単位に分けます。これを<strong>トークン化</strong>と呼びます。</p><SentenceChoice p={p} change={onChange} /><TokenStrip p={p} change={onChange} showPosition /><p>同じ「を」が2回ある文章Aでも、位置0から順につけた番号で別の場所として扱えます。トークンを押すと原文の対応範囲が強調されます。</p><p className="notice">これは説明用の手動分割です。実際には単語、文字、サブワードなど複数の方式があります。</p>{next("embeddings", "言葉を数値にする")}</>}
      {p.stage === "embeddings" && <><p>計算するため、各トークンをベクトル（数値の並び）へ変えます。これを<strong>埋め込み表現</strong>と呼びます。</p><SentenceChoice p={p} change={onChange} /><TokenStrip p={p} change={onChange} showPosition /><p>選択した「{selectedSentence.tokens[p.tokenIndex]?.text}」のベクトル：<Vector v={selectedSentence.tokens[p.tokenIndex]?.vector ?? [0, 0]} /></p><details className="episode-details" open={p.embeddingOpen} onToggle={(e) => onChange({ embeddingOpen: e.currentTarget.open })}><summary>全トークンの数値を見る</summary><ul className="language-vector-list">{selectedSentence.tokens.map((t) => <li key={t.id}><span>{t.text}（位置{t.position}）</span><Vector v={t.vector} /></li>)}</ul></details><p className="notice">この2次元ベクトルは説明のため人が決めた固定値で、学習した埋め込みではありません。各軸が橋・箸という意味を直接表すわけでもありません。</p>{next("attention", "周りとの関係を計算する")}</>}
      {p.stage === "attention" && <><p>文章中のトークン同士を比べ、どの情報をどれくらい混ぜるか計算します。文章A・Bを切り替え、まず「はし」を選んだ出力を比べてください。</p><AttentionLab p={p} change={onChange} /><p>Query・Keyのスコアから重みを作り、Valueを重み付きで足すこの計算を<strong>Self-Attention</strong>と呼びます。名前は変化を確かめた今、初めて覚えれば十分です。</p>{next("transformer", "Transformer全体を見る")}</>}
      {p.stage === "transformer" && <><p>Self-AttentionはTransformerの中心的な部品ですが、それだけでTransformer全体ではありません。</p><ol className="language-flow">{transformerFlow.map(([title], i) => <li key={title}><button aria-pressed={p.transformerStep === i} onClick={() => onChange({ transformerStep: i })}>{title}</button></li>)}</ol><p className="notice" aria-live="polite">{transformerFlow[p.transformerStep][1]}</p><div className="language-order-example"><span>犬が猫を追う</span><span>猫が犬を追う</span></div><p>同じ語があっても順序で役割が変わります。実際のTransformerは位置情報を加え、Self-Attention、フィードフォワード層、正規化や残差接続などを組み合わせます。</p><p className="notice">今回の実計算には位置エンコーディング、複数ヘッド、学習、分類・文章生成を含めていません。Transformerそのものを学習させた結果ではありません。</p>{next("ending", "第8話をまとめる")}</>}
      {p.stage === "ending" && <><Picture name="library-ending" alt="言葉のカードと関係を示す画面を見て理解を深める司書" /><Librarian>同じ「はし」でも、文章を分けて数値にし、周りとの関係を計算すると、違う情報を作れるんですね</Librarian><ul><li>トークン化：文章をモデルが扱う単位に分ける</li><li>埋め込み：トークンを計算できる数値表現へ変える</li><li>Self-Attention：同じ文章内のトークン間の関係から情報を重み付きでまとめる</li><li>Transformer：Attentionだけでなく、位置情報や複数の層を組み合わせる</li></ul><p>Attention重みだけを意味や判断理由の完全な説明とはみなしません。この小さなデモは、学習済み言語モデルの能力を再現したものでもありません。</p><div className="episode-end-actions"><button className="primary" disabled={busy} onClick={onFinish}>ここで終える</button><button onClick={() => onMove("quiz")}>G検定の問題で確認する</button><button onClick={() => onMove("details")}>もっと詳しく学ぶ</button></div><aside className="next-episode"><span>次の物語</span><h2>第9話「生成AIは、どうやって文章を作るの？」</h2><p>同じ図書館で、次の言葉を確率から選び、文章が伸びていく仕組みを試します。</p><button className="primary" onClick={onNext}>第9話へ進む</button></aside></>}
      {p.stage === "details" && <><p>深掘りしなくても第8話は完了できます。計算例は現在選んでいる文章とトークンに連動します。</p>{languageDives.map((item) => <Dive key={item.id} item={item} p={p} change={onChange} />)}<h2>出典とシラバスとの対応</h2><ul>{languageSources.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗（オンライン）</a><p>{s.scope} · 確認日 {s.checkedAt}</p></li>)}</ul>{next("ending", "第8話のまとめへ戻る")}</>}
      {p.stage === "quiz" && <><p>第8話のオリジナル5問です。公式問題ではなく、回答せずに戻れます。</p><Quiz key={p.sessionId} index={p.questionIndex} attempts={attempts} sessionId={p.sessionId} onAnswer={onAnswer} onIndex={(questionIndex) => onChange({ questionIndex })} busy={busy} items={languageQuestions} relatedLabel="L010-K01〜K05：文脈・トークン化・Self-Attention・位置情報・Transformer" sourceLabel="本編と深掘り末尾のJDLA・Google・原論文" />{next("ending", "第8話のまとめへ戻る")}</>}
    </section>
    {index > 0 && <button className="evaluation-back" onClick={() => onMove(languageStages[index - 1])}>← 前の場面へ</button>}
  </div>;
}
