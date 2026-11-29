# 画像資産の棚卸し v1.0.1

publicを配信元として全件列挙。app/distの複製は別資産に数えない。48点のファイル、41件の埋め込み描画/カード。PNGの寸法は実ファイルのヘッダーから取得。使用場面はコンポーネントの参照と照合。

## PNG / WebP / SVGファイル

|ファイル/描画元|使用教材|場面|役割|画風|統一対象|差し替え|
|---|---|---|---|---|---|---|
|public/apple-touch-icon.png (180×180)|共通UI|アプリアイコン・インストール表示|アイコン的画像|UIベクター／ラスタ|共通UI（維持）|維持：共通UI|
|public/icon-192.png (192×192)|共通UI|アプリアイコン・インストール表示|アイコン的画像|UIベクター／ラスタ|共通UI（維持）|維持：共通UI|
|public/icon-512.png (512×512)|共通UI|アプリアイコン・インストール表示|アイコン的画像|UIベクター／ラスタ|共通UI（維持）|維持：共通UI|
|public/icon.svg (SVG)|共通UI|アプリアイコン・インストール表示|アイコン的画像|UIベクター／ラスタ|共通UI（維持）|維持：共通UI|
|public/illustrations/dl-box-feature.png (1536×1024)|CH0|カメラとへこみの観察|説明図（場面挿絵）|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l003/box-sprite.png (1312×1199)|L003/L006|Q/Wと照明実験の動的な箱|説明図の計算入力・部品|機能用ピクセル素材|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l003/boxes-arriving.png (1536×1024)|L003|15時に箱が到着|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l003/evaluation-trial.png (1536×1024)|L004|第2話の試運転・発見・比較・結末|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|A：旧SVG人物・設備を置換|
|public/illustrations/l003/packaging-stopped.png (1536×1024)|L003|包装機停止|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l003/shipping-complete.png (1536×1024)|L003|16時の集荷・結末|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|A：旧SVG人物・設備を置換|
|public/illustrations/l003/sorting-background.png (1536×1024)|L003|AI試運転・誤判定・再判定の背景|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l003/transport-records.png (1536×1024)|L003|搬送記録・箱の滞留|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|A：旧SVG人物・設備を置換|
|public/illustrations/l003/transport-routes.png (1536×1024)|L003|近道と遠回り|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|A：旧SVG人物・設備を置換|
|public/illustrations/l003/usual-shipping.png (1536×1024)|L003|いつもの出荷|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l005/fresh-boxes.png (1536×1024)|L005|新着の別の箱|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l005/practice-inspection.png (1536×1024)|L005|練習データの箱と記録|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l006/human-review.png (1254×1254)|L006|人へのAI判断と確認|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l006/lighting-adjustment.png (1536×1024)|L006|照明の改善|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l006/missed-boxes.png (1536×1024)|L006|暗い条件での見逃し|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l006/two-lines.png (1536×1024)|L006|明暗の2ライン|物語挿絵|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/l007/animal-photos.png (1774×887)|L007|検査済み猫犬の写真|比較図|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l007/cat-pixel-source.png (1254×1254)|L007|画素値・学習入力|説明図の計算入力・部品|機能用ピクセル素材|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l007/dl-applications.png (2172×724)|L007|画像認識等の応用|説明図（場面挿絵）|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l007/shelter-ending.png (1536×1024)|L007|施設の結末|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l007/shelter-welcome.png (1536×1024)|L007|動物保護施設の導入|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l007/varied-animals.png (2172×724)|L007|多様な猫犬|比較図|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l008/labelled-photos.png (1536×1024)|L008|答え付き写真|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l008/mistaken-cat.png (1536×1024)|L008|誤分類の発見|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l008/network-investigation.png (1536×1024)|L008|ネットワークを調べる|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l008/trained-review.png (1536×1024)|L008|学習後の振り返り|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l009/cat-16.png (16×16)|L009|畳み込み入力16×16猫|説明図の計算入力・部品|機能用ピクセル素材|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l009/dog-16.png (16×16)|L009|畳み込み入力16×16犬|説明図の計算入力・部品|機能用ピクセル素材|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l009/filter-investigation.png (1536×1024)|L009|フィルタを試す|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l009/image-lab-ending.png (1536×1024)|L009|画像ラボの結末|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l009/pattern-comparison.png (1672×941)|L009|模様の比較|比較図|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l009/shadowed-photo.png (1672×941)|L009|影のある写真|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l010/bridge-context.png (1672×941)|L010|橋の文脈|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l010/chopsticks-context.png (1672×941)|L010|箸の文脈|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l010/librarian-problem.png (1672×941)|L010|司書の困りごと|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l010/library-ending.png (1672×941)|L010|図書館の結末|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l010/library-intro.png (1672×941)|L010|図書館の導入|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l011/candidate-choices.png (1672×941)|L011|次の候補|説明図（場面挿絵）|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l011/fact-check-ending.png (1672×941)|L011|文章の正しさと結末|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l011/story-comparison.png (1672×941)|L011|生成結果の比較|比較図|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l011/story-preparation.png (1672×941)|L011|生成の導入|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/l011/token-generation.png (1672×941)|L011|1トークンずつ生成|物語挿絵|クリーム背景・緑/黄土のドット挿絵|同章内（簡易確認）|維持：同章の画風と整合|
|public/illustrations/ml-inspected-samples.png (1536×1024)|CH0|検査済み見本と別の判定対象|説明図（場面挿絵）|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|
|public/illustrations/rules-vs-examples.png (1536×1024)|CH0|ルールと多様な箱の対比|比較図|クリーム背景・緑/黄土のドット挿絵|工場シリーズ（重点確認）|維持：同章の画風と整合|

