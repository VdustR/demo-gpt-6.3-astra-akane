const fs = require("node:fs");
const labels = [
  "視線左右",
  "視線高低",
  "左眼閉合",
  "右眼閉合",
  "揚眉",
  "笑意",
  "頭部傾斜",
  "瞳孔收縮",
  "左右轉頭",
  "俯仰角度",
];
const fields = labels
  .map(
    (s, i) =>
      `<label>${s}<input type="range" min="${[0, 1, 6, 8, 9].includes(i) ? -100 : 0}" max="100" value="0"><b>0</b></label>`,
  )
  .join("");
const studioPanel = `<style>
main :is(header,nav,aside,output,#repo,#story,#wind,#reveal,#fireflies,#water){display:none!important}
#portrait{pointer-events:none}
#studio{position:fixed;inset:0 0 0 auto;width:clamp(324px,31vw,462px);padding:clamp(20px,3vw,52px);display:flex;flex-direction:column;justify-content:safe center;background:linear-gradient(130deg,#261621fa,#0e0d19);overflow:auto;border-left:1px solid #ad794a77;color:#fde2ba}
#studio h2{font:normal 32px 'Songti TC',serif;margin:6px 0 20px;letter-spacing:.16em}
#studio small{font:12px Georgia;letter-spacing:.22em;color:#dca673}
#studio label{display:grid;grid-template-columns:72px minmax(0,1fr) 32px;align-items:center;gap:8px;font:15px system-ui;min-height:clamp(35px,5.4vh,64px)}
#studio b{all:unset;writing-mode:horizontal-tb;text-align:right;font:14px ui-monospace,monospace;color:#eab67f}
#studio input{width:100%;margin:0;accent-color:#e8ae6a;cursor:pointer}
#studio div{display:flex;gap:6px;padding:8px 0 16px}
#studio button{display:block;flex:1;position:static;font:14px system-ui;width:auto;height:36px;border-radius:4px;box-shadow:none;background:#431e29;cursor:pointer;padding:0}
#studio button:hover{background:#873d38}
#studio a{font:14px system-ui;color:#dca673;margin-top:18px;align-self:start}
@media(max-width:760px),(max-aspect-ratio:1/1){
#studio{inset:auto 0 0;width:100%;height:50dvh;padding:12px 5vw;border-top:1px solid #ad794a77;display:block}
#studio h2{font-size:21px;display:inline;margin:0}
#studio small{display:none}
#studio a{position:absolute;top:12px;right:5vw;margin:0}
#studio div{padding:8px 0}
#studio label{min-height:clamp(31px,3.85dvh,38px);font-size:14px}
}
</style><section id="studio"><small>AKANE　／　PORTRAIT</small><h2>茜 · 表情室</h2><div><button>原貌</button><button>側目</button><button>眨眼</button><button>淺笑</button></div>${fields}<a href="./Akane-Cinematic.html">回到互動版 ↗</a></section>`;
const setup = `
const studioPanel=document.getElementById('studio'),sliders=[...studioPanel.querySelectorAll('input')]
const presets=[[0,0,0,0,0,0,0,0,0,0],[-90,29,4,4,62,10,-40,38,-92,30],[12,0,100,0,55,76,30,40,60,-25],[0,-12,16,16,49,95,21,10,22,-33]]
function updatePanel(){
 for(const slider of sliders)slider.nextElementSibling.textContent=slider.value
 dirty=true
}
studioPanel.oninput=updatePanel
studioPanel.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
 sliders.forEach((s,j)=>s.value=presets[i][j]);updatePanel()
})
`;
const pose = `
 const box=studioPanel.getBoundingClientRect()
 const W=box.left>1?box.left:w,H=box.left>1?h:box.top
 scale=Math.min(W/358,H/319)
 ox=W*.5-730*scale;oy=H*.5-249*scale
 const [side,vertical,l,r,brow,grin,angle,light,turn,angleY]=sliders.map(s=>Number(s.value)/100)
 Object.assign(values,{yaw:turn,pitch:angleY,scale,faceLod:Math.max(0,Math.log2(w/(canvas.width*scale))),tilt:angle*.13,lean:angle,smile:grin,curious:brow,blush:grin,constriction:light,t:2.7,breath:0,drift:0})
`;
for (const folder of ["offline", "dist"]) {
  const html = fs
    .readFileSync(folder + "/Akane-Cinematic.html", "utf8")
    .replace(/<title>.*?<\/title>/, "<title>茜 · 表情室</title>")
    .replace("</main>", "</main>" + studioPanel)
    .replace("paused=matchMedia('(prefers-reduced-motion: reduce)').matches", "paused=true")
    .replace("if(waiting||e.repeat||", "if(displaySound===false||waiting||e.repeat||")
    .replace("function frame(now){", setup + "function frame(now){")
    .replace(" for(const key in values)", pose + " for(const key in values)")
    .replace(
      "gl.uniform2f(loc.look,x,y);gl.uniform2f(loc.blink,Math.max(wink,blink),blink)",
      "gl.uniform2f(loc.look,side,vertical);gl.uniform2f(loc.blink,l,r)",
    );
  fs.writeFileSync(folder + "/Akane-Face.html", html);
}
