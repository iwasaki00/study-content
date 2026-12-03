# TYPE C 誤答比較の表示改善 v0.9.0

実施日：2026-12-03 JST。実装・自動検証とHuman Reviewを分離。総合判定 **CONDITIONAL**（人の問題承認・iPhone実機・VoiceOverは未確認）。

## 調査と修正方針

従来のSTEP 6は誤答比較という文章に対して、図が正しい回転・集合演算を繰り返していました。凍結されたgen-3のcompoundC生成処理を調査し、誤答の生成手順3種類を再計算して、実際の選択肢とセル集合・図形種類・マーカーが一致したときだけ表示します。問題IDによる分岐はありません。

1. 回転省略：元の入力1と入力2に指定の集合演算を適用。
2. 演算違い：入力1の回転は正しく、ORの問題ではXOR、AND／XORの問題ではORを適用。
3. 対象違い：入力2を回転し、元の入力1と指定の集合演算を適用。

角度違い・処理順違いなど、これらの選択肢を生成していない理由は付けていません。一致しない選択肢は「要検証」とし、操作理由を描きません。未知の生成バージョンも推測しません。

## 対象5問と照合結果

|問題ID|seed|規則|正解|回転省略|演算違い|対象違い|
|---|---|---|---|---|---|---|
|G-gen-3-C-1t8h162|v071-human-review-c-4|HALF-OR|③|④|②|①|
|G-gen-3-C-1rp01xy|v071-human-review-c-5|CCW-XOR|②|①|④|③|
|G-gen-3-C-ku8udp|v071-human-review-c-1|CW-AND|②|④|③|①|
|G-gen-3-C-11g5tzf|v071-human-review-c-2|CCW-OR|③|④|②|①|
|G-gen-3-C-14d9xgf|v071-human-review-c-3|HALF-XOR|④|①|③|②|

全15誤答の再現結果が選択肢と一致。照合不一致0件。詳細な正解・誤答・余分・不足セル集合は [verification-compound-c-comparison.json](verification-compound-c-comparison.json)。セル番号は内部0〜8、画面は左上から右へ1〜9です。

## 表示と適用範囲

- STEP 1：入力1に注目。STEP 2：同じ縮尺の回転前／動き／回転後、方向・角度。
- STEP 3〜5：上段・中段・下段について、回転後の入力1と入力2へ実際の演算を適用。AND ∩／OR ∪／XOR ⊕を区別。
- STEP 6：各選択肢の間違い、元の入力→操作後、集合演算→実際の誤答、正解との比較。余分は実線枠と＋、不足は破線枠と−、セル番号の文章を併記。色だけに依存せず、カードは縦配置。
- STEP 7：正解の選択肢と、回転→集合演算の順序を短く整理。3カードを繰り返しません。

生成ラボ・正式学習用の共通表示・統合レビューは同じ描画を使用。TYPE C全10レビュー問題とgen-3の固定seed1,000問でも検証しました。誤答の模式図は操作前後の静止画で、reduced-motionでも情報を失いません。回転は既存の再生／停止・reduced-motion表示を利用します。複合表示切替ボタンの最小高を42pxから44pxへ修正。

## 自動検証

|検証|件数・範囲|結果|
|---|---|---|
|verify-compound-c-comparison.cjs|64,644アサーション。5問・15誤答、TYPE C10問、固定seed1,000問、未知版・不一致の負例|PASS|
|verify-compound-c-comparison-browser.cjs|5問×7段階×3時点×8環境＝840描画、実ラボ280段階、誤答カード120件、実レビュー遷移|PASS|
|verify-v080.cjs|1,308＋既存監査766。固定64問、全学習ロジック、旧保存、成績分離、生成統合初期OFF|PASS|
|verify-v071.cjs（verify-v07.cjsを含む）|125,921アサーション。既存5,000＋複合3,000問、660セット、不正データ、gen-1／2／3再現|PASS|
|verify-set-operation-labels.cjs|416段階・幅の組合せ。固定集合演算と生成／統合OR・AND・XOR|PASS|
|verify-explanation-layout.cjs|固定64問、1,456段階・幅の組合せ。文字／図形の分離・横幅・コントラスト|PASS|
|verify-rotation-display.cjs|248回転段階・幅の組合せ。Q28・Q41・Q42を含む全回転解説|PASS|
|verify-v071-browser.cjs|単一5群／複合A・B・C、混合8問、4幅、reduced-motion、再読込、旧レビューJSON／競合|PASS|
|verify-v090-browser.cjs|116画面。重点26問、受験者視点、全段階、選択／開示／下書き／競合|PASS|
|verify-v072-screens.cjs|120画面。トップ、固定、日次、チャレンジ、おまかせ、復習、レッスン、分析、生成／複合、レビュー、FAIL、JSON差分|PASS|
|verify-review-package-v090.cjs|13,194チェック。26問・184 PNGのCRC・展開・解像度・リンク・定義／seed整合|PASS|

