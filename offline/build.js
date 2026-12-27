/* Builds the whole site, then makes it work offline:  node offline/build.js
   1. runs Manifest's site build (tools/cli.js), which rewrites every built page;
   2. adds the offline helper to the front page (with a line that says what is saved), the category pages, and Show Me How;
   3. writes sw.js, which lists every page and game to save, marked by its contents, so any change to the site is a new version.
   Kept apart from tools/, which is a copy of Manifest's kit. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const here=__dirname,root=path.resolve(process.argv[2]||path.join(here,'..')),p=(...x)=>path.join(root,...x);
execFileSync(process.execPath,[p('tools','cli.js'),'site',p('site.json'),root],{stdio:'inherit'});
const cfg=JSON.parse(fs.readFileSync(p('site.json'),'utf8')),part=f=>fs.readFileSync(path.join(here,f),'utf8').trim();
const games=cfg.apps.filter(a=>a.file).map(a=>a.folder),hubs=fs.readdirSync(root).filter(d=>!games.includes(d)&&(d==='install'||d==='more-apps'||(cfg.categories||[]).some(c=>c.folder===d))&&fs.existsSync(p(d,'index.html')));
const once=(s,find,put,what)=>{if(s.split(find).length!==2)throw new Error(`${what}: expected one "${find}". The site build has changed, so offline/build.js needs a look.`);return s.replace(find,()=>put)};
const edit=(file,fn)=>fs.writeFileSync(p(file),fn(fs.readFileSync(p(file),'utf8')));
const end=(s,add,what)=>{const i=s.lastIndexOf('</body>');if(i<0)throw new Error(what+' has no </body>');return s.slice(0,i)+add+'\n'+s.slice(i)};
edit('index.html',s=>end(once(s,'</header>','  <p id="offline" role="status" style="margin-top:8px;font-weight:600" hidden></p>\n</header>','index.html'),`<script id="offline-js">\n${part('page.js')}\n</script>`,'index.html'));
for(const h of hubs)edit(h+'/index.html',s=>end(s,`<script id="offline-js">if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(function(){});</script>`,h));
const files={},add=(dir,name)=>{const f='./'+(dir?dir+'/':'')+(name==='index.html'?'':name);files[f]=crypto.createHash('sha256').update(fs.readFileSync(p(dir,name))).digest('hex').slice(0,10)};
for(const dir of ['',...hubs,...games])for(const name of fs.readdirSync(p(dir)).sort())if(name==='index.html'||name==='manifest.webmanifest'||name.endsWith('.png'))add(dir,name);
const list=JSON.stringify(files,null,1),template=part('sw.template.js'),mark=crypto.createHash('sha256').update(template+list).digest('hex').slice(0,10);
fs.writeFileSync(p('sw.js'),template.replace('__CACHE__','chg-offline-'+mark).replace('__GAMES__',JSON.stringify(games)).replace('__FILES__',()=>list)+'\n');
console.log(`Offline: sw.js saves ${Object.keys(files).length} files, with ${games.length} games (version ${mark}).`);
