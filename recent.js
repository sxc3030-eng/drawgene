// drawGene — projets récents : les derniers plans 2D et projets 3D, rouverts en un clic (gardés sur cet ordinateur)
(function(){
const KEY='drawgene-recents',MAX=12;
// les projets récents vivent dans IndexedDB (store.js), plus dans localStorage qui débordait
const LST=window.DGStore?DGStore.liste(KEY,r=>r.kind+'|'+r.name):null;
const lire=()=>{const l=LST?LST.mem:(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}})();return l.slice().sort((a,b)=>(b.t||0)-(a.t||0))};
function ecrire(l){l=l.slice(0,MAX);if(LST){LST.ecrire(l);return true}try{localStorage.setItem(KEY,JSON.stringify(l));return true}catch(e){return false}}
const vide=(kind,d)=>!d||(kind=='projet'?vide('2d',d.plan)&&vide('3d',d.model):kind=='2d'?!(d.ents&&d.ents.length):!(d.feats&&d.feats.length));
// le projet = le plan 2D + la 3D, sous un seul nom
const lit=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
function courant(){const plan=lit('planpro'),model=lit('planpro3d');return{name:(plan&&plan.name)||(model&&model.name)||'',plan,model}}
function projet(name){const c=courant();if(name){if(c.plan)c.plan.name=name;if(c.model)c.model.name=name;try{c.plan&&localStorage.setItem('planpro',JSON.stringify(c.plan));c.model&&localStorage.setItem('planpro3d',JSON.stringify(c.model))}catch(e){}}add('projet',name||c.name,{plan:c.plan,model:c.model})}
// la maison d'exemple (Salon / Cuisine, Chambre principale…) n'appartient à aucun projet : on la retire du plan
function estExemple(P){const n=(P&&P.ents||[]).filter(e=>e.type=='room').map(e=>e.name);return n.includes('Salon / Cuisine')||n.includes('Chambre principale')}
function sansMaison(P){if(!estExemple(P))return false;add('2d','Maison exemple',JSON.parse(JSON.stringify(P)));P.ents=P.ents.filter(e=>!['wall','door','window','room','dim'].includes(e.type));return true}
function nettoyer(){try{const P=JSON.parse(localStorage.getItem('planpro')||'null');if(P&&sansMaison(P)){localStorage.setItem('planpro',JSON.stringify(P));return true}}catch(e){}return false}
function fichier(){const c=courant();return{drawgene:'projet',name:c.name,plan:c.plan,model:c.model}}
function charger(o){window.DG_CHARGE=true;if(o.plan)sansMaison(o.plan);try{localStorage.setItem('planpro',JSON.stringify(o.plan||{ents:[]}));localStorage.setItem('planpro3d',JSON.stringify(o.model||{feats:[],nid:1,comps:[]}));localStorage.removeItem('drawgene-vue3d')}catch(e){alert('Impossible d\'ouvrir ce projet (mémoire pleine).');return false}return true}
// ajoute ou met à jour (même type + même nom) ; le plus récent en premier
function add(kind,name,data){if(vide(kind,data))return;name=String(name||'').trim()||'Sans nom — '+new Date().toLocaleString('fr-CA',{dateStyle:'short',timeStyle:'short'});
  const l=lire().filter(r=>!(r.kind==kind&&r.name==name));l.unshift({kind,name,t:Date.now(),data});ecrire(l)}
// avant d'écraser le travail à l'écran, on le range dans les récents pour ne jamais le perdre
function garderCourant(){const c=courant();add('projet',c.name,{plan:c.plan,model:c.model})}
function ouvrir(r){garderCourant();if(r.kind=='projet'){if(!charger(r.data))return;add('projet',r.name,r.data);location.href=location.pathname.split('/').pop()+'?r='+Date.now();return}
  try{localStorage.setItem(r.kind=='2d'?'planpro':'planpro3d',JSON.stringify(r.data))}catch(e){alert('Impossible d\'ouvrir ce projet (mémoire pleine).');return}
  add(r.kind,r.name,r.data);location.href=(r.kind=='2d'?'plan.html':'modele3d.html')+'?r='+Date.now()}
