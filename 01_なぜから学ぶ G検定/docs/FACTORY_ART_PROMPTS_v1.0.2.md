# 工場挿絵・制作記録 v1.0.2

制作方式：組み込みimage_gen。外部APIをアプリ実行時に呼び出す処理はない。参照画像を実際に開いて確認し、次の2枚を各生成の参照入力にした。

- `public/illustrations/l003/usual-shipping.png`：正式な検査員・工場の主基準
- `public/illustrations/l003/packaging-stopped.png`：同じ検査員の心配する表情・設備の副基準

画像は1536×1024、背景あり。下記の共通指示と各場面の指示を連結して、3回の独立した生成として使用した。生成元はCodexのgenerated_imagesに保持し、選択したPNGをプロジェクトへコピーした。既存画像の拡大・SVGのPNG化ではない。

## 共通指示

```text
Use case: illustration-story. Produce ONE landscape 1536x1024 pixel-art panel for an educational story. Reference image 1 is the canonical inspector and factory model. Reference image 2 is the same inspector in a worried pose. Match these references directly and precisely: SAME young male inspector, same dark brown swept hair under the same deep olive green cap, SAME face shape, eyebrows and white eyes with black pupils, nose and smile proportions, same green collared uniform with two chest pockets and white undershirt. Preserve the character model, do not invent a different mascot, do not simplify into circles or stick limbs. High-detail chunky stepped dark contours, controlled stepped shading, warm cream factory walls, muted olive roller conveyors and orange-brown 3D cardboard boxes with pale tape, same shallow perspective and background density as the reference. Maintain crisp pixel-like edge detail, no smooth vector clip art, no glossy 3D, no low-detail game sprites. Character clearly readable when shown at 320px wide. No letters, numbers, writing, labels, arrows, diagrams or watermark in the raster.
```

## 搬送 — transport-records-v102.png

```text
The inspector is in the left third, facing right, examining transport with his clipboard, visibly concerned. In the foreground the same olive roller conveyor runs from center to right with EXACTLY TWO distinct closed taped cardboard boxes, the first centered near x=58% y=67%, the second near x=82% y=67%. They are waiting partway down the line, not yet at the clearly visible shipping doorway in the background at upper right. Show the slowed queue and the empty space before the loading bay. These two boxes will later receive separate HTML labels Q and A; leave the front faces clear. Focus on an actual factory narrative scene with substantial inspector detail, not an infographic.
```

初稿に出荷口外のトラックが生成されたため、初稿の原画像を確認して次の編集を行った。結末の前にトラックを登場させないための修正で、元の教材本文は変更していない。

```text
Use case: precise-object-edit. Edit the supplied pixel-art factory scene. Change ONLY the small exterior area visible through the upper-right shipping doorway: remove the parked truck entirely and replace it with an empty loading yard, keeping the existing sky, distant building and simple greenery. No vehicles anywhere: the truck has not arrived yet in this scene. Keep the inspector's exact face, cap, pose, clipboard, green work uniform, the two foreground cardboard boxes, roller conveyor, cream factory walls, pixel contours and all framing unchanged. No labels, text or numbers. Preserve landscape 1536x1024 composition.
```

最終保存先：`public/illustrations/l003/transport-records-v102.png`。箱のIDは実際の箱の位置にHTMLで重ねた。

## 経路 — transport-routes-v102.png

```text
The same inspector stands on the left, showing two conveyor transport routes that start near the foreground and lead to the SAME shipping doorway at the back. The short direct inner conveyor has a clearly visible raised join / low step that makes a box tilt slightly; the longer outer conveyor curves smoothly around that spot with a level box. Both are olive roller equipment of the reference factory. The two alternatives must be visually understandable from the scene itself, with dimensional belts, rails and supports. Keep inspector's head and face as detailed and as large as in reference 1, approximately left quarter, not a tiny full-body figure. No cart with a push handle. No arrows or route text: the app renders precise A/B paths and scores separately.
```

最終保存先：`public/illustrations/l003/transport-routes-v102.png`。既存のA/B線・得点・選択状態は画面側で維持した。

## 出荷 — shipping-complete-v102.png

```text
The SAME inspector at left watches inspected cardboard boxes being loaded from the SAME factory conveyor into a dimensional olive-green pickup/delivery truck at the loading doorway on the right. Show truck cabin, tires, wheels, chassis and open cargo bed in consistent three-quarter perspective, with several taped cardboard boxes loaded. Inspector is happy, holding the same clipboard, SAME face and eye design as reference 1, not a different chibi character. Warm cream walls and consistent factory windows/roller equipment. Calm afternoon rather than dramatic sunset. Leave the upper-right corner visually quiet for the app's 16:00 label. No clock numbers or text in the image.
```

最終保存先：`public/illustrations/l003/shipping-complete-v102.png`。集荷16:00はHTMLで重ねた。

## 確認

生成画像・組み込み画面・8場面一覧を開いてAIが比較した。生成指示に同一人物を指定したことだけをもって、画風一致の受入完了とは扱わない。最終判断はユーザーが実施する。
