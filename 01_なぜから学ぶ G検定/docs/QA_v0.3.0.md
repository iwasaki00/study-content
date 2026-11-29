# v0.3.0 検証記録

確認日：2026-11-23（JST）

## 自動テスト

- `npm test`: 13ファイル、129テスト成功。
- `npm run test:e2e`: Chromium 96件、WebKit 96件、合計192件成功（15.2分）。
- L011専用E2E: 390px通し、途中再開・やり直し、320px・文字150%を両ブラウザで成功。
- L011単体: 確率表、Temperature、Top-k、Top-p、固定シード、履歴、リセット、旧データ検証、5問20解説を確認。

## 不安定要因の確認

初回のWebKit用データ投入で、アプリのIndexedDB初期読込とテストの書込が競合しました。ホームの読込完了表示を待ってから書き込むようテストを修正し、再実行で成功しました。タイムアウト値は増やしていません。

## ビルドとオフライン

- `npm run build`: 成功。57資産をService Workerへ列挙。
- `npm run build:menu`: 成功。通常版と同じ57資産を列挙。
- 動的なL011チャンクと5枚のPNGはService Workerのプリキャッシュ対象。
- 初期本体JS: 439.91 kB（gzip 134.07 kB）。L011チャンク: 13.62 kB（gzip 5.10 kB）。
- v0.2.3の初期JS合計540,041 Bに対し、v0.3.0は本体とvendor合計451,794 B。L011は初期読込外。

## 表示確認

- 390×844 CSS px: 導入、候補、生成後、設定比較、結末をChromium/WebKitで確認。
- 320px・文字150%: 横スクロールなし。主操作と比較設定を確認。
- `prefers-reduced-motion`: 自動生成を使わず即時生成できる既存分岐を実装。
- iPhone実機: 未確認。Playwright WebKitのiPhone SE相当のみ確認。

## スクリーンショット

`docs/screenshots/v0.3.0/` にChromium/WebKit各7枚、計14枚を保存しました。

