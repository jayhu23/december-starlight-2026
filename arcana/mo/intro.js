(()=>{
const cover=$('intro'),ink=$('ink'),ctx=ink.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let closed=false,frameId,t0
const siblings=[...document.querySelectorAll('body>main,body>header')]
siblings.forEach(s=>s.inert=true)
const leave=()=>{
 if(closed)return
 closed=true;cancelAnimationFrame(frameId);cover.classList.add('leave')
 setTimeout(()=>{cover.remove();siblings.forEach(s=>s.inert=false);window.removeEventListener('keydown',keys,true)},reduced?0:820)
}
function keys(e){if(['Escape','Enter',' ','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();leave()}}
window.addEventListener('keydown',keys,true);cover.onclick=leave
setTimeout(leave,7500)
try{
const chars=[],clamp=n=>Math.min(1,Math.max(0,n))
let start=150
for(const [line,str] of ['当你有机会做出选择的时候，','不要让自己后悔'].entries()){
 let step=line?186:151,sz=line?182:148
 Array.from(str).forEach((ch,j)=>{
 let x=(2080-step*(str.length-1)-sz)/2+step*j,y=line?362:96
 let paths=ch==='，'?[]:glyphs[ch].strokes.map((d,k)=>({shape:new Path2D(d),pts:glyphs[ch].medians[k]}))
 chars.push({x,y,sz,start,paths})
 start+=line?210:165
 })
 start+=210
}
function render(t){
 if(closed)return
 t0??=t
 const time=reduced?4450:t-t0
 ctx.clearRect(0,0,2080,624)
 for(const {x,y,sz,start,paths} of chars){
  let progress=reduced?1:clamp((time-start)/390)
  if(!progress)continue
  ctx.save();ctx.translate(x,y+sz*.88);ctx.scale(sz/1024,-sz/1024)
  let glass=ctx.createLinearGradient(0,860,160,-110)
  ;['#fff8df','#ffded6','#fff9f6','#d1bfde','#fff6ec','#e8d4f4'].forEach((s,i)=>glass.addColorStop(i/5,s))
  ctx.fillStyle=glass;ctx.strokeStyle='#fff9f3';ctx.lineWidth=4
  if(!paths.length){ctx.globalAlpha=clamp(progress*4);ctx.fill(new Path2D('M 295 120 C 355 5 280 -65 185 -110 Q 370 -83 389 73 Q 395 167 295 120Z'))}
  for(let k=0;k<paths.length;k++){
   const amount=clamp(progress*paths.length-k)
   if(!amount)break
   const {shape,pts}=paths[k]
   if(amount===1){ctx.fill(shape);ctx.stroke(shape);continue}
   ctx.save();ctx.clip(shape);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=186;ctx.strokeStyle=glass;ctx.beginPath()
   let f=amount*(pts.length-1)
   ctx.moveTo(...pts[0])
   for(let j=1;j<pts.length;j++){
    const [a,b]=pts[j-1],[c,d]=pts[j],p=clamp(f-j+1)
    ctx.lineTo(a+(c-a)*p,b+(d-b)*p);if(p<1)break
   }
   ctx.stroke();ctx.restore()
  }
  ctx.restore()
 }
 const pos=(time-3350)*1.6
 if(!reduced&&pos>-300&&pos<2500){
 ctx.save();ctx.globalCompositeOperation='source-atop'
 const light=ctx.createLinearGradient(pos-260,0,pos+160,120)
 light.addColorStop(0,'#fff0');light.addColorStop(.51,'#fffd');light.addColorStop(1,'#fff0')
 ctx.fillStyle=light;ctx.fillRect(0,0,2080,624);ctx.restore()
 }
 if(!reduced&&time<5300)frameId=requestAnimationFrame(render)
}
frameId=requestAnimationFrame(render)
setTimeout(leave,reduced?3600:5950)
}catch{leave()}
})()
