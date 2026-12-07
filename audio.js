let master,se,music,bgm,held=false,bank={},voices=new Set(),seq=0,U
const sounds='tap pack open deal N R SR SSR UR shake charge up impact result flip black step shatter rainbow'.split(' ')
function syncMusic(){
 if(!bgm)return
 if(held||S.mute||S.noMusic)bgm.pause()
 else if(bgm.paused)bgm.play().catch(()=>{})
}
function levels(){
 if(!master)return
 master.gain.value=S.mute?0:.77
 se.gain.value=S.noSE?0:(S.volume??66)/100
 music.gain.value=S.noMusic?0:(S.bgm??42)/100
 syncMusic()
}
function volume(n,k='volume'){S[k]=+n;save();levels()}
function silence(){seq++;for(let s of voices)try{s.stop()}catch{}}
function initAudio(){
 if(audio){if(audio.state==='suspended')audio.resume();syncMusic();return}
 if(!window.AudioContext)return
 audio=new AudioContext();master=audio.createGain();se=audio.createGain();music=audio.createGain()
 se.connect(master);music.connect(master)
 const lim=audio.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=9;lim.attack.value=.002
 master.connect(lim).connect(audio.destination)
 bgm=new Audio('assets/sounds/quiet_title_bgm.mp3');bgm.loop=true
 audio.createMediaElementSource(bgm).connect(music);levels()
 for(let n of sounds)bank[n]=fetch('assets/sounds/'+n+'.wav').then(r=>r.arrayBuffer()).then(a=>audio.decodeAudioData(a)).catch(()=>null)
}
function prepare(){for(const x of hand)if(x.rank==='UR'&&x.show){let im=new Image();im.referrerPolicy='no-referrer';im.src=x.local||x.artworkUrl100}}
async function fx(n,g=1,pitch=1){
 if(S.mute||S.noSE)return
 initAudio();if(!audio)return
 let id=seq,t=performance.now(),buf=await bank[n]
 if(!buf||seq!==id||performance.now()-t>300)return
 let s=audio.createBufferSource(),v=audio.createGain();s.buffer=buf;s.playbackRate.value=pitch;v.gain.value=g;s.connect(v).connect(se);voices.add(s);s.onended=()=>voices.delete(s);s.start()
}
document.addEventListener('pointerdown',initAudio)
document.addEventListener('keydown',initAudio)
