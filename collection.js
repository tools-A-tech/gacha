const states=['未設定','未プレイ','プレイ中','プレイ経験あり','引退済み']
let listKind='',offset=0,current=0
function migrate(s){s.delta32??=(s.got[1176027022]?.n||0)-(s.got[1551798277]?.n||0);s.version=3;s.decks??=[];s.notes??={};return s}
function info(i){return S.notes[i]??={}}
function notify(t){let e=document.createElement('div');e.className='toast';e.textContent=t;($('panel').open?$('panel'):document.body).append(e);setTimeout(()=>e.remove(),1500)}
function mark(i){if(!S.got[i])return;let a=info(i);a.stamp=a.stamp?0:Date.now();save();document.querySelectorAll('.m'+i).forEach(e=>e.textContent=a.stamp?'★':'☆');if($('list'))page(offset);if($('panel').open)$('flag').textContent=a.stamp?'★ 保存済み':'☆ 気になる';notify(a.stamp?'気になるゲームに保存しました':'保存を解除しました')}
function mini(x){
 let i=x.trackId
 return '<div class="mini">'+tile(x)+'<button class="star m'+i+'" aria-label="気になるゲームに保存・解除" onclick="mark('+i+')">'+(S.notes[i]?.stamp?'★':'☆')+'</button></div>'
}
function meta(x){return [x.genres.filter(t=>t!='ゲーム').slice(0,2).join(' / '),x.artistName,x.averageUserRating?'★ '+x.averageUserRating.toFixed(2):null].filter(Boolean).map(esc).join('　')}
function detail(i){
 let a=info(i),x=D[i],p=$('panel'),o=S.got[i]
 p.innerHTML='<button class="close" onclick="panel.close()">閉じる ×</button><div class="portrait">'+icon(x)+'</div><b>'+x.rank+'</b><h2>'+esc(x.trackName)+'</h2>'+badge(x,true)+'<small>'+meta(x)+'</small><p>'+stores(x)+'</p><small>獲得 '+(o?.n||0)+'回　'+(o?'初獲得 '+new Date(o.time).toLocaleString():'')+'</small><p><button id="flag" onclick="mark('+i+')">'+(a.stamp?'★ 保存済み':'☆ 気になる')+'</button><button id="fav">'+(a.fav?'♥ お気に入り':'♡ お気に入り')+'</button></p>プレイ状況 <select id="play">'+states.map((s,k)=>'<option '+(k===a.play?'selected':'')+'>'+s+'</option>').join('')+'</select><p><textarea id="memo" maxlength="1000" placeholder="自分だけのメモ（共有されません）">'+esc(a.memo||'')+'</textarea><small id="last">'+(a.updated?'更新 '+new Date(a.updated).toLocaleString():'')+'</small></p><button id="write">メモ保存</button><button id="erase">メモ削除</button><hr><select id="dest">'+S.decks.map((d,j)=>'<option value="'+j+'">'+esc(d.name)+'</option>').join('')+'<option value="-1">新しいデッキ</option></select><button id="put">追加</button>'
 const sync=()=>{save();if($('list'))page(offset)}
 $('fav').onclick=()=>{a.fav=!a.fav;$('fav').textContent=(a.fav?'♥':'♡')+' お気に入り';sync()}
 $('play').onchange=e=>{a.play=e.target.selectedIndex;sync()}
 $('write').onclick=()=>{a.memo=$('memo').value;a.updated=Date.now();$('last').textContent='更新 '+new Date(a.updated).toLocaleString();sync();notify(a.memo?'メモを保存しました':'メモを削除しました')}
 $('erase').onclick=()=>{if(confirm('メモを削除しますか？')){$('memo').value='';$('write').click()}}
 $('put').onclick=()=>{let j=+$('dest').value;if(j<0){j=newDeck();if(j<0)return;$('dest').add(new Option(S.decks[j].name,j),$('dest').lastChild);$('dest').value=j}addCard(j,i)}
 sheet(x,p)
}
function book(kind=''){
 listKind=kind;let sel=(id,a)=>'<select id="'+id+'" onchange="page(0)">'+a.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select>'
 view('<h2>'+(kind?'気になるゲーム':'コレクション図鑑')+'</h2>'+(kind?'':summary()+'　未獲得 '+A.filter(x=>!S.got[x.trackId]).length+'件<p>'+R.map(r=>r+' '+summary(P[r])).join('　')+'</p>')+'<input id="q" placeholder="ゲーム名を検索" oninput="page(0)">'+sel('rar',['全レア度',...R])+sel('genre',['全ジャンル',...new Set(A.flatMap(x=>x.genres))])+sel('owned',kind?['保存日時順','タイトル順']:['すべて','獲得済み','未獲得'])+sel('life',['全配信状況','サービス終了のみ'])+sel('statusFilter',['全ステータス','お気に入り','気になる','メモあり',...states])+'<div id="list"></div>'+back());page(0)
}
function page(n){
 let k=$('statusFilter').selectedIndex,o=$('owned').selectedIndex
 let a=Object.values(D).filter(x=>{let i=x.trackId,m=S.notes[i]||{},got=!!S.got[i];return (!$('life').selectedIndex||memorial[i]?.ended)&&(x.enabled||got)&&(listKind?m.stamp:!o||got==(o==1))&&(!k||(k==1?m.fav:k==2?m.stamp:k==3?m.memo:got&&(m.play||0)==k-4))&&(!$('rar').selectedIndex||x.rank==$('rar').value)&&(!$('genre').selectedIndex||x.genres.includes($('genre').value))&&x.trackName.toLowerCase().includes($('q').value.toLowerCase())})
 if(listKind)a.sort((x,y)=>o?x.trackName.localeCompare(y.trackName,'ja'):info(y.trackId).stamp-info(x.trackId).stamp)
 offset=n=Math.max(0,Math.min(n,Math.floor((a.length-1)/30)*30))
 $('list').innerHTML='<p>'+a.length+'件</p><div class="'+(listKind?'saved':'grid')+'">'+a.slice(n,n+30).map(x=>{let i=x.trackId,m=S.notes[i]||{};return listKind?'<article>'+mini(x)+'<div><b>'+esc(x.trackName)+'</b><p>'+meta(x)+'</p>'+stores(x)+'<p>'+new Date(m.stamp).toLocaleString()+'</p><small>'+esc(m.memo||'')+'</small><br>'+btn('詳細・メモ','detail('+i+')')+'</div></article>':S.got[i]?mini(x):'<div class="card" style="--c:#938cb2">'+x.rank+badge(x)+'<div class="icon">?</div>？？？</div>'}).join('')+'</div>'+(n?btn('前へ','page('+(n-30)+');scrollTo(0,0)'):'')+(n+30<a.length?btn('次へ','page('+(n+30)+');scrollTo(0,0)'):'')
}
function newDeck(){let name=prompt('デッキ名','俺の青春ソシャゲ10選');if(!name?.trim())return -1;S.decks.push({name:name.trim().slice(0,80),ids:[]});save();return S.decks.length-1}
function addCard(j,i){let d=S.decks[j];if(!S.got[i]||!D[i]||d.ids.includes(i)||d.ids.length>=10)return notify('獲得済み・重複なしで10枚までです');d.ids.push(i);save();notify('デッキに追加しました');if($('deckName'))decks(j)}
function counts(cards){return R.map(r=>r+' '+cards.filter(x=>x.rank==r).length).join('　')}
function deckText(){let d=S.decks[current];return '【'+d.name+'】\n'+counts(d.ids.map(i=>D[i]).filter(Boolean))+'\n#ソシャゲガチャ '+C.url}
function decks(j=0){
 if(j<0)return
 current=j;let d=S.decks[j],h='<h2>マイデッキ</h2>'+btn('＋ 新規作成','decks(newDeck())')+S.decks.map((x,i)=>btn(esc(x.name),'decks('+i+')',i==j?'chosen':'')).join('')
 if(!d)return view(h+'<p>獲得したゲームを最大10枚まで選べます。</p>'+back())
 let cards=d.ids.map(i=>D[i]).filter(Boolean)
 view(h+'<hr><input id="deckName" maxlength="80" value="'+esc(d.name)+'">'+btn('改名','renameDeck()')+'<p>'+counts(cards)+'</p><div class="grid deck">'+d.ids.map((i,k)=>'<div>'+(D[i]?tile(D[i]):'配信情報なし')+'<div class="move">'+(k?btn('‹','shiftCard('+k+',-1)'):'')+btn('×','shiftCard('+k+',0)')+(k<d.ids.length-1?btn('›','shiftCard('+k+',1)'):'')+'</div></div>').join('')+'</div>'+btn('複製','duplicate()')+btn('削除','removeDeck()')+(cards.length?'<p>'+btn('PNG保存','deckPNG()')+btn('画像共有','deckPNG(true)')+btn('文をコピー','copyDeck()')+'<a class="btn" target="_blank" rel="noreferrer" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(deckText())+'">Xへ</a></p><small>Xでは保存画像を手動で添付してください</small>':'')+'<hr><b>'+d.ids.length+' / 10　獲得済みから追加</b><p><input id="lookup" placeholder="タイトル検索" oninput="pick(0)"></p><div id="pool"></div>'+back());pick(0)
}
function pick(n){let d=S.decks[current],a=A.filter(x=>S.got[x.trackId]&&!d.ids.includes(x.trackId)&&x.trackName.toLowerCase().includes($('lookup').value.toLowerCase()));$('pool').innerHTML=d.ids.length>=10?'10枚登録済み':'<div class="grid">'+a.slice(n,n+20).map(x=>'<div onclick="addCard(current,'+x.trackId+')">'+tile(x).replace(/onclick="[^"]*"/,'')+'</div>').join('')+'</div>'+(n?btn('前','pick('+(n-20)+')'):'')+(a.length>n+20?btn('次','pick('+(n+20)+')'):'')}
function shiftCard(k,v){let a=S.decks[current].ids;let [i]=a.splice(k,1);if(v)a.splice(k+v,0,i);save();decks(current)}
function renameDeck(){let t=$('deckName').value.trim();if(t){S.decks[current].name=t;save();decks(current)}}
function duplicate(){S.decks.push({name:(S.decks[current].name.slice(0,74)+' コピー'),ids:[...S.decks[current].ids]});save();decks(S.decks.length-1)}
function removeDeck(){if(confirm('このデッキを削除しますか？')){S.decks.splice(current,1);save();decks()}}
async function copyDeck(){try{await navigator.clipboard.writeText(deckText());notify('コピーしました')}catch{prompt('共有文',deckText())}}
function deckPNG(native=false){return png(S.decks[current],native)}
function backup(){stamp();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='gacha-backup-v3.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
function checked(s){
 const num=n=>Number.isSafeInteger(n)&&n>=0, id=n=>num(n)&&n>0, obj=x=>x&&typeof x=='object'&&!Array.isArray(x),assert=b=>{if(!b)throw Error('形式エラー')}
 assert(obj(s)&&[undefined,1,2,3].includes(s.version)&&obj(s.got)&&num(s.total)&&num(s.best)&&s.best<=10&&Array.isArray(s.history)&&s.history.length<=30)
 for(let [i,v] of Object.entries(s.got))assert(/^\d+$/.test(i)&&obj(v)&&id(v.n)&&num(v.time))
 for(let h of s.history)assert(obj(h)&&num(h.now)&&Array.isArray(h.ids)&&[5,10].includes(h.ids.length)&&h.ids.every(id))
 for(let k of ['mute','noMusic','noSE','quiet'])assert(s[k]===undefined||typeof s[k]=='boolean')
 for(let k of ['volume','bgm'])assert(s[k]===undefined||num(s[k])&&s[k]<=100)
 if(s.rate31!==undefined){let t=s.rate31;assert(obj(t)&&num(t.rounds)&&t.rounds<=s.total&&obj(t.normal)&&R.every(k=>num(t.normal[k]))&&R.reduce((v,k)=>v+t.normal[k],0)===9*t.rounds)}
 migrate(s);assert(Number.isSafeInteger(s.delta32));assert(obj(s.notes)&&Array.isArray(s.decks))
 for(let d of s.decks)assert(obj(d)&&typeof d.name=='string'&&d.name.length<=80&&Array.isArray(d.ids)&&d.ids.length<=10&&new Set(d.ids).size===d.ids.length&&d.ids.every(i=>id(i)&&s.got[i]))
 for(let [i,a] of Object.entries(s.notes))assert(/^\d+$/.test(i)&&obj(a)&&typeof(a.memo??'')=='string'&&(a.memo??'').length<=1000&&num(a.stamp??0)&&num(a.updated??0)&&num(a.play??0)&&(a.play??0)<5&&typeof(a.fav??false)=='boolean')
 return s
}
