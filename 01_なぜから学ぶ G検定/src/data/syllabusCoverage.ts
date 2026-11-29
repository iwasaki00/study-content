import { supplementCoverage } from "./supplementCoverage";
export type CoverageStatus = "A" | "B" | "C" | "D";
export type CoveragePriority = "P1" | "P2" | "P3";
export type LessonRefId = "SUP" | "CH0" | "L003" | "L004" | "L005" | "L006" | "L007" | "L008" | "L009" | "L010" | "L011";
export interface SyllabusTopic { topicId: string; title: string }
export interface SyllabusDomain { domainId: string; title: string; topics: SyllabusTopic[] }
export interface CoverageEvidence { lessonId: LessonRefId; locationId: string; locationTitle: string; summary: string }
export interface TopicCoverage { topicId: string; status: CoverageStatus; learnedContent: string; lessonRefs: LessonRefId[]; evidence: CoverageEvidence[]; missingPoints: string[]; reviewNote: string; priority: CoveragePriority }

export const lessonCatalog: Record<LessonRefId, { title: string }> = {
  SUP: {title:"補完カード：知識の道具箱"},
  CH0: { title: "第0章 G検定とAIの全体像" }, L003: { title: "第1話 機械学習の3方式" },
  L004: { title: "第2話 モデル評価" }, L005: { title: "第3話 過学習と汎化" },
  L006: { title: "第4話 データの偏りと公平性" }, L007: { title: "第5話 ディープラーニングの全体像" },
  L008: { title: "第6話 ニューラルネットワークの学習" }, L009: { title: "第7話 CNN・画像認識" },
  L010: { title: "第8話 自然言語処理・Transformer" }, L011: { title: "第9話 生成AI・文章生成" },
};
const d = (domainId: string, title: string, names: string[]): SyllabusDomain => ({ domainId, title, topics: names.map((topic, index) => ({ topicId: `G-${domainId}-${String(index + 1).padStart(2, "0")}`, title: topic })) });
export const syllabus = {
  syllabusVersion: "G検定 試験出題範囲（シラバス2024）第1.4版", appliesFrom: "2024年11月試験（G2024#6）より適用",
  revisedAt: "2026-05-11", checkedAt: "2026-11-23", sourceUrl: "https://www.jdla.org/certificate/general/",
  pdfPageUrl: "https://www.jdla.org/download/g%E6%A4%9C%E5%AE%9A%E3%81%AE%E8%A9%A6%E9%A8%93%E5%87%BA%E9%A1%8C%E7%AF%84%E5%9B%B2-%EF%BC%88%E3%82%B7%E3%83%A9%E3%83%90%E3%82%B9%EF%BC%89g20246%EF%BD%9Ev1-4/",
  domains: [
    d("01", "人工知能とは", ["人工知能の定義", "人工知能分野で議論される問題"]),
    d("02", "人工知能をめぐる動向", ["探索・推論", "知識表現とエキスパートシステム", "機械学習", "ディープラーニング"]),
    d("03", "機械学習の概要", ["教師あり学習", "教師なし学習", "強化学習", "モデルの選択・評価"]),
    d("04", "ディープラーニングの概要", ["ニューラルネットワークとディープラーニング", "活性化関数", "誤差関数", "正則化", "誤差逆伝播法", "最適化手法"]),
    d("05", "ディープラーニングの要素技術", ["全結合層", "畳み込み層", "正規化層", "プーリング層", "スキップ結合", "回帰結合層", "Attention", "オートエンコーダ", "データ拡張"]),
    d("06", "ディープラーニングの応用例", ["画像認識", "自然言語処理", "音声処理", "深層強化学習", "データ生成", "転移学習・ファインチューニング", "マルチモーダル", "モデルの解釈性", "モデルの軽量化"]),
    d("07", "AIの社会実装に向けて", ["AIプロジェクトの進め方", "データの収集・加工・分析・学習"]),
    d("08", "AIに必要な数理・統計知識", ["AIに必要な数理・統計知識"]),
    d("09", "AIに関する法律と契約", ["個人情報保護法", "著作権法", "特許法", "不正競争防止法", "独占禁止法", "AI開発委託契約", "AIサービス提供契約"]),
    d("10", "AI倫理・AIガバナンス", ["国内外のガイドライン", "プライバシー", "公平性", "安全性とセキュリティ", "悪用", "透明性", "民主主義", "環境保護", "労働政策", "その他の重要な価値", "AIガバナンス"]),
  ],
};
const e = (lessonId: LessonRefId, locationId: string, locationTitle: string, summary: string): CoverageEvidence => ({ lessonId, locationId, locationTitle, summary });
const c = (topicId: string, status: "A" | "B", learnedContent: string, evidence: CoverageEvidence[], missingPoints: string[], reviewNote: string, priority: CoveragePriority): TopicCoverage => ({ topicId, status, learnedContent, evidence, lessonRefs: [...new Set(evidence.map((item) => item.lessonId))], missingPoints, reviewNote, priority });
const m = (topicId: string, missingPoints: string[], priority: CoveragePriority, reviewNote: string): TopicCoverage => ({ topicId, status: "C", learnedContent: "現在の第0章〜第9話では、この小項目を学べる説明を確認できません。", lessonRefs: [], evidence: [], missingPoints, reviewNote, priority });
export const coverage: TopicCoverage[] = [
  c("G-01-01", "B", "AIを広い技術の総称として捉え、機械学習・ディープラーニングとの包含関係を区別できます。", [e("CH0", "guide-ai", "AIって、何？", "AIの定義、ルールと学習、入れ子関係を説明。")], ["AIのレベル別整理", "強いAI・弱いAIなど"], "入口はあるが公式範囲の分類を網羅しないためB。", "P1"),
  m("G-01-02", ["フレーム問題、記号接地問題、身体性、シンギュラリティなど"], "P1", "人工知能分野固有の主要問題を整理する説明がないためC。"),
  m("G-02-01", ["探索木、幅優先・深さ優先探索、ゲーム木、推論"], "P1", "L003の経路比較は固定報酬の比較で、探索・推論教材ではないためC。"),
  m("G-02-02", ["知識表現、オントロジー、エキスパートシステム"], "P1", "知識を表す方法やエキスパートシステムの説明がないためC。"),
  c("G-02-03", "A", "規則との違い、データからパターンを得る考え方、代表的な3方式を学べます。", [e("CH0", "guide-ml", "機械学習って、何？", "規則と事例の違いを説明。"), e("L003", "L003-S02〜S04", "3つの学び方", "分類、K-means、報酬比較を実計算。")], ["発展史と代表的応用の体系的整理"], "説明・具体例・操作が揃い中心概念を学べるためA。", "P3"),
  c("G-02-04", "B", "機械学習の一種であること、層を重ねたネットワークと特徴表現を学べます。", [e("CH0", "guide-dl", "ディープラーニングって、何？", "包含関係と層を説明。"), e("L007", "intro〜uses", "ディープラーニングの全体像", "画素、層、推論、用途を説明。")], ["発展史と主要ブレークスルー", "代表モデルの俯瞰"], "仕組みは学べるが動向としての歴史整理が不足するためB。", "P1"),
  c("G-03-01", "A", "答え付き見本から新しい箱を判定する教師あり学習を最近傍分類で体験できます。", [e("L003", "L003-S01", "合格の箱が不良品レーンへ", "見本Wを追加し箱Qの判定が実計算で変化。")], ["回帰と分類の手法の広がり"], "説明・具体例・実計算があるためA。", "P3"),
  c("G-03-02", "A", "正解のない搬送記録から似たまとまりを見つける考え方をK-meansで体験できます。", [e("L003", "L003-S03", "仕分けた箱が届かない", "待ち時間と停止回数をK-meansで集約。")], ["次元削減や異常検知"], "説明・具体例・実計算があるためA。", "P3"),
  c("G-03-03", "B", "行動結果の点数で経路評価が変わる報酬の考え方を学べます。", [e("L003", "L003-S04", "速い近道と遠回り", "報酬を切り替え固定経路を実計算。")], ["方策・価値・環境", "試行錯誤による方策更新", "代表手法"], "概念デモで実際の学習ではないためB。", "P2"),
  c("G-03-04", "B", "正解率・再現率・混同行列、訓練用と評価用の分離、過学習と汎化を学べます。", [e("L004", "comparison〜ending", "仕分けA/Bの評価", "正解率、見逃し、再現率を集計。"), e("L005", "practice〜ending", "練習と新着の逆転", "訓練用と未見データを比較。")], ["交差検証", "ハイパーパラメータ探索", "情報量規準"], "評価は厚いがモデル選択の範囲が不足するためB。", "P1"),
  c("G-04-01", "A", "入力・隠れ層・出力、重み、層、学習と推論の違いを学べます。", [e("L007", "layers〜training", "層を通る情報", "画素から分類までを図解。"), e("L008", "features〜evaluation", "ネットワークの学習", "重み、損失、更新を実計算。")], ["多様な構造の比較"], "説明・図解・実計算が揃うためA。", "P3"),
  c("G-04-02", "A", "非線形変換の役割とReLU・シグモイドの例を学べます。", [e("L007", "L007-D03", "活性化関数", "層を重ねる際の役割を説明。"), e("L009", "L009-D04", "ReLU", "負値を0にする処理を説明。")], ["出力層での使い分け"], "定義・役割・具体例があるためA。", "P3"),
  c("G-04-03", "B", "予測と正解のずれを損失として数値化し、二乗誤差が減る様子を学べます。", [e("L008", "loss・L008-D01", "損失関数", "二乗誤差を各ステップで実計算。")], ["交差エントロピーなどの種類", "課題別の選択"], "一つの損失は深いが種類と選択が不足するためB。", "P2"),
  m("G-04-04", ["L1・L2正則化、ドロップアウト、早期終了", "過学習抑制との関係"], "P1", "L005は過学習を扱うが正則化手法の説明はないためC。"),
  c("G-04-05", "A", "出力側の誤差を前の重みへ伝え、連鎖律で勾配を求める考え方を学べます。", [e("L008", "update〜practice・L008-D03", "誤差逆伝播法", "勾配を計算しパラメータを更新。")], ["複雑な計算グラフ"], "説明と実計算があるためA。", "P3"),
  c("G-04-06", "B", "勾配降下法と学習率、更新回数による損失の変化を学べます。", [e("L008", "practice・L008-D02・D04", "勾配降下法と学習率", "1・10・50回の更新を実計算。")], ["SGD、Momentum、Adamなど"], "勾配降下法は学べるが代表手法が不足するためB。", "P2"),
  c("G-05-01", "B", "前の層の値を重み付きで結ぶ基本的な層のイメージを学べます。", [e("L007", "layers", "層と重み", "入力・隠れ層・出力を図解。"), e("L008", "features", "2入力モデル", "全結合に相当する簡易計算。")], ["全結合層の明示的定義", "パラメータ数と他層との比較"], "構造は体験できるが要素技術としての整理が薄いためB。", "P2"),
  c("G-05-02", "A", "小さなフィルタを動かし、積和から特徴マップを作る畳み込みを実計算できます。", [e("L009", "filters・L009-D01〜D03", "畳み込み", "3×3フィルタ、ストライド、パディング、チャネルを説明。")], ["代表CNNでの配置"], "定義・操作・実計算が揃うためA。", "P3"),
  m("G-05-03", ["バッチ正規化、レイヤー正規化の目的と違い"], "P2", "正規化層を扱う教材がないためC。"),
  c("G-05-04", "A", "小領域から最大値を選び、特徴マップを小さくする最大プーリングを実計算できます。", [e("L009", "pooling・L009-D04", "最大プーリング", "2×2の各領域を段階表示。")], ["平均プーリングなど"], "説明と実計算があるためA。", "P3"),
  m("G-05-05", ["残差学習、ResNet、勾配を伝えやすくする結合"], "P2", "スキップ結合を扱う教材がないためC。"),
  c("G-05-06", "B", "系列を順番に処理するRNNと長期依存を緩和するLSTMの概略を学べます。", [e("L010", "L010-D05", "RNN・LSTM・Transformer", "逐次処理とAttention中心構成を比較。")], ["回帰結合の内部計算", "勾配消失とゲート構造"], "比較用の短い説明に留まるためB。", "P2"),
  c("G-05-07", "A", "Q・K・V、内積、スケーリング、Softmax、重み付き和を実計算できます。", [e("L010", "attention・L010-D03・D04", "Attention", "Scaled Dot-Product Attentionを実計算。")], ["Multi-Head Attentionの実計算"], "説明・具体例・実計算があるためA。", "P3"),
  m("G-05-08", ["エンコーダ・デコーダによる圧縮と復元", "異常検知などの用途"], "P2", "オートエンコーダ教材がないためC。"),
  m("G-05-09", ["反転・回転・切り抜きなどのデータ拡張", "汎化との関係"], "P2", "写真の多様性は扱うがデータ拡張の説明はないためC。"),
  c("G-06-01", "A", "画素から局所特徴を抽出し、CNNで画像を分類する流れを学べます。", [e("L007", "photos〜uses", "写真を見分ける", "画素・特徴・推論・用途を説明。"), e("L009", "pixels〜cnn", "CNN画像ラボ", "畳み込みから分類まで操作。")], ["物体検出・セグメンテーション", "代表モデルの比較"], "中心的な処理を説明と操作で学べるためA。", "P2"),
  c("G-06-02", "B", "トークン化、埋め込み、RNN/LSTM/Transformer、Attentionを学べます。", [e("L010", "tokens〜ending", "言葉とAttention", "トークン・ベクトル・Attentionを実計算。")], ["解析・翻訳・検索などの体系", "代表モデル・評価指標"], "Transformer中心の体験はあるがNLP全体を網羅しないためB。", "P2"),
  m("G-06-03", ["音声認識・音声合成", "音声特徴量と代表モデル"], "P2", "音声処理教材がないためC。"),
  m("G-06-04", ["DQNなど深層強化学習", "通常の強化学習との関係"], "P2", "L003は固定経路の報酬比較で深層強化学習ではないためC。"),
  c("G-06-05", "A", "次トークン確率から文章を逐次生成し、Temperature・Top-k・Top-pの影響を実計算できます。", [e("L011", "candidates〜generation・L011-D01〜D04", "文章生成ラボ", "自己回帰生成とサンプリングを操作。")], ["GAN・VAE・拡散モデル", "画像など他の生成タスク"], "文章生成の中心概念は十分に学べるためA。", "P2"),
  m("G-06-06", ["事前学習済みモデルの転用", "転移学習とファインチューニング", "破滅的忘却"], "P2", "該当教材がないためC。"),
  m("G-06-07", ["複数モダリティを統合する考え方", "代表的応用"], "P2", "マルチモーダル教材がないためC。"),
  m("G-06-08", ["説明可能AI、局所・大域説明、可視化手法", "説明の限界"], "P2", "計算過程は表示するがモデル解釈手法の教材ではないためC。"),
  m("G-06-09", ["蒸留、量子化、枝刈り", "速度・容量・精度のトレードオフ"], "P3", "モデル軽量化教材がないためC。"),
  m("G-07-01", ["課題設定、PoC、評価、運用・監視までの工程", "費用・品質・体制"], "P1", "社会実装プロジェクトの進め方を体系化していないためC。"),
  c("G-07-02", "B", "訓練用と評価用の分離、データの偏り、利用時の分布変化を学べます。", [e("L005", "practice〜comparison", "練習用と新着", "学習・評価データを分離。"), e("L006", "investigation〜bias", "条件差と偏り", "収集条件と分布の違いを説明。")], ["ラベル付け・欠損処理・品質管理", "収集から運用までの工程"], "分割と偏りは厚いが全工程を網羅しないためB。", "P1"),
  c("G-08-01", "B", "距離、平均、割合、ベクトル、内積、Softmax、勾配を各デモで計算できます。", [e("L003", "L003-S02〜S04", "分類などの計算", "距離、重心、加重和を実計算。"), e("L008", "loss〜practice", "損失と勾配", "二乗誤差と勾配降下を実計算。"), e("L010", "attention", "ベクトルと確率", "内積とSoftmaxを実計算。")], ["確率・統計、線形代数、微分の体系", "記述統計と確率分布"], "計算例は多いが基礎として体系化されていないためB。", "P1"),
  m("G-09-01", ["個人情報・個人データ", "取得・利用・第三者提供"], "P1", "個人情報保護法の説明がないためC。"),
  m("G-09-02", ["著作物・著作者・権利制限", "AI学習・生成時の論点"], "P1", "生成AIの注意点はあるが著作権法の説明がないためC。"),
  m("G-09-03", ["発明、特許要件、AI成果物との関係"], "P2", "特許法の説明がないためC。"),
  m("G-09-04", ["営業秘密、限定提供データ、不正取得・利用"], "P2", "不正競争防止法の説明がないためC。"),
  m("G-09-05", ["競争制限、データ・プラットフォームの論点"], "P2", "独占禁止法の説明がないためC。"),
  m("G-09-06", ["成果物・データ・知財・責任の契約整理"], "P1", "AI開発委託契約の説明がないためC。"),
  m("G-09-07", ["サービス水準、データ、責任・免責の契約整理"], "P1", "AIサービス提供契約の説明がないためC。"),
  m("G-10-01", ["国内外のAI原則・ガイドライン", "共通点と最新情報の確認"], "P1", "公式リンクはあるがガイドラインの説明はないためC。"),
  m("G-10-02", ["AIと個人データ", "プライバシー保護の設計"], "P1", "プライバシーを学ぶ説明がないためC。"),
  c("G-10-03", "A", "データの偏りによる人への不利益、公平性の複数の考え方、人による確認を学べます。", [e("L006", "fairness・fair", "AIの公平性", "採用AIの例で技術的差と社会的公平性を区別。")], ["公平性指標間のトレードオフ"], "説明・具体例・注意点があるためA。", "P2"),
  c("G-10-04", "B", "重要判断での人の監督、条件別評価、継続監視、生成結果の確認を学べます。", [e("L006", "ending・human", "人間の確認と運用", "環境変化の監視を説明。"), e("L011", "ending・L011-D05", "生成結果の確認", "ハルシネーションと人の確認を説明。")], ["敵対的攻撃、情報セキュリティ、堅牢性、フェイルセーフ"], "安全運用の一部はあるがセキュリティが不足するためB。", "P1"),
  m("G-10-05", ["偽情報、なりすまし、監視・攻撃などの悪用", "防止と対応"], "P1", "誤出力は扱うが意図的悪用の教材ではないためC。"),
  m("G-10-06", ["説明責任、追跡可能性、情報開示", "透明性とのバランス"], "P1", "計算可視化はあるが倫理上の透明性の説明はないためC。"),
  m("G-10-07", ["情報空間、選挙、世論形成への影響"], "P2", "民主主義への影響の説明がないためC。"),
  m("G-10-08", ["資源消費、環境負荷の把握と低減"], "P2", "環境保護の説明がないためC。"),
  m("G-10-09", ["雇用・仕事の変化、労働者への影響、リスキリング"], "P2", "労働政策の説明がないためC。"),
  m("G-10-10", ["人間の尊厳、自律、包摂性などの価値"], "P2", "重要な価値を体系化していないためC。"),
  c("G-10-11", "B", "条件別性能の確認、人の監督、導入後の監視という運用上の考え方を学べます。", [e("L006", "bias〜ending", "条件別評価と人の監督", "データ・環境・集団ごとの確認を説明。")], ["組織体制、リスク管理、監査、文書化", "ガバナンス枠組み"], "実務の一部は扱うが体系が不足するためB。", "P1"),
];
export const statusMeta: Record<CoverageStatus, { label: string }> = { A: { label: "対応済み" }, B: { label: "一部対応" }, C: { label: "未対応" }, D: { label: "要確認" } };
export function coverageCounts(items: TopicCoverage[] = coverage) { return items.reduce((result, item) => ({ ...result, [item.status]: result[item.status] + 1 }), { A: 0, B: 0, C: 0, D: 0 } as Record<CoverageStatus, number>); }
export function coverageFor(topicId: string) { return coverage.find((item) => item.topicId === topicId)!; }

