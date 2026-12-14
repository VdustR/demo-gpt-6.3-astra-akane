const samples=AUDIO_BANK
const mixer=$('#mixer'),opener=$('#settings')
let engine,preparation,restore=false
function levels(){
 return Array.from(mixer.querySelectorAll('label'),label=>{
  const [box,slider]=label.querySelectorAll('input')
  label.querySelector('span').textContent=slider.value
  return box.checked?Number(slider.value):0
 })
}
const soundKey='akane.cut.mute'
const displaySound=!$('#studio')&&!document.body.hasAttribute('data-render')
let fault=false,waiting=false
function curtain(show){
 waiting=show
 $('#curtain').hidden=!show
 document.body.classList.toggle('intro',show)
 dirty=true
}
function enter(){
 if(fault){fault=false;audible=true}
 prepareSound(true)
}
$('#begin').onclick=enter
$('#quiet').onclick=()=>{
 audible=false;fault=false;preference(false);curtain(false);mix()
}
addEventListener('keydown',e=>{
 if(!waiting||e.repeat||e.target.closest?.('button,a'))return
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();enter()}
})

function mixerState(save){
 const key='akane.cut.mix.v1'
 const rows=Array.from(mixer.querySelectorAll('label'),label=>label.querySelectorAll('input'))
 try{
  if(save){
   localStorage.setItem(key,JSON.stringify(rows.map(([box,slider])=>[box.checked,slider.valueAsNumber])))
   return
  }
  let data
  try{data=JSON.parse(localStorage.getItem(key))}catch(e){if(e instanceof SyntaxError)return;throw e}
  if(!Array.isArray(data)||data.length!==rows.length||!data.every(v=>Array.isArray(v)&&v.length===2&&typeof v[0]==='boolean'&&Number.isInteger(v[1])&&v[1]>=0&&v[1]<=100))return
  rows.forEach(([box,slider],i)=>{box.checked=data[i][0];slider.value=data[i][1]})
  levels()
 }catch(e){
  if(!['SecurityError','QuotaExceededError'].includes(e.name))throw e
 }
}
function preference(value){
 try{
  if(value!==undefined)localStorage.setItem(soundKey,value?'0':'1')
  return localStorage.getItem(soundKey)!=='1'
 }catch(e){
  if(!['SecurityError','QuotaExceededError'].includes(e.name))throw e
  return true
 }
}
function mix(){
 const canPlay=audible&&!paused&&!document.hidden&&!restore
 const running=sound?.state==='running'
 if(waiting&&engine&&canPlay&&running)curtain(false)
 engine?.run(canPlay&&running&&!waiting,t)
 const mode=fault?'error':!audible?'off':!canPlay?'paused':!running?'waiting':!engine?'loading':'playing'
 const label={off:'開啟聲音',paused:'關閉聲音',loading:'準備中…',playing:'關閉聲音',waiting:'點一下開啟聲音',error:'播放失敗，點此重試'}[mode]
 const icon=$('#sound')
 icon.dataset.audio=mode
 icon.title=label+' · S'
 icon.setAttribute('aria-pressed',String(audible&&mode!=='waiting'))
 $('#listen').textContent=label
}
function failAudio(e){
 if(e.name==='NotAllowedError'&&sound?.state==='suspended'){mix();return}
 if(waiting)$('#begin').textContent='重試聲音'
 console.error(e)
 audible=false;fault=true;preparation=null;mix()
}
function prepareSound(activate=false){
 if(!displaySound||!audible||paused||document.hidden||restore)return
 try{
  if(!sound){
   sound=new AudioContext()
   sound.onstatechange=mix
  }
  if(activate&&sound.state!=='running')sound.resume().catch(failAudio)
  if(!preparation){
   preparation=Promise.all(Object.entries(samples).map(async ([name,data])=>{
    let raw
    if(data.startsWith('./')){
     const response=await fetch(data)
     if(!response.ok)throw new Error('Audio '+name+' '+response.status)
     raw=new Uint8Array(await response.arrayBuffer())
    }else raw=Uint8Array.from(atob(data),v=>v.charCodeAt(0))
    return [name,await sound.decodeAudioData(raw.buffer)]
   })).then(pairs=>{
    engine=garden(sound,Object.fromEntries(pairs))
    engine.volume(levels());mix()
   }).catch(failAudio)
  }
  mix()
 }catch(e){failAudio(e)}
}
function toggleSound(){
 fault=false
 audible=$('#sound').dataset.audio==='waiting'||!audible
 preference(audible)
 prepareSound(true);mix()
}
function unlock(e){
 if(waiting||!e.isTrusted||!audible||sound?.state==='running'||e.target.closest?.('#sound,#listen')||e.code==='KeyS')return
 prepareSound(true)
}
if(displaySound){
 mixerState(false)
 audible=preference()
 if(audible&&!paused)curtain(true)
 for(const event of ['click','keydown','pointerup'])addEventListener(event,unlock,true)
 queueMicrotask(()=>prepareSound())
}
function panel(open){
 mixer.hidden=!open
 opener.setAttribute('aria-expanded',String(open))
}
mixer.oninput=e=>{
 if(e.target.type==='range')e.target.parentNode.querySelector('input').checked=true
 const next=levels();engine?.volume(next)
 if(displaySound)mixerState(true)
}
opener.onclick=()=>panel(mixer.hidden)
$('#dismiss').onclick=()=>{panel(false);opener.focus()}
$('#listen').onclick=$('#sound').onclick=toggleSound
document.addEventListener('visibilitychange',()=>{mix();prepareSound()})
addEventListener('pagehide',()=>{restore=true;mix()})
addEventListener('pageshow',()=>{restore=false;mix();prepareSound()})
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!mixer.hidden){panel(false);opener.focus()}
})
