import{chromium}from'@playwright/test';
import{mkdir,writeFile}from'node:fs/promises';
const url='https://iwasaki00.github.io/study-content/01_なぜから学ぶ%20G検定/app/';
const out='docs/screenshots/v1.0.2/public-before';await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),page=await context.newPage();page.setDefaultTimeout(20000);
 await page.goto(url);const click=name=>page.getByRole('button',{name,exact:true}).click();
 await page.getByRole('button',{name:/^3分で全体像を見る/}).click();await click('第1話で、AIの学び方を試す');
 const capture=async(id,locator)=>{await locator.waitFor();await locator.screenshot({path:`${out}/${id}-figure.png`});};
 for(let i=0;i<3;i++)await capture(String(i+1).padStart(2,'0'),page.locator('.pixel-prologue').nth(i));
 await click('仕分け台へ行く');await capture('04',page.locator('.pixel-sorting'));
 await click('最初の箱を流す');await capture('05',page.locator('.pixel-sorting'));
 await click('検査済みの箱を見本に加える');await click('搬送の様子を見る');
 const scenes=[];
 for(const[id,mode]of[['06','records'],['07','routes'],['08','ending']]){
  const image=page.locator('.episode-scene > .shipping-illustration');await capture(id,image);
  await page.screenshot({path:`${out}/${id}-page.png`,fullPage:true});
  scenes.push({mode,url:page.url(),tag:await image.evaluate(n=>n.tagName),pngs:await image.locator('image').count(),circles:await image.locator('circle').count(),paths:await image.locator('path').count(),text:await image.textContent()});
  if(mode==='records'){await click('似た搬送記録をまとめる');await click('別の搬送経路を試す');}
  if(mode==='routes'){await click('2つの運び方を比べる');await click('出荷を見届ける');}
 }
 await writeFile('docs/FACTORY_PUBLIC_SCREEN_TRACE_v1.0.2.json',JSON.stringify({url,checkedAt:'2026-11-30',serviceWorkers:'blocked to inspect current public origin',scenes},null,2)+'\n');
 console.log(scenes.map(({mode,tag,pngs,circles,paths})=>({mode,tag,pngs,circles,paths})));
}finally{await browser.close();}