export function validateCoverage() {
  const ids = syllabus.domains.flatMap((domain) => domain.topics.map((topic) => topic.topicId));
  if (syllabus.domains.length !== 10 || ids.length !== 55 ||
      new Set(ids).size !== ids.length || coverage.length !== ids.length ||
      new Set(coverage.map((item) => item.topicId)).size !== ids.length ||
      coverage.some((item) => !ids.includes(item.topicId) || !statusMeta[item.status] || !item.reviewNote ||
        item.lessonRefs.some((id) => !lessonCatalog[id]) ||
        (["A", "B"].includes(item.status) && !item.evidence.length))) {
    throw new Error("シラバス対応表の整合性が不正です。");
  }
}
export const previousCoverage = structuredClone(coverage);
for (const item of coverage) {
  const update = supplementCoverage[item.topicId];
  if (!update) continue;
  const ids=update.cards.map((id)=>"CARD-"+id);
  item.status=update.status;
  item.lessonRefs=[...new Set([...item.lessonRefs,"SUP" as const])];
  item.evidence.push(...ids.map((id)=>({lessonId:"SUP" as const,locationId:id,locationTitle:id,summary:update.reason})));
  item.learnedContent = "補完カード："+update.reason;
  item.reviewNote=update.reason+" 残る不足を踏まえて"+update.status+"と判定。";
  item.missingPoints=update.missing;
}
validateCoverage();
