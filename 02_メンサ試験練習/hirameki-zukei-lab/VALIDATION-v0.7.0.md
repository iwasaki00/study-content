# v0.7.0 検証記録 — GENERATOR EXPANSION

検証日：2026-11-23（日本時間）

## 1. バージョンと総合判定

**v0.7.0 / CONDITIONAL**

生成器、保存、固定64問と既存機能の自動検証でCritical／Highの未解決不具合はありません。新規生成30問、v0.6.0生成30問、固定問題16問のHuman Review、iPhone実機Safari、実OSのバックグラウンド復帰、長押し・ダブルタップ・ピンチ、VoiceOverが未確認のためPASSにはしません。

## 2. 新しい生成ルール

| 群 | ruleId | 主なパラメータ |
|---|---|---|
| 移動 | `MOVE-RIGHT` / `MOVE-LEFT` / `MOVE-UP` / `MOVE-DOWN` | 方向、1マス、初期位置、3×3／4×4、横／縦 |
| 移動 | `MOVE-TWO` / `MOVE-WRAP` | 方向、1／2マス、循環、初期位置、マーカー |
| 反転 | `MIRROR-X` / `MIRROR-Y` / `MIRROR-ALTERNATE` | 左右／上下軸、元図形との交互、非対称図形、目印 |
| 重ね合わせ | `OVERLAY-OR` / `OVERLAY-AND` / `OVERLAY-XOR` | セル集合、演算、丸／四角／三角、3行の入力組 |

既存の回転3規則、個数4規則はgen-1のまま維持します。新規ルールはgen-2です。移動は `movePosition()`、反転は `reflectState()`、重ね合わせは `overlayCells()` という独立した純粋関数で計算し、その結果を盤面・正解・誤答・ヒント・5段階解説へ共有します。

## 3. 5,000パターンの検証結果

| ルール群 | 生成 | 最終失敗 | 通常候補の拒否 | visualSignature | reasoningSignature | 結果 |
|---|---:|---:|---:|---:|---:|---|
| 回転 | 1,000 | 0 | 0 | 986 | 6 | PASS |
| 個数 | 1,000 | 0 | 0 | 992 | 8 | PASS |
| 移動 | 1,000 | 0 | 0 | 983 | 64 | PASS |
| 反転 | 1,000 | 0 | 0 | 781 | 8 | PASS |
| 重ね合わせ | 1,000 | 0 | 0 | 1,000 | 3 | PASS |

Node検証は81,385アサーション。盤面9マス、右下空欄、正解一意、4択重複なし、誤答別文、2段階ヒント、5段階解説、解説最終署名、位置範囲、非対称性、回転との区別、OR／AND／XORの区別、seed再現、答え位置4通りを確認しました。全件成功で、通常生成中に無効候補は発生しませんでした。無効候補0を検証器の完全性とは扱いません。

8問セットは回転・個数・移動・反転・重ね合わせ・おまかせを各60、計360セット／2,880問。全セットで問題ID・見た目署名の重複なし。おまかせは5群を各1〜2問含みました。

## 4. 不正データ拒否テスト

通常生成の拒否集計とは別に、次の8ケースを意図的に投入しました。

| 不正ケース | 期待した拒否理由 | 結果 |
|---|---|---|
| 正解と誤答を同一図形に変更 | 選択肢が重複 | PASS |
| 対称図形フラグ | 対称図形で反転を判別不能 | PASS |
| 回転同値フラグ | 回転だけでも同じ結果 | PASS |
| 範囲外の初期位置 | 範囲外への移動 | PASS |
| 最終解説署名を改変 | 解説と正解が不一致 | PASS |
| 共通セルだけの入力 | 上2行から演算を区別不能 | PASS |
| 別演算の選択肢を正解化 | 正解が規則計算と不一致 | PASS |
| 保存スナップショットのgroupを改変 | 不正セットだけを破棄して復旧 | PASS |

検出できるのは実装済みの構造条件と有限の競合規則です。人が自然だと感じる全ての別解や説明の納得感を機械的に検出できるとは報告しません。

## 5. 多様性評価

`visualSignature` は盤面・図形・マーカー・選択肢順を含む見た目の識別です。`reasoningSignature` はルール群、ruleId、適用軸、方向、変化量、循環、演算構造を含む推理手順の識別です。

- A 見た目だけの差：visualのみ変化し、reasoningは同じ。
- B 初期条件の差：盤面とvisualは変化。推理手順が同じならreasoningは同じ。
- C 方向・量の差：movementの方向、量、循環などreasoningも変化。
- D 推理構造の差：回転／個数／移動／反転／OR・AND・XORでreasoningが変化。

重ね合わせの推理署名は意図した3演算の3種類です。visual 1,000に対して推理3であり、見た目の多さを推理パターンの豊富さとして水増ししていません。反転781、回転986などは初期状態・図形・選択肢順の組合せに上限があるため、1,000未満でも異常とは扱いません。

## 6. Human Review

[GENERATOR-REVIEW-v0.7.0.html](GENERATOR-REVIEW-v0.7.0.html) に固定seedの移動10問、反転10問、重ね合わせ10問を出力しました。各カードに盤面、4択、正解、5段階解説、seed、ruleId、2種類の署名、6観点の判定欄があります。

