const bytes=new TextEncoder(),limit=5000000
function encode64(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
async function packBytes(a,read=false){
 let r=new Blob([a]).stream().pipeThrough(read?new DecompressionStream('gzip'):new CompressionStream('gzip')).getReader(),chunks=[],n=0
 for(;;){let {done,value}=await r.read();if(done)break;n+=value.length;if(n>limit){r.cancel();throw Error()}chunks.push(value)}
 return new Uint8Array(await new Blob(chunks).arrayBuffer())
}
async function digest(a){return encode64(new Uint8Array(await crypto.subtle.digest('SHA-256',a)))}
function parseSave(t){
 if(bytes.encode(t).length>limit)throw Error()
 return checked(JSON.parse(t,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error();return v}))
}
async function readCode(t){
 let code=t.replace(/\s/g,'');if(code.length>6800000||!/^SG32\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/.test(code))throw Error()
 let [,s,h]=code.split('.'),a=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 if(encode64(a)!==s||await digest(a)!==h)throw Error()
 return parseSave(new TextDecoder('utf-8',{fatal:true}).decode(await packBytes(a,true)))
}
function stamp(){localStorage.sgBackupTime=Date.now();if($('lastBackup'))$('lastBackup').textContent=lastBackupText()}
function lastBackupText(){return '最終バックアップ発行　'+(localStorage.sgBackupTime?new Date(+localStorage.sgBackupTime).toLocaleString('ja-JP'):'未発行')}
async function issue(){try{let a=await packBytes(bytes.encode(JSON.stringify(parseSave(JSON.stringify(S)))));$('code').value='SG32.'+encode64(a)+'.'+await digest(a);stamp();notify('復元コードを発行しました')}catch{alert('発行できません。対応ブラウザで開くかJSON保存をお使いください。')}}
async function copyValue(v){if(!v)return;try{await navigator.clipboard.writeText(v);notify('コピーしました')}catch{prompt('コピーしてください',v)}}
async function recover(type,file){
 if(type==='file'&&!file)return
 try{
  if(file?.size>limit)throw Error()
  let next=type==='file'?parseSave(await file.text()):type==='old'?parseSave(localStorage.sgOld):await readCode($('code').value)
  if(!confirm('現在のセーブを退避して、ガチャ累計'+next.total+'回の記録に置き換えますか？'))return
  localStorage.sgOld=JSON.stringify(S);localStorage.sg=JSON.stringify(next);location.reload()
 }catch{alert('復元できません。コードの破損、データ形式、空き容量をご確認ください。現在のセーブは維持されています。')}
}
function protection(){return '<section class="safe" style="display:block"><hr><h2>セーブの引き継ぎ</h2><small id="lastBackup">'+lastBackupText()+'</small><p>コードとJSONには個人メモも含まれます。第三者に渡さないでください。発行時点の記録で、自動同期はされません。</p><textarea spellcheck="false" id="code" placeholder="復元コードを発行、または貼り付け"></textarea>'+btn('コード発行','issue()')+btn('コピー','copyValue($(\'code\').value)')+btn('コードから復元',"recover('code')")+'<br>'+btn('JSON保存','backup()')+btn('JSON読込','restoreFile.click()')+'<input hidden id="restoreFile" type="file" accept=".json" onchange="recover(&quot;file&quot;,this.files[0]);this.value=null">'+(localStorage.sgOld?btn('復元前の記録に戻す',"recover('old')"):'')+'<hr>'+(!standalone()?btn('ホーム画面に追加','installHelp()'):'')+btn('ブラウザの案内','welcome()')+'</section>'}
let installer
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e})
function notice(body){let d=$('notice');d.innerHTML=body+btn('閉じる','noticeClose()');if(!d.open)d.showModal()}
function noticeClose(){$('notice').close()}
function installHelp(){if(standalone())return;notice('<h2>ホーム画面に追加</h2><p>iPhone・iPadではSafariの共有メニューから「ホーム画面に追加」を選びます。AndroidではChromeのメニューから「アプリをインストール」または「ホーム画面に追加」を選んでください。</p><p>インストールしても記録は永久保存されません。事前にバックアップしてください。</p>'+(installer?btn('インストール','installer.prompt();installer=null;noticeClose()'):''))}
function welcome(){notice('<h2>ソシャゲガチャへようこそ！</h2><p>ガチャ結果や図鑑、マイデッキなどのデータは、お使いのブラウザ内に自動保存されます。</p><p>データ消失防止のため、普段お使いのブラウザでのプレイをおすすめします。</p><small>ブラウザ間でセーブは自動共有されない場合があります。</small>'+btn('いつものブラウザで開く（推奨）','externalOpen()')+btn('URLをコピー','copyValue(location.href)')+btn('このままプレイする','noticeClose()')+btn('次回から表示しない','localStorage.noHint=1;noticeClose()'))}
function externalOpen(){notice('<p>アプリの「…」メニューから「ブラウザで開く」または「Safariで開く」を選んでください。</p>'+btn('URLをコピー','copyValue(location.href)'));if(androidUA)location.href='intent://'+location.host+location.pathname+'#Intent;scheme='+location.protocol.slice(0,-1)+';action=android.intent.action.VIEW;end'}
function hints(){if(!standalone()&&!localStorage.noHint&&!sessionStorage.sgHint&&/Twitter|Line\/|Instagram|FBAV|FBAN|; wv\)|XApp/i.test(navigator.userAgent)){sessionStorage.sgHint=1;welcome()}}
if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'}).catch(()=>{})
