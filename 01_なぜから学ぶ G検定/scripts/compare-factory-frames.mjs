import{writeFile,readFile}from'node:fs/promises';
import{resolve}from'node:path';
import{pathToFileURL}from'node:url';
import{chromium}from'@playwright/test';
const titles=['いつもの出荷','午前、包装機が止まる','15時、箱が一気に届く','AIで、仕分けを手伝えるかな','良品が、不良品レーンへ','仕分けた箱が、なかなか届かない','速い近道と、箱が揺れにくい遠回り','トラックが来た'];
const style='body{margin:24px;background:#f5f2e6;color:#2c4437;font:18px sans-serif}h1{font-size:28px}p{line-height:1.6}main{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}figure{margin:0;padding:10px;border:1px solid #a4b398;border-radius:12px;background:white}img{display:block;width:100%;aspect-ratio:3/2;object-fit:contain;background:#faf2de;image-rendering:pixelated}figcaption{font-size:18px;line-height:1.5;margin-top:8px}small{color:#55705a}';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1600,height:1000}});
 for(const engine of['chromium','webkit-mobile']){
  const html=`<!doctype html><html lang="ja"><meta charset="utf-8"><title>工場8場面 v1.0.2</title><style>${style}</style><h1>工場8場面の実ブラウザ比較 — v1.0.2</h1><p>${engine}・390pxで本編を実際に操作し、挿絵の表示領域を撮影。1〜5は既存の基準、6〜8は今回の修正。最終の画風確認はユーザーが実施します。</p><main>`+titles.map((title,i)=>`<figure><img src="./screenshots/v1.0.2/tiles/0${i+1}-390-${engine}.png" alt="${title}"><figcaption>${i+1}. ${title}<br><small>${i<5?'既存の基準画像':'新規PNG・v1.0.2'}</small></figcaption></figure>`).join('')+'</main></html>\n';
  const file=`docs/FACTORY_EIGHT_SCENES_${engine}_v1.0.2.html`;await writeFile(file,html);
  await page.goto(pathToFileURL(resolve(file)).href);await page.locator('img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
  await page.screenshot({path:`docs/screenshots/v1.0.2/eight-scenes-${engine}.png`,fullPage:true});
 }
 const html=`<!doctype html><html lang="ja"><meta charset="utf-8"><style>${style}main{grid-template-columns:1fr 1fr}img{height:300px;aspect-ratio:auto}</style><h1>11月30日の旧公開画面とv1.0.2の実画面比較</h1><p>左：2026-11-30に指定URLで確認したv1.0.0の旧SVG。右：ローカルv1.0.2の新しいPNG表示。12月3日の公開先もv1.0.2であることは別途確認済みです。この作業では公開操作をしていません。</p><main>`+[5,6,7].map(i=>`<figure><img src="./screenshots/v1.0.2/public-before/0${i+1}-figure.png"><figcaption>11/30の公開v1.0.0：${titles[i]}</figcaption></figure><figure><img src="./screenshots/v1.0.2/tiles/0${i+1}-390-chromium.png"><figcaption>v1.0.2：${titles[i]}</figcaption></figure>`).join('')+'</main></html>\n';
 const file='docs/FACTORY_BEFORE_AFTER_v1.0.2.html';await writeFile(file,html);await page.goto(pathToFileURL(resolve(file)).href);await page.locator('img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));await page.screenshot({path:'docs/screenshots/v1.0.2/before-after-public-v100.png',fullPage:true});
 const manifest=[];
 for(const engine of['chromium','webkit-mobile'])for(let i=0;i<8;i++){
  const file=`docs/screenshots/v1.0.2/tiles/0${i+1}-390-${engine}.png`,b=await readFile(file);manifest.push({title:titles[i],engine,file,width:b.readUInt32BE(16),height:b.readUInt32BE(20)});
 }
 await writeFile('docs/FACTORY_COMPARISON_MANIFEST_v1.0.2.json',JSON.stringify({version:'1.0.2',from:'browser screenshots, not original asset montages',frames:manifest},null,2)+'\n');
}finally{await browser.close();}
