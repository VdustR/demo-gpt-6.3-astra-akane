const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('url')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:540,height:360}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  localStorage.setItem('akane.cut.mute','1')
  let cb,ms=0,pose={}
  const g=WebGL2RenderingContext.prototype,names=new Map(),get=g.getUniformLocation
  window.requestAnimationFrame=f=>(cb=f,1)
  g.getUniformLocation=function(program,name){const loc=get.call(this,program,name);names.set(loc,name);return loc}
  for(const method of ['uniform1f','uniform2f','uniform3f']){
   const set=g[method]
   g[method]=function(loc,...args){return set.call(this,loc,...(pose[names.get(loc)]||args))}
  }
  window.renderFace=(x,y,blink,smile,lean=0,wind=0)=>{
   pose={west:[wind],east:[wind],plumeTip:[wind],flyaway:[wind],roots:[.67*wind],mid:[.67*wind],ends:[.67*wind],locks:[.55*wind],breeze:[wind],motion:[0],weight:[0],delay:[0],tuck:[0],lag:[0],
    yaw:[lean],pitch:[lean*.68],faceLod:[0],origin:[-1190,-375],scale:[2],look:[x,y],lean:[lean],tilt:[lean*.1],nod:[0],drift:[0],blink,smile:[smile],curious:[smile],lamp:[-100,-100,0],t:[3],breath:[0]}
   cb(ms+=40)
   return portrait.toDataURL()
  }
 })
 await p.goto(pathToFileURL(process.argv[2]||'Akane-Cinematic.html').href)
 await p.evaluate(()=>Promise.all([img.decode(),smiling.decode(),atlas.decode(),tailMap.decode()]))
 const report=await p.evaluate(async()=>{
  const sheet=document.createElement('canvas')
  sheet.width=1080;sheet.height=1080
  const ctx=sheet.getContext('2d'),stats=[]
  for(const [i,args] of [[0,0,[0,0],0],[-1,1,[0,0],1,-1],[1,-1,[0,0],.45,1],[0,0,[.5,.5],.5],[0,0,[.78,.78],.7],[0,0,[1,0],1]].entries()){
   const image=new Image()
   image.src=renderFace(...args);await image.decode()
   const x=i%2*540,y=Math.floor(i/2)*360
   ctx.drawImage(image,x,y)
   const pixels=ctx.getImageData(x+100,y+94,310,110).data
   let holes=0
   for(let j=3;j<pixels.length;j+=4)if(pixels[j]<235)holes++
   stats.push(holes)
  }
  const url=sheet.toDataURL()
  const gaps=[],ghosts=[],wings=[]
  for(const shut of [0,.2,.35,.45,.52,.59,.65,.72,.8,.9,1,.78,.56,.4,.2,0]){
   const frame=new Image()
   frame.src=renderFace(0,0,[shut,shut],0)
   await frame.decode()
   ctx.drawImage(frame,0,0)
   if(shut===0||shut===1){
    // Dark pixel counts from the original open and closed artwork under the same pose and light.
    const tips=shut===0?[[102,175,40,42,906],[384,85,43,30,774]]:[[103,199,40,33,849],[390,100,43,31,594]]
    for(const [x,y,w,h,expected] of tips){
     const pixels=ctx.getImageData(x,y,w,h).data
     let ink=0
     for(let i=0;i<pixels.length;i+=4)if(pixels[i]<85)ink++
     if(Math.abs(ink-expected)>.1*expected)wings.push({x,shut,ink,expected})
    }
   }
   // Follow connected dark pixels across the outer lash in the fixed 2x frontal crop.
   const {data,width,height}=ctx.getImageData(380,81,42,60)
   let row=new Array(height).fill(true)
   for(let x=0;x<width;x++){
    row=row.map((_,y)=>data[4*(y*width+x)]<85&&(row[y-1]||row[y]||row[y+1]))
   }
   if(!row.some(Boolean))gaps.push(shut)
   if(shut>=.65){
    // The open lash positions should show skin once the lids move down.
    for(const [x,y] of [[145,164],[370,90]]){
     const strip=ctx.getImageData(x,y,22,16).data
     if(strip.some((value,i)=>i%4===0&&value<110))ghosts.push({x,shut})
    }
   }
  }
  // Track the two fine strands below the brows, away from the moving lashes.
  const strands=[]
  for(const wind of [0,1]){
   for(const shut of [0,.5,1]){
    const frame=new Image()
    frame.src=renderFace(0,0,[shut,shut],0,0,wind)
    await frame.decode()
    ctx.drawImage(frame,0,0)
    const positions=[[121,146],[349,87]].map(([x,y])=>{
     const strip=ctx.getImageData(x,y,22,1).data
     const dark=[]
     for(let i=0;i<strip.length;i+=4)if(strip[i]<107)dark.push(x+i/4)
     if(!dark.length||dark.at(-1)-dark[0]>6)return null
     return (dark[0]+dark.at(-1))/2
    })
    strands.push(positions)
   }
  }
  return {stats,url,gaps,ghosts,wings,strands}
 })
 require('fs').writeFileSync(process.argv[3]||'face-check.png',Buffer.from(report.url.split(',')[1],'base64'))
 console.log('transparent pixels in central face',report.stats)
 assert.deepEqual(report.wings,[],'Outer lash density changed')
 assert.deepEqual(report.ghosts,[],'Residual open lashes')
 assert.deepEqual(report.gaps,[],'Disconnected outer lash at blink weights '+report.gaps)
 for(const side of [0,1]){
  const x=report.strands.map(pair=>pair[side])
  assert(x.every(Number.isFinite),'Missing or doubled strand: '+x)
  for(const start of [0,3]){
   const blink=x.slice(start,start+3)
   assert(Math.max(...blink)-Math.min(...blink)<=1,'Blink shifted the strand: '+blink)
  }
  assert(x[3]-x[0]>=4,'Wind did not move the strand: '+x)
 }
 assert(report.stats.every(n=>n===0))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
