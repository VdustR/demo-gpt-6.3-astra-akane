function garden(ctx,bank,clock=()=>ctx.currentTime){
 const gain=(dest,amount=1)=>{
  const n=ctx.createGain()
  n.gain.value=amount;n.connect(dest);return n
 }
 const limit=ctx.createDynamicsCompressor()
 limit.threshold.value=-7;limit.ratio.value=8;limit.knee.value=6
 limit.attack.value=.003;limit.release.value=.25;limit.connect(ctx.destination)
 const main=gain(limit,0),wet=ctx.createConvolver()
 const room=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.45),ctx.sampleRate)
 let seed=478
 for(let ch=0;ch<2;ch++){
  const data=room.getChannelData(ch)
  for(let i=0;i<data.length;i++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const t=i/ctx.sampleRate
   data[i]=t<.022?0:(seed/2147483648-1)*Math.exp(-4.8*t)
  }
 }
 wet.buffer=room;wet.connect(gain(main,.40))
 const buses=Array.from({length:4},()=>gain(main,0))
 buses.forEach((out,i)=>out.connect(gain(wet,[.22,.4,.84,.65][i])))
 const air=gain(buses[0]),musicEntry=gain(buses[3],0),score=gain(musicEntry)
 const pan=ctx.createStereoPanner();pan.connect(buses[2])
 const active=new Set(),loops={grove:19,water:13,moon:48}
 let enabled=false,lastTime=-1,lastAge=-100,previous=null,phrase=false,seq=-1
 let insect=0,metal=0,tail=0,silk=0,chime=0,tap=-1
 const vary=()=>.94+Math.random()*.12
 const set=(param,v,fade=.032)=>param.setTargetAtTime(v,clock(),fade)
 function fire(name,dest,level,pos=0,rate=1,group='touch',offset=0){
  if(!enabled)return
  const at=clock(),src=ctx.createBufferSource(),env=ctx.createGain()
  src.buffer=bank[name];src.playbackRate.value=rate
  const out=typeof dest==='number'?buses[dest]:dest
  if(pos){
   const p=ctx.createStereoPanner();p.pan.value=pos
   env.connect(p).connect(out)
  }else env.connect(out)
  src.connect(env)
  const duration=loops[name]
  if(duration){
   src.loop=true;src.loopStart=(src.buffer.duration-duration)/2;src.loopEnd=src.loopStart+duration
   offset=src.loopStart+offset%duration
  }
  env.gain.setValueAtTime(0,at)
  env.gain.setTargetAtTime(level,at,duration?.16:.004)
  const item={group,src,env}
  active.add(item)
  src.onended=()=>{active.delete(item);src.disconnect();env.disconnect()}
  src.start(at,offset)
  return item
 }
 function stop(group){
  const at=clock()
  for(const item of active){
   if(group&&item.group!==group)continue
   item.env.gain.setTargetAtTime(0,at,.012);item.src.stop(at+.075);active.delete(item)
  }
 }
 function reset(){
  stop('show');lastAge=-100;phrase=false
  set(score.gain,1,.25);set(air.gain,1,.21)
 }
 function volume(levels){
  levels.forEach((v,i)=>set(buses[i].gain,v/100))
 }
 function run(on,t){
  if(enabled===on)return
  enabled=on
  set(main.gain,on?.84:0,on?.065:.009)
  if(!on){stop();previous=null;return}
  const at=clock()
  musicEntry.gain.cancelScheduledValues(at)
  musicEntry.gain.setValueAtTime(0,at)
  musicEntry.gain.linearRampToValueAtTime(1,at+2)
  lastTime=t;lastAge=-100;phrase=false
  insect=t+2+Math.random()*4;chime=t+12+Math.random()*9
  silk=t+.55;metal=t+1;tail=t+3
  fire('grove',air,.84,0,1,'loop',t)
  fire('water',air,.63,0,1,'loop',t)
  fire('moon',score,.82,0,1,'loop',t)
 }
 function touch(kind,t){
  if(!enabled||t-tap<.19)return
  tap=t
  const cue={ear:'pet',face:'jade',tail:'tail',pose:'silk',pet:'pet'}[kind]
  fire(cue,1,.84,kind==='tail'?.56:.16,vary()*(kind==='ear'?1.51:1))
  if(kind==='ear')fire('jade',1,.41,.25,1.15*vary())
 }
 function scene(s){
  if(!enabled)return
  const {t,age,rare,began,x,flutter,yaw,weight,pendant,swish}=s
  const dt=Math.max(.008,t-lastTime)
  if(seq!==began||age<lastAge){reset();seq=began}
  const crossed=(mark)=>lastAge<mark&&age>=mark&&age-mark<.13
  if(rare&&!phrase&&age>=-2.6&&age<7.95){
   phrase=true
   fire('theme',musicEntry,.84,0,1,'show',Math.max(0,age+2.6))
   set(score.gain,age>6.66?1:.085,.24)
   if(age<.38)fire('gust',air,1.04,-.24,1,'show',Math.max(0,age+2.6))
  }
  if(phrase&&age>6.66&&lastAge<=6.66)set(score.gain,1,.78)
  if(age>=0&&age<7.4){
   set(pan.pan,Math.max(-.86,Math.min(.86,(x-.5)*1.92)),.046)
   if(crossed(0))fire('rise',pan,.59,0,1,'show')
   if(crossed(.18)||crossed(5.41))fire('wing',pan,.61,0,.98,'show')
   for(const mark of [.47,1.17,2.04,5.23,6.33]){
    if(crossed(mark))fire('spark',pan,.21+.17*flutter,0,mark===1.17||mark===5.23?.75:1,'show')
   }
   if(crossed(3.05))fire('land',pan,.79,0,1,'show')
   if(crossed(4.64)&&rare)fire('jade',1,.51,.2,.88,'show')
  }
  if(lastAge===-100&&age>2.65&&age<4.26)set(air.gain,.48,.1)
  if(crossed(2.65))set(air.gain,.48,.16)
  if(crossed(4.26))set(air.gain,1,.52)
  if(t>insect){fire('cricket',air,.44,Math.random()*1.5-.75,vary());insect=t+5+Math.random()*12}
  if(t>chime&&age>8){fire('chime',air,.43,-.56,vary());chime=t+18+Math.random()*21}
  if(previous){
   const speed=k=>Math.min(2,Math.abs(s[k]-previous[k])/dt)
   if(t>metal&&speed('pendant')>.9){
    fire('jade',1,.13+speed('yaw')*.085,.22,vary());metal=t+3.4
   }
   if(t>silk&&speed('weight')>.27){
    fire('silk',1,.18+.25*speed('weight'),.18,vary());silk=t+2.1
   }
   if(t>tail&&speed('swish')>.12){
    fire('tail',1,.27+.4*speed('swish'),.49,vary());tail=t+3.1
   }
  }
  previous=s;lastAge=age;lastTime=t
 }
 return {scene,run,volume,touch,reset}
}
