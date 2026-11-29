# v0.6.0 検証記録 — GENERATIVE PUZZLE LAB

検証日：2026-11-23（日本時間）

## 1. 判定

**CONDITIONAL**

生成機能と既存機能の自動検証で重大な未解決不具合はありません。生成30問と既存16問のHuman Review、iPhone実機Safari、実OSのバックグラウンド復帰、長押し・ピンチ、VoiceOverが未確認のためPASSにはしません。

## 2. 生成ルールとパラメータ

- 回転：`ROT-CW-90`、`ROT-CCW-90`、`ROT-180`。
- 個数：`COUNT-PLUS-1`、`COUNT-MINUS-1`、`COUNT-PLUS-2`、`COUNT-MINUS-2`。
- 共通：横／縦の適用軸、開始値3組、4択の並び。
- 回転：非対称三角形／切り欠き円／目印付き多角形、初期角度、3種類の目印。
- 個数：初期個数、増減幅、丸／四角／三角、格子／直線／弧状配置。表示数は1〜8。

`generatorVersion=gen-1`。`ruleId` とパラメータから9マス分の値を先に計算し、右下を隠します。同じ計算結果を正解、誤答、ヒント、5段階解説、描画へ渡します。

## 3. seedと再現性

32bitの決定的PRNGを使用し、`Math.random()`、外部API、時刻依存の途中計算は使いません。新規セットのseedだけを開始時刻から作り、その後はスナップショットを保存します。同じgeneratorVersion、ruleId、seed、parametersから盤面、選択肢順、正解IDを再現するテストを2,000問で実施しました。

開発確認は `?debug=1` または `LabDebug.generated()`。表示内容は問題ID、seed、ruleId、生成パラメータ、正解ID、検証結果、再現用情報です。通常URLでは非表示です。

## 4. 品質テスト結果

| 対象 | 件数 | 失敗 | 一意パターン | 平均生成時間 | 結果 |
|---|---:|---:|---:|---:|---|
| 回転 | 1,000 | 0 | 999 | 0.1ms未満／問 | PASS |
| 個数 | 1,000 | 0 | 993 | 0.1ms未満／問 | PASS |
| 回転8問セット | 100組／800問 | 0 | 全セット内重複なし | 100組 32ms未満 | PASS |
| 個数8問セット | 100組／800問 | 0 | 全セット内重複なし | 100組 32ms未満 | PASS |
| 混合8問セット | 100組／800問 | 0 | 4＋4、全セット内重複なし | 100組 32ms未満 | PASS |

Node検証は37,224アサーション。必須10フィールド、問題ID一意性、盤面、正解一意性、選択肢重複、規則整合、図形種類、個数上下限、ヒント、誤答文、5段階解説、seed再現性、答え位置4通り、横／縦、見た目9組以上、独立保存、破損復旧、古いタブの拒否を確認しました。

今回の固定2,000 seedでは生成失敗0、破棄候補0でした。したがって記録対象の無効seed・原因はありません。検証器は不一致、4択重複、正解非一意、範囲外、反対軸の競合、直接答えを示すヒント、解説最終図と正解の不一致を原因付きで返し、不適切な候補を最大40回まで再生成します。

## 5. Human Review

[GENERATOR-REVIEW-v0.6.0.html](GENERATOR-REVIEW-v0.6.0.html) に固定seedの30問（回転15、個数15）を出力しました。各カードで正解の一意性、見やすさ、規則の自然さ、解説の納得感を評価できます。

自動妥当性：30 / 30 PASS。**Human Review：0 / 30、未確認**。目視完了とは報告しません。既存16問のHuman Reviewも [QUESTION-AUDIT-v0.5.1.md](QUESTION-AUDIT-v0.5.1.md) の未確認状態を維持します。

## 6. ヒント・解説生成

ルール定義から次を生成します。

