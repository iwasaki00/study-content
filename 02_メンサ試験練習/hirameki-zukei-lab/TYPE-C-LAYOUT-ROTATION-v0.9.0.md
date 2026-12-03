# TYPE C STEP 2：印の向きを保つ回転演出

2026-12-03 JST／v0.9.0。実装・自動検証完了。総合判定CONDITIONAL（Human Review・iPhone実機・VoiceOverは未確認）。

## 原因と修正

従来はSVG全体を回転していたため、三角形の向きが途中で横向きになり、終了静止画の上向きと一致しませんでした。問題定義はセル位置だけを回転するものです。前回の終端位置の検査では途中の印自体の向きを見逃していました。

TYPE C専用の表示処理で、グリッドを固定し、中心(50,50)の周りを各印のセル中心が指定角度だけ移動するよう修正しました。各印へ同じ時間・イージングの逆回転を加え、三角形・正方形・円の向きを保ちます。角度・方向は従来の問題パラメータを使用。描画には既存LabShapes.svgの印をそのまま使用し、別の図形へ描き直していません。

STEP 2へ「回転するのは印の配置です。三角形の向きは変えず、ずっと上向きです。」を追加。他の印も「印自体の向きは変えません」と表示します。reduced-motionではアニメーションせず、同じ終了配置を表示します。

固定問題や複合A／Bに使う汎用回転表示は変更していません。問題定義・選択肢・正解・生成器・保存処理／スキーマ・Human Review判定も変更していません。生成ラボ・統合レビュー・正式学習用の共通表示で、同じTYPE C描画を使用します。

## 全10問

|問題ID末尾（全てG-gen-3-C-）|印|角度|seed末尾（v071-human-review-c-）|
|---|---|---|---|
|ku8udp|三角形|時計回り90°|1|
|11g5tzf|三角形|反時計回り90°|2|
|14d9xgf|円|180°|3|
|1t8h162|円|180°|4|
|1rp01xy|正方形|反時計回り90°|5|
|i5g9ro|正方形|反時計回り90°|6|
|1kjkf88|正方形|時計回り90°|7|
|24dcuu|正方形|時計回り90°|8|
|9463fm|正方形|時計回り90°|9|
|1xl7ruy|三角形|反時計回り90°|10|

## 検証結果

Chromium／WebKit、320／375／390／430px。全10問×7STEP×3時点×8環境＝**1,680描画**。STEP 2の0／1,105／2,600msでは、独立した座標計算と画面上の各印の中心を比較し、軌道の位置誤差0.1 CSSpx以内、印の画面変換行列の回転成分ほぼ0を検査しました。正方形が途中で斜めにならないこと、三角形が上向きのままであることも同じ検査で確認。動きを減らす設定は10問×8環境＝80件、アニメーションなし・正しい終了配置・向き固定を検査しました。

|テスト|範囲|結果|
|---|---|---|
|verify-compound-c-comparison-browser.cjs|上記1,680描画、実ラボ560段階、誤答カード240件、全10問のreduced-motion、統合レビュー、保存非変更|PASS|
|verify-compound-c-comparison.cjs|64,644チェック。全10問＋固定seed1,000問、セル集合・誤答・差分・元データ不変|PASS|
|verify-v080.cjs|1,308チェック＋既存監査766。固定64問、旧保存、通常／日次／おまかせ／チャレンジ／復習／レッスン／分析のロジック|PASS|
|verify-rotation-display.cjs|固定の全回転解説248段階・幅。回転角度・方向・始終端・reduced-motion|PASS|
|verify-set-operation-labels.cjs|416段階・幅。AND ∩／OR ∪／XOR ⊕と結果表示|PASS|
|verify-v071-browser.cjs|単一5群・複合A/B/C・8問セット・4幅・再開・reduced-motion・成績分離・レビューJSON／複数タブ|PASS|
|verify-review-package-v090.cjs|26問・184 PNG、定義／正解／seed・画像CRC／展開・リンク・ハッシュ|PASS|

開始・途中・終了の位置だけでなく、各印の画面変換行列を検査するよう既存テストを強化しました。今回の不具合が再発すると途中の向き検査が失敗します。横スクロール、SVGの横方向の欠け、文字との重なり、操作領域の検査も継続しています。

ログ：verification-compound-c-comparison-browser.json、verification-compound-c-comparison.json、既存回帰JSON。実ユーザーのブラウザ保存は使わず、使い捨てブラウザとメモリ保存で検証しました。

## 画像・レビュー資料

- [ku8udp・320px WebKit・途中](screenshots/v0.9.0-layout-rotation/G-gen-3-C-ku8udp-320-webkit-1105ms.png)
- [11g5tzf・390px Chromium・途中](screenshots/v0.9.0-layout-rotation/G-gen-3-C-11g5tzf-390-chromium-1105ms.png)
- [1xl7ruy・320px WebKit・終了](screenshots/v0.9.0-layout-rotation/G-gen-3-C-1xl7ruy-320-webkit-2600ms.png)

screenshots/v0.9.0-layout-rotation/ に対象3問×320/390px×2ブラウザ×3時点＝36画像を保存。320px WebKitの途中画像もAIによる表示確認を実施し、人間の承認とは分離します。

[レビュー一覧](review-package-v0.9.0/index.html) と [review-package-v0.9.0.zip](review-package-v0.9.0.zip) を再生成。TYPE C全10問のSTEP 2に修正を反映。全184 PNGを照合し、問題画像と正解は維持、生成スナップショットを再現しています。資料出力中の保存API書込みは禁止。Human Reviewの新規承認0件。

## 今回の変更ファイル

- compound-c-explanations.js：配置回転・各印の逆回転と説明文。
- style.css：TYPE C専用の軌道／逆回転・reduced-motion。
- verify-compound-c-comparison-browser.cjs：全10問へ拡張、軌道・向き・reduced-motion・途中画像。
- README.md、VALIDATION-v0.9.0.md、本記録。
- review-package-v0.9.0/manifest.json、verification.json、全10問のSTEP 2画像、review-package-v0.9.0.zip。
- verification-compound-c-comparison-browser.json、回帰結果JSON／画像、screenshots/v0.9.0-layout-rotation/。

前回までの既存変更は保持しています。固定64問・生成ルール・保存データ・判定・親メニューは変更なし。iPhone実機Safari、VoiceOver、実際の背景復帰・長押し・ピンチ操作は未確認。commit・push・公開は行っていません。
