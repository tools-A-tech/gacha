let memorial={}
function drawTen(){
 const cards=Array.from({length:9},draw)
 const position=Math.floor(Math.random()*10)
 cards.splice(position,0,P.SR[Math.floor(Math.random()*P.SR.length)])
 return cards.map((x,i)=>({...x,guaranteed:i===position}))
}
function record31(){
 const t=S.rate31??={rounds:0,normal:Object.fromEntries(R.map(k=>[k,0]))}
 t.rounds++
 for(const x of hand)if(!x.guaranteed)t.normal[x.rank]++
}
function splitStats(sum){
 const t=S.rate31||{rounds:0,normal:{}},n=t.rounds
 const group=(label,total,num)=>'<section class="period"><b>'+label+'　'+total+'枚</b><p>'+R.map(r=>r+' '+num(r)+'枚').join('　')+'</p><small>UR率 '+(total?(100*num('UR')/total).toFixed(3)+'%':'—')+'</small></section>'
 const regular=r=>t.normal[r]||0,all=r=>regular(r)+(r==='SR'?n:0)
 return group('Ver.3.1 以降（確定込み）',10*n,all)+group('うち通常枠',9*n,regular)+group('変更前',sum()-10*n,r=>sum(r)-all(r))
}
function badge(x,full=false){
 const m=memorial[x.trackId]
 if(!m?.ended)return ''
 return full?'<p class="memory">MEMORIAL ・ サービス終了'+(m.endDate?'　'+esc(m.endDate):'')+(m.note?'<br>'+esc(m.note):'')+'</p>':'<small class="mem">MEMORIAL</small>'
}
