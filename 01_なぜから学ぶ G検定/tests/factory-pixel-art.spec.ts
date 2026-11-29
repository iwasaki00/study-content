import{test,expect,type Page}from'@playwright/test';
const out='docs/screenshots/v1.0.2';
const click=(p:Page,name:string)=>p.getByRole('button',{name,exact:true}).click();
async function ready(p:Page){
 await p.locator('main img:visible').evaluateAll(nodes=>Promise.all(nodes.map(n=>(n as HTMLImageElement).decode())));
 await p.locator('main svg image').evaluateAll(nodes=>Promise.all(nodes.map(n=>new Promise<void>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve();i.onerror=()=>reject(Error(n.getAttribute('href')!));i.src=n.getAttribute('href')!;}))));
}
async function shot(p:Page,id:string,width:number){
 await ready(p);
 expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 for(const image of await p.locator('img.factory-picture').all()){
  expect(await image.evaluate((n:HTMLImageElement)=>n.complete&&n.naturalWidth===1536&&n.naturalHeight===1024)).toBe(true);
  const b=await image.boundingBox();expect(b!.x).toBeGreaterThanOrEqual(0);expect(b!.x+b!.width).toBeLessThanOrEqual(width+1);
 }
 await p.screenshot({path:`${out}/scenes/${id}-${width}-${test.info().project.name}.png`,fullPage:true,animations:'disabled'});
}
async function tile(p:Page,id:string,width:number,selector:string){
 await ready(p);await p.locator(selector).screenshot({path:`${out}/tiles/${id}-${width}-${test.info().project.name}.png`,animations:'disabled'});
}
async function setup(p:Page,width:number){
 await p.setViewportSize({width,height:844});await p.goto('/');
 await p.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise<void>(r=>navigator.serviceWorker.addEventListener('controllerchange',()=>r(),{once:true}));});
 if(width===320){const size=await p.locator('main').evaluate(n=>parseFloat(getComputedStyle(n).fontSize));await p.addStyleTag({content:`main{font-size:${size*1.5}px}main :is(p,button,summary,figcaption,strong,li,.factory-evaluation-labels){font-size:inherit!important}`});}
}
for(const width of[390,320]){
 test(`${width}px：工場8場面を実画面で撮影し、新PNGの直接表示とQ/A・16時を確認`,async({page,context})=>{
  await setup(page,width);await context.setOffline(true);
  await page.getByRole('button',{name:/^3分で全体像を見る/}).click();await click(page,'第1話で、AIの学び方を試す');
  await shot(page,'L003-01-prologue',width);
  for(let i=0;i<3;i++){await ready(page);await page.locator('.pixel-prologue-frame').nth(i).screenshot({path:`${out}/tiles/0${i+1}-${width}-${test.info().project.name}.png`});}
  await click(page,'仕分け台へ行く');await shot(page,'L003-02-ai-trial',width);await tile(page,'04',width,'.pixel-sorting-frame');
  await click(page,'最初の箱を流す');await shot(page,'L003-03-misclassified',width);await tile(page,'05',width,'.pixel-sorting-frame');
  await expect(page.locator('.pixel-sorting-canvas')).toHaveAttribute('data-verdict','不良');
  await click(page,'検査済みの箱を見本に加える');await shot(page,'L003-04-sample-added',width);await expect(page.locator('.pixel-sorting-canvas')).toHaveAttribute('data-verdict','良品');
  await click(page,'搬送の様子を見る');
  for(const[id,mode,image]of[['06','records','transport-records-v102'],['07','routes','transport-routes-v102'],['08','ending','shipping-complete-v102']]){
   const figure=page.locator(`.factory-artwork-${mode}`);await expect(figure).toHaveAttribute('data-artwork-revision','1.0.2');
   await expect(figure.locator('img.factory-picture')).toHaveAttribute('src',new RegExp(`/l003/${image}\\.png$`));
   await expect(figure.locator('.factory-picture-frame svg,.factory-picture-frame canvas')).toHaveCount(0);
   await expect(figure.locator('.factory-picture-frame img')).toHaveCount(1);
   await shot(page,`L003-${id}-${mode}`,width);await tile(page,id,width,'.factory-picture-frame');
   if(mode==='records'){
    await expect(figure.locator('[data-box-label]')).toHaveText(['Q','A']);await click(page,'似た搬送記録をまとめる');await shot(page,'L003-06b-grouped',width);await click(page,'別の搬送経路を試す');
   }
   if(mode==='routes'){
    await click(page,'2つの運び方を比べる');await shot(page,'L003-07b-speed',width);await click(page,'箱を丁寧に運ぶ');await shot(page,'L003-07c-care',width);await click(page,'出荷を見届ける');
   }
   if(mode==='ending')await expect(figure.locator('.factory-pickup-time')).toHaveText('集荷 16:00');
  }
 });
 test(`${width}px：第2話の全物語場面をオフライン連続撮影`,async({page,context})=>{
  await setup(page,width);await context.setOffline(true);await click(page,'コース');await page.locator('.evaluation-course').getByRole('button',{name:'第2話を始める',exact:true}).click();
  await shot(page,'L004-01-intro',width);
  for(const[id,label]of[['02-result','100箱を流す'],['03-comparison','別の仕分け設定で試す'],['04-ending','見るべき数字を振り返る']]){await click(page,label);await shot(page,`L004-${id}`,width);}
 });
 test(`${width}px：第3話の全物語場面をオフライン連続撮影`,async({page,context})=>{
  await setup(page,width);await context.setOffline(true);await click(page,'コース');await page.locator('.generalization-course').getByRole('button',{name:'第3話を始める',exact:true}).click();
  await shot(page,'L005-01-intro',width);
  for(const[id,label]of[['02-practice','へこみだけを見る判定を試す'],['03-refined','ロット番号も見て判定を細かくする'],['04-comparison','新しく届いた8箱で試す'],['05-ending','どの箱で確かめるか振り返る']]){await click(page,label);await shot(page,`L005-${id}`,width);}
 });
 test(`${width}px：第4話の全物語場面と照明改善前後をオフライン連続撮影`,async({page,context})=>{
  await setup(page,width);await context.setOffline(true);await click(page,'コース');await page.locator('.fairness-course').getByRole('button',{name:'第4話を始める',exact:true}).click();
  await shot(page,'L006-01-intro',width);
  for(const[id,label]of[['02-results','2つのラインで試してみる'],['03-investigation','何が違うのか調べる'],['04-lighting','照明を見直してみる'],['04b-adjusted','暗いラインの照明を調整する'],['05-bias','用意したデータを振り返る'],['06-fairness','人に関わるAIの判断も考える'],['07-ending','第4話をまとめる']]){await click(page,label);await shot(page,`L006-${id}`,width);}
 });
}
