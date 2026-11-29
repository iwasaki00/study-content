import type { LanguageProgress, Question } from "../types";
import type { AttentionToken, Vector2 } from "../engine/attention";

export const languageStages = [
  "intro", "contexts", "tokens", "embeddings", "attention", "transformer", "ending",
] as const;
export const allLanguageStages: LanguageProgress["stage"][] = [
  ...languageStages, "quiz", "details",
];
export const languageTitles: Record<LanguageProgress["stage"], string> = {
  intro: "新しい司書AIに、言葉を教える",
  contexts: "同じ「はし」なのに、意味が違う",
  tokens: "文章を小さな単位に分ける",
  embeddings: "言葉を計算できる数値にする",
  attention: "周りの言葉との関係を計算する",
  transformer: "Transformerの流れを見てみる",
  ending: "言葉は、周りとの関係から扱われる",
  quiz: "第8話の任意演習",
  details: "第8話をもう少し詳しく",
};
const vectors: Record<string, Vector2> = {
  はし: [1, 1], を: [0, 0], で: [0, 0], 渡って: [2, 0], 川: [2, 0], 越える: [2, 0],
  うどん: [0, 2], 食べる: [0, 2],
};
const token = (id: string, text: string, position: number, start: number, end: number): AttentionToken => ({
  id, text, position, start, end, vector: vectors[text],
});
export const languageSentences = {
  A: {
    label: "文章A", text: "はしを渡って川を越える", meaning: "橋（川を渡るためのもの）",
    image: "bridge-context", alt: "川に架かる橋を歩いて渡る人",
    tokens: [token("A-0", "はし", 0, 0, 2), token("A-1", "を", 1, 2, 3), token("A-2", "渡って", 2, 3, 6), token("A-3", "川", 3, 6, 7), token("A-4", "を", 4, 7, 8), token("A-5", "越える", 5, 8, 11)],
  },
  B: {
    label: "文章B", text: "はしでうどんを食べる", meaning: "箸（食べるための道具）",
    image: "chopsticks-context", alt: "箸を使ってうどんを食べる人",
    tokens: [token("B-0", "はし", 0, 0, 2), token("B-1", "で", 1, 2, 3), token("B-2", "うどん", 2, 3, 6), token("B-3", "を", 3, 6, 7), token("B-4", "食べる", 4, 7, 10)],
  },
} as const;
export const transformerFlow = [
  ["文章を入力", "文字列を受け取ります。"],
  ["トークン化", "文章を処理する単位に分けます。"],
  ["埋め込み＋位置情報", "数値表現に、並び順の情報を加えます。"],
  ["Self-Attention", "各トークンと周囲の関係を重み付きで計算します。"],
  ["フィードフォワード等", "各位置の情報をさらに変換します。実際は正規化や残差接続なども使われます。"],
  ["目的に応じた出力", "分類や生成など、学習した目的に応じて出力します。"],
] as const;
export const languageSources = [
  { id: "L010-S01", title: "JDLA G検定・公式シラバス", url: "https://www.jdla.org/certificate/general/", scope: "自然言語処理、Attention、Transformer", checkedAt: "2026-11-22" },
  { id: "L010-S02", title: "Google ML Crash Course · Transformers", url: "https://developers.google.com/machine-learning/crash-course/llm/transformers", scope: "Self-AttentionとTransformerの概要", checkedAt: "2026-11-22" },
  { id: "L010-S03", title: "Vaswani et al. (2017) Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762", scope: "Scaled Dot-Product AttentionとTransformer", checkedAt: "2026-11-22" },
  { id: "L010-S04", title: "The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/", scope: "Transformerの補助的な図解", checkedAt: "2026-11-22" },
];
export const languageDives = [
  { id: "L010-D01", title: "自然言語処理とトークン化", easy: "コンピューターが文章を扱えるよう、まず処理の単位へ分けます。", example: "今回は『はし』『を』『渡って』のように手動で区切りました。", detail: "実際の方式には形態素やサブワードなどがあり、同じ文章でも方式により区切り方が変わります。文字を分けただけで意味を理解したことにはなりません。", terms: "自然言語処理・トークン・サブワード", sources: ["L010-S01", "L010-S02"] },
  { id: "L010-D02", title: "埋め込み表現とは？", easy: "トークンを計算に使える数値の並びへ変換します。", example: "このデモでは『はし』を[1, 1]と手で決めました。", detail: "実際のモデルでは高次元の埋め込みを学習します。近さに情報が表れることはありますが、各軸が必ず人間の決めた意味を担当するとは限りません。", terms: "埋め込み・ベクトル・分散表現", sources: ["L010-S02"] },
  { id: "L010-D03", title: "Q・K・VとSoftmax", easy: "注目する側Qと比べられる側Kのスコアを作り、重みにしてVを足します。", example: "下には現在選んだ文章・トークンの実計算を表示します。", detail: "このデモはWq・Wk・Wvを単位行列に固定し、score=(Q·K)/√2、安定なSoftmax、重み付き和の順に計算します。実際のモデルでは行列を学習し、複数ヘッドなどを使います。", terms: "Query・Key・Value・Softmax・Scaled Dot-Product Attention", sources: ["L010-S03"] },
  { id: "L010-D04", title: "位置情報とマスク", easy: "同じ単語でも並び順が違えば文が変わるため、位置の情報が必要です。", example: "『犬が猫を追う』と『猫が犬を追う』は、同じ語でも役割が違います。", detail: "エンコーダー型では前後を参照する双方向Attentionが使われる構成があります。自己回帰デコーダー型では未来のトークンを参照しない因果マスクを使います。このデモの計算には位置情報もマスクも入れていません。", terms: "位置エンコーディング・双方向・因果マスク", sources: ["L010-S02", "L010-S03"] },
  { id: "L010-D05", title: "RNN・LSTM・Transformerの違い", easy: "文章の順序や離れた関係を扱う方法には複数の設計があります。", example: "RNN/LSTMは順番に状態を受け渡し、TransformerはAttentionを中心に関係を計算します。", detail: "LSTMはRNNの長期依存などの課題を緩和する仕組みです。Transformerは並列化しやすい一方、計算量やデータなど別の課題があります。RNNやLSTMが常に不要・劣るという意味ではありません。", terms: "RNN・LSTM・Transformer", sources: ["L010-S01", "L010-S03"] },
] as const;
const raw = [
  ["同じ『はし』でも文章AとBで人が異なる意味に読める主な手がかりは？", 1, ["文字の色", "周りの言葉と文脈", "文字数だけ", "必ず最初の文字"], ["色は今回の意味を決める手がかりではありません。", "『川・渡る』と『うどん・食べる』という周りの言葉が手がかりです。", "文字数が同じでも意味は変わります。", "最初の文字だけでは橋と箸を区別できません。"], "『はし』の前後にある言葉を比べます。"],
  ["トークン化について適切なのは？", 2, ["意味を完全に理解する処理", "必ず単語だけに分ける処理", "文章をモデルが扱う単位に分ける処理", "正解文を作る処理"], ["分けただけで意味を完全に理解したとはいえません。", "サブワードや文字など方式は複数あります。", "今回も文章を複数の処理単位へ分けました。", "正解文を作る処理ではありません。"], "まず計算で扱う単位を作ります。"],
  ["今回のSelf-Attentionデモで実際に計算したものは？", 0, ["QとKの類似度から重みを作りVを足す", "辞書から橋か箸の正解を直接読む", "Attentionの重みを人間の理由と断定する", "画像の画素を畳み込む"], ["固定ベクトルからScaled Dot-Product Attentionを計算しました。", "辞書の正解を直接返す処理ではありません。", "重みは計算上の関係で、完全な説明とは限りません。", "畳み込みは前話の画像処理です。"], "Q・K・V、Softmax、重み付き和。"],
  ["位置情報が必要になる理由として適切なのは？", 3, ["文字を必ず画像にするため", "すべての語を同じ位置にするため", "Attentionを0にするため", "同じ語の集合でも並び順で意味が変わるため"], ["画像化のためではありません。", "位置を区別するために使います。", "Attentionを0にする仕組みではありません。", "『犬が猫を追う』と語順を変えた文は役割が変わります。"], "語の種類だけでなく順番も文章の情報です。"],
  ["Transformerについて適切なのは？", 1, ["Self-Attentionだけで必ず完成する", "Attentionに加えて位置情報や各種層を組み合わせる", "必ずRNNより正確である", "Attentionの重みが判断理由を完全に表す"], ["実際には位置情報、FFN、正規化、残差接続なども組み合わせます。", "今回の流れ図はそれらを含む構成の概要です。", "用途や条件によって異なり、常に優れるとはいえません。", "重みだけを完全な理由とは断定できません。"], "デモに含めなかった構成要素も確認します。"],
] as const;
export const languageQuestions: Question[] = raw.map((q, i) => ({
  id: `L010-Q${i + 1}`, version: 1, text: q[0], answer: q[1],
  options: q[2].map((text, j) => ({ text, explanation: q[3][j] })), clue: q[4],
  conceptIds: [`L010-K0${i + 1}`], sourceIds: [i < 2 ? "L010-S02" : "L010-S03"],
}));
