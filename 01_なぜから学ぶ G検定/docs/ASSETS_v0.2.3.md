# v0.2.3 画像一覧

画像制作機能で5点を新規制作し、`public/illustrations/l010/`へローカルPNGとして組み込んだ。全点1672×941 px。画像に日本語、トークン、位置ID、Attention重み、判定値は焼き込まず、正確な情報はHTML／SVGで表示する。実行時に外部画像サイトや生成APIへ接続しない。

| ファイル | バイト | SHA-256 | 使用場面 |
|---|---:|---|---|
| `library-intro.png` | 1,874,496 | `cb6868665639107f51c849ee45663f1055a45819a22c89987d4e40db34a4f06c` | Scene 1、新しい図書館と司書AI |
| `librarian-problem.png` | 1,749,644 | `127d1a99728bdc6bf675c8fc2cfd4df3ae7be94e999858d0f4a78c5df605487c` | Scene 2、二つの文章を比べる司書 |
| `bridge-context.png` | 1,817,214 | `07b3e92a81ed28b480d1ebbc8307f6be0d2d5fc2ae74a91b8c0e943278c95a98` | 文章A、橋を渡る文脈 |
| `chopsticks-context.png` | 1,783,391 | `bbd3a88b813108d61d98851ab2e0a29407d36b9fec52e230184b5c9203527070` | 文章B、箸で食べる文脈 |
| `library-ending.png` | 1,716,337 | `225842d29922ae64ea8ab7eb9412763d30a81bbad8b9e191bb57b8ae032bbd30` | Scene 7、関係を振り返る司書 |

制作指示は [image-prompts-v0.2.3.json](image-prompts-v0.2.3.json) に保存した。すべての意味のある画像に場面固有の代替テキストを設定した。

## 組み込み確認

![導入と司書](screenshots/v0.2.3/01-library-intro-390-chromium.png)

![橋の文脈](screenshots/v0.2.3/02-context-bridge-390-chromium.png)

![箸の文脈](screenshots/v0.2.3/03-context-chopsticks-390-chromium.png)

![結末](screenshots/v0.2.3/07-ending-390-chromium.png)
