# 固定6問の修正・総合再検証 v0.9.0

2026-12-04 JST。実装と自動検証は完了。総合判定は **CONDITIONAL**。人による承認、iPhone Safari実機の表示・操作、VoiceOver実機の確認は未実施。

| 問題 | 修正前の問題 | 今回の修正と判定根拠 | 正解 |
|---|---|---|---|
| Q57 | 上2行は回転後の共通セルがなく、ORとXORを区別できなかった | 上段左にセル1を追加。上段はORで {0,1,2,4}、XORで {0,2,4} となる。盤面の上段出力は {0,1,2,4} | ② |
| Q58 | 余分な回転・循環を含む候補も見本に合い、選択肢外を予測した | 上段の左図と出力からセル3を除去。OR→中央段抽出の各行の結果は {4,5}、{3,4}、{4,5}。別配置を予測した候補は除外された | ③ |
| Q41 | 「向きを逆に」では③の角度を説明できなかった | ③は反時計回り90°。必要な180°との差を明記 | ② |
| Q50 | ④の空白が表示欠落に見え得た | 全4択に同じ枠。④は印のない枠で、回答確定前に表示する文章は他と同じ選択肢番号のみ。読み上げ用の個数は各図形に設定 | ④ |
| Q62 | ④が共通部分だけの結果だという説明を再現できなかった | 左上と中段左の印は一致。上段中央（セル1）と下段左（セル6）の不足を記述 | ② |
| Q64 | ①を共通部分と誤認する説明があった | 下段はANDで {4,6}、回転で {0,4}、移動で {1,5}。①は個数、②は回転後の配置、④は共通セルを含む点が一致。各誤答に実際の差を説明 | ③ |

セル番号は左上から0〜8。Q57の④も逆回転とは断定せず、不足と余分な印で説明する。

OR／AND／XOR、先行回転、結果の回転・循環・中央段抽出と適用順を含む756候補を各盤面で再検査。Q57はORの同値な2表現のみ適合し、両方が②を予測。Q58の適合6候補はすべて③を予測。任意の規則まで一意とは証明しない。修正前の資料と比較し、対象6問の正解ID、4択のIDと図形の意味が一致。Q50の枠は表示用。既存の回答は問題ID・選択肢IDで引き続き読み込める。

固定問題の誤答文は `questions-v03.js` に集約。通常アプリと統合レビューは固定定義と `insights-content.js` を同順に読み込んでからカタログを作成し、共通の `LabExplanations.render` でSTEPを表示。生成問題の定義・規則、保存処理とスキーマは変更対象外。

| 検証 | 結果 |
|---|---|
| 修正案の検証スクリプト | 756候補／盤面、6問の正解・重複・修正前データ比較、Q57のOR／XOR、Q58の全行、Q62／Q64の差分を照合。PASS |
| 固定64問・学習保存 | `verify-v080.cjs` 1,308チェックと固定監査766件。全64問の定義・採点、旧スキーマ、保存・途中再開。PASS |
| 生成8,000問 | `verify-v071.cjs` 単一5,000＋複合3,000、125,921アサーション。PASS。TYPE Cは既存の実験扱い |
| Chromium／WebKit 320・375・390・430px | 本番の通常画面と統合レビューで回答前48組と、27 STEPの開始・途中・終了648組を比較。正解の非表示、誤答文、正解、図形・動き、はみ出しを照合。PASS |
| 既存の表示回帰 | 64問の解説1,456組、回転248組、集合演算416組。文字と図形の重なり・横方向の欠け・回転の開始／中間／終了・演算表示を確認。PASS |
| レビュー機能 | `verify-v072.cjs` 34件、`verify-v090.cjs` 276件。保存互換・JSON・競合・品質ゲート。PASS |
| 配布資料 | 固定16問版228枚、重点26問版184枚。リンク・画像・定義を検証。対象6問の正解非表示画像と27 STEPの修正前後を収録 |

## 修正前後の画像

[固定16問の目次](index.html) ／ [前回の調査記録](before-fixes/REPORT.md)