// récupération : les pièces et plans gardés dans la bibliothèque, ouverts dans le projet en cours
function bib(){const L=(window.DGLib?DGLib.list():[]).filter(x=>x.data&&(x.kind=='3d'?x.data.feats&&x.data.feats.length:x.data.ents&&x.data.ents.length));if(!L.length)return'';const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  return'<span style="color:#9aa0ab;margin-top:4px">♻ Gardé dans la bibliothèque (pour récupérer un projet) :</span>'+L.map(x=>'<button data-lib="'+E(x.id)+'" style="display:flex;gap:12px;align-items:center;text-align:left;background:#22252c;border:1px solid #363a44;color:#e6e7ea;border-radius:10px;padding:10px 14px;cursor:pointer;font:inherit">'+(x.thumb?'<img src="'+E(x.thumb)+'" style="width:56px;height:42px;object-fit:contain;background:#15171c;border-radius:6px">':'<span style="font-size:24px">'+(x.kind=='2d'?'📐':'🧊')+'</span>')+'<span style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+E(x.name)+'</b><small style="color:#9aa0ab">'+(x.kind=='2d'?'Plan 2D':'3D')+(x.date?' · '+new Date(x.date).toLocaleDateString('fr-CA',{day:'numeric',month:'long'}):'')+'</small></span></button>').join('')}
function ouvrirLib(it){garderCourant();const c=courant();const o=it.kind=='3d'?{name:it.name,plan:c.plan,model:{...it.data,name:it.name}}:{name:it.name,plan:{...it.data,name:it.name},model:c.model};
  if(!charger(o))return;add('projet',it.name,{plan:o.plan,model:o.model});location.href=location.pathname.split('/').pop()+'?r='+Date.now()}
function quand(t){const d=(Date.now()-t)/60000;if(d<1)return'à l\'instant';if(d<60)return'il y a '+Math.round(d)+' min';if(d<1440)return'il y a '+Math.round(d/60)+' h';return new Date(t).toLocaleDateString('fr-CA',{day:'numeric',month:'long'})}
// fenêtre « Ouvrir » : récents en gros boutons, puis « un fichier de l'ordinateur »
function fenetre(ouvrirFichier){const old=document.getElementById('dgrec');if(old){old.remove();return}
  const w=document.createElement('div');w.id='dgrec';
  w.style.cssText='position:fixed;inset:0;z-index:400;background:#000a;display:grid;place-items:center;font:14px system-ui;color:#e6e7ea';
  const l=lire();const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  w.innerHTML='<div style="width:min(520px,calc(100vw - 24px));max-height:calc(100vh - 40px);overflow:auto;background:#1b1d23;border:2px solid #3d8bff;border-radius:14px;padding:16px;display:grid;gap:10px;box-shadow:0 20px 60px #000c">'
   +'<div style="display:flex;align-items:center"><b style="flex:1;font-size:17px">📂 Ouvrir un projet</b><button data-x style="background:#2f333c;border:1px solid #363a44;color:#e6e7ea;border-radius:8px;padding:6px 12px;cursor:pointer">✕</button></div>'
   +(l.length?'<span style="color:#9aa0ab">Projets récents :</span>'+l.map((r,i)=>'<button data-i="'+i+'" style="display:flex;gap:12px;align-items:center;text-align:left;background:#22252c;border:1px solid #363a44;color:#e6e7ea;border-radius:10px;padding:12px 14px;cursor:pointer;font:inherit"><span style="font-size:26px">'+(r.kind=='projet'?'📁':r.kind=='2d'?'📐':'🧊')+'</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+E(r.name)+'</b><small style="color:#9aa0ab">'+(r.kind=='projet'?'Projet (2D + 3D)':r.kind=='2d'?'Plan 2D (ancien)':'3D (ancien)')+' · '+quand(r.t)+'</small></span><span data-del="'+i+'" title="Retirer de la liste" style="color:#9aa0ab;padding:4px 8px">✕</span></button>').join('')
     :'<span style="color:#9aa0ab">Aucun projet récent pour l\'instant. Ils apparaîtront ici dès que vous enregistrez ou ouvrez un projet.</span>')
   +bib()+'<button data-f style="background:#3d8bff;border:0;color:#fff;border-radius:10px;padding:12px;font:600 14px system-ui;cursor:pointer">📁 Ouvrir un fichier de l\'ordinateur (.drawgene)</button></div>';
  w.onclick=e=>{if(e.target===w||e.target.closest('[data-x]')){w.remove();return}
    const d=e.target.closest('[data-del]');if(d){e.stopPropagation();const L=lire();L.splice(+d.dataset.del,1);ecrire(L);w.remove();fenetre(ouvrirFichier);return}
    const b=e.target.closest('[data-i]');if(b){const r=lire()[+b.dataset.i];if(r){w.remove();ouvrir(r)}return}
    const g=e.target.closest('[data-lib]');if(g){const it=window.DGLib&&DGLib.get(g.dataset.lib);if(it){w.remove();ouvrirLib(it)}return}
    if(e.target.closest('[data-f]')){w.remove();ouvrirFichier&&ouvrirFichier()}};
  addEventListener('keydown',function k(e){if(e.key=='Escape'){w.remove();removeEventListener('keydown',k,true)}},true);
  document.body.append(w)}
window.DGRecent={add,lire,ouvrir,fenetre,garderCourant,projet,fichier,charger,courant,nettoyer,estExemple};
// dès le chargement de la page (2D ou 3D), avant que le plan soit lu
nettoyer();
})();
