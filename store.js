// drawGene — mémoire durable.
// La bibliothèque et les projets récents vivent dans IndexedDB (grande place, gardée par le navigateur) et NON plus dans
// localStorage (5 Mo, qui débordait et faisait échouer l'enregistrement du projet sans rien dire).
// Plusieurs fenêtres (2D, 3D, aperçu) se préviennent entre elles quand une liste change.
(function(){
const DB='drawgene',ST='kv';let dbp=null;
function db(){if(!dbp)dbp=new Promise((ok,ko)=>{if(!window.indexedDB){ko(new Error('pas d\'IndexedDB'));return}const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});return dbp}
function tx(mode,f){return db().then(d=>new Promise((ok,ko)=>{const t=d.transaction(ST,mode),s=t.objectStore(ST),q=f(s);t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>ko(t.error)}))}
const canal=('BroadcastChannel' in window)?new BroadcastChannel('drawgene'):null;
const DGStore={
  put(k,v){return tx('readwrite',s=>s.put(v,k)).catch(()=>{})},
  get(k){return tx('readonly',s=>s.get(k)).catch(()=>undefined)},
  // une liste persistante : charge IndexedDB + ancienne copie localStorage (fusion, rien ne se perd), puis libère localStorage
  liste(k,cle,auChargement){let ancien=null;try{ancien=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
    const fusion=(...ls)=>{const m=new Map();ls.forEach(l=>(Array.isArray(l)?l:[]).forEach(x=>{const id=cle(x),o=m.get(id);if(!o||(x.t||0)>=(o.t||0))m.set(id,x)}));return[...m.values()]};
    const L={mem:Array.isArray(ancien)?ancien:[],pret:false,
      ecrire(v){L.mem=v;const p=DGStore.put(k,v).then(()=>{try{localStorage.removeItem(k)}catch(e){}canal&&canal.postMessage(k)});return p}};
    DGStore.get(k).then(v=>{const avant=L.mem;L.mem=fusion(v,ancien,avant);L.pret=true;
      if(JSON.stringify(L.mem)!==JSON.stringify(v))L.ecrire(L.mem);else{try{localStorage.removeItem(k)}catch(e){}}auChargement&&auChargement(L.mem)});
    canal&&canal.addEventListener('message',e=>{if(e.data===k)DGStore.get(k).then(v=>{if(Array.isArray(v)){L.mem=v;auChargement&&auChargement(v)}})});
    return L}};
window.DGStore=DGStore;
// demande au navigateur de garder nos données pour de bon (pas d'effacement quand le disque se remplit)
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()})}catch(e){}
// enregistrement du projet impossible (mémoire pleine) : on prévient au lieu de perdre en silence
let averti=0;window.DGPlein=function(){if(Date.now()-averti<60000)return;averti=Date.now();try{DGLog&&DGLog.log('ERREUR','mémoire pleine : enregistrement du projet impossible')}catch(e){}
  alert('⚠ La mémoire de drawGene est pleine : le projet n\'a pas pu être enregistré.\n\nFaites 💾 Enregistrer pour garder un fichier, puis retirez des projets récents (📂 Ouvrir → ✕) ou des pièces inutiles de la bibliothèque.')};
})();
