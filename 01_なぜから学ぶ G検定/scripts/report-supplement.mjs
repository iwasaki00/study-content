import { build } from "esbuild";
import { writeFile } from "node:fs/promises";
const result=await build({stdin:{contents:`
import {supplementCards,supplementUnits,supplementSources} from "./src/data/supplement";
import {coverage,previousCoverage,coverageCounts,syllabus} from "./src/data/syllabusCoverage";
export default {supplementCards,supplementUnits,supplementSources,coverage,previousCoverage,counts:coverageCounts(),syllabus};
`,resolveDir:process.cwd()},bundle:true,write:false,platform:"node",format:"esm"});
const {default:data}=await import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].text).toString("base64"));
const line=(value)=>String(value).replaceAll("|","／").replaceAll("\n"," ");
const table=(headers,rows)=>"|"+headers.join("|")+"|\n|"+headers.map(()=>"---").join("|")+"|\n"+rows.map(row=>"|"+row.map(line).join("|")+"|").join("\n")+"\n";
const topics=data.syllabus.domains.flatMap(d=>d.topics);
await writeFile("docs/SYLLABUS_COVERAGE_v0.4.0.md",
  "# シラバス対応表 v0.4.0\n\n確認日：2026-11-29。公式分類はシラバス2024第1.4版の10分野55項目を維持。\n\n"+
  "変更前 A12/B13/C30/D0 → 変更後 A"+data.counts.A+"/B"+data.counts.B+"/C"+data.counts.C+"/D"+data.counts.D+"。合計55。対応度は習得率・正答率・合格可能性ではありません。\n\n"+
  table(["ID","項目","変更前","変更後","根拠（カード/レッスン）","判定理由","残る不足"],topics.map(t=>{
    const item=data.coverage.find(c=>c.topicId===t.topicId),old=data.previousCoverage.find(c=>c.topicId===t.topicId);
    return [t.topicId,t.title,old.status,item.status,item.evidence.map(e=>e.lessonId+":"+e.locationId+" "+e.summary).join("／"),item.reviewNote,item.missingPoints.join("／")];
  }))+"\nAは中心概念を説明と例で学べる判定で、全キーワードの完全網羅ではありません。法・契約・ガイドラインの詳細や未照合部分はBに留めました。P2/P3の専門的範囲は追加せず未対応項目を表示し続けます。\n","utf8");
await writeFile("docs/CARD_CATALOG_v0.4.0.md",
  "# 補完カード・図解・資料一覧 v0.4.0\n\n"+
  table(["ユニット","カードID","タイトル","図解内容","既存接続先"],data.supplementCards.map(c=>[c.unit,c.id,c.title,c.diagram.join("／"),c.lessons.join("・")]))+
  "\n## 図解\n\n全28枚の図解は各カードのdiagramデータからHTMLで描画し、ローカルのアプリと同じ配信で提供します。新規PNG・外部画像通信はありません。人物絵は追加せず、既存のドット絵を維持します。探索木、データ分割、数理概念、工程、法律・契約の対比、ガバナンスの各担当を本文と並べて表示します。\n\n## 一次資料の確認\n\n"+
  table(["発行機関","資料","版・公開日","確認日","確認範囲","URL"],Object.values(data.supplementSources).map(s=>[s.agency,s.title,s.version,s.checkedAt,s.verification,s.url]))+
  "\n経産省の指定ページとPDFは403で直接本文を取得できませんでした。公式検索掲載で確認した版・公開日と、本文未照合を区別して画面にも表示します。個別の合法・違法や契約の有効性を断定する教材ではありません。\n","utf8");
console.log(data.counts);
