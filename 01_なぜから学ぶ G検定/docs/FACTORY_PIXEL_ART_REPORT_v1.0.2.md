# v1.0.2 — FACTORY PIXEL ART FIX

対象：01_なぜから学ぶ G検定。実装・原因調査：2026-11-30、最終確認：2026-12-03。工場編8場面の画風・同一人物の受入は、2026-12-03の開発完了指示でユーザー承認済み（第10節）。

## 1. 実装結果

冒頭の`usual-shipping.png`と`packaging-stopped.png`を直接参照し、搬送・経路・出荷の3枚を新規制作した。人物、顔、帽子、髪、作業着、輪郭、工場設備、箱、コンベアを同じシリーズへ寄せた。人物・背景はPNG、箱IDと時刻はHTML、経路・集計は既存の動的描画という構成にした。新レッスン・新機能・教材本文・計算データは追加/変更していない。

## 2. 前回の修正が公開画面へ反映されなかった原因

11月30日に、ユーザー指定の[公開URL](https://iwasaki00.github.io/study-content/01_なぜから学ぶ%20G検定/app/)を、Service Workerを無効にした新規ブラウザ環境でも実際に操作して再現した。その時点では公開元自体がv1.0.0を配信しており、ブラウザの古いキャッシュだけが原因ではなかった。

|11月30日の確認先|実際の描画と版|
|---|---|
|公開URL|`assets/index-B4p3uco0.js`に`v1.0.0`。v1.0.1の新画像名3種を含まない。SWは`why-g-fbd14b43e04f`|
|公開・搬送|SVG内PNG参照0、circle3、path24。旧型の検査員・箱・設備を図形で描画|
|公開・経路|SVG内PNG参照0、circle4、path20。旧型の人物と設備を描画|
|公開・出荷|SVG内PNG参照0、circle6、path30。旧型の人物とトラックを描画|
|作業開始時のローカルv1.0.1通常版・メニュー版|3場面ともSVGのimage要素でv1.0.1 PNGを実際に参照。ネットワークの画像バイト列がpublic内ファイルと一致|

前回は「commit・push・公開を行わない」の指定に従い、ローカルを修正して公開先を更新していなかった。公開版とローカル版を区別した実画面比較・配信版の照合が不足していた。今回、その差を調査記録と比較画像へ明示した。今回も公開操作は行っていない。

**12月3日の再確認では、公開先はv1.0.2へ変わっていた。** `assets/index-CQYlzc0p.js`と新しい3画像の参照、キャッシュ`why-g-f52ce6caad8f`を確認した。新規ブラウザでも3場面を実際に操作し、各PNGのバイト列がローカルと一致、背景はimg1枚、背景内のSVG/Canvas0を確認した。[現在の配信記録](./FACTORY_REMOTE_FINAL_v1.0.2.json)と[公開画面の最終実測](./FACTORY_PUBLIC_FINAL_SCREEN_v1.0.2.json)は11月30日の原因調査記録と区別して保存する。公開状態が変わった操作の実施者・経路はこの調査から断定しない。

根拠：[公開配信ファイルの記録](./FACTORY_REMOTE_TRACE_v1.0.2.json)、[公開画面の描画実測](./FACTORY_PUBLIC_SCREEN_TRACE_v1.0.2.json)、[作業開始時のローカル描画実測](./FACTORY_RUNTIME_BEFORE_v1.0.2.json)。公開URLは読み取りのみで、記録・回答は新規のテスト用ブラウザ環境に保存した。

## 3. 描画元と変更コンポーネント

L003の`src/components/Episode.tsx`のrecords/routes/ending → `src/components/ShippingIllustration.tsx` → `scenes[mode].image` → `public/illustrations/l003/`という経路を追跡した。公開前のローカル版でPNGが使用されていたことも、画像フォルダーだけでなくHTTP取得とブラウザDOMから確認した。

v1.0.2では静的背景を標準の`img.factory-picture`へ変更し、`data-artwork`と`data-artwork-revision="1.0.2"`で参照を追跡できるようにした。旧式の人物やトラックを描くSVG/CSS/Canvasはこの描画領域にない。各場面の背景画像は1枚だけである。SVGをPNGへ変換したものではなく、新規のドット絵を使用している。

変更した描画・表示：`ShippingIllustration.tsx`、`style.css`。L004も同じコンポーネントを使用するため、既存の試運転PNGをimgで表示する。L004の絵・計算・本文は変えていない。`App.tsx`、package/lockは版表示を1.0.2へ変更した。

## 4. 新規画像と使用画面

|ファイル（1536×1024 PNG）|実際の使用画面|画像に含めない動的表示|
|---|---|---|
|`public/illustrations/l003/transport-records-v102.png`|仕分けた箱が、なかなか届かない。操作前/グループ分け後|箱Q・AのID、R1〜R12、待ち時間・停止回数・グループ|
|`public/illustrations/l003/transport-routes-v102.png`|速い近道と、箱が揺れにくい遠回り。比較前/速度重視/丁寧さ重視|出荷口ラベル、A/Bの線、選択・点数・計算内訳|
|`public/illustrations/l003/shipping-complete-v102.png`|トラックが来た。結末・振り返り|集荷16:00の文字|

搬送の絵には2箱と空の出荷口、経路の絵には段差で傾いた箱と滑らかな外側のコンベア、結末には車体・タイヤ・荷台・積み込む箱を描いた。搬送画像の初稿に早い段階のトラックが描かれたため、そのトラックだけを取り除いて物語と一致させた。制作指示と使用した画像参照は[制作記録](./FACTORY_ART_PROMPTS_v1.0.2.md)へ記録する。

v1.0.1の旧PNGは過去の比較資料のためファイルとして保持するが、この3場面の本編参照先には使わない。新旧を同一画面で重ねていない。参照先は版付きファイル名で区別する。

## 5. 実際に使用されていることの確認

[差し替え後の通常版・メニュー版の実測](./FACTORY_RUNTIME_AFTER_v1.0.2.json)では、6組すべてについてタグがIMG、画像取得が200、画像バイト列がpublic内ファイルと一致、背景画像1枚、背景領域内の人物用SVGパス・Canvasが0であることを確認した。実際の参照URLとSHA-256も保存している。

Q/Wの最近傍分類、搬送記録のK-means、経路の報酬計算、選択操作は変更していない。A/Bの線は引き続き`compareTransport`と`routeDrawing`の計算結果から描画する。経路図の線や箱の集計記号は説明図であり、人物挿絵と分離したまま維持する。

## 6. 修正前後と8場面の比較

![公開v1.0.0の旧SVGとローカルv1.0.2の比較](./screenshots/v1.0.2/before-after-public-v100.png)

これはユーザー指定の公開画面と、ローカルの修正画面を実際に操作・撮影した比較である。「ローカルv1.0.1でも旧SVGが使用されていた」との意味ではない。

![Chromium・8場面の実画面比較](./screenshots/v1.0.2/eight-scenes-chromium.png)

[WebKit版の8場面比較](./screenshots/v1.0.2/eight-scenes-webkit-mobile.png)／[拡大できるHTML一覧](./FACTORY_EIGHT_SCENES_chromium_v1.0.2.html)／[比較画像の元ファイル一覧](./FACTORY_COMPARISON_MANIFEST_v1.0.2.json)。すべてブラウザで表示した領域のスクリーンショットを使用し、原画像を直接並べただけの一覧にはしていない。

## 7. 第1〜4話の再点検

追加テスト`tests/factory-pixel-art.spec.ts`で、各話を初回から操作し、本編全場面と主要な操作前後を連続撮影した。390px通常文字と320px本文/操作文字150%、Chromium/WebKitで実施。各話ごとの独立テストとし、タイムアウト延長はしていない。

|教材|連続撮影した本編・操作状態|
|---|---|
|L003|3コマ、AI試運転、誤判定、W追加後、搬送、グループ分け後、経路、速度重視、丁寧さ重視、出荷|
|L004|試運転導入、見逃し、A/B比較、結末|
|L005|導入、基本の判定、例外追加、初めて見る箱、結末|
|L006|新ライン、明暗結果、調査、照明前/後、偏り、公平性、まとめ|

保存先は`docs/screenshots/v1.0.2/scenes/`（教材・状態・幅・ブラウザ名を付けたファイル）。[108枚の連続画面一覧](./FACTORY_SCENE_INDEX_v1.0.2.md)から各画像を開ける。任意演習や仕組みの詳細は、物語挿絵とは別に既存全回帰で確認する。

第2〜4話の物語挿絵は既存のPNGを使用しており、今回確認した本編に単純な図形で描いた検査員は残っていなかった。散布図・混同行列・評価の点・グループ・経路図など、計算や説明のための図形は維持した。画像と8場面一覧をAIが開いて比較した段階では人手受入完了とは扱わなかった。その後、2026-12-03の開発完了指示により、ユーザーによる最終画風承認を記録した。

## 8. 単体・全回帰・ビルド・オフライン

- 単体：12月3日に16ファイル140件成功。
- 追加の連続撮影：11月30日に16件成功、失敗/スキップ/flaky0、105.55秒。同じ16件は下記の全回帰にも含まれるため、別のテストとして合算しない。
- 全回帰：12月3日に254件成功（Chromium127・WebKit127、1247.82秒）。失敗0・スキップ0・flaky0。アプリ本体・画像を確定した状態で一括実行した結果で、全回帰後に本体の変更はしていない。[最終の機械集計](./FACTORY_TEST_RESULTS_v1.0.2.json)。
- 11月30日に開始した全回帰は完了ログを回収できなかったため成功扱いにせず、12月3日に全件を再実行した。設定は45秒・1ワーカーのままで、タイムアウト値を増やしていない。
- 通常版・メニュー版：型検査・ビルド成功。全69ファイルのSHA-256一致、SW対象68資産、キャッシュ`why-g-f52ce6caad8f`。新3枚も自動生成した資産一覧へ含め、参照欠落0、旧3画像名の本編参照0を[ビルド監査](./FACTORY_BUILD_AUDIT_v1.0.2.json)で確認した。
- メニュー配下で第0章・第1話から搬送・経路・出荷・第2話へ進み、新画像4枚（今回の3枚＋既存の試運転画像）がオフライン表示できることをChromium/WebKitで確認した。
- 追加16件はSW準備・ページ制御の完了後に通信を切り、未訪問の第1〜4話の本編・画像・計算を操作した。
- 保存・再開・やり直し・バックアップ・復元・演習・履歴・マップの保護も全回帰で確認した。画像の取得・枠内配置や計算結果の自動検証と、画風の人手確認は区別する。

## 9. 変更ファイルと確認手順

新3PNG、`src/components/ShippingIllustration.tsx`、`src/style.css`、`src/App.tsx`、`package.json`、`package-lock.json`、`tests/episode.spec.ts`、`tests/factory-pixel-art.spec.ts`、`scripts/verify-menu.mjs`、描画追跡・公開画面追跡・比較画像制作のスクリプト、本報告と根拠JSON/比較HTML/スクリーンショット、`dist/`と`app/`。

確認スクリプト：`scripts/trace-factory-runtime.mjs`（通常版/メニュー版の描画元）、`scripts/trace-public-factory.mjs`（11月30日の旧公開版の調査記録用）、`scripts/verify-public-factory.mjs`（現在の公開版の確認）、`scripts/audit-factory-build.mjs`（配信物とキャッシュ）、`scripts/compare-factory-frames.mjs`（実画面比較画像）、`scripts/index-factory-scenes.mjs`（108枚の索引）。旧公開版の調査スクリプトは現在のv1.0.2で旧画面を再現するものではない。

確認手順：ホーム→第0章→第1話→3コマ→仕分け台→箱Q→見本W追加→搬送→記録をまとめる→別の経路→点数比較→出荷。画面内の版はv1.0.2。

自動確認の再現手順：`npm run build` → `npm run build:menu` → `npm test` → `npx playwright test` → `node scripts/audit-factory-build.mjs` → `node scripts/verify-menu.mjs`。比較一覧は`node scripts/compare-factory-frames.mjs`、全本編画面の索引は`node scripts/index-factory-scenes.mjs`。公開版の読み取り専用確認は`node scripts/verify-public-factory.mjs`。

## 10. ユーザー承認・残事項（2026-12-03更新）

- 8場面一覧での検査員の同一人物性、搬送・経路・出荷が冒頭と同じドット絵シリーズとして自然につながることは、ユーザー確認・承認済み。本作業の開発完了指示を承認根拠として記録する。
- iPhone Safari実機は未確認。WebKitの自動検証を実機確認とは扱わない。
- 公開URLは11月30日の原因調査ではv1.0.0、12月3日の再確認ではv1.0.2。公開禁止の指定に従い、この作業でリモートへの変更はしていない。v1.0.2の実画面と比較画像を最終確認の対象とする。

実装・自動検証・ユーザーによる工場編8場面の画風受入は完了。[正式開発完了記録](./PROJECT_COMPLETION_v1.0.2.md)に従い、開発完了はCOMPLETE、公開前品質確認はCONDITIONALとする。iPhone Safari実機と一部公式資料の最新版本文照合は未完了であり、画風承認によって確認済みにはしない。

LF。commit・push・公開は行っていない。
