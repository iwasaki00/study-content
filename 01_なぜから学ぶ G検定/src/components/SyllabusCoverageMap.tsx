import { useMemo, useState } from "react";
import { KnowledgeMap } from "./Learning";
import {
  coverageCounts,
  coverageFor,
  statusMeta,
  syllabus,
  type CoverageStatus,
  type LessonRefId,
} from "../data/syllabusCoverage";

export type LessonLearningStatus = "未記録" | "未学習" | "学習中" | "学習済み";
export function SyllabusCoverageMap({
  lessonStatuses,
  onLesson,
  onCard,
}: {
  lessonStatuses: Record<LessonRefId, LessonLearningStatus>;
  onLesson: (id: LessonRefId) => void;
  onCard?: (id: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "gaps">("all");
  const [sort, setSort] = useState<"official" | "gaps-first" | "covered-first">("official");
  const counts = coverageCounts();
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  const domains = useMemo(() => {
    const rank: Record<CoverageStatus, number> = { A: 0, B: 1, C: 2, D: 3 };
    const rows = syllabus.domains.map((domain) => {
      const topics = domain.topics
        .filter((topic) => filter === "all" || ["C", "D"].includes(coverageFor(topic.topicId).status))
        .sort((a, b) => {
          if (sort === "official") return a.topicId.localeCompare(b.topicId);
          const delta = rank[coverageFor(a.topicId).status] - rank[coverageFor(b.topicId).status];
          return (sort === "gaps-first" ? -delta : delta) || a.topicId.localeCompare(b.topicId);
        });
      const domainCounts = coverageCounts(domain.topics.map((topic) => coverageFor(topic.topicId)));
      return { ...domain, topics, domainCounts };
    });
    return rows.filter((domain) => domain.topics.length > 0).sort((a, b) => {
      if (sort === "official") return a.domainId.localeCompare(b.domainId);
      const delta = sort === "gaps-first"
        ? (b.domainCounts.C + b.domainCounts.D) - (a.domainCounts.C + a.domainCounts.D)
        : b.domainCounts.A - a.domainCounts.A;
      return delta || a.domainId.localeCompare(b.domainId);
    });
  }, [filter, sort]);

  return (
    <div className="syllabus-map">
      <header className="syllabus-map__header">
        <span className="eyebrow">SYLLABUS COVERAGE MAP</span>
        <h2>G検定 学習マップ</h2>
        <p>G検定の出題範囲と、このアプリで学べる内容を確認できます。</p>
        <div className="syllabus-meta">
          <strong>{syllabus.syllabusVersion}</strong>
          <span>{syllabus.appliesFrom}</span>
          <span>公式情報の確認日：{syllabus.checkedAt}</span>
        </div>
      </header>

      <section aria-labelledby="coverage-summary">
        <h3 id="coverage-summary">教材の対応状況</h3>
        <p className="muted">教材内容の棚卸しです。試験の正答率、合格可能性、あなたの習得率ではありません。</p>
        <div className="coverage-stats" aria-label={"公式シラバス" + total + "項目の対応状況"}>
          <article><span>公式シラバス</span><strong>{total}<small>項目</small></strong></article>
          {(["A", "B", "C", "D"] as CoverageStatus[]).map((status) => (
            <article className={"coverage-stat status-" + status.toLowerCase()} key={status}>
              <span>{status}：{statusMeta[status].label}</span><strong>{counts[status]}<small>項目</small></strong>
            </article>
          ))}
        </div>
        <div className="coverage-bar" aria-hidden="true">
          {(["A", "B", "C", "D"] as CoverageStatus[]).map((status) => (
            <span key={status} className={"status-" + status.toLowerCase()} style={{ flexGrow: counts[status] }} />
          ))}
        </div>
      </section>

      <section className="coverage-controls" aria-label="表示設定">
        <div className="coverage-control">
          <label htmlFor="coverage-filter">表示</label>
          <select id="coverage-filter" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
            <option value="all">全55項目</option>
            <option value="gaps">未対応・要確認のみ</option>
          </select>
        </div>
        <div className="coverage-control">
          <label htmlFor="coverage-sort">並び順</label>
          <select id="coverage-sort" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="official">公式シラバス順</option>
            <option value="gaps-first">未対応が多い順</option>
            <option value="covered-first">対応済みが多い順</option>
          </select>
        </div>
      </section>

      <div className="syllabus-domains">
        {domains.map((domain, domainIndex) => (
          <details className="syllabus-domain" key={domain.domainId} open={domainIndex === 0}>
            <summary>
              <span><b>{domain.domainId}</b> {domain.title}</span>
              <small>A {domain.domainCounts.A} / B {domain.domainCounts.B} / C {domain.domainCounts.C} / D {domain.domainCounts.D}</small>
            </summary>
            <div className="syllabus-topics">
              {domain.topics.map((topic) => {
                const item = coverageFor(topic.topicId);
                return (
                  <details className="syllabus-topic" key={topic.topicId}>
                    <summary>
                      <span>{topic.title}</span>
                      <span className={"coverage-badge status-" + item.status.toLowerCase()}>{item.status}：{statusMeta[item.status].label}</span>
                    </summary>
                    <div className="topic-detail">
                      <p><strong>学べる内容</strong><br />{item.learnedContent}</p>
                      <p><strong>判定理由</strong><br />{item.reviewNote}</p>
                      {item.evidence.length > 0 && (
                        <div>
                          <strong>確認した根拠</strong>
                          <ul>{item.evidence.map((proof) => (
                            <li key={proof.lessonId + proof.locationId}>
                              <b>{proof.lessonId} · {proof.locationTitle}</b>（{proof.locationId}）<br />{proof.summary}
                            </li>
                          ))}</ul>
                        </div>
                      )}
                      <div>
                        <strong>不足している内容</strong>
                        <ul>{item.missingPoints.map((point) => <li key={point}>{point}</li>)}</ul>
                      </div>
                      <p className="personal-status">
                        <strong>個人の学習状況</strong><br />
                        個別項目の学習状況は未記録です。
                        {item.lessonRefs.length > 0 && <> 関連レッスンの状態：{item.lessonRefs.map((id) => `${id} ${lessonStatuses[id]}`).join("／")}</>}
                      </p>
                      {onCard && item.evidence.filter((proof)=>proof.lessonId==="SUP").map((proof)=>
                        <button key={proof.locationId} onClick={()=>onCard(proof.locationId)}>{proof.locationId}の補完カードを開く</button>)}
                      {item.lessonRefs.length > 0 && (
                        <div className="topic-actions">
                          {item.lessonRefs.filter((id)=>id!=="SUP").map((id) => (
                            <button key={id} onClick={() => onLesson(id)}>
                              {id === "CH0" ? "第0章を開く" : `${id}で学ぶ`}
                            </button>
                          ))}
                          <small>レッスンの開始・再開画面を開きます。該当箇所は上の根拠欄で確認できます。</small>
                        </div>
                      )}
                      <p className="official-links">
                        <a href={syllabus.sourceUrl} target="_blank" rel="noreferrer">JDLA公式 G検定情報 ↗</a>
                        <a href={syllabus.pdfPageUrl} target="_blank" rel="noreferrer">公式シラバス第1.4版 ↗</a>
                      </p>
                    </div>
                  </details>
                );
              })}
            </div>
          </details>
        ))}
      </div>
      {filter === "gaps" && domains.length === 0 && <p role="status">該当する項目はありません。</p>}

      <details className="legacy-concept-map">
        <summary>既存の概念マップを見る</summary>
        <p className="muted">学習済みの概念同士のつながりを確認できます。</p>
        <KnowledgeMap />
      </details>
    </div>
  );
}
