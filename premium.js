function styleFor(x){
 let u=Math.random(),p=U.mix.premium
 if(u<p)return 'premium'
 u=(u-p)/(1-p)*(U.mix.basic+U.mix.up+U.mix.other)
 if(u<U.mix.basic)return 'basic'
 if(u<U.mix.basic+U.mix.up)return 'up'
 return ['freeze','doors','break','rumble','return','silent','title'][Math.floor(Math.random()*7)]
}
function layer(cls,html=''){let e=document.createElement('div');e.className=cls;e.innerHTML=html;stage.append(e);return e}
function pull(el,ms){
 if(S.quiet)return
 let a=el.getBoundingClientRect()
 for(let i=0;i<24;i++){
  let e=layer('beam'),k=i*15;e.style.left=a.left+a.width/2+'px';e.style.top=a.top+a.height/2+'px'
  e.style.background='linear-gradient(90deg,transparent,hsl('+k+' 100% 82%))'
  animate(e,[{transform:'rotate('+k+'deg) translateX(42vmin) scaleX(1)',opacity:0},{opacity:.9,offset:.46},{transform:'rotate('+k+'deg) translateX(0) scaleX(.05)',opacity:0}],ms,{delay:Math.random()*ms*.25}).onfinish=()=>e.remove()
 }
}
async function prelude(mode,el,x){
 if(mode==='premium'){el.classList.add('hot','prism');pull(el,360);shake(el,390,3);fx('charge',.85,1.5);await wait(450);return true}
 if(mode==='freeze'||mode==='silent'){document.body.classList.add('freeze');await wait(mode==='freeze'?520:310);document.body.classList.remove('freeze');return true}
 if(mode==='doors'){let d=layer('doors','<i></i><i></i>');fx('step');await wait(680);d.classList.add('apart');setTimeout(()=>d.remove(),620);return true}
 if(mode==='break'){let sh=layer('glass');fx('shatter');for(let i=0;i<24;i++){let f=document.createElement('i'),a=i*Math.PI/12;sh.append(f);f.style.transform='rotate('+a+'rad)';animate(f,[{transform:f.style.transform},{transform:'rotate('+a+'rad) translateX(80vmax)',opacity:0}],530,{delay:350,fill:'forwards'})}await wait(510);setTimeout(()=>sh.remove(),450);return true}
 if(mode==='rumble'){el.classList.add('hot');el.style.setProperty('--lit','gold');shake(el,1200,2);fx('shake',1,.45);await wait(1200)}
 if(mode==='return'){el.classList.add('hot');el.dataset.hint='R';el.style.setProperty('--lit',color.R);fx('R');await wait(400);delete el.dataset.hint;fx('black');let v=layer('void');await wait(600);v.remove();return true}
 if(mode==='title'){let c=layer('cutin',esc(x.trackName));fx('step');await wait(980);c.remove();return true}
 return false
}
