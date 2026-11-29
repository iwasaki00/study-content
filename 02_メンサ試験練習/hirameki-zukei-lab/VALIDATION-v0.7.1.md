# v0.7.1 検証記録 — COMPOUND RULE GENERATOR

検証完了日：2026-11-24（日本時間）

## 1. バージョンと総合判定

**v0.7.1 / CONDITIONAL**

複合生成、独立オラクル、保存、レビュー管理と既存機能の自動検証でCritical／Highの未解決不具合はありません。Human ReviewとiPhone実機・VoiceOver確認が残るためPASSにはしません。

## 2. 複合生成ルールと合成方法

### TYPE A：回転＋個数

- `CMP-A-CW-PLUS1`：90°時計回り、点＋1。
- `CMP-A-CCW-PLUS1`：90°反時計回り、点＋1。
- `CMP-A-CW-MINUS1`：90°時計回り、点−1。
- `CMP-A-HALF-PLUS2`：180°回転、点＋2。
- `CMP-A-HALF-MINUS2`：180°回転、点−2。

状態は `{angle, count}`。`transformOrder=['rotation','count']`。点は図形の回転グループ外に描画し、回転で位置・個数が変わりません。誤答は回転だけ正しい、個数だけ正しい、回転角度／方向違いです。

### TYPE B：移動＋反転

- `CMP-B-HORIZONTAL-X`：水平移動→左右反転。
- `CMP-B-VERTICAL-Y`：垂直移動→上下反転。
- `CMP-B-CYCLE-X`：循環移動→左右反転。
- `CMP-B-ALTERNATE-X`：左右交互移動→左右反転。

状態は `{position, mirror}`。`transformOrder=['move','reflect']`。位置と形を独立特徴として保持するため今回の基本問題では順序を入れ替えても最終値は同じですが、説明と保存では順序を固定しています。同じ対象の座標系へ依存する発展合成は未実装です。

### TYPE C：回転＋重ね合わせ（実験）

回転は90°時計回り／反時計回り／180°、集合演算はOR／AND／XORの9組。`transformOrder=['rotate-left','overlay-with-center']` とし、左入力だけを回転してから中央入力と演算します。上2行について9組を総当たりし、一致する組が1つだけの候補を採用します。1,000問で品質条件を満たしたため、通常ラボへ実験表示付きで追加しました。

## 3. 新規3,000問の品質結果

| 対象 | 生成 | 最終失敗 | visualSignature | reasoningSignature | 通常候補の拒否 | 判定 |
|---|---:|---:|---:|---:|---:|---|
| TYPE A | 1,000 | 0 | 999 | 10 | 0 | PASS |
| TYPE B | 1,000 | 0 | 981 | 8 | 0 | PASS |
| TYPE C | 1,000 | 0 | 1,000 | 9 | 1,065 | EXPERIMENTAL-PASS |

TYPE Cの拒否は、上2行で回転＋演算を1組に絞れない、正解／誤答が重なる、結果が空白になる候補です。固定seedを変更せず、同じseed内の次の決定的候補へ進みました。TYPE Aの初回実装では180°の「逆回転」が正解と同じになる不具合を検出し、90°取り違えの誤答へ修正後に5規則・推理署名10を確認しました。

独立検査は生成器と別の座標式で回転し、0〜8セルを走査する集合演算で結果を再計算します。TYPE A/Bもテスト側に別実装の状態遷移を持ち、盤面と正解を比較しました。検査範囲は問題内の `oracleScope` に保存します。

新規複合検証は44,536アサーション、既存5群回帰は81,385アサーションです。

## 4. 既存5,000問の回帰

| ルール群 | 件数 | 失敗 | visualSignature | reasoningSignature |
|---|---:|---:|---:|---:|
| 回転 | 1,000 | 0 | 986 | 6 |
| 個数 | 1,000 | 0 | 992 | 8 |
| 移動 | 1,000 | 0 | 983 | 64 |
| 反転 | 1,000 | 0 | 781 | 8 |
| 重ね合わせ | 1,000 | 0 | 1,000 | 3 |

gen-1／gen-2の生成器は変更していません。複合を含めた基本検証は合計8,000問です。

## 5. 無効候補・不正投入

通常候補の拒否理由と件数はテストログへ別集計します。さらに次の不正8種を意図的に投入し、すべて期待理由で拒否しました。

1. TYPE Aの選択肢重複。
2. 規則Aだけの誤答を正解化。
3. TYPE Bの適用順序を逆転。
4. TYPE Bの範囲外移動。
5. TYPE Cで複数組合せが成立する入力。
6. TYPE Cの適用順序を逆転。
7. TYPE Cの独立オラクル不一致。
8. 最終解説と正解の不一致。

検査対象外の自然言語的な別解を完全に否定するものではないため、Human Reviewを残します。

## 6. 8問セット