## 埋め込みSVG・canvas・画像風コンポーネント

|ファイル/描画元|使用教材|場面|役割|画風|統一対象|差し替え|
|---|---|---|---|---|---|---|
|src/components/ShippingArtwork.tsx|L003|3コマの時計・集荷札、AI試運転、Q/Wとレーン|説明図・計算連動部品|PNG背景＋SVG/HTMLラベル|対象：工場|維持：既存の計算連動|
|src/components/ShippingIllustration.tsx|L003/L004|搬送・経路・出荷・評価100箱|物語挿絵＋比較図|旧：丸い人物の平面SVG → 新：ドットPNG＋計算図|対象：工場|A：人物/背景を4枚のPNGへ置換、図は維持|
|src/components/Simulations.tsx|L003|最近傍の点群、K-means、報酬グリッド|説明図・比較図|SVG/HTML・意味のある色と数値|対象：UI色のみ|維持：実計算の機能図|
|src/components/BeginnerGuide.tsx|CH0|AI⊃機械学習⊃DL、層の模式図|説明図|HTML/CSSの入れ子・工程|対象：UI色のみ|維持：包含・模式図として必要|
|src/components/EvaluationEpisode.tsx|L004|A/B100箱、比較表、混同行列|比較図|HTMLグリッド・表|対象：UI色のみ|維持：判定データから生成|
|src/components/GeneralizationEpisode.tsx|L005|練習/新着8箱と成績|比較図|HTMLカード・状態ラベル|対象：UI色のみ|維持：実計算の結果|
|src/components/FairnessEpisode.tsx|L006|明暗の箱・観測特徴値・改善前後|比較図|PNG箱＋HTMLデータ表示|対象：工場|維持：計算と明暗状態|
|src/components/DeepLearningEpisode.tsx|L007|画素、層、ニューラルネットワーク|説明図|canvas/HTML・数値|対象：UI色のみ|維持：画素計算|
|src/components/TrainingEpisode.tsx|L008|ネットワーク・勾配・誤差の推移|説明図|SVG/HTML・数値|対象：UI色のみ|維持：実計算|
|src/components/CnnEpisode.tsx|L009|畳み込み・活性化・プーリング・特徴マップ|説明図・比較図|canvas/HTML・16×16入力|対象：UI色のみ|維持：画素値と結果|
|src/components/LanguageEpisode.tsx|L010|トークン・ベクトル・Attention・Transformer|説明図|SVG関係線＋HTML表|対象：UI色のみ|維持：関係の実計算|
|src/components/GenerativeEpisode.tsx|L011|次トークン候補・分布・生成比較|比較図|HTML棒・候補カード|対象：UI色のみ|維持：確率と生成結果|
|src/components/SyllabusCoverageMap.tsx|知識マップ55項目|対応度A/B/C/D、分野・根拠カード|説明図・アイコン的表示|CSSバッジ・数値・展開構造|対象：UI色のみ|維持：物語挿絵ではない|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-H01|そもそもAIとは何なのか？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-H02|AIにとって難しいことは何か？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-H03|答えを探すAIはどう考える？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-H04|知識をルールとして教える方法|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-H05|AIはなぜ学習する方向へ進んだ？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-E01|学習と評価のデータを分けるのはなぜ？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-E02|何回かに分けて確かめる方法|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-E03|覚えすぎを防ぐ方法|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-M01|平均と分散は何を表す？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-M02|確率はAIでどう使われる？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-M03|ベクトルと行列は何のために使う？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-M04|微分はなぜ学習に必要なのか？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-P01|まず何を解決したいのか？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-P02|AIに必要なデータを集める|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-P03|データを使える状態にする|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-P04|小さく試して効果を確かめる|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-P05|実際の現場で使う|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-P06|導入して終わりではない|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-L01|個人情報をAIで扱うときの注意|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-L02|AIと著作権はどう関係する？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-L03|AIの開発を外部へ依頼するとき|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-L04|AIサービスを利用するとき|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-G01|AIを責任を持って使うには？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-G02|プライバシーはなぜ重要？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-G03|安全性とセキュリティ|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-G04|AIが悪用される場合|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-G05|透明性と説明責任|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|
|src/data/supplement.ts → src/components/Supplement.tsx|CARD-G06|誰がAIを管理するのか？|説明図／比較図|HTML工程・対比・数式・表|対象：UI色のみ|維持：28枚は図解系カード|

※元の旧SVGは独立した画像ファイルではなくShippingIllustration.tsxの描画。未使用だった旧プロローグ/仕分け分岐も同ファイルの整理対象。学習の場面ID・データは変更しない。
