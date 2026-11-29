# v0.3.0 画像一覧

制作には OpenAI の画像生成機能を使用し、既存の `l010/library-intro.png` と `l010/library-ending.png` を画風・人物の参照画像にしました。実行時の外部画像接続はありません。制作指示は [image-prompts-v0.3.0.json](image-prompts-v0.3.0.json) に保存しています。

| ファイル | 使用場面 | 寸法 | 容量 | SHA-256 |
|---|---|---:|---:|---|
| `public/illustrations/l011/story-preparation.png` | 導入：物語を書くAI | 1672×941 | 2,233,040 B | `E9045E35B5F9213D0F6ED61745D38980B0C4D0759ECF654A6EA9A84D233BCC77` |
| `public/illustrations/l011/candidate-choices.png` | 次トークン候補 | 1672×941 | 2,110,960 B | `3762B1BDC6A984EBA9F22604E37250D1F3F43FECE739B19AAB6BF398550838D6` |
| `public/illustrations/l011/token-generation.png` | 1トークンずつ生成 | 1672×941 | 2,119,203 B | `D2A544FF157BA4267AC190FE289E1F40F0D602B5258067A60367A428187D97EF` |
| `public/illustrations/l011/story-comparison.png` | 同一書き出しの比較 | 1672×941 | 2,147,481 B | `E482D64D42AACD935F377109E73C297D5705D94D0DACF992B5112AE64010C94F` |
| `public/illustrations/l011/fact-check-ending.png` | ハルシネーションと事実確認 | 1672×941 | 2,163,932 B | `D6159DF7481FAA1A2AC513833259BB0E938EB43193B112E467E463198EB8D278` |

画像内に箱ID・確率・Temperatureなどの機能的な文字は焼き込まず、HTMLで表示しています。全画像に場面固有の代替テキストがあります。

