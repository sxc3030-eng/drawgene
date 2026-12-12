// drawGene — mémoire durable : la bibliothèque et les projets récents sont copiés dans IndexedDB
// (beaucoup plus de place que localStorage, et le navigateur est prié de ne jamais l'effacer).
// Si localStorage se vide ou déborde, on reprend la copie d'IndexedDB.
(function(){
const DB='drawgene',ST='kv';let dbp=null;
function db(){if(!dbp)dbp=new Promise((ok,ko)=>{if(!window.indexedDB){ko(new Error('pas d\'IndexedDB'));return}const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});return dbp}
function tx(mode,f){return db().then(d=>new Promise((ok,ko)=>{const t=d.transaction(ST,mode),s=t.objectStore(ST),q=f(s);t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>ko(t.error)}))}
const DGStore={
  put(k,v){return tx('readwrite',s=>s.put(v,k)).catch(()=>{})},
  get(k){return tx('readonly',s=>s.get(k)).catch(()=>undefined)},
  // au démarrage : si une liste est vide (ou plus courte) ici mais pleine dans IndexedDB, on la remet
  restaurer(cles){return Promise.all(cles.map(async k=>{const v=await DGStore.get(k);let l=null;try{l=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
    const n=a=>Array.isArray(a)?a.length:0;
    if(Array.isArray(v)&&n(v)>n(l)){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}dispatchEvent(new CustomEvent('dgstore',{detail:{key:k,value:v}}))}
    else if(Array.isArray(l)&&n(l)>n(v))DGStore.put(k,l)}))}};
window.DGStore=DGStore;
// demande au navigateur de garder nos données pour de bon (pas d'effacement quand le disque se remplit)
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()})}catch(e){}
DGStore.restaurer(['drawgene-lib','drawgene-recents']);
})();
