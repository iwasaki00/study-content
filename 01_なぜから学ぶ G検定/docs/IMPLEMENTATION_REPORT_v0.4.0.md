# v0.4.0 — FINAL KNOWLEDGE SUPPLEMENT

実装日：2026-11-29、最終確認：2026-11-30。対象：01_なぜから学ぶ G検定。

## 追加範囲

指定のGAP_PLAN・旧対応表・旧実装報告を読み、P1の6ユニット28枚と任意5問を実装した。全カードの名称・図解・既存話への接続・一次資料は[CARD_CATALOG](./CARD_CATALOG_v0.4.0.md)を参照。

|ユニット|カード|枚数|
|---|---|---:|
|U01 AIの歴史と考え方|CARD-H01〜H05|5|
|U02 評価と過学習への対策|CARD-E01〜E03|3|
|U03 数理・統計の道具箱|CARD-M01〜M04|4|
|U04 AIプロジェクトの進め方|CARD-P01〜P06|6|
|U05 法律・契約の入口|CARD-L01〜L04|4|
|U06 AI倫理・ガバナンス|CARD-G01〜G06|6|

各カードは、なぜ知るか、やさしい説明、具体例、図解、注意点を表示し、詳しい説明・用語・一次資料は任意で開く。数式は詳細側へ置き、必須クイズを挟まない。「読んだ記録」は理解度の判定とは区別する。

## 操作手順

知識マップ→対象項目を展開→CARD-IDの補完カードを開く→本文・例・図を読む→任意で「読んだと記録」→次のカード、または「元の画面へ戻る」。第0章と既存レッスンにも「補完カード：知識の道具箱」を表示し、元の画面を保持したまま開く。関連する話から来て同じ話へ戻る場合は再初期化しない。別の話を選んだ場合はその話の保存位置を開く。

演習メニューには「補完カードの5問を開く」を追加。U01が2問、U02が1問、U06が2問で、全20選択肢に個別解説がある。問題なしでカードを終えられる。回答から復習候補を保存し、演習と記録画面から開ける。

## 保存

既存IndexedDBのstate/snapshotに任意のsupplementフィールドを追加。currentCard、readIds、attempts、reviews、sessionId、updatedAtを保持する。DB名・スキーマ・formatVersion=1は維持。旧バックアップでsupplementがなくても有効。新バックアップでは閲覧・履歴・復習を検証し、統合時はIDで重複を除外、矛盾した履歴を拒否する。

第0章〜L011の本文・挿絵・計算データを変更していない。カード表示中は既存の対応アニメーションを停止し、L003プロローグのスクロール保存も停止する。

## 対応表

旧 A12/B13/C30/D0 → 新 A21/B17/C17/D0、合計55。

[SYLLABUS_COVERAGE](./SYLLABUS_COVERAGE_v0.4.0.md)に全55項目の新旧判定、実在カードID、説明根拠、残る不足を生成する。新規カードがあるだけではAにせず、数学の広い範囲、法の詳細、国内外ガイドラインや契約の最新版全文照合はBに留めた。未対応17項目とP2/P3は非表示にしない。

## 図解とスクリーンショット

新規PNGは追加せず、本文と対応するHTML図解をローカル資産として組み込んだ。探索木、方式比較、データ分割、平均と分散・内積・勾配、プロジェクト工程と各担当、法律/契約の対比、ガバナンスのライフサイクルを描画する。装飾のための人物・画像追加はない。

![探索木](./screenshots/v0.4.0/CARD-H03-390-chromium.png)
![評価用データの分割](./screenshots/v0.4.0/CARD-E01-390-chromium.png)
![数理の道具](./screenshots/v0.4.0/CARD-M03-390-chromium.png)
![プロジェクト工程](./screenshots/v0.4.0/CARD-P06-390-chromium.png)
![法律と契約](./screenshots/v0.4.0/CARD-L04-390-chromium.png)
![ガバナンス](./screenshots/v0.4.0/CARD-G06-390-chromium.png)
![320px・150%・オフライン](./screenshots/v0.4.0/offline-320-large-webkit-mobile.png)

## 一次資料の確認と限界

JDLA、個人情報保護委員会の通則編・生成AI注意喚起、文化庁AIと著作権の公式掲載を2026-11-29に確認。Dartmouth公式の1956年の説明、NeurIPSの2012年論文要旨も確認した。

経産省のAI事業者ガイドラインは公式検索掲載で第1.2版・2026-03-31を確認。契約チェックリストは公式検索掲載で2025-02-18公表・02-20訂正情報を確認。ただし指定ページ・PDFの直接取得は403で、本文の最新版全文照合は未確認。カード内・資料一覧にもその範囲を表示する。一般的説明として公開された基礎論点を扱い、個別の合法/違法や契約有効性を断定しない。

## 主な変更ファイル

- src/data/supplement.ts、supplementQuestions.ts、supplementCoverage.ts：28本文・5問・判定更新
- src/components/Supplement.tsx、supplement.css：カード・図・演習表示
- src/engine/supplement.ts、supplement.test.ts：検証・統合・単体テスト
- src/types.ts、src/engine/learning.ts：既存保存・バックアップ拡張
- src/App.tsx：遅延読込、導線、復帰、保存、記録・演習
- src/components/Simulations.tsx、Episode.tsx：カード表示中の連続再生を停止し、値を保持。戻っても自動再開しない
- src/components/SyllabusCoverageMap.tsx、src/data/syllabusCoverage.ts：対応カードと更新判定
- tests/supplement.spec.ts、tests/syllabus-map.spec.ts、src/data/syllabusCoverage.test.ts
- package.json、package-lock.json、README.md
- scripts/report-supplement.mjs：実データからカード一覧・対応表を再生成
- docsのv0.4.0報告・一覧・対応表、FINAL_SCOPE_v1.0.0.md、screenshots/v0.4.0
- app/：メニュー版生成物

## 最終範囲

単体15ファイル136件、全回帰214件成功。最終調整の関連38件も確認済み（初回36件成功、セレクター修正後2件成功）。通常版・メニュー版とも成功。全28枚のオフライン、320px/390px、文字150%、保存・復帰・履歴・バックアップを確認した。

[FINAL_SCOPE_v1.0.0](./FINAL_SCOPE_v1.0.0.md)に、新規教材の追加終了、意図的な対象外、最終確認、iPhone実機で確認する項目、完成条件を明記した。実機は未確認。検証結果は[QA](./QA_v0.4.0.md)に記録する。commit・push・公開は実施していない。
