let D,C,A,R,P,audio,hand=[],idx,opened,token=0,S=JSON.parse(localStorage.sg||'null')||{got:{},history:[],best:0,total:0}
const $=id=>document.getElementById(id), color={UR:'#ff9fea',SSR:'#ffcf55',SR:'#c88bff',R:'#65caff',N:'#dedff1'}, esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),save=()=>localStorage.sg=JSON.stringify(S), btn=(t,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>',back=()=>btn('ホームへ','home()'),pack='<div class="seal"><i>✦</i></div><strong>GACHA</strong><label>✧ VOL. 02 ✧</label>',draws=(again=false)=>btn(again?'もう一度10連':'10連ガチャ',again?'start(true)':'start()',again?'gold retry':'gold')
function view(h,lock=false){token++;stage.innerHTML=h;document.querySelector('header').inert=lock;scrollTo(0,0);document.body.classList.toggle('quiet',!!S.quiet)}
document.addEventListener('click',e=>{if(e.target.closest('button')&&!busy)fx('tap')},true)
function home(){view('<label>SOCIAL GAME GACHA</label><h1>ソシャゲガチャ</h1><small>知ってるゲームも、知らないゲームも。次の10連で何に出会う？</small><div class="orbit"><div class="pack" onclick="start()">'+pack+'</div></div><p>✦　コレクション　<b>'+A.filter(x=>S.got[x.trackId]).length+' / '+A.length+'</b>　✦</p><b class="promise">10連でSR1枚確定</b>'+draws()+'<p>通常9枠　'+R.map(r=>'<b style="color:'+color[r]+'">'+r+' '+C.rates[r]+'%</b>').join('　')+'</p><details><summary>SR確定枠を含む実質排出率</summary><p>'+R.map(r=>r+' '+ +(C.rates[r]*.9+(r==='SR'?10:0)).toFixed(2)+'%').join('　')+'</p><small>通常9枚とSR確定1枚をランダムに配置</small></details><small>レア度は知名度と希少性を示し、ゲームの品質評価ではありません。<br>PRIVATE DEMO</small>')}
function draw(){let v=Math.random()*100,r=R.find(k=>(v-=C.rates[k])<0)||R.at(-1),p=P[r];return p[Math.floor(Math.random()*p.length)]}
function start(again=false){if(busy)return;busy=true;fast=false;silence();hand=drawTen();record31();idx=0;let now=Date.now();for(let x of hand){let i=x.trackId;x.fresh=!S.got[i];S.got[i]??={n:0,time:now};S.got[i].n++}
S.history.unshift({now,rule:32,ids:hand.map(x=>x.trackId)});S.history.length=Math.min(30,S.history.length);S.total++;S.best=Math.max(S.best,count('UR'));save();prepare();if(again){fx('open');roll();return}fx('pack');view('<label>PACK OPENING　/　10 CARDS</label><h2>パックを開封</h2><div class="orbit"><div class="pack" id="tear"><div class="cut">✂　SWIPE　→</div>'+pack+'</div></div><p>横にスワイプ、またはタップ</p>'+skip(),true);let el=$('tear'),x;el.onpointerdown=e=>{x=e.clientX;el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(x!=null&&Math.abs(x-e.clientX)>65)rip()};el.onclick=rip}
function icon(x){let src=x.show&&(x.local||x.artworkUrl100);return '<div class="icon">✦'+(src?'<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(src)+'" onerror="this.remove()">':'')+'</div>'}
function tile(x){return '<button type="button" onclick="detail('+x.trackId+')" class="card '+x.rank+'" style="--c:'+color[x.rank]+'">'+x.rank+icon(x)+'<span>'+esc(x.trackName)+'</span>'+badge(x)+(x.fresh?'<em>NEW</em>':'')+'</button>'}
function title(){let u=count('UR');return u>=5?C.titles[5]:u+count('SSR')==hand.length?'奇跡の'+hand.length+'連':u>=2?C.titles[u]:hand.some(x=>hand.filter(y=>x.trackId==y.trackId).length>=C.triple)?'運命の推しゲー':count('N')==hand.length?'未知のゲーム探検家':C.titles[u]}
function share(){return 'ソシャゲガチャ'+hand.length+'連結果！\n'+R.map(r=>r+'：'+count(r)+'枚').join('\n')+'\n称号：'+title()+'\n#ソシャゲガチャ '+C.url}
function result(){busy=false;silence();fx('result');view('<label>SOCIAL GAME GACHA</label><h2>'+hand.length+'連ガチャ結果</h2><b>✦ '+title()+' ✦</b><p>UR '+count('UR')+'枚　 SSR '+count('SSR')+'枚　 <b>図鑑 '+A.filter(x=>S.got[x.trackId]).length+'/'+A.length+'</b></p><div class="grid">'+hand.map(x=>mini(x)).join('')+'</div>'+draws(true)+'<p>'+btn('結果画像を保存','png()')+btn('図鑑を見る','book()')+'</p><a class="btn" target="_blank" rel="noreferrer" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(share())+'">Xで共有</a>'+btn('投稿文をコピー','copyText()')+'<p>画像は投稿画面で添付してください</p>'+back())}
async function copyText(){try{await navigator.clipboard.writeText(share());alert('コピーしました')}catch{prompt('投稿文',share())}}
async function png(deck=null,native=false){
 const cards=deck?deck.ids.map(i=>D[i]).filter(Boolean):hand.slice(),award=title(),head=deck?'✦ ソシャゲガチャ　/　MY DECK':'✦ ソシャゲガチャ　10連　/　PRIVATE DEMO',sub=deck?deck.name+'　｜　'+counts(cards):award+'　UR '+count('UR')+'枚　SSR '+count('SSR')+'枚'
 let pictures=await Promise.all(cards.map(x=>new Promise(ok=>{
  if(!x.show||!(x.exportAllowed===true||x.permission==='確認済み'))return ok(null)
  let im=new Image(),timer=setTimeout(()=>ok(null),3200)
  im.crossOrigin='anonymous';im.referrerPolicy='no-referrer'
  im.onload=()=>{clearTimeout(timer);ok(im)};im.onerror=()=>{clearTimeout(timer);ok(null)}
  im.src=x.local||x.artworkUrl100
 })))
 function paint(images){
  let c=document.createElement('canvas');c.width=1200;c.height=900;let g=c.getContext('2d'),bg=g.createLinearGradient(0,0,1200,900);bg.addColorStop(0,'#0e0b23');bg.addColorStop(.5,'#372168');bg.addColorStop(1,'#0c0920');g.fillStyle=bg;g.fillRect(0,0,1200,900);g.textAlign='center'
  function txt(t,x,y,s,col='#fff',max=1100){g.font='bold '+s+'px sans-serif';g.fillStyle=col;g.fillText(t,x,y,max)}
  txt(head,600,78,40);txt(sub,600,149,36,'#ffdb86')
  cards.forEach((x,i)=>{let a=144+i%5*228,b=189+Math.floor(i/5)*335,k=color[x.rank],im=images[i]
   g.strokeStyle=k;g.lineWidth=4;g.fillStyle='#16122e';g.beginPath();g.roundRect(a-104,b,208,311,18);g.fill();g.stroke();txt(x.rank,a,b+44,34,k)
   if(im){try{g.drawImage(im,a-58,b+57,116,116)}catch{im=null}}
   let s=Array.from(x.trackName),m=Math.ceil(s.length/9),h=im?115:225,dy=Math.min(27,h/m)
   for(let j=0;j<m;j++)txt(s.slice(j*9,j*9+9).join(''),a,b+(im?239:187)+(j-(m-1)/2)*dy,Math.min(21,dy*.9),'white',192)
  });return c.toDataURL()
 }
 let a=document.createElement('a');a.download='gacha.png';try{a.href=paint(pictures)}catch{a.href=paint([])}
 if(native&&navigator.share){let file=new File([await (await fetch(a.href)).blob()],'deck.png',{type:'image/png'});try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],text:deckText()});return}}catch(e){if(e.name=='AbortError')return}}
 if(deck)a.download='deck.png';a.click()
}
function summary(a=A){let n=a.filter(x=>S.got[x.trackId]).length;return n+'/'+a.length+' ('+(100*n/a.length).toFixed(1)+'%)'}
function stats(){let a=Object.entries(S.got).sort((a,b)=>b[1].n-a[1].n),sum=r=>a.reduce((s,[i,o])=>s+(!r||D[i]?.rank==r?o.n:0),0),raw=sum;sum=r=>raw(r)+(r==='UR'?S.delta32:r==='SSR'?-S.delta32:0);view('<h2>ガチャ履歴</h2>'+S.total+'回 / '+sum()+'枚　図鑑 '+summary()+'<p>'+R.map(r=>r+' '+sum(r)+'枚').join('　')+'</p>UR率 '+(100*sum('UR')/(sum()||1)).toFixed(2)+'%　最高 '+S.best+'枚<p>最多獲得　'+esc(D[a[0]?.[0]]?.trackName||'—')+' × '+(a[0]?.[1].n||0)+'</p>'+splitStats(sum)+back()+S.history.map(h=>'<details class="line"><summary>'+(h.rule===32?'3.2　':h.rule===31?'3.1　':'旧　')+new Date(h.now).toLocaleString()+'　'+h.ids.length+'連　UR '+h.ids.filter(i=>h.rule!==32&&[1176027022,1551798277].includes(i)?i===1176027022:D[i]?.rank=='UR').length+'枚</summary>'+h.ids.map(i=>D[i]?btn(esc(D[i].trackName),'detail('+i+')','hist'):'配信情報なし').join('')+'</details>').join(''))}
function toggle(k){S[k]=!S[k];save();levels();settings()}
function settings(){view('<h2>設定</h2><p>SE音量 <input type=range min=0 max=100 value='+ (S.volume??66)+' oninput=volume(this.value) onchange=fx(&quot;tap&quot;)></p>'+'<p>BGM音量 <input type=range min=0 max=100 value='+(S.bgm??42)+' oninput=volume(this.value,&quot;bgm&quot;)></p>'+btn('BGM '+(S.noMusic?'OFF':'ON'),"toggle('noMusic')")+btn('SE '+(S.noSE?'OFF':'ON'),"toggle('noSE')")+btn('全音声 '+(S.mute?'OFF':'ON'),"toggle('mute')")+btn('演出軽減 '+(S.quiet?'ON':'OFF'),"toggle('quiet')")+'<p>'+protection()+btn('記録をリセット','resetData()')+'</p>'+back())}
function resetData(){if(confirm('メモ、デッキ、図鑑、設定と履歴をすべて削除しますか？')){for(let k of ['sg','sgOld','sgBackupTime'])localStorage.removeItem(k);location.reload()}}
Promise.all(['games','config','ur_effects','memorial'].map(k=>fetch(k+'.json').then(r=>r.json()))).then(([d,c,u,m])=>{memorial=m;migrate(S);U=u;D=d;C=c;A=Object.values(D).filter(x=>x.enabled);R=Object.keys(C.rates);P=Object.fromEntries(R.map(r=>[r,A.filter(x=>x.rank==r)]));home();try{hints()}catch{}}).catch(()=>stage.textContent='start.bat から起動してください')
function count(r){return hand.filter(x=>x.rank===r).length}
