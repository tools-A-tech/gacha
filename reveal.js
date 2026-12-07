let busy=false,fast=false
let wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const skip=()=>'<button id="speed" onclick="accelerate()">早送り ≫</button>'
function accelerate(){fast=true;if($('tear'))rip();if($('speed')){$('speed').disabled=true;$('speed').textContent='早送り中 ≫'}}
function plan(r){
 let u=Math.random()
 for(const [path,p] of Object.entries(C.promotions[r]||{}))if((u-=p)<0)return path.split(' ').concat(r)
 return [r]
}
function rip(){if(!$('tear'))return;fx('open');roll()}
function roll(){let modes=hand.map(x=>x.rank=='UR'?styleFor(x):'basic');reveal(hand.map((x,i)=>x.rank=='UR'&&modes[i]!='up'?['UR']:plan(x.rank)),modes)}
function animate(el,frames,duration,extra={}){
 if(!S.quiet)return el.animate(frames,{duration,easing:'cubic-bezier(.2,.74,.28,1)',...extra})
}
function spray(el,r){
 if(S.quiet)return
 const box=el.getBoundingClientRect(),canvas=$('dust'),g=canvas.getContext('2d'),x=box.left+box.width/2,y=box.top+box.height/2
 let n={R:9,SR:25,SSR:68,UR:115}[r]||7,start=performance.now()
 let dots=Array.from({length:n},(_,i)=>({a:Math.random()*6.283,l:(.3+Math.random())*Math.min(innerWidth*.7,100+n*2.5),c:r==='UR'?'hsl('+i*47+' 100% 74%)':color[r]}))
 function frame(t){
  if(!canvas.isConnected)return
  let f=Math.min(1,(t-start)/(n>40?1100:510))
  g.clearRect(0,0,canvas.width,canvas.height)
  g.globalAlpha=1-f
  for(let [i,p] of dots.entries()){
   let l=p.l*(1-(1-f)**3)
   g.save();g.translate(x+Math.cos(p.a)*l,y+Math.sin(p.a)*l+f*f*75);g.rotate(p.a+f*3);g.fillStyle=p.c
   if(i%5===0){g.font='18px serif';g.fillText('✦',0,0)}else g.fillRect(0,0,i%3?3:2,i%3?7:19)
   g.restore()
  }
  if(f<1)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function rings(el,r){
 if(S.quiet)return
 let a=el.getBoundingClientRect(),e=document.createElement('div')
 e.className='rays';e.style.cssText='left:'+(a.left+a.width/2)+'px;top:'+(a.top+a.height/2)+'px;--light:'+color[r];stage.append(e)
 setTimeout(()=>e.remove(),930);spray(el,r)
}
async function promote(el,path){
 silence();pull(el,440);let first=path[0],sign=first=='R'?-1:1,axis=first=='SR'?'X':'Y'
 $('shade').style.opacity=.65;el.classList.add('hot')
 for(let i=0;i<path.length-1;i++){
  let r=path[i],to=path[i+1];el.style.setProperty('--lit',color[r]);el.dataset.hint=r
  animate(el,[{transform:'perspective(500px) rotateY(0)'},{transform:'perspective(500px) rotate'+axis+'('+sign*(36+R.indexOf(to)*6)+'deg) scale(1.1)',offset:.6},{transform:'perspective(500px) rotate'+axis+'('+sign*(36+R.indexOf(to)*6)+'deg) scale(1.1)'}],260)
  fx('charge',.48);await wait(260)
  el.classList.add('crack');el.style.setProperty('--angle',(R.indexOf(r)*47+R.indexOf(to)*19)+'deg')
  shake(el,310,2+i+R.indexOf(r)*.36);await wait(320);el.classList.remove('crack');el.style.setProperty('--lit',color[to]);el.dataset.hint=to
  fx(path.length>2?'step':'up',.68,1+i*.14);rings(el,to);animate(el,[{transform:'scale(1.23) rotate('+sign*7+'deg)'},{transform:'none'}],300);await wait(310)
 }
 el.removeAttribute('data-hint');el.classList.remove('hot');$('shade').style.opacity=0
}
function shake(el,ms,s){animate(el,[0,-1,1,-.6,.8,0].map(v=>({transform:'translateX('+v*s+'px) rotate('+v*s*.45+'deg)'})),ms/4,{iterations:4,easing:'linear'})}
function show(el,x,ms){
 el.innerHTML=tile(x);el.className='slot shown';animate(el,[{transform:'perspective(550px) rotateY(-90deg)'},{transform:'perspective(550px) rotateY(0deg)'}],ms)
}
async function ultra(el,x,mode){
 held=true;syncMusic();silence()
 try{
 const quick=await prelude(mode,el,x)
 let shade=$('shade');shade.style.opacity=.88;if(!quick){el.classList.add('hot','prism');fx('charge');fx('shake',.52);shake(el,720,4)
 await wait(730);el.classList.add('still');silence()}
 const blackout=layer('pitchBlack');silence()
 await wait(U.dark);blackout.remove()
 let box=el.getBoundingClientRect(),z=document.createElement('div')
 z.className='spot';z.innerHTML='<strong>ULTRA RARE</strong>'+tile(x)+'<b>✦　UR 獲得！　✦</b>';stage.append(z)
 let dest=z.querySelector('.card').getBoundingClientRect(),from='translate('+(box.left+box.width/2-dest.left-dest.width/2)+'px,'+(box.top+box.height/2-dest.top-dest.height/2)+'px) scale('+(box.width/dest.width)+')'
 el.style.visibility='hidden';fx('impact',.72);fx('UR',.76);fx('rainbow',.46);pull(z,510);rings(z,'UR')
 animate(z,[{transform:mode==='premium'?'scale(.52)':from,opacity:.35},{transform:'scale(1.08)',offset:.72},{transform:'scale(1)'}],675)
 await wait(U.zoom);animate(z,[{transform:'scale(1)'},{transform:from}],485,{fill:'forwards',easing:'ease-in-out'});await wait(490)
 z.remove();el.style.visibility='';shade.style.opacity=0;show(el,x,1);}finally{held=false;syncMusic()}await wait(165)
}
async function reveal(paths,modes=[]){
 busy=true
 view('<div class="board"><label>GACHA　/　VOL. 03</label><h2 id="step">10連ガチャ</h2><div id="row" class="grid">'+hand.map((_,i)=>'<div class="slot closed" style="--i:'+i+'"><i>✦</i></div>').join('')+'</div>'+skip()+'<div id="shade"></div><canvas id="dust" width="'+innerWidth+'" height="'+innerHeight+'"></canvas></div>',true)
 if(fast)accelerate();fx('deal');await wait(S.quiet?100:560)
 for(let i=0;i<10;i++){
  let el=$('row').children[i],x=hand[i],r=x.rank,path=paths[i],rare=r=='SSR'||r=='UR',rush=fast&&!rare&&path.length==1
  $('step').textContent=String(i+1).padStart(2,'0')+' / 10'
  if(path.length>1&&!S.quiet)await promote(el,path)
  if(r=='UR'&&!S.quiet){await ultra(el,x,modes[i]);if(['SSR','UR'].includes(hand[i+1]?.rank)&&Math.random()<.35){let target=$('row').children[i+1];shake(target,400,2);fx('step',.6);await wait(410)}continue}
  if(rare&&!S.quiet){pull(el,390);el.classList.add('hot');el.style.setProperty('--lit',color[r]);shake(el,485,3);fx('shake');await wait(510);rings(el,r);shake($('row'),230,2);fx('impact',.6);}
  if(r==='UR'){held=true;syncMusic();silence()}
  let ms=S.quiet?(rare?460:85):rush?48:{N:150,R:250,SR:600,SSR:990,UR:990}[r]
  if(!rush)fx("flip",.24);show(el,x,Math.min(320,ms));if(!rush||i%3==0)fx(r,rush?.24:.85)
  if(!rush&&!rare&&r!='N'){spray(el,r);if(r=='SR')shake(el.firstChild,230,1.4)}
  await wait(ms);if(r==="UR"){held=false;syncMusic()}
 }
 await wait(310);result()
}
