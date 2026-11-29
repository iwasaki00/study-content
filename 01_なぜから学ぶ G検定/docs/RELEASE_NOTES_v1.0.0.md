# v1.0.0 — FINAL RELEASE QUALITY

対象：01_なぜから学ぶ G検定。確認日：2026-11-30。新規教材・大型機能は追加していない。

## 品質修正

- 同じ回答履歴をキー順だけ異なるJSONから統合すると矛盾と誤判定する不具合を修正。意味のある7項目を比較し、本当の矛盾は拒否する。
- 不正な補完記録（`false`・`0`・不正な日時・復習ID等）を持つバックアップは保存前に拒否する。補完記録を持たない旧版バックアップは引き続き復元できる。
- 遅延読み込み・画面描画の例外を捕捉し、白画面だけになる状況を避け、再読み込みで復帰する案内を追加。保存済み記録を消去しない。
- バージョンをpackage/lock/UIで1.0.0へ統一。
- 法律・ガイドラインの再調査日と確認範囲を更新。全文未照合の資料はそのまま明記する。

## 維持する範囲

第0章〜第9話、全28カード、任意演習、55項目の学習マップ、旧記録とバックアップ、遅延読み込み、オフライン、通常版・メニュー版を維持。DBスキーマとformatVersion=1は維持。

## 検証

単体16ファイル140件成功。Chromium・WebKitの全回帰224件成功。その後のSW更新2件・未訪問第8/9話オフライン4件も成功し、最終確認は計230件（各ブラウザ115件）。失敗・スキップ・flakyは0。全回帰後にアプリ本体を変更していない。実行別内訳と初回追加テストの期待値修正は[FINAL_QA](./FINAL_QA_v1.0.0.md)に記録した。

両ビルド62ファイルはバイト単位で一致。Service Worker対象61資産に欠落なし。外部リンク30件のHTTP点検では27件到達、3件未確認、確定した404/410なし。

## 引き渡し

主な変更ファイル：`src/engine/supplement.ts`、`src/components/LearningBoundary.tsx`、`src/App.tsx`、`src/data/supplement.ts`、`package.json`、`package-lock.json`、`README.md`。検証追加：`src/engine/supplement.test.ts`、`src/engine/release.test.ts`、`tests/release-quality.spec.ts`、`tests/service-worker-update.spec.ts`、`tests/release-offline.spec.ts`、`scripts/audit-release.mjs`。成果物：本書、`FINAL_QA`、`IPHONE_CHECKLIST`、`KNOWN_LIMITATIONS`、`RELEASE_AUDIT`、`QA_RESULTS`のv1.0.0文書、通常版`dist/`とメニュー版`app/`。既存のテストが保存するスクリーンショットも再生成した。

[iPhone実機チェックシート](./IPHONE_CHECKLIST_v1.0.0.md)／[既知の制限・未対応17項目](./KNOWN_LIMITATIONS_v1.0.0.md)

最終判定は**CONDITIONAL**。重大な未修正不具合は確認されていないが、iPhone Safari実機と一部公式資料本文が未確認。新規教材の追加は終了し、未対応17項目を意図した対象外として保持する。commit・push・公開は実施していない。
