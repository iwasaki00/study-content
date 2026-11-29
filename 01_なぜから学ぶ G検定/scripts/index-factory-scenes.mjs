import{readdir,writeFile}from'node:fs/promises';
const files=await readdir('docs/screenshots/v1.0.2/scenes'),groups=new Map();
for(const file of files){const m=file.match(/^(L00[3-6]-.+)-(320|390)-(chromium|webkit-mobile)\.png$/);if(!m)continue;if(!groups.has(m[1]))groups.set(m[1],{});groups.get(m[1])[`${m[2]}-${m[3]}`]=file;}
let md='# 第1〜4話の連続画面一覧 v1.0.2\n\n27状態×2幅×2ブラウザの実画面を一覧化。320pxは本文・操作文字150%。プロローグの3コマは同じ画面内に縦に並ぶ。以下のIDは撮影ファイル名であり、保存データの場面IDを変更するものではない。\n\n|撮影状態|390 Chromium|390 WebKit|320/150% Chromium|320/150% WebKit|\n|---|---|---|---|---|\n';
for(const[id,values]of[...groups].sort(([a],[b])=>a.localeCompare(b))){md+='|'+id+'|'+['390-chromium','390-webkit-mobile','320-chromium','320-webkit-mobile'].map(k=>{if(!values[k])throw Error(`Missing ${id} ${k}`);return`[画像](./screenshots/v1.0.2/scenes/${values[k]})`}).join('|')+'|\n';}
await writeFile('docs/FACTORY_SCENE_INDEX_v1.0.2.md',md);console.log({states:groups.size,screenshots:files.filter(f=>f.endsWith('.png')).length});