複合、TYPE A、TYPE B、TYPE Cを各75セット、計300セット／2,400問検証しました。全セットで問題ID・visualSignatureの重複なし。複合セットはTYPE A 3問、TYPE B 3問、TYPE C 2問です。有効候補が不足した場合は重複で埋めず、生成不能メッセージを表示します。

## 7. 段階解説

- TYPE A/Bは6段階、TYPE Cは7段階。
- 「規則A」「規則B」「両方を合成」「誤答と比較」を学習者が切り替え可能。
- 各段階の中間図は問題生成と同じ状態から描画。
- reduced-motionではアニメーションを止め、短文と静止状態を保持。
- 次の問題は最終段階を確認するまで有効にならない。

## 8. Human Review管理

[GENERATOR-REVIEW-v0.7.1.html](GENERATOR-REVIEW-v0.7.1.html) にTYPE A／B／C各10問を出力しました。

- 盤面、4択、正解、全解説、seed、ruleId、generatorVersion、2署名。
- 同じseedでの再現確認。
- 6観点チェック、コメント、PASS／FAIL／未確認。
- 専用キー `hirameki-zukei-lab:review:v1` に保存。
- JSONエクスポート／インポート。
- 自動検証PASSとHuman Review PASSを別集計。

初期状態はHuman Review 0 / 30。ブラウザテストでは明示操作による保存・再読込・JSON入出力を確認しましたが、テスト操作を実レビュー完了とは扱いません。固定16問、v0.6.0生成30問、v0.7.0生成30問も未確認状態を維持します。

## 9. 保存互換性

- 正式キー `hirameki-zukei-lab:v1`：変更なし。
- 生成キー `hirameki-zukei-lab:generated:v1`／schema 1：維持。
- レビュー専用キー `hirameki-zukei-lab:review:v1`／schema 1：追加。
- gen-1／gen-2／gen-3を同時に読込・再開。
- 各問題のスナップショット、generatorVersion、長い解説位置を保存。
- 直近6セット制限と複数タブの古い書込拒否を維持。
- 複合回答とレビュー結果は正式成績に書き込まない。

## 10. ブラウザ検証

| 項目 | Chromium 148 | WebKit 26.4 |
|---|---|---|
| 320／375／390／430px | PASS | PASS |
| TYPE A／B／C、複合3-3-2セット | PASS | PASS |
| 4択、ヒント、6〜7段階解説 | PASS | PASS |
| 規則表示切替、reduced-motion | PASS | PASS |
| 保存・再読込・正式記録との分離 | PASS | PASS |
| Review保存・再現・JSON入出力 | PASS | PASS |
| 横スクロールなし | PASS | PASS |

固定64問、189誤答フィードバック、チュートリアル、通常練習、毎日5問、時間制限チャレンジ、おまかせ8問、復習、4レッスン、ガイド8問、学習ダッシュボードもChromium／WebKitで終了コード0。全回帰は `verification-v071-full.log`、最終の複合UI再検証は `verification-v071-browser.log` に保存しました。

通常の `node serve.cjs` で起動し、アプリ、Human Review画面、gen-3生成器がすべてHTTP 200になることを確認しました。

## 11. 未確認事項

- 複合30問：Human Review 0 / 30。
- v0.6.0／v0.7.0生成60問、固定16問：Human Review未確認。
- iPhone実機Safari、VoiceOver実読み上げ：未確認。
- 実OSバックグラウンド復帰、画面回転：未確認。
- 実タッチの長押し・ダブルタップ・ピンチ：未確認。
- TYPE Cの数学的な完全一意性：保証対象外。9組の機械検査＋Human Reviewで管理。

## 12. サンプル画像

- [TYPE A 回転＋個数](screenshots/v0.7.1/sample-compound-a-320-chromium.png)
- [TYPE B 移動＋反転](screenshots/v0.7.1/sample-compound-b-320-webkit.png)
- [TYPE C 段階解説](screenshots/v0.7.1/explanation-compound-c-320-chromium.png)
- [Human Review管理](screenshots/v0.7.1/human-review-390-chromium.png)

## 13. 変更ファイル

- 追加：`generator-v071.js`、`generator-review-v071.js`、`GENERATOR-REVIEW-v0.7.1.html`、`verify-v071.cjs`、`verify-compound-browser.cjs`、`verify-v071-browser.cjs`、`VALIDATION-v0.7.1.md`、`screenshots/v0.7.1/`、`verification-v071-node.log`、`verification-v071-browser.log`、`verification-v071-full.log`。
- 更新：`index.html`、`shapes.js`、`style.css`、`generator-storage.js`、`generator-ui.js`、`verify-generator-browser.cjs`、`verify-browser.cjs`、`README.md`。
- 維持：`generator.js`、`generator-v07.js`、固定64問の定義、正式成績schema、親メニュー、他教材。

commit・push・公開は行っていません。
