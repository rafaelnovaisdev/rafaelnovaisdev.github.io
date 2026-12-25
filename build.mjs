// Monta dist/: index.html (regras + mqtt inline), manifest, service worker, ícones
import fs from 'fs';
const rules=fs.readFileSync('shared/rules.js','utf8').replace(/^export \{[^}]*\};?\s*$/m,'');
let html=fs.readFileSync('app/index.html','utf8');
const mq=fs.readFileSync('app/mqtt.min.js','utf8').replace(/<\/script/g,'<\\/script');
if(!html.includes('/*@RULES*/'))throw new Error('falta /*@RULES*/');
if(!html.includes('/*@I18N*/'))throw new Error('falta /*@I18N*/');
html=html.replace('/*@I18N*/',()=>fs.readFileSync('app/i18n.js','utf8')).replace('/*@RULES*/',()=>rules).replace('<script src="mqtt.min.js"></script>',()=>'<script>'+mq+'</script>');
const server=process.env.RIC_SERVER??'';
html=html.replace('/*@CONFIG*/',()=>`window.RIC_SERVER=window.RIC_SERVER??${JSON.stringify(server)};`);
const ver=Date.now().toString(36);
html=html.replace(/@VERSION@/g,ver);
const OUT=process.env.OUT||'dist';fs.mkdirSync(OUT,{recursive:true});
fs.writeFileSync(OUT+'/index.html',html);
for(const f of fs.readdirSync('app/public'))fs.copyFileSync('app/public/'+f,OUT+'/'+f);
fs.writeFileSync(OUT+'/sw.js',fs.readFileSync('app/sw.js','utf8').replace(/@VERSION@/g,ver));
console.log('dist ok',ver,'server=',server||'(MQTT)');
