const $=id=>document.getElementById(id)
const data=`愚人|给好奇心一次机会，今天试一件小而新鲜的事。|兴奋容易冲淡风险，出发前再检查一次准备。
魔术师|你手里已有足够的工具，先做出第一个样品。|精力分散时，选定一件最值得做完的事。
女祭司|安静观察，留意那些反复出现的细节。|别让猜测替代事实，问清一个悬而未决的问题。
皇后|给正在成长的事物一点耐心和照顾。|把花在别人身上的关怀也留一些给自己。
皇帝|清楚的边界能让合作更稳，先约定分工。|给原有规则留一点弹性，听听不同的做法。
教皇|请教有经验的人，理解一个方法背后的理由。|重新看看一条习以为常的规则是否还适合你。
恋人|把真实想法说出来，让选择与心意一致。|期待有了落差，先弄清你最在意什么。
战车|方向已经清晰，集中精力向前推进一步。|同时拉扯的目标太多，先停下来调整方向。
力量|温柔而坚定地回应，耐心也是力量。|感到疲惫时可以先休息，无须急着证明自己。
隐士|给自己一段不受打扰的时间，整理真正的问题。|独自思考太久，找一个信赖的人聊一聊。
命运之轮|变化带来新的选项，给计划留出空白。|反复遇到相似的困难，试着改变一个习惯。
正义|把证据和感受分开记录，再做判断。|换个角度检视自己的标准，看看有没有遗漏。
倒吊人|暂缓行动，换一个观察位置可能看得更清楚。|为等待设一个期限，到时重新评估投入。
死神|让已经结束的阶段好好收尾，为新的开始留位置。|舍不得过去很自然，先放下一件不再需要的东西。
节制|调整节奏，让工作与休息找到平衡。|注意让你失衡的小事，今天只做一项微调。
恶魔|辨认让你失去自由的习惯，从看清诱因开始。|你可以重新选择，试试减少一次无意识的重复。
高塔|旧的假设受到挑战，先确认什么仍然可靠。|有个问题一直被搁置，从容易修补的地方着手。
星星|重拾一个让你充满期待的小目标。|暂时看不到进展时，回顾已经走过的路。
月亮|信息还不完整，把直觉记下，再慢慢验证。|迷雾正在散去，重新核对曾经担心的事情。
太阳|让成果被看见，和在意的人分享喜悦。|放低对完美的期待，留意眼前的小小进步。
审判|回顾一段经历，带着学到的东西重新出发。|放下苛刻的自我评判，允许自己再试一次。
世界|一个阶段趋于完整，记录成果，也庆祝完成。|最后还有一点牵挂，找出需要收尾的具体事项。`.split('\n').map(s=>s.split('|'))
const art=i=>'art/'+String(i).padStart(2,'0')+'.webp',deck=$('deck'),panel=$('panel'),hint=$('hint'),content=$('content')
let mode=0,pile=[],picked=[],idx=0,busy=false,cam=false,loading=false,stream,tracker,frame,pin=0,armed=false,openTime=0
const dateKey=()=> 'shibamo-'+new Date().toDateString()
function daily(){try{return JSON.parse(localStorage.getItem(dateKey()))}catch{return null}}
function promptText(){hint.textContent=cam?'左右移手选牌 · 捏合半秒抽牌':mode===1?'过去 · 现在 · 未来　请选择第'+(picked.length+1)+'张':mode===2?'每天一张 · 在这台设备上回看今日指引':'左右移动选牌 · 点击中央牌翻开'}
function layout(offset=0){
let w=deck.firstChild.offsetWidth
Array.from(deck.children).forEach((b,i)=>{
let k=(i-idx+pile.length+Math.floor(pile.length/2))%pile.length-Math.floor(pile.length/2);k+=offset;let n=Math.abs(k),visible=n<=(innerWidth<700?3:6)
Object.assign(b.style,{zIndex:Math.round(200-10*n),opacity:visible?1:0,pointerEvents:visible?'auto':'none',visibility:visible?'visible':'hidden'})
b.style.setProperty('--x',k*w*(innerWidth<700?.60:.50)+'px')
b.style.setProperty('--y',(.10+.015*k*k-.14*Math.max(0,1-n))*w+'px')
b.style.setProperty('--r',k*(innerWidth<700?9:5)+'deg')
b.style.setProperty('--z',.93-.025*n+.07*Math.max(0,1-n))
b.classList.toggle('active',n<.5);b.tabIndex=n>=.5?-1:0
})
$('count').textContent='余 '+pile.length+' / 22 张'
}
function start(mix=false){
if(busy)return;resetSlide()
picked=[];idx=11;pile=data.map((_,i)=>i)
for(let i=21;i>0;i--){let j=Math.floor(Math.random()*(i+1));[pile[i],pile[j]]=[pile[j],pile[i]]}
$('progress').innerHTML='';deck.innerHTML=pile.map((_,i)=>'<button aria-label="选择第'+(i+1)+'张" class="card"></button>').join('')
$('shuffle').disabled=mode===2;$('draw').textContent=mode===2&&daily()?'✧ 查看今日牌 ✧':'✧ 抽取此牌 ✧'
layout();promptText()
if(mix){busy=true;deck.classList.add('mixing');setTimeout(()=>{deck.classList.remove('mixing');busy=false},550)}
}
function shift(n){if(!busy&&!panel.open){resetSlide();idx=(idx+n+pile.length)%pile.length;layout()}}
function modal(html){content.innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0;armed=false;openTime=0}
function results(list){
modal('<h2>'+['单牌指引','时间之流','今日一牌'][mode]+'</h2><div id="results" class="row">'+list.map(([i,r],j)=>'<article>'+(mode===1?'<p>'+['过去','现在','未来'][j]+'</p>':'')+'<img class="'+(r?'rev':'')+'" src="'+art(i)+'" alt="'+data[i][0]+'"><h3>'+data[i][0]+' · '+(r?'逆位':'正位')+'</h3><p>'+data[i][r?2:1]+'</p></article>').join('')+'</div><section class="reading" id="analysis"></section><button class="gold" id="again">回到牌桌</button>')
interpret(list)
$('again').onclick=()=>panel.close()
}
function draw(){
if(busy||panel.open)return;resetSlide()
if(mode===2&&daily()){results([daily()]);return}
busy=true;armed=false;let i=pile[idx],r=Math.random()<.5,b=deck.children[idx]
sparkle(innerWidth/2,innerHeight*.52,60);picked.push([i,r]);b.style.transform='translate(-50%,-58%) rotateY(90deg) scale(1.18)'
if(mode===2)try{localStorage.setItem(dateKey(),JSON.stringify([i,r]))}catch{}
setTimeout(()=>{
busy=false;b.remove();pile.splice(idx,1);idx%=pile.length
if(picked.length===(mode===1?3:1)){results(picked);start()}else{
$('progress').innerHTML=picked.map(()=>'<img src="shibamo.webp" alt="已选">').join('');layout();promptText()}
},430)
}
$('mode').onclick=e=>{if(busy||e.target.tagName!=='BUTTON')return;mode=[...$('mode').children].indexOf(e.target);for(let b of $('mode').children)b.classList.toggle('on',b===e.target);start(true)}
let down,drag=false
deck.onclick=e=>{if((drag&&e.detail)||busy)return;let j=[...deck.children].indexOf(e.target);if(j===idx)draw();else if(j>=0){idx=j;layout()}}
$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);$('shuffle').onclick=()=>start(true);$('draw').onclick=draw
window.onkeydown=e=>{if(panel.open||e.target.tagName==="INPUT")return;if(e.key==='ArrowLeft')shift(-1);if(e.key==='ArrowRight')shift(1);if(e.key==='Enter'&&document.activeElement===document.body)draw()}
$('close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel)panel.close();else if(e.target.classList.contains('zoom'))e.target.remove();else if(e.target.matches('article img')){let img=new Image;img.src=e.target.src;img.className='zoom';panel.append(img)}}
panel.onclose=()=>{panel.querySelector('.zoom')?.remove();content.innerHTML='';promptText()}
function book(){modal('<h2>大阿尔卡纳 · 22 张</h2><div id="grid">'+data.map(([name],i)=>'<button><img loading="lazy" src="'+art(i)+'">'+String(i).padStart(2,'0')+' '+name+'</button>').join('')+'</div>');[...$('grid').children].forEach((b,i)=>b.onclick=()=>{modal('<article style="margin:auto"><img src="'+art(i)+'"><h2>'+data[i][0]+'</h2><p>正位 · '+data[i][1]+'</p><p>逆位 · '+data[i][2]+'</p></article><button id="back">← 返回图鉴</button>');$('back').onclick=book})}
$('book').onclick=book
$('qr').onclick=()=>{if(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)){modal('<h2>本机预览</h2><p>请从启动窗口中的局域网地址进入双牌桌扫码。</p>');return}
 let q=qrcode(0,'M');q.addData(new URL('./',location.href).href);q.make();modal('<h2>手机试玩</h2>'+q.createImgTag(6,26)+'<p>左右滑动选牌，点击中央牌翻开</p>')}
