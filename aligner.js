// drawGene — aligner des pièces (vue de dessus) : débuts, fins, centres, côte à côte, espacement c/c
(function(){
// sens long = l'axe où les pièces sont les plus longues ; on aligne le long de ce sens et on range dans l'autre
function sens(B){const lx=B.reduce((s,b)=>s+(b.x1-b.x0),0),ly=B.reduce((s,b)=>s+(b.y1-b.y0),0);return lx>=ly?['x','y']:['y','x']}
function calculer(B,op,val){const out={};B.forEach(b=>out[b.id]={dx:0,dy:0});if(B.length<2)return out;const [L,T]=sens(B),d=k=>'d'+k;
  const lo=b=>b[L+'0'],hi=b=>b[L+'1'];
  if(op=='debut'){const m=Math.min(...B.map(lo));B.forEach(b=>out[b.id][d(L)]=m-lo(b))}
  if(op=='fin'){const m=Math.max(...B.map(hi));B.forEach(b=>out[b.id][d(L)]=m-hi(b))}
  if(op=='centre'){const m=(Math.min(...B.map(lo))+Math.max(...B.map(hi)))/2;B.forEach(b=>out[b.id][d(L)]=m-(lo(b)+hi(b))/2)}
  if(op=='coller'||op=='espacer'){const S=B.slice().sort((a,b)=>a[T+'0']-b[T+'0']);let pos=S[0][T+'0'],c0=(S[0][T+'0']+S[0][T+'1'])/2;
    S.forEach((b,i)=>{if(op=='coller'){out[b.id][d(T)]=pos-b[T+'0'];pos+=b[T+'1']-b[T+'0']}else{const c=c0+i*val;out[b.id][d(T)]=c-(b[T+'0']+b[T+'1'])/2}})}
  return out}
const MENU=[['debut','⇤','Aligner les débuts'],['fin','⇥','Aligner les fins'],['centre','↔','Aligner les centres'],['coller','▤','Coller côte à côte (sans jour)'],['espacer','⋮','Espacer à… (centre à centre, ex. 16 po)']];
function demanderEspace(){const v=prompt('Espacement centre à centre (ex. 16, 24, 400 mm) :','16');if(v==null)return null;const x=DGUnits.parse(v);if(!(x>0)){alert('Espacement non compris : '+v);return null}return x}
window.DGAligner={calculer,MENU,demanderEspace};
})();
