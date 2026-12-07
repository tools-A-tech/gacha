const androidUA=/Android/i.test(navigator.userAgent)
function stores(x){
 let m=memorial[x.trackId]||{},s='https://play.google.com/store/search?q='+encodeURIComponent(x.trackName)+'&c=apps&hl=ja&gl=JP'
 let links=[[x.trackViewUrl,'App Store',m.appleDisabled],[x.google||(m.ended?null:s),x.google?'Google Play':'Google Playで検索',m.googleDisabled]]
 if(androidUA)links.reverse()
 return links.filter(([url,n,off])=>url&&!off).map(([url,n])=>'<a class="shop" target="_blank" rel="noreferrer" href="'+esc(url)+'">'+n+' ↗</a>').join(' ')
}
let db,lookups=new Map(),nextLookup=0
async function extra(i){
 let saved=await(db??=fetch('details.json').then(r=>r.json()).catch(()=>({})))
 if(saved[i])return saved[i]
 let key='detail32-'+i
 try{if(sessionStorage[key])return JSON.parse(sessionStorage[key])}catch{}
 if(lookups.has(i))return lookups.get(i)
 if(Date.now()<nextLookup)return {}
 nextLookup=Date.now()+3300
 let task=fetch('https://itunes.apple.com/lookup?country=jp&id='+i,{referrerPolicy:'no-referrer'}).then(r=>r.json()).then(r=>{
  let x=r.results.find(v=>v.trackId==i);if(!x)return {}
  let a=Object.fromEntries(['description','screenshotUrls','ipadScreenshotUrls','fileSizeBytes','minimumOsVersion'].map(k=>[k,x[k]]))
  try{sessionStorage[key]=JSON.stringify(a)}catch{}return a
 }).catch(()=>({}))
 lookups.set(i,task);return task
}
function sheet(x,p){
 let i=x.trackId,y=scrollY
 p.dataset.game=i;p.insertAdjacentHTML('afterbegin','<div class="handle"><i></i>ゲーム詳細　/　非公式プレビュー</div>')
 let target=document.createElement('div');p.querySelector('#flag').parentNode.after(target)
 let stats=[x.userRatingCount!=null?x.userRatingCount.toLocaleString()+'件の評価':'',x.contentAdvisoryRating,x.releaseDate?'初回配信 '+x.releaseDate.slice(0,10):''].filter(Boolean)
 target.innerHTML='<small>'+stats.map(esc).join('　')+'</small>'
 extra(i).then(a=>{
  if(!p.open||p.dataset.game!=i)return
  let shots=(a.screenshotUrls?.length?a.screenshotUrls:a.ipadScreenshotUrls)||[]
  target.insertAdjacentHTML('beforeend','<p><small>'+[a.fileSizeBytes?(a.fileSizeBytes/1e6).toFixed(1)+' MB':'',a.minimumOsVersion?'iOS '+esc(a.minimumOsVersion)+' 以上':''].filter(Boolean).join('　')+'</small></p><div class="shots">'+shots.filter(s=>/^https:\/\/[\w.-]+\.mzstatic\.com\//.test(s)).map(s=>'<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(s)+'" onerror="this.remove()">').join('')+'</div>'+(a.description?'<details class="desc"><summary>ゲーム紹介</summary><p>'+esc(a.description)+'</p></details>':''))
 })
 p.showModal();p.scrollTop=0;document.documentElement.classList.add('sheetOpen')
 p.onclose=()=>{document.documentElement.classList.remove('sheetOpen');scrollTo(0,y)}
 p.onclick=e=>{if(e.target===p){let b=p.getBoundingClientRect();if(e.clientY<b.top||e.clientX<b.left||e.clientX>b.right||e.clientY>b.bottom)p.close()}}
 let start=null
 p.ontouchstart=e=>{start=!p.scrollTop&&!e.target.closest('textarea,select,.shots')?e.touches[0]:null}
 p.ontouchend=e=>{let t=e.changedTouches[0];if(start&&t.clientY-start.clientY>85&&Math.abs(t.clientX-start.clientX)<60)p.close();start=null}
 let h=p.querySelector('.handle');h.onpointerdown=e=>{let top=e.clientY;h.setPointerCapture(e.pointerId);h.onpointerup=f=>{if(f.clientY-top>65)p.close()}}
}