Nodeと資料照合の明示計数合計は **205,833アサーション**。同一問題に対する複数の検証を含み、独立問題数ではありません。ブラウザ描画検査の件数は別表記です。

独立した座標回転と集合演算の真理値表をオラクルとし、生成器の変換関数を呼ばずに正誤セル集合・差分・選択肢番号を照合。ブラウザではSVGの実際の印の位置も読み取ります。回転の開始0ms・中間1,105ms・終了2,600ms、角度・方向・静止終端、全STEPを確認。WebKitのSVGルート変換原点に1px未満の丸め差があるため、終端配置の比較は1 CSSpx未満を許容し、角度とセルは厳密に照合しています。

Chromium／WebKitの320／375／390／430pxで横スクロール・SVGの横方向の欠け・説明文字との重なり・44pxの操作領域を確認。保存された320px WebKitの3カード画像と390px Chromiumの個別カードをAIで視認しました。全面的な画像差分承認やHuman Reviewには数えません。

## レビュー資料と画面例

[レビュー一覧](review-package-v0.9.0/index.html) と [ZIP](review-package-v0.9.0.zip) を更新。問題画像26枚、全段階解説122枚、TYPE C誤答カード単独30枚、5問程度ずつの一覧6枚＝184 PNG。問題画像は正解なしのまま、解説と分離。初回5問以外にも共通描画の変更を反映し、manifestにスナップショット・ID・seed・正解番号・差分・生成元レシピを記録しています。保存APIへの書込みを禁止した使い捨てブラウザで出力しました。

- [AND：対象違いの誤答カード](screenshots/v0.9.0-compound-c-comparison/G-gen-3-C-ku8udp-choice1-chromium.png)
- [XOR：320px WebKit、3カード全体](screenshots/v0.9.0-compound-c-comparison/G-gen-3-C-1rp01xy-step6-320-webkit.png)
- 全画面例：screenshots/v0.9.0-compound-c-comparison/（50 PNG）
- 対象5問の資料番号は20・21・17・18・19。explanations/の対応するstep-06、step-06-choice-N、step-07を参照。

## データ保護・残課題

問題定義・生成器・正解番号・選択肢・保存スキーマと処理は変更なし。説明情報は表示時に導出し、保存スナップショットを変更しません。テストは使い捨て環境またはメモリ保存を使用し、実ユーザーの記録・Human Review判定には書込みません。新規Human Review承認0件。既存の未確認106問は残ります。

実機Safari、VoiceOver、実際の長押し・ダブルタップ・ピンチ・背景復帰は未確認。実装・自動照合は問題の自然さや別解の人間による承認を代替しません。commit・push・公開なし。

## 変更ファイル

- 描画：compound-c-explanations.js（新規）、explanations.js、generator-ui.js、integration-ui-v080.js、style.css。
- 読込み：index.html、QUALITY-REVIEW-v0.7.2.html。
- 検証：verify-compound-c-comparison.cjs、verify-compound-c-comparison-browser.cjs（新規）、verify-compound-browser.cjs、verify-v080.cjs、verify-review-package-v090.cjs。
- 資料生成：build-review-package-v090.cjs、review-package-v0.9.0/のREADME・index・manifest・verification・解説画像、review-package-v0.9.0.zip。
- 記録：README.md、VALIDATION-v0.9.0.md、本ファイル、verification-compound-c-comparison*.json、既存回帰の結果JSON／スクリーンショット、screenshots/v0.9.0-compound-c-comparison/。
