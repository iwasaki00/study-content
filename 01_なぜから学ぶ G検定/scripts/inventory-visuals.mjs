import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name).replaceAll('\\','/')]);
const scenes={
 'rules-vs-examples':'ルールと多様な箱の対比','ml-inspected-samples':'検査済み見本と別の判定対象','dl-box-feature':'カメラとへこみの観察',
 'usual-shipping':'いつもの出荷','packaging-stopped':'包装機停止','boxes-arriving':'15時に箱が到着','sorting-background':'AI試運転・誤判定・再判定の背景','box-sprite':'Q/Wと照明実験の動的な箱',
 'transport-records':'搬送記録・箱の滞留','transport-routes':'近道と遠回り','shipping-complete':'16時の集荷・結末','evaluation-trial':'第2話の試運転・発見・比較・結末',
 'practice-inspection':'練習データの箱と記録','fresh-boxes':'新着の別の箱','two-lines':'明暗の2ライン','missed-boxes':'暗い条件での見逃し','lighting-adjustment':'照明の改善','human-review':'人へのAI判断と確認',
 'shelter-welcome':'動物保護施設の導入','animal-photos':'検査済み猫犬の写真','cat-pixel-source':'画素値・学習入力','varied-animals':'多様な猫犬','dl-applications':'画像認識等の応用','shelter-ending':'施設の結末',
 'labelled-photos':'答え付き写真','mistaken-cat':'誤分類の発見','network-investigation':'ネットワークを調べる','trained-review':'学習後の振り返り',
 'cat-16':'畳み込み入力16×16猫','dog-16':'畳み込み入力16×16犬','shadowed-photo':'影のある写真','pattern-comparison':'模様の比較','filter-investigation':'フィルタを試す','image-lab-ending':'画像ラボの結末',
 'library-intro':'図書館の導入','bridge-context':'橋の文脈','chopsticks-context':'箸の文脈','librarian-problem':'司書の困りごと','library-ending':'図書館の結末',
 'story-preparation':'生成の導入','candidate-choices':'次の候補','token-generation':'1トークンずつ生成','story-comparison':'生成結果の比較','fact-check-ending':'文章の正しさと結末',
};
const group=f=>/\/l(\d+)\//.test(f)?'L'+f.match(/\/l(\d+)\//)[1]:'CH0';
const newNames=['transport-records','transport-routes','shipping-complete','evaluation-trial'];
const rows=walk('public').filter(f=>/\.(png|webp|svg)$/.test(f)).map(f=>{
 const name=path.basename(f,path.extname(f)),lesson=f.includes('/illustrations/')?(name==='evaluation-trial'?'L004':name==='box-sprite'?'L003/L006':group(f)):'共通UI';
 const functional=['box-sprite','cat-pixel-source','cat-16','dog-16'].includes(name),icon=!f.includes('/illustrations/');
 const unit=lesson==='CH0'||/L00[3-6]/.test(lesson),changed=newNames.includes(name);
 const b=readFileSync(f),dimensions=f.endsWith('.png')?`${b.readUInt32BE(16)}×${b.readUInt32BE(20)}`:'SVG';
 const comparison=['rules-vs-examples','animal-photos','varied-animals','pattern-comparison','story-comparison'].includes(name);
 const explanation=['ml-inspected-samples','dl-box-feature','dl-applications','candidate-choices'].includes(name);
 return {path:f,lesson,scene:scenes[name]??'アプリアイコン・インストール表示',role:icon?'アイコン的画像':functional?'説明図の計算入力・部品':comparison?'比較図':explanation?'説明図（場面挿絵）':'物語挿絵',style:icon?'UIベクター／ラスタ':functional?'機能用ピクセル素材':'クリーム背景・緑/黄土のドット挿絵',target:unit?'工場シリーズ（重点確認）':icon?'共通UI（維持）':'同章内（簡易確認）',replace:changed?'A：旧SVG人物・設備を置換':icon?'維持：共通UI':'維持：同章の画風と整合',dimensions};
});
const native=[
 ['src/components/ShippingArtwork.tsx','L003','3コマの時計・集荷札、AI試運転、Q/Wとレーン','説明図・計算連動部品','PNG背景＋SVG/HTMLラベル','対象：工場','維持：既存の計算連動'],
 ['src/components/ShippingIllustration.tsx','L003/L004','搬送・経路・出荷・評価100箱','物語挿絵＋比較図','旧：丸い人物の平面SVG → 新：ドットPNG＋計算図','対象：工場','A：人物/背景を4枚のPNGへ置換、図は維持'],
 ['src/components/Simulations.tsx','L003','最近傍の点群、K-means、報酬グリッド','説明図・比較図','SVG/HTML・意味のある色と数値','対象：UI色のみ','維持：実計算の機能図'],
 ['src/components/BeginnerGuide.tsx','CH0','AI⊃機械学習⊃DL、層の模式図','説明図','HTML/CSSの入れ子・工程','対象：UI色のみ','維持：包含・模式図として必要'],
 ['src/components/EvaluationEpisode.tsx','L004','A/B100箱、比較表、混同行列','比較図','HTMLグリッド・表','対象：UI色のみ','維持：判定データから生成'],
 ['src/components/GeneralizationEpisode.tsx','L005','練習/新着8箱と成績','比較図','HTMLカード・状態ラベル','対象：UI色のみ','維持：実計算の結果'],
 ['src/components/FairnessEpisode.tsx','L006','明暗の箱・観測特徴値・改善前後','比較図','PNG箱＋HTMLデータ表示','対象：工場','維持：計算と明暗状態'],
 ['src/components/DeepLearningEpisode.tsx','L007','画素、層、ニューラルネットワーク','説明図','canvas/HTML・数値','対象：UI色のみ','維持：画素計算'],
 ['src/components/TrainingEpisode.tsx','L008','ネットワーク・勾配・誤差の推移','説明図','SVG/HTML・数値','対象：UI色のみ','維持：実計算'],
 ['src/components/CnnEpisode.tsx','L009','畳み込み・活性化・プーリング・特徴マップ','説明図・比較図','canvas/HTML・16×16入力','対象：UI色のみ','維持：画素値と結果'],
 ['src/components/LanguageEpisode.tsx','L010','トークン・ベクトル・Attention・Transformer','説明図','SVG関係線＋HTML表','対象：UI色のみ','維持：関係の実計算'],
 ['src/components/GenerativeEpisode.tsx','L011','次トークン候補・分布・生成比較','比較図','HTML棒・候補カード','対象：UI色のみ','維持：確率と生成結果'],
 ['src/components/SyllabusCoverageMap.tsx','知識マップ55項目','対応度A/B/C/D、分野・根拠カード','説明図・アイコン的表示','CSSバッジ・数値・展開構造','対象：UI色のみ','維持：物語挿絵ではない'],
];
for(const m of readFileSync('src/data/supplement.ts','utf8').matchAll(/\["([HEMPLG]\d\d)","([^"]+)"/g))native.push(['src/data/supplement.ts → src/components/Supplement.tsx','CARD-'+m[1],m[2],'説明図／比較図','HTML工程・対比・数式・表','対象：UI色のみ','維持：28枚は図解系カード']);
const header='|ファイル/描画元|使用教材|場面|役割|画風|統一対象|差し替え|\n|---|---|---|---|---|---|---|\n';
const line=r=>'|'+r.map(x=>String(x).replaceAll('|','／')).join('|')+'|\n';
mkdirSync('docs/screenshots/v1.0.1',{recursive:true});
writeFileSync('docs/VISUAL_ASSET_INVENTORY_v1.0.1.md',`# 画像資産の棚卸し v1.0.1\n\npublicを配信元として全件列挙。app/distの複製は別資産に数えない。${rows.length}点のファイル、${native.length}件の埋め込み描画/カード。PNGの寸法は実ファイルのヘッダーから取得。使用場面はコンポーネントの参照と照合。\n\n## PNG / WebP / SVGファイル\n\n`+header+rows.map(r=>line([`${r.path} (${r.dimensions})`,r.lesson,r.scene,r.role,r.style,r.target,r.replace])).join('')+'\n## 埋め込みSVG・canvas・画像風コンポーネント\n\n'+header+native.map(line).join('')+'\n※元の旧SVGは独立した画像ファイルではなくShippingIllustration.tsxの描画。未使用だった旧プロローグ/仕分け分岐も同ファイルの整理対象。学習の場面ID・データは変更しない。\n');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
writeFileSync('docs/VISUAL_GALLERY_v1.0.1.html','<!doctype html><html lang="ja"><meta charset="utf-8"><title>画像棚卸し v1.0.1</title><style>body{font:16px sans-serif;background:#f7f5eb;color:#263e33;margin:24px}section{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}figure{margin:0;padding:12px;background:white;border:1px solid #b7c4b4;border-radius:12px}img{width:100%;height:210px;object-fit:contain;image-rendering:pixelated}figcaption{overflow-wrap:anywhere;line-height:1.6}h2{margin-top:30px}</style><h1>画像棚卸し v1.0.1</h1>'+['CH0','L003','L004','L005','L006','L007','L008','L009','L010','L011','共通UI'].map(g=>`<h2>${g}</h2><section data-group="${g}">`+rows.filter(r=>r.lesson.split('/').includes(g)).map(r=>`<figure><img src="../${escape(r.path)}" alt="${r.scene}"><figcaption>${r.path}<br>${r.scene} · ${r.replace}</figcaption></figure>`).join('')+'</section>').join('')+'</html>\n');
console.log({files:rows.length,native:native.length});