1. 目印または個数だけを強調。
2. 横／縦の適用方向と回転・増減を動きで表示。
3. 別の既知列／行にも同じ規則が成立することを確認。
4. 空欄直前へ規則を適用。
5. 計算結果と正解選択肢の図形署名を照合。

ヒント1は注目要素、ヒント2は比較方向だけを示し、正解図形・個数・番号は出しません。reduced-motionでは動きを止め、最終静止図と短文を残します。

## 7. 保存互換性

- 既存キー `hirameki-zukei-lab:v1`、schema 1〜5の移行、固定セット、正式初見・復習・チャレンジ・ガイド記録は変更なし。
- 生成専用キー `hirameki-zukei-lab:generated:v1`、schema 1。直近6セットに制限。
- 保存内容：セットID、問題スナップショット、問題ID、回答、ヒント数、回答日時、generatorVersion、解説位置。
- テスト時の6セット保存量は約96KB。正式キーへの書き込みがないことを検証。
- 両キーで保存スナップショットを比較し、複数タブの古い書き込みを拒否。別タブ更新時は最新状態を読み直す。
- 保存不能・破損時も生成練習自体はメモリ内で継続。

## 8. ブラウザ検証

| 項目 | Chromium 148 | WebKit 26.4 |
|---|---|---|
| 320／375／390／430px | PASS | PASS |
| 回転／個数／混合8問 | PASS | PASS |
| 4択・ヒント・5段階解説・結果 | PASS | PASS |
| 再読込・進行再開・新規確認 | PASS | PASS |
| debug通常非表示／`?debug=1`表示 | PASS | PASS |
| 30問レビュー一覧・横スクロールなし | PASS | PASS |
| reduced-motion | PASS | PASS |
| 正式記録との分離・複数タブ同期 | PASS | PASS |

ブラウザのモバイルエミュレーションであり、iPhone実機確認ではありません。セット生成は8問で数ms未満のため、同期処理でもテスト環境上の画面フリーズは検出されませんでした。

`node serve.cjs` の通常起動で `index.html`、30問レビューHTML、`generator.js` がすべてHTTP 200。v0.1.0〜v0.6.0の全回帰は終了コード0でした。ログは `verification-v06-node.log`、`verification-v06-browser.log`、`verification-v06-full.log` に保存しています。

## 9. 未完了項目

- 生成30問のHuman Review：0 / 30。
- 既存Human Review 16問：未確認。
- iPhone実機Safari、実バックグラウンド復帰、長押し、ダブルタップ、ピンチ、VoiceOver：未確認。
- 数学的な意味で全ての自然な別解を排除した保証：対象外。対応ルール群の機械検査＋Human Reviewで管理。

## 10. サンプル画像

- [回転・320px Chromium](screenshots/v0.6.0/sample-rotation-320-chromium.png)
- [個数・320px Chromium](screenshots/v0.6.0/sample-count-320-chromium.png)
- [混合・320px WebKit](screenshots/v0.6.0/sample-mixed-320-webkit.png)
- [結果・390px Chromium](screenshots/v0.6.0/generated-results-390-chromium.png)
- [30問レビュー・Chromium](screenshots/v0.6.0/review-30-chromium.png)

## 11. 変更ファイル

- 追加：`generator.js`、`generator-storage.js`、`generator-ui.js`、`generator-review.js`、`GENERATOR-REVIEW-v0.6.0.html`、`verify-v06.cjs`、`verify-generator-browser.cjs`、`verify-v06-browser.cjs`、`VALIDATION-v0.6.0.md`、`screenshots/v0.6.0/`、v0.6.0検証ログ。
- 更新：`index.html`、`app.js`、`shapes.js`、`style.css`、`verify-browser.cjs`、`README.md`。
- 維持：`questions.js`、`questions-extra.js`、`questions-v02.js`、`questions-v03.js` の全64問、既存選定・成績・保存schema、親メニュー、他教材。

commit・push・公開は行っていません。