| 問題 | 正解非表示 | 解説STEP | 誤答比較 |
|---|---|---|---|
| Q41 | [修正前](before-fixes/questions/Q41.png) ／ [修正後](questions/Q41.png) | 1 [前](before-fixes/explanations/Q41-step-01.png) / [後](explanations/Q41-step-01.png) ・ 2 [前](before-fixes/explanations/Q41-step-02.png) / [後](explanations/Q41-step-02.png) ・ 3 [前](before-fixes/explanations/Q41-step-03.png) / [後](explanations/Q41-step-03.png) | [前](before-fixes/comparisons/Q41.png) ／ [後](comparisons/Q41.png) |
| Q50 | [修正前](before-fixes/questions/Q50.png) ／ [修正後](questions/Q50.png) | 1 [前](before-fixes/explanations/Q50-step-01.png) / [後](explanations/Q50-step-01.png) ・ 2 [前](before-fixes/explanations/Q50-step-02.png) / [後](explanations/Q50-step-02.png) | [前](before-fixes/comparisons/Q50.png) ／ [後](comparisons/Q50.png) |
| Q57 | [修正前](before-fixes/questions/Q57.png) ／ [修正後](questions/Q57.png) | 1 [前](before-fixes/explanations/Q57-step-01.png) / [後](explanations/Q57-step-01.png) ・ 2 [前](before-fixes/explanations/Q57-step-02.png) / [後](explanations/Q57-step-02.png) ・ 3 [前](before-fixes/explanations/Q57-step-03.png) / [後](explanations/Q57-step-03.png) ・ 4 [前](before-fixes/explanations/Q57-step-04.png) / [後](explanations/Q57-step-04.png) ・ 5 [前](before-fixes/explanations/Q57-step-05.png) / [後](explanations/Q57-step-05.png) | [前](before-fixes/comparisons/Q57.png) ／ [後](comparisons/Q57.png) |
| Q58 | [修正前](before-fixes/questions/Q58.png) ／ [修正後](questions/Q58.png) | 1 [前](before-fixes/explanations/Q58-step-01.png) / [後](explanations/Q58-step-01.png) ・ 2 [前](before-fixes/explanations/Q58-step-02.png) / [後](explanations/Q58-step-02.png) ・ 3 [前](before-fixes/explanations/Q58-step-03.png) / [後](explanations/Q58-step-03.png) ・ 4 [前](before-fixes/explanations/Q58-step-04.png) / [後](explanations/Q58-step-04.png) ・ 5 [前](before-fixes/explanations/Q58-step-05.png) / [後](explanations/Q58-step-05.png) | [前](before-fixes/comparisons/Q58.png) ／ [後](comparisons/Q58.png) |
| Q62 | [修正前](before-fixes/questions/Q62.png) ／ [修正後](questions/Q62.png) | 1 [前](before-fixes/explanations/Q62-step-01.png) / [後](explanations/Q62-step-01.png) ・ 2 [前](before-fixes/explanations/Q62-step-02.png) / [後](explanations/Q62-step-02.png) ・ 3 [前](before-fixes/explanations/Q62-step-03.png) / [後](explanations/Q62-step-03.png) ・ 4 [前](before-fixes/explanations/Q62-step-04.png) / [後](explanations/Q62-step-04.png) ・ 5 [前](before-fixes/explanations/Q62-step-05.png) / [後](explanations/Q62-step-05.png) | [前](before-fixes/comparisons/Q62.png) ／ [後](comparisons/Q62.png) |
| Q64 | [修正前](before-fixes/questions/Q64.png) ／ [修正後](questions/Q64.png) | 1 [前](before-fixes/explanations/Q64-step-01.png) / [後](explanations/Q64-step-01.png) ・ 2 [前](before-fixes/explanations/Q64-step-02.png) / [後](explanations/Q64-step-02.png) ・ 3 [前](before-fixes/explanations/Q64-step-03.png) / [後](explanations/Q64-step-03.png) ・ 4 [前](before-fixes/explanations/Q64-step-04.png) / [後](explanations/Q64-step-04.png) ・ 5 [前](before-fixes/explanations/Q64-step-05.png) / [後](explanations/Q64-step-05.png) ・ 6 [前](before-fixes/explanations/Q64-step-06.png) / [後](explanations/Q64-step-06.png) ・ 7 [前](before-fixes/explanations/Q64-step-07.png) / [後](explanations/Q64-step-07.png) | [前](before-fixes/comparisons/Q64.png) ／ [後](comparisons/Q64.png) |
