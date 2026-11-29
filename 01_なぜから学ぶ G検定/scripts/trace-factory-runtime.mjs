import{createServer}from'node:http';
import{readFile,writeFile,mkdir}from'node:fs/promises';
import{resolve,sep,extname}from'node:path';
import{createHash}from'node:crypto';
import{chromium}from'@playwright/test';
const phase=process.argv[2]??'before';
if(!['before','after'].includes(phase))throw Error('before/after only');
const out=`docs/screenshots/v1.0.2/${phase}`;await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),prefix=url.pathname.startsWith('/menu/')?'/menu/':'/normal/';
  if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  const root=resolve(prefix==='/menu/'?'app':'dist'),file=resolve(root,decodeURIComponent(url.pathname.slice(prefix.length))||'index.html');
  if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
  res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[extname(file)]??'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch(),evidence=[];
try{
 for(const prefix of ['normal','menu']){
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();page.setDefaultTimeout(15000);
  const address=server.address();await page.goto(`http://127.0.0.1:${address.port}/${prefix}/`);
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:/^3分で全体像を見る/}).click();await click('第1話で、AIの学び方を試す');
  for(const name of ['仕分け台へ行く','最初の箱を流す','検査済みの箱を見本に加える','搬送の様子を見る'])await click(name);
  for(const mode of ['records','routes','ending']){
   const figure=page.locator('.factory-artwork');await figure.waitFor();
   const raster=figure.locator('.factory-picture');const tag=await raster.evaluate(n=>n.tagName);
   const href=tag.toLowerCase()==='img'?await raster.getAttribute('src'):await raster.locator('image').getAttribute('href');
   const imageUrl=new URL(href,page.url()).href;
   await page.evaluate(url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(true);i.onerror=reject;i.src=url;}),imageUrl);
   const response=await context.request.get(imageUrl),bytes=await response.body();
   const local=await readFile('public/'+new URL(imageUrl).pathname.split('/').slice(2).join('/'));
   evidence.push({prefix,url:page.url(),mode,heading:await page.getByRole('heading',{level:1}).textContent(),tag,imageUrl,status:response.status(),sha256:createHash('sha256').update(bytes).digest('hex'),matchesPublic:bytes.equals(local),canvases:await figure.locator('canvas').count(),rasterReferences:await figure.locator('img,svg image').count(),bodySVGPaths:await figure.locator('.factory-picture path,.factory-picture circle').count()});
   await page.screenshot({path:`${out}/${prefix}-${mode}-390.png`,fullPage:true});
   await figure.screenshot({path:`${out}/${prefix}-${mode}-figure.png`});
   if(mode==='records'){await click('似た搬送記録をまとめる');await click('別の搬送経路を試す');}
   if(mode==='routes'){await click('2つの運び方を比べる');await click('出荷を見届ける');}
  }
  await context.close();
 }
 await writeFile(`docs/FACTORY_RUNTIME_${phase.toUpperCase()}_v1.0.2.json`,JSON.stringify({phase,checkedAt:'2026-11-30',evidence},null,2)+'\n');
 console.log(evidence.map(({prefix,mode,tag,matchesPublic})=>({prefix,mode,tag,matchesPublic})));
}finally{await browser.close();await new Promise(r=>server.close(r));}
