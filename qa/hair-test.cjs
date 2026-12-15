const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  await page.addInitScript(()=>{
   localStorage.setItem('akane.cut.mute','1')
   let tick
   window.requestAnimationFrame=f=>(tick=f,1)
   window.render=()=>tick(16)
   const api=WebGL2RenderingContext.prototype
   const link=api.linkProgram,draw=api.drawElements
   window.parts=new Map()
   api.linkProgram=function(program){
    this.transformFeedbackVaryings(program,['posed'],this.INTERLEAVED_ATTRIBS)
    return link.call(this,program)
   }
   api.drawElements=function(mode,count,type,offset){
    const program=this.getParameter(this.CURRENT_PROGRAM)
    const part=this.getUniform(program,this.getUniformLocation(program,'part'))
    parts.set(part,{offset,count})
    return draw.call(this,mode,count,type,offset)
   }
  })
  await page.goto(pathToFileURL(process.argv[2]||'Akane-Cinematic.html').href)
  const report=await page.evaluate(async()=>{
   await Promise.all([img,smiling,atlas,tailMap].map(a=>a.decode()))
   render()
   const gl=portrait.getContext('webgl2'),program=gl.getParameter(gl.CURRENT_PROGRAM)
   const input=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4)
   gl.getBufferSubData(gl.ARRAY_BUFFER,0,input)
   const owner=new Map(),shared=new Set(),meshes=new Map()
   for(const part of [0,8,9,10,11]){
    const {offset,count}=parts.get(part)
    const indices=new Uint32Array(count)
    gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER,offset,indices)
    meshes.set(part,new Set(indices))
    for(const i of indices){
     if(owner.has(i)&&owner.get(i)!==part)shared.add(i)
     owner.set(i,part)
    }
   }
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=img.width
   const ctx=canvas.getContext('2d')
   ctx.drawImage(img,0,0)
   const alpha=ctx.getImageData(0,0,img.width,img.height).data
   const visible=[...shared].filter(i=>{
    const x=input[i*2],y=input[i*2+1]
    for(let v=y-1;v<=y;v++)for(let u=x-1;u<=x;u++)if(alpha[4*(v*img.width+u)+3]>20)return true
    return false
   })
   // Read back the real vertex shader at shared opaque edges before rasterization.
   const points=new Float32Array(visible.flatMap(i=>[input[2*i],input[2*i+1]]))
   gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
   const buffer=gl.createBuffer()
   gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,buffer)
   gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,points.byteLength,gl.STREAM_READ)
   gl.enable(gl.RASTERIZER_DISCARD)
   let worst=0,where=[]
   for(const wind of [-1,1,.45]){
    for(const key of ['west','east','plumeTip','flyaway','locks'])gl.uniform1f(gl.getUniformLocation(program,key),key==='plumeTip'&&wind===.45?-.65:wind)
    const positions=new Map()
    for(const part of [0,8,9,10,11]){
     gl.uniform1i(gl.getUniformLocation(program,'part'),part)
     gl.beginTransformFeedback(gl.POINTS)
     gl.drawArrays(gl.POINTS,0,visible.length)
     gl.endTransformFeedback()
     const posed=new Float32Array(points.length)
     gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,posed)
     const used=meshes.get(part)
     visible.forEach((i,k)=>{
      if(!used.has(i))return
      const x=posed[2*k],y=posed[2*k+1]
      if(positions.has(i)){
       const [a,b,other]=positions.get(i)
       const delta=Math.hypot(x-a,y-b)
       if(delta>worst){worst=delta;where=[input[2*i],input[2*i+1],part,other]}
      }
      positions.set(i,[x,y,part])
     })
    }
   }
   return {edges:visible.length,worst,where,error:gl.getError()}
  })
  console.log(report)
  assert.equal(report.error,0)
  assert(report.edges>0&&report.worst<.1,'Visible hair seam moved apart')
 }finally{await browser.close()}
})()
