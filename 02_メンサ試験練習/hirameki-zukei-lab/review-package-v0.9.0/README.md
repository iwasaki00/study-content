# 重点26問 Human Review画像資料 v0.9.0

資料作成と自動照合のみです。Human Review PASSは付与していません。AIの分析と人間の最終承認は別記録です。

1. index.htmlを直接開くか、既存の node serve.cjs で /review-package-v0.9.0/index.html を開きます。外部接続は不要です。
2. 最初は questions/ のA画像だけを5問ずつ共有します。manifest.jsonとB画像には正解があるので、解く前の添付には混ぜません。
3. 規則、別の自然な解釈、選んだ選択肢と根拠を記録します。次に explanations/ のB画像で全段階を比較します。TYPE Cは左の図形を回転してから中央と集合演算する順序です。
4. 納得できない箇所や代替規則の根拠を統合レビューへコメントし、実際に確認した人だけが最終判定を保存します。画像閲覧だけではアプリの保存も人の判定も変わりません。

## 元の問題を維持

固定16問中12問は、実際の定義が3列・6〜8マスの連続パターンです。9マスへ埋めたり、3×3の別問題へ描き直したりしていません。残る固定4問とTYPE C10問は3×3です。固定問題にreasoningSignatureが未定義ならmanifestはnullとし、ruleFamilyを別に記録しています。架空の署名は作っていません。

## 画像と再現

Chromium、実アプリの統合レビューDOMとSVG・段階解説コンポーネントを使用。DPR 2、動きを減らす設定の静止画像です。Aの原寸横幅は1120px。Bは各ステップ1枚（計122枚）と、TYPE Cの各誤答カード単独画像30枚で、正解の選択肢と実際の解説を収録。問題・正解は変更していません。SVGの形・配置・viewBoxはそのまま、資料の選択肢枠のみ高さ104pxとして個数の多い図形にも余白を確保しました。batches/ は5問ずつ（最後は1問）の画像一覧で、元PNGを縮小せず2列に配置しています。細部確認には個別PNGを使ってください。

生成問題は統合レビューの登録seed・generatorVersion・parametersから再現一致を確認。manifest.jsonに26問のスナップショット、ID、署名、正解、ステップ、画像対応と元ソースSHA-256を記録しました。通常のブラウザ保存領域にはアクセスせず、使い捨てブラウザでも保存APIの書込みを禁止しています。

## 最初に添付する5枚（正解非表示）

- questions/01-Q08.png
- questions/02-Q14.png
- questions/03-Q28.png
- questions/04-Q30.png
- questions/05-Q31.png

まとめて見る画像：batches/batch-01-questions.png。ZIP全体には解説と正解を含むため、正解を隠して分析するチャットには最初からZIPを添付せず、上の5枚だけを添付してください。

再作成：親フォルダで既存Playwright環境のPLAYWRIGHT_PATHを指定し、node build-review-package-v090.cjs。アプリ本体・問題定義・保存データ・Human Review状態は変更しません。
