# v0.3.0 実装報告 — GENERATIVE AI LAB

## 1. 実装バージョン

v0.3.0。教材IDはL011、第9話「生成AIは、どうやって文章を作るの？」です。

## 2. どこから始め、何をして、どこで終わるか

コース一覧または第8話の結末から第9話を開きます。同じ図書館と司書の導入から、「閉館後、図書館の奥で」に続く3候補を確認し、1トークンずつ、または最後まで生成します。Temperatureで分布を変え、Top-k・Top-pで候補を絞り、同じ書き出しを設定・シード付きで比較します。結末で次トークン予測と事実確認を区別し、「ここで終える」で演習なしに完了できます。演習5問と深掘り5項目は任意です。

## 3. 計算方式

固定した条件付き確率表から各段階の候補を取得します。Temperatureは `exp(log(p)/T)` を最大値で安定化して正規化し、T=0は定義順を保つGreedyです。その後、安定ソート、Top-k、再正規化、Top-p、再正規化、シード付き抽選の順に処理します。最初の候補は猫55%、時計30%、足音15%。選択結果により2語目の確率表を切り替え、3・6語目は句点です。画面の棒・履歴・比較文は同じ計算結果から描画します。

## 4. 保存・再現

初期シード、現在の乱数状態、生成済みトークン、ステップ、T/k/p、各段階の全確率と抽選値を保存します。同じ設定・シードは教材内で再現し、異なるシードでも偶然一致し得ることを明記しました。L011のやり直しはL011だけを初期化し、L003〜L010、完了記録、回答履歴を保持します。L011フィールドのない旧バックアップも受理します。

## 5. 新規画像

5枚のローカルPNGを制作・組み込みました。詳細、用途、寸法、ハッシュは [ASSETS_v0.3.0.md](ASSETS_v0.3.0.md)、制作指示は [image-prompts-v0.3.0.json](image-prompts-v0.3.0.json) を参照してください。

## 6. スクリーンショット

- [導入](screenshots/v0.3.0/01-library-intro-390-chromium.png)
- [次トークン候補](screenshots/v0.3.0/02-candidates-390-chromium.png)
- [生成後](screenshots/v0.3.0/03-generated-story-390-chromium.png)
- [Temperature・Top-k・Top-p](screenshots/v0.3.0/04-sampling-390-chromium.png)
- [同一書き出しの比較](screenshots/v0.3.0/05-comparison-390-chromium.png)
- [結末と事実確認](screenshots/v0.3.0/06-ending-390-chromium.png)
- [320px・文字150%](screenshots/v0.3.0/07-comparison-320-large-chromium.png)

WebKit版も同じフォルダにあります。

## 7. 問題演習・深掘り

自己回帰、Temperature、Top-k/Top-p、シード、ハルシネーションを扱う5問を追加し、4選択肢すべてに個別解説を設定しました。深掘りは5項目で、やさしい説明、具体例、図解、詳細、用語・出典の順です。いずれも未実施で完了できます。

## 8. 導線

ホームの最新再開、コース一覧、第0章、第8話の結末、演習、記録にL011を追加しました。第8話から自動遷移はせず、明示ボタンで進みます。

## 9. 遅延読込・オフライン

L004〜L011の大きなエピソードコンポーネントを動的importへ分離しました。L011は13.62 kB（gzip 5.10 kB）の独立チャンクです。初期本体JSはv0.2.3の528.16 kBから439.91 kBへ減少し、初期JS合計（本体+vendor）は540,041 Bから451,794 Bへ減少しました。ビルド時Service Workerが全動的チャンクと画像を列挙するため、初回取得後はオフラインで利用できます。

## 10. テスト・ビルド

[QA_v0.3.0.md](QA_v0.3.0.md) のとおり、単体129/129、ブラウザ192/192、通常版・メニュー版とも成功しました。iPhone実機は未確認です。commit・push・公開は行っていません。

## 11. 出典

- [JDLA G検定](https://www.jdla.org/certificate/general/)（確認日 2026-11-22）
- [Google ML Crash Course: Large language models](https://developers.google.com/machine-learning/crash-course/llm)（確認日 2026-11-22）
- [Google Cloud Generative AI glossary](https://docs.cloud.google.com/docs/ai-ml/generative-ai/glossary)（確認日 2026-11-22）
- [Vite Build Guide](https://vite.dev/guide/build.html)（確認日 2026-11-23）

## 12. 残課題

実機iPhoneでの操作・VoiceOver・実ネットワーク切断は未確認です。本教材は固定確率表による概念デモで、学習済みLLMや外部APIの出力品質を再現するものではありません。
