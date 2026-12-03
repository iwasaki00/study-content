import{chromium}from'@playwright/test';
import{readFile,mkdir,writeFile}from'node:fs/promises';
import{createHash}from'node:crypto';
const url='https://iwasaki00.github.io/study-content/01_なぜから学ぶ%20G検定/app/';
const out='docs/screenshots/v1.0.2/public-final';await mkdir(out,{recursive:true});
const browser=await chromium.launch(),scenes=[];
try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),page=await context.newPage();page.setDefaultTimeout(20000);
 await page.goto(url);const click=name=>page.getByRole('button',{name,exact:true}).click();
 await page.getByRole('button',{name:/^3分で全体像を見る/}).click();await click('第1話で、AIの学び方を試す');
 for(const name of['仕分け台へ行く','最初の箱を流す','検査済みの箱を見本に加える','搬送の様子を見る'])await click(name);
 for(const[mode,name]of[['records','transport-records-v102'],['routes','transport-routes-v102'],['ending','shipping-complete-v102']]){
  const figure=page.locator(`.factory-artwork-${mode}`),img=figure.locator('img.factory-picture');await img.waitFor();await img.evaluate(n=>n.decode());
  const src=await img.getAttribute('src');if(!src.endsWith(`/l003/${name}.png`))throw Error('Unexpected remote image');
  const response=await context.request.get(new URL(src,page.url()).href),bytes=await response.body(),local=await readFile(`public/illustrations/l003/${name}.png`);
  scenes.push({mode,revision:await figure.getAttribute('data-artwork-revision'),src,status:response.status(),sha256:createHash('sha256').update(bytes).digest('hex'),matchesLocalFile:bytes.equals(local),images:await figure.locator('.factory-picture-frame img').count(),svgOrCanvasInBackground:await figure.locator('.factory-picture-frame svg,.factory-picture-frame canvas').count()});
  await page.screenshot({path:`${out}/${mode}-390.png`,fullPage:true});
  if(mode==='records'){await click('似た搬送記録をまとめる');await click('別の搬送経路を試す');}
  if(mode==='routes'){await click('2つの運び方を比べる');await click('出荷を見届ける');}
 }
 await writeFile('docs/FACTORY_PUBLIC_FINAL_SCREEN_v1.0.2.json',JSON.stringify({checkedAt:'2026-12-03',url,serviceWorkers:'blocked to inspect current public origin',scenes},null,2)+'\n');console.log(scenes);
 if(scenes.some(s=>s.revision!=='1.0.2'||s.status!==200||!s.matchesLocalFile||s.images!==1||s.svgOrCanvasInBackground!==0))throw Error('Remote image verification failed');
}finally{await browser.close();}
