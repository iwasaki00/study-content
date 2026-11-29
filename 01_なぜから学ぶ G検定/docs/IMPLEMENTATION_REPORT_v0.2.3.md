# v0.2.3 — 第8話 L010 実装報告

## 1. 実装バージョン

v0.2.3「LANGUAGE & ATTENTION LAB」。教材IDは未使用のL010を採用した。

## 2. 変更ファイルと学習の入口・終点

主な新規ファイル：

- UI・データ・計算：`src/components/LanguageEpisode.tsx`、`src/data/language.ts`、`src/engine/attention.ts`
- テスト：`src/engine/attention.test.ts`、`src/engine/language.test.ts`、`tests/language.spec.ts`
- 画像：`public/illustrations/l010/*.png`（5点）
- 証跡：本報告、`ASSETS_v0.2.3.md`、`QA_v0.2.3.md`、計算JSON、画像指示JSON、`screenshots/v0.2.3/`

主な変更ファイル：

- `src/App.tsx`、`src/types.ts`、`src/engine/learning.ts`：L010導線・保存・検証・統合
- `src/components/CnnEpisode.tsx`、`src/components/BeginnerGuide.tsx`：第7話／第0章からの入口
- `src/style.css`：L010のレスポンシブ表示
- `package.json`、`package-lock.json`、`README.md`：v0.2.3表記と説明
- `app/`：メニュー版ビルド成果物、L010ローカル資産、Service Worker

コース一覧または第7話の結末から第8話を明示的に開く。図書館で同じ「はし」を含む2文を見るところから始め、トークン化、固定ベクトル、実計算Self-Attention、Transformer全体像を順に体験し、司書の振り返りで終わる。問題演習と深掘りは任意で、本編7場面だけで完了できる。

## 3. 操作手順

1. 「第8話を始める」→「どんな言葉？」。
2. 「はしを渡って川を越える」と「はしでうどんを食べる」を切り替え、橋／箸の人間の読みを絵で比べる。
3. 「文章を分けてみる」でトークンを押し、原文の該当範囲と位置IDを確認する。
4. 「言葉を数値にする」で固定の2次元ベクトルを確認する。全数値は任意で開く。
5. 「周りとの関係を計算する」で文章とQueryトークンを切り替え、線・数値一覧・出力を比べる。Q/K/VとSoftmaxは任意で開く。
6. 「Transformer全体を見る」で6段階と位置情報の必要性、今回含めない処理を確認する。
7. 「第8話をまとめる」→「ここで終える」。必要なら演習5問または深掘り5項目を開く。

## 4. 教材の計算方式

2次元ベクトルと単位行列Wq/Wk/Wvを使い、各トークンについて `Q·K/√2`、安定化Softmax、`Σ(weight×V)` をTypeScriptで実計算する。表示用の答えを文章別に直書きしていない。文章切替・Query変更で同じ関数を再実行する。

- A「はし」：出力 `[1.560329, 0.222904]`。第1成分が大きい。
- B「はし」：出力 `[0.286843, 1.434213]`。第2成分が大きい。
- 両文の入力「はし」は同じ `[1,1]`。

詳細値は [calculation-v0.2.3.json](calculation-v0.2.3.json) に記録した。固定値は学習済み埋め込みではなく、Attention重みを意味・理由の完全な説明とも表示しない。

## 5. 7場面と初学者向けの順序

「状況を見る → 文脈を比べる → 分ける → 数値にする → 関係を計算する → 名前と全体像を知る → 振り返る」の順にした。Self-Attentionという名称は出力の変化を見せた後に説明する。冒頭クイズ、数式、専門用語一覧は置いていない。

## 6. トークン化

指定どおりAを6トークン、Bを5トークンへ分割。各トークンは原文のstart/endと位置IDを持ち、同じ「を」も別IDとして選べる。押した範囲を`mark`で原文上に示す。実際のトークナイザーは方式により異なることを明記した。

## 7. 埋め込み

指定8語のベクトルをそのまま使用。初期表示では選択トークンだけを示し、一覧は折りたたむ。2次元値は説明用の手動設定で、学習済み・軸ごとの意味とは表示しない。

## 8. Self-Attention操作

文章切替、全トークン選択、線の太さ、数値一覧、progress表示、出力ベクトル、Q/K/V表、リセットを実装。色だけでなく、トークン名・位置・小数値を常に併記した。

