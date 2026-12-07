// Explicitly injected by test runners only. Never loaded by index.html.
const cases=['NNNNNNNNNN','NSSNSNNRSN','NNNGNNNNNN','NNNNUNNNNN','NNUNNNNUNN','NUNNUNNNUN','NGNUNSGNRN','UNNNNNNNNN','NNNNNNNNNU','NSNRNUNNNN','NUUUNNNNNN','NRSGUNNNNN']
const ranks={N:'N',R:'R',S:'SR',G:'SSR',U:'UR'}
function fixed(i,urls=[],custom=null){
 if(busy)throw Error('in progress')
 fast=false
 let paths=custom||Array.from(cases[i],(k,j)=>i===11&&j===4?['N','R','SSR','UR']:[ranks[k]])
 hand=paths.map(a=>{let p=P[a.at(-1)],x=p.find(y=>urls.includes(y.artworkUrl100))||p[0];urls=urls.filter(u=>u!==x.artworkUrl100);return {...x,fresh:true}})
 prepare();return reveal(paths)
}
function special(mode='premium',path=['UR']){
 const a=Array.from({length:10},(_,i)=>i===3?path:['N'])
 if(busy)return
 hand=a.map(p=>({...P[p.at(-1)][0]}));fast=false;prepare();
 return reveal(a,Array(10).fill(mode))
}