const dot=$('dot'),video=$('video')
function stop(){cam=false;cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;dot.hidden=true;$('cam').style.color='';$('cam').lastChild.textContent='手势';promptText()}
let last=0,lastShift=0
function scan(now){
if(!cam)return
frame=requestAnimationFrame(scan)
if(panel.open||busy||video.readyState<2){dot.hidden=true;pin=0;armed=false;openTime=0;return}
if(now-last<55)return;last=now
let h
try{h=tracker.detectForVideo(video,now).landmarks[0]}catch{stop();hint.textContent='手势暂停，请用触控或鼠标';return}
dot.hidden=!h
if(!h){pin=0;armed=false;openTime=0;hint.textContent='请向镜头张开手掌';return}
const dist=(a,b)=>Math.hypot(h[a].x-h[b].x,h[a].y-h[b].y),ratio=dist(4,8)/dist(5,17),x=1-h[9].x
dot.style.left=(1-h[8].x)*100+'%';dot.style.top=h[8].y*100+'%'
sparkle((1-h[8].x)*innerWidth,h[8].y*innerHeight,1);if(ratio>.58){pin=0;openTime||=now;if(now-openTime>230)armed=true;promptText()
if(armed&&now-lastShift>420&&(x<.32||x>.68)){shift(x<.32?-1:1);lastShift=now}}
else if(armed&&ratio<.36){pin||=now;hint.textContent='捏合确认 '+Math.min(100,Math.round((now-pin)/5))+'%';if(now-pin>=500){draw();armed=false;pin=openTime=0}}
else{pin=openTime=0}
}
$('cam').onclick=async()=>{
if(loading)return;if(cam)return stop()
loading=true;hint.textContent='请允许摄像头访问 · 画面仅在本机处理'
try{stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false});video.srcObject=stream;await video.play()
if(!tracker){hint.textContent='正在加载手势模型…';const {FilesetResolver,HandLandmarker}=await import('../vision_bundle.mjs');tracker=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('../wasm'),{baseOptions:{modelAssetPath:'../hand.task'},runningMode:'VIDEO',numHands:1})}
cam=true;armed=false;pin=openTime=0;$('cam').style.color='#9cf5d6';$('cam').lastChild.textContent='关闭手势';frame=requestAnimationFrame(scan)
}catch{stop();hint.textContent='摄像头或模型不可用，可滑动或点击选牌'}finally{loading=false}}
window.onpagehide=stop
function sky(){
let c=$('sky'),ctx=c.getContext('2d'),w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio)
c.width=w*d;c.height=h*d;ctx.scale(d,d)
let seed=86,r=()=> (seed=seed*16807%2147483647)/2147483647
function glow(x,y,radius,color){let g=ctx.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)}
ctx.globalCompositeOperation='lighter';glow(w/2,h*.52,w*.75,'#1e153a')
for(let i=0;i<390;i++){let x=r(),y=.49-Math.sin(x*5)*.12+(r()+r()-1)*.32;glow(x*w,y*h,(.015+r()*.18)*h,i%2?'#59288b0c':'#584b9209')}
for(let i=0;i<w*2;i++){let x=r()*w,y=r()*h,a=r();ctx.fillStyle=i%3?'#ece4ff':'#ffce83';ctx.globalAlpha=r()*.84;ctx.beginPath();ctx.arc(x,y,a*.94,0,7);ctx.fill();if(i%55===0){let s=2+r()*6;glow(x,y,s*2,'#ffbd7866');ctx.beginPath();for(let j=0;j<8;j++){let t=j*Math.PI/4;ctx.lineTo(x+Math.cos(t)*(j%2?1:s*.7),y+Math.sin(t)*(j%2?1:s))}ctx.fill()}}
ctx.translate(w/2,h*.56);ctx.strokeStyle='#e0ba87';ctx.globalAlpha=.25
let R=Math.min(h*.46,w*.83)
for(let a of [1,.976,.92,.78]){ctx.beginPath();ctx.arc(0,0,R*a,0,7);ctx.stroke()}
for(let i=0;i<180;i++){ctx.rotate(Math.PI/90);ctx.beginPath();ctx.moveTo(0,R*.976);ctx.lineTo(0,R*(i%5?.963:.93));ctx.stroke()}
}
window.onresize=()=>{sky();layout()};sky()
function sparkle(x,y,n){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let i=0;i<n;i++){const el=document.createElement('i'),a=Math.random()*6.28,d=Math.random()*(n>1?175:36)
 el.style.cssText='position:fixed;pointer-events:none;border-radius:50%;background:#ffe4ad;box-shadow:0 0 9px #fca754;z-index:50;width:3px;height:3px;left:'+x+'px;top:'+y+'px'
 document.body.append(el)
 el.animate([{opacity:1},{opacity:0,transform:'translate('+Math.sin(a)*d+'px,'+Math.cos(a)*d+'px) scale(.2)'}],{duration:n>1?700:450,easing:'ease-out'}).onfinish=()=>el.remove()
 }}
