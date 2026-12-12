// drawGene — dossier des pièces sur l'ordinateur : chaque pièce créée est aussi enregistrée comme fichier .drawgene
// dans un dossier choisi une fois (Chrome / Edge). Le dossier est retenu ; Windows peut redemander l'autorisation.
(function(){
const CLE='dossier-pieces';
const ok=()=>'showDirectoryPicker' in window;
const nomFichier=n=>String(n||'Pièce').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/["]/g,'po').replace(/[']/g,'pi').replace(/[\\/:*?<>|]+/g,'_').replace(/\s+/g,' ').trim().slice(0,120)+'.drawgene';
async function dossier(demander){if(!ok())return null;let h=await (window.DGStore?DGStore.get(CLE):undefined);
  if(h){try{let p=await h.queryPermission({mode:'readwrite'});if(p!='granted'&&demander)p=await h.requestPermission({mode:'readwrite'});if(p=='granted')return h}catch(e){}if(!demander)return null}
  if(!demander)return null;
  try{h=await showDirectoryPicker({id:'drawgene-pieces',mode:'readwrite',startIn:'documents'});window.DGStore&&DGStore.put(CLE,h);return h}catch(e){return null}}
// enregistre la pièce (élément de bibliothèque) dans le dossier ; demande le dossier la première fois
async function enregistrer(it){if(!ok())return null;const h=await dossier(true);if(!h)return null;
  try{const f=await h.getFileHandle(nomFichier(it.name),{create:true});const w=await f.createWritable();await w.write(JSON.stringify({drawgene:'piece',item:it},null,1));await w.close();return h.name}catch(e){return null}}
// relit toutes les pièces du dossier et les met dans la bibliothèque (pratique sur un autre ordinateur ou après un nettoyage)
async function relire(){const h=await dossier(true);if(!h)return 0;let n=0;
  for await(const [nom,e] of h.entries()){if(e.kind!='file'||!/\.drawgene$/i.test(nom))continue;try{const o=JSON.parse(await (await e.getFile()).text());if(o.drawgene=='piece'&&o.item&&window.DGLib){DGLib.add(o.item);n++}}catch(x){}}return n}
async function changer(){if(!ok()){alert('Ce navigateur ne permet pas de choisir un dossier. Utilisez Chrome ou Edge.');return null}
  try{const h=await showDirectoryPicker({id:'drawgene-pieces',mode:'readwrite',startIn:'documents'});window.DGStore&&DGStore.put(CLE,h);return h.name}catch(e){return null}}
window.DGDossier={ok,enregistrer,relire,changer,nomFichier};
})();
