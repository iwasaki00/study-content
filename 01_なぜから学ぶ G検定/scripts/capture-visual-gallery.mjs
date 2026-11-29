import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}});
 await page.goto(pathToFileURL(resolve('docs/VISUAL_GALLERY_v1.0.1.html')).href);
 await page.locator('img').evaluateAll(images=>Promise.all(images.map(n=>n.decode())));
 for(const group of ['CH0','L003','L004','L005','L006','L007','L008','L009','L010','L011'])
  await page.locator(`section[data-group="${group}"]`).screenshot({path:`docs/screenshots/v1.0.1/gallery-${group}.png`});
}finally{await browser.close();}