deck.addEventListener('pointermove',e=>{if(Math.random()<.45)sparkle(e.clientX,e.clientY,1)})
let remainder=0, lastX=null, snap, origin=0
function resetSlide(){clearTimeout(snap);remainder=0;lastX=null;deck.classList.remove('moving')}
function glide(dx){
 if(busy||panel.open||!dx)return
 deck.classList.add('moving')
 remainder+=dx/Math.max(48,deck.firstChild.offsetWidth*(innerWidth<700?.60:.5))
 const step=Math.round(remainder)
 idx=((idx-step)%pile.length+pile.length)%pile.length
 remainder-=step
 layout(remainder)
 clearTimeout(snap)
 snap=setTimeout(()=>{remainder=0;deck.classList.remove('moving');if(!busy)layout()},175)
}
deck.onpointerdown=e=>{down=origin=e.clientX;lastX=null;drag=false}
deck.onpointermove=e=>{
 if(down!=null){if(Math.abs(e.clientX-origin)>5)drag=true;if(drag){glide(e.clientX-down);down=e.clientX}return}
 if(e.pointerType!=='mouse'||cam||busy)return
 if(lastX!==null)glide(e.clientX-lastX)
 lastX=e.clientX
}
deck.onpointerleave=()=>{lastX=null}
window.onpointerup=window.onpointercancel=()=>{down=null;lastX=null}
deck.addEventListener('wheel',e=>{if(e.ctrlKey||busy||panel.open)return;e.preventDefault()
 let delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
 glide(-delta*(e.deltaMode?26:1))
},{passive:false})
const motifs='探索新方向/冲动冒进 调动资源/精力分散 倾听直觉/误读信号 耐心培育/过度付出 建立边界/控制过多 寻求指引/受惯例束缚 确认共同选择/期待错位 坚定推进/方向冲突 温和坚持/自我怀疑 独立梳理/孤立无援 把握变化/旧问题重现 公平判断/标准不一 换位思考/无期限等待 结束旧阶段/留恋过去 调整节奏/失去平衡 看清依赖/逐渐摆脱束缚 重建基础/回避隐患 重拾信心/暂时失望 面对不确定/澄清误会 坦诚表达/过高期待 重新评估/过度自责 阶段完成/尚有遗留'.split(' ').map(x=>x.split('/'))
function interpret(list){
 const box=$('analysis'),q=$('question').value.trim(),last=list.at(-1),[i,r]=list[mode===1?1:0],tag=([id,rev])=>motifs[id][+rev]
 const slow=[2,8,9,11,12,14,18].includes(i),release=[13,15,16,20,21].includes(i),risk=r&&![15,18].includes(i)
 const topic=[
 [/复合|挽回|联系[他她]|主动联系|主动找|表白|告白|发消息/,['可以主动一次，给对方留出选择空间','先缓一缓，确认你期待的是沟通还是一个保证','放下必须得到某个答案的执念，再决定是否联系','发一条不催促的消息。如果对方已明确拒绝，请尊重这条边界。']],
 [/感情|喜欢|对象|爱情|伴侣|恋爱|桃花|爱我|关系|结婚|分手|他会|她会|他对我|她对我/,['值得给这段关系一次更坦诚的交流','先看双方的投入是否对等，再决定要不要更进一步','先结束反复消耗你的相处方式','说出一个具体期待，看看对方是否愿意用行动回应。牌面无法替对方表态。']],
 [/论文|科研|实验|学业|学[习校]|考试|投稿|毕业|考研|录取/,['可以推进到下一步，先拿到一次真实反馈','先补最薄弱的环节，再判断进度','把已经反复卡住的办法换掉','给自己半小时完成一个可检查的小任务，请同学或导师指出最需要改的一处。']],
 [/工作|面试|事业|跳槽|辞职|转岗|升职|offer|求职|入职/i,['适合先争取机会，再决定是否承诺','关键条件还需核实，先别急着定下来','重新审视旧目标是否还适合你','列出岗位、成长和时间成本三项要求，向相关负责人核实最不确定的一项。']],
 [/钱|财运|收入|投资|买|预算/,['先算清可承受的成本，再比较选项','暂缓决定，检查有没有遗漏的开销','回顾一项反复出现的支出','写下预算上限和最坏情况。涉及资金的决定请依据真实数据。']],
 [/选择|决定|应该|要不要|适合|值得|还是/,['倾向于先试一次，保留调整的余地','先别急着二选一，补齐最缺的信息','可以放下一个已经不符合目标的选项','用同一条最重要的标准比较各个选项，选一个成本最低的办法试一天。']]
 ].find(([pattern])=>pattern.test(q))?.[1]||['可以往前试一步，用反馈判断方向','暂时放慢一点，先弄清最不确定的部分','给旧阶段收尾，把精力留给新的选择','写下一件今天能完成的小事，明天再看它有没有带来变化。']
 const action=topic[risk||slow?1:release?2:0]
 box.replaceChildren()
 function add(type,value){let el=document.createElement(type);el.textContent=value;box.append(el);return el}
 add('h3',q?'关于「'+q+'」':'牌面解答')
 add('strong',action+'。')
 if(list.length===3){
 let [first,mid,end]=list
 add('p','过去的「'+data[first[0]][0]+'」指向'+tag(first)+'。这段经历带到现在，「'+data[i][0]+'」提醒你留意'+tag(mid)+'。'+(risk?'先处理这个阻力，再考虑下一步。':'这正是眼下可以着手的地方。')+'未来的「'+data[end[0]][0]+'」提示一种可能的走向：'+tag(end)+'。')
 }else add('p','「'+data[i][0]+'」'+(r?'逆位':'正位')+'的核心是'+tag(last)+'。'+(risk?'先找出最容易反复出现的阻力，别让一时的焦虑替你做决定。':slow?'给自己一点观察时间，分清已有的证据和内心的预期。':release?'辨认哪些事情已经完成，哪些值得继续投入。':'不必一次解决整个问题，先从自己能掌握的部分开始。'))
 add('strong','下一步');add('p',topic[3]);add('em','本地牌义解读 · 供自我探索，不预言结果')
 let f=add('form','');f.style.marginTop='15px';let inp=document.createElement('input');inp.value=q;inp.maxLength=140;inp.placeholder='输入想问的问题';let btn=document.createElement('button');btn.textContent='解答';f.append(inp,btn);f.onsubmit=e=>{e.preventDefault();$('question').value=inp.value;interpret(list);box.scrollIntoView({block:'nearest'})}
}
start()

/* image retry + mirror fallback for unstable networks */
(()=>{
 const fails = new WeakMap()
 const mirror = u => u.includes('/december-starlight-2026/arcana/') ? u.replace(/^https?:\/\/[^/]+\/december-starlight-2026\/arcana\//, 'https://cdn.jsdelivr.net/gh/jayhu23/december-starlight-2026@main/arcana/') : null
 document.addEventListener('error', e => {
  const img = e.target
  if(!img || img.tagName !== 'IMG') return
  let n = fails.get(img) || 0
  if(n >= 3) return
  fails.set(img, n + 1)
  const base = img.src.split('?')[0]
  const next = n === 0 ? base + '?retry=1' : n === 1 ? base + '?retry=2' : mirror(base)
  if(next) setTimeout(()=>{ img.src = next }, 400 + n * 600)
 }, true)
})()
