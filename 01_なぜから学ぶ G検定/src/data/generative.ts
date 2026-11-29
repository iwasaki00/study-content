import type { GenerativeProgress, Question } from "../types";

export const generativeStages = [
  "intro", "candidates", "generation", "temperature", "sampling", "comparison", "ending",
] as const;
export const allGenerativeStages: GenerativeProgress["stage"][] = [
  ...generativeStages, "quiz", "details",
];
export const generativeTitles: Record<GenerativeProgress["stage"], string> = {
  intro: "物語を書いてくれるAI？",
  candidates: "次の言葉は1つじゃない",
  generation: "1トークンずつ文章を作る",
  temperature: "Temperatureで選ばれやすさを変える",
  sampling: "Top-kとTop-pで候補を絞る",
  comparison: "同じ書き出しで比べる",
  ending: "生成AIは何でも正しい？",
  quiz: "第9話の任意演習",
  details: "第9話をもう少し詳しく",
};
export const generativeSources = [
  { id: "L011-S01", title: "JDLA G検定・公式シラバス", url: "https://www.jdla.org/certificate/general/", scope: "生成AI・言語モデル・社会的な注意点", checkedAt: "2026-11-22" },
  { id: "L011-S02", title: "Google ML Crash Course · Introduction to LLMs", url: "https://developers.google.com/machine-learning/crash-course/llm", scope: "言語モデル、トークン、次トークン確率、LLMの課題", checkedAt: "2026-11-22" },
  { id: "L011-S03", title: "Google Cloud · Generative AI glossary", url: "https://docs.cloud.google.com/docs/ai-ml/generative-ai/glossary", scope: "生成AI、ハルシネーションなどの用語", checkedAt: "2026-11-22" },
];
export const generativeDives = [
  { id: "L011-D01", title: "自己回帰と言語モデルとは？", easy: "すでにあるトークンを手がかりに次を予測し、追加した結果をまた次の予測に使います。", example: "『図書館の奥で』の次に『猫が』を選ぶと、その次は猫に続きやすい候補へ切り替わります。", diagram: "入力済み → 次を予測 → 1つ追加 → もう一度予測", detail: "自己回帰型の生成では、生成済みの系列に条件付けて次トークンの確率分布を求めます。通常のTransformerデコーダーでは未来位置を先に見ないようCausal Maskを使います。この教材は手作業の確率表であり、TransformerもCausal Maskも実装していません。", terms: "言語モデル・自己回帰・次トークン予測・Causal Mask", sources: ["L011-S02"] },
  { id: "L011-D02", title: "次トークン予測とSoftmaxとは？", easy: "複数候補のスコアを、合計1の確率として比べられる形にします。", example: "最初の候補は猫が0.55、時計が0.30、足音が0.15です。", diagram: "候補のスコア → Softmax → 合計1の確率", detail: "実際の言語モデルは語彙の各候補にロジットを出し、Softmaxで分布にします。本編の値は人が直接設定した確率で、学習済みモデルのロジットではありません。", terms: "ロジット・Softmax・確率分布", sources: ["L011-S02"] },
  { id: "L011-D03", title: "Temperatureは確率をどう変える？", easy: "低くすると高い候補へ集中し、高くすると分布が平らに近づきます。", example: "55/30/15%はT=0.5で上位へ集中し、T=2で差が小さくなります。", diagram: "低温：集中 ← T=1 → 高温：平坦化", detail: "本編はq_i ∝ exp(log(p_i)/T)を最大値を引いて安定に計算します。T=0だけは最大候補を選ぶ教材上のGreedyモードです。高温が高品質を保証せず、一般の生成AIでT=0が完全再現性を保証するとも限りません。", terms: "Temperature・確率分布・数値安定性", sources: ["L011-S02"] },
  { id: "L011-D04", title: "Top-k・Top-p・Greedy Decodingとは？", easy: "Top-kは個数、Top-pは累積確率で抽選候補を絞ります。Greedyは最大候補を選びます。", example: "55/30/15%でTop-k=2なら上位2個。Top-p=0.8なら55+30=85%まで残します。", diagram: "Temperature → Top-k → 再正規化 → Top-p → 再正規化 → 抽選", detail: "この教材は処理順を固定していますが、実サービスでは方式・順序・既定値が異なる場合があります。候補を除外した後は残りを合計1へ正規化します。", terms: "Top-k・Top-p（nucleus sampling）・Greedy Decoding", sources: ["L011-S02"] },
  { id: "L011-D05", title: "ハルシネーションはなぜ問題になる？", easy: "自然な文章でも、事実と違う内容をもっともらしく書くことがあります。", example: "物語の創作なら意外さを楽しめますが、医療・法律・歴史の質問では資料確認が必要です。", diagram: "自然な出力 ≠ 事実確認済み → 信頼できる資料と人の確認", detail: "次トークンのもっともらしさを予測することと、外部世界の事実を検証することは別です。出力には誤情報、偏り、不適切な内容が含まれる可能性があります。重要判断では出典確認や人の監督を含む運用が必要です。", terms: "ハルシネーション・グラウンディング・人間中心のAI", sources: ["L011-S01", "L011-S03"] },
] as const;
const raw = [
  ["自己回帰的な文章生成の説明として適切なのは？", 1, ["文章全体を必ず一度に完成させる", "生成済みのトークンを使って次を予測し、順に追加する", "辞書の文章を必ずそのまま返す", "事実確認を終えてから確率を作る"], ["この教材では1トークンずつ追加しました。", "追加した結果が次の候補を変える流れを体験しました。", "限定確率表から抽選しており、完成文の検索ではありません。", "次トークン予測と事実確認は別です。"], "生成済みの続きを、また次の入力として使います。"],
  ["Temperatureを下げたときの一般的な傾向は？", 0, ["高い確率の候補へ集中しやすい", "すべての候補が必ず同率になる", "候補数が必ず1個になる", "文章の事実性が保証される"], ["本編のバーでも上位候補の比率が増えました。", "高くすると平らに近づく傾向があります。", "候補数を直接制限するのはTop-kなどです。", "確率の形と事実性は別問題です。"], "分布の差を強めるか弱めるかを考えます。"],
  ["Top-k=2が行うことは？", 2, ["累積確率が2になるまで残す", "確率をすべて2倍する", "確率上位2候補を残し、残りを除外する", "2トークンで必ず生成を終了する"], ["累積確率を使うのはTop-pです。", "確率の倍率指定ではありません。", "残した候補は再正規化して抽選します。", "文章長ではなく各ステップの候補数です。"], "kは残す上位候補の個数です。"],
  ["55%、30%、15%にTop-p=0.8を適用する説明として適切なのは？", 3, ["55%だけを残す", "15%だけを残す", "必ず3候補を残す", "55%では0.8未満なので30%も加え、上位2候補を残す"], ["0.55は0.8へ届きません。", "高い順に累積します。", "累積が基準へ届いたところで止めます。", "0.55+0.30=0.85となるため、そこで条件を満たします。"], "高い順の累積確率を確認します。"],
  ["生成AIの出力を扱う姿勢として適切なのは？", 1, ["自然な文章なら必ず事実である", "重要情報は信頼できる資料で確認する", "Temperatureを0にすれば誤情報はなくなる", "AIだけに重要判断を必ず任せる"], ["自然さと事実性は別です。", "ハルシネーションや偏りを考え、資料と人で確認します。", "決定的な選択でも事実性は保証されません。", "影響の大きい用途では人の確認を含む運用が重要です。"], "次トークンの自然さと、事実確認を分けます。"],
] as const;
export const generativeQuestions: Question[] = raw.map((item, index) => ({
  id: `L011-Q${index + 1}`,
  version: 1,
  text: item[0],
  answer: item[1],
  options: item[2].map((text, option) => ({ text, explanation: item[3][option] })),
  clue: item[4],
  conceptIds: [`L011-K0${index + 1}`],
  sourceIds: [index === 4 ? "L011-S03" : "L011-S02"],
}));