![文章AのAttention](screenshots/v0.2.3/04-attention-a-390-chromium.png)

![文章BのAttention](screenshots/v0.2.3/05-attention-b-390-chromium.png)

## 9. Transformerの説明範囲

入力、トークン化、埋め込み＋位置情報、Self-Attention、フィードフォワード等、目的別出力の6段階を示した。「犬が猫を追う／猫が犬を追う」で語順を比較。今回の実計算には位置エンコーディング、マスク、複数ヘッド、学習、分類・生成を含めず、完全なTransformer実装とは表示しない。

## 10. 深掘り

D01自然言語処理とトークン化、D02埋め込み、D03 Q/K/VとSoftmax、D04位置情報・双方向・因果マスク、D05 RNN/LSTM/Transformerを追加。「やさしい説明 → 具体例 → 詳細説明」の順で、閉じると元位置とフォーカスへ戻る。RNN/LSTMを単純に不要・劣るとは説明しない。

## 11. 問題演習

オリジナル5問、各4選択肢、全20解説を追加。文脈、トークン化、Self-Attention、位置情報、Transformerを扱う。単体テストで5問・20解説・正解番号を全検証し、過去履歴は再スタート後も保持する。

## 12. 保存・再開・バックアップ

L010専用の進捗と回答履歴をBackup formatVersion 1の任意フィールドとして追加した。旧データに新フィールドがなくても有効。再開は実計算の入力状態を復元し、やり直しはL010だけを初期化する。完了履歴とL003〜L009は保持する。

## 13. 既存画面との接続

コース、ホーム最新再開、演習、記録、第0章、L009結末にL010を追加。L009から自動遷移はせず、明示ボタンだけを置いた。アプリ表示とパッケージをv0.2.3へ更新した。

## 14. 制作した挿絵

画像制作機能で5点を制作し、すべてアプリ本体と同じ配信へ保存した。パス、寸法、ハッシュ、用途、指示は [画像一覧](ASSETS_v0.2.3.md) を参照。既存画像は上書きしていない。

## 15. 画面確認

![図書館の導入](screenshots/v0.2.3/01-library-intro-390-chromium.png)

![橋の文脈](screenshots/v0.2.3/02-context-bridge-390-chromium.png)

![箸の文脈](screenshots/v0.2.3/03-context-chopsticks-390-chromium.png)

![Transformer全体](screenshots/v0.2.3/06-transformer-390-chromium.png)

![結末](screenshots/v0.2.3/07-ending-390-chromium.png)

![320px・文字150%のAttention](screenshots/v0.2.3/08-attention-320-large-chromium.png)

WebKit Mobile版を含む全16枚は `docs/screenshots/v0.2.3/` に保存した。

## 16. アクセシビリティと表示

操作は44px以上、トークンは折返し、表だけを局所横スクロールにした。320px・文字150%でページ全体の横スクロールなしを自動確認。SVG線と色に加え、数値一覧と位置ラベルを提供した。画像には場面固有のaltを設定した。

## 17. オフライン

5 PNG、本文、計算コードをローカル配信し、Service Workerの44資産へ含めた。外部出典はオンライン時の任意リンクで、本編の完走に通信は不要。

## 18. テスト・ビルド

- Vitest：12ファイル、107件合格。
- Playwright：186件合格（Chromium 93、WebKit Mobile 93）。
- 通常版：成功。65 modules、44キャッシュ資産。
- メニュー版：成功。通常版と同じJS/CSSハッシュ、44キャッシュ資産。
- 詳細は [QA](QA_v0.2.3.md) を参照。

## 19. 参照資料

- [JDLA G検定・公式シラバス](https://www.jdla.org/certificate/general/)
- [Google Machine Learning Crash Course: Transformers](https://developers.google.com/machine-learning/crash-course/llm/transformers)
- [Vaswani et al. (2017), Attention Is All You Need](https://arxiv.org/abs/1706.03762)
- [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/)（補助図解）

確認日は2026-11-22。技術的な計算根拠は原論文とGoogleの説明を優先し、補助図解だけに依存していない。

## 20. 未確認・残課題

iPhone実機は未確認。Playwright WebKit Mobileで確認した。Viteの528.16 kBチャンク警告は残るため、今後の話数追加時に遅延読込を検討する。commit・push・公開は実施していない。