- v0.7.0新規生成：自動検証30 / 30 PASS、**Human Review 0 / 30**。
- v0.6.0生成：[GENERATOR-REVIEW-v0.6.0.html](GENERATOR-REVIEW-v0.6.0.html)、**Human Review 0 / 30**。
- 固定問題：[QUESTION-AUDIT-v0.5.1.md](QUESTION-AUDIT-v0.5.1.md)、Human Review対象16問は未確認。

実際に人が確認していないため、いずれも完了扱いにしていません。

## 7. seed・旧保存データ・再現性

- 正式キー `hirameki-zukei-lab:v1`／schema 1〜5：変更なし。
- 生成キー `hirameki-zukei-lab:generated:v1`／schema 1：キーとschemaを維持。
- gen-1の旧問題は凍結した旧生成器で盤面・4択・正解を再現。
- gen-1／gen-2を同一スナップショット内で検証し、各問題のgeneratorVersionを保存。
- 保存済みスナップショットを優先するため、進行中セットは新ルール追加後も変化しない。
- 直近6セット制限、正式成績との分離、複数タブの競合拒否を維持。
- 不正な生成パラメータを含むセットはアプリ全体を停止せず、そのセットだけを除外。

## 8. ブラウザと既存機能の回帰

| 項目 | Chromium 148 | WebKit 26.4 |
|---|---|---|
| 320／375／390／430px、横スクロールなし | PASS | PASS |
| 回転／個数／移動／反転／重ね合わせ | PASS | PASS |
| おまかせ5群分散・セット内重複なし | PASS | PASS |
| ruleIdを出題前に隠し、採点後に表示 | PASS | PASS |
| 4択・ヒント・5段階解説・reduced-motion | PASS | PASS |
| 保存・再読込・新規セット確認・複数タブ | PASS | PASS |
| 新規30問レビュー・横スクロールなし | PASS | PASS |

固定64問、通常練習、毎日5問、時間制限チャレンジ、おまかせ8問、復習、4レッスン、ガイド8問、ダッシュボードはNode回帰でPASS。Chromiumは固定64問の320／390pxと全既存モードをブラウザ回帰済みです。WebKitも固定64問の320／390pxを回帰済みです。ヘッドレスのvisibilitychangeは模擬確認であり、実OSの背景復帰確認ではありません。

`node verify-browser.cjs` は終了コード0。全出力は `verification-v07-full.log`、最終の生成器／生成UI再検証は `verification-v07-node.log` と `verification-v07-browser.log` に保存しました。通常の `node serve.cjs` で `index.html`、新規30問レビュー、`generator-v07.js` がHTTP 200になることも確認しました。

## 9. iPhone・VoiceOverの未確認事項

- iPhone実機Safari：未確認。
- VoiceOverの実読み上げ・ローター順：未確認。
- 実OSでのバックグラウンド復帰・画面回転：未確認。
- 実タッチでの長押し、ダブルタップ、ピンチズーム：未確認。
- 自動ブラウザ検証と実機確認を混同しない。

## 10. 複合ルールに向けた技術的課題

1. **変換順序**：回転後に移動する結果と、移動後に回転する結果は一般に一致しない。pipelineに順序を明記し署名へ含める必要がある。
2. **特徴領域の分離**：位置・向き・個数・セル集合を別状態として持ち、1つの変換が意図せず別特徴を書き換えない契約が必要。
3. **相互干渉**：反転で座標系も変える場合、移動方向を画面基準／図形基準のどちらにするか定義が必要。
4. **一意性**：複合後の正解だけでなく、一方の規則だけを適用した誤答が別の自然な複合規則で成立しないか検査範囲を広げる必要がある。
5. **誤答の帰属**：適用順間違い、片方だけ適用、方向違いを区別し、同じ図形に収束する誤答を重複排除する必要がある。
6. **説明**：各段階で1特徴だけを動かし、中間状態と最終状態を同じpipelineから生成する必要がある。
7. **互換性**：pipeline定義と変換バージョンをスナップショットへ保存し、将来の実装変更後も旧問題を再現する必要がある。

今回は純粋変換関数と2種類の署名までを準備し、複合ルールの生成自体は行っていません。

## 11. サンプル画像

- [移動・320px Chromium](screenshots/v0.7.0/sample-movement-320-chromium.png)
- [反転・320px WebKit](screenshots/v0.7.0/sample-reflection-320-webkit.png)
- [重ね合わせ・320px Chromium](screenshots/v0.7.0/sample-overlay-320-chromium.png)
- [重ね合わせの動く解説・320px Chromium](screenshots/v0.7.0/explanation-overlay-320-chromium.png)
- [おまかせ・320px WebKit](screenshots/v0.7.0/sample-mixed-320-webkit.png)
- [新規30問レビュー・Chromium](screenshots/v0.7.0/review-30-chromium.png)

## 12. 変更ファイル

- 追加：`generator-v07.js`、`generator-review-v07.js`、`GENERATOR-REVIEW-v0.7.0.html`、`verify-v07.cjs`、`verify-v07-browser.cjs`、`VALIDATION-v0.7.0.md`、`screenshots/v0.7.0/`、`verification-v07-node.log`、`verification-v07-browser.log`、`verification-v07-full.log`。
- 更新：`index.html`、`shapes.js`、`style.css`、`generator-storage.js`、`generator-ui.js`、`verify-generator-browser.cjs`、`verify-browser.cjs`、`README.md`。
- 維持：`generator.js` のgen-1、固定64問の問題定義、正式保存schema、親メニュー、他教材。

commit・push・公開は行っていません。
