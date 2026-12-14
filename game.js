const $=id=>document.getElementById(id), sea=$('sea'), c=sea.getContext('2d'), atlas=new Image()
const rects=[[19,70,402,291],[442,51,386,314],[848,72,408,293],[11,408,414,369],[429,472,419,270],[850,390,405,392],[0,837,414,315],[414,840,431,312],[865,794,359,413]]
const names=['小丑鱼','蝶鱼','蓝吊鱼','粉斗鱼','绿海龟','狮子鱼','蓝鲨','黄金鲨']
const widths=[74,86,93,110,148,139,225,273],reward=[2,3,4,6,10,15,30,60],hp=[1,2,2,3,5,7,14,25],baseLevels=[1,2,5,10]
const rand=Math.random,pi=Math.PI, sin=Math.sin,cos=Math.cos
let W,H=800,X,Y,scale,t=0,last=0,cd=0,held=false,auto=false,paused=false,mute=false,audio,level=0,money=20000,count=0,timer,angle=0,aim={},fish=[],shots=[],effects=[]

const extra=new Image(),BOSS=16
const cannon=rects.pop()
rects.push([25,88,358,279],[417,104,405,253],[857,54,378,338],[8,503,399,239],[425,478,394,260],[819,477,435,267],[9,900,400,258],[412,880,404,271],[818,839,436,347],cannon)
names.push('刺鲀','鹦嘴鱼','神仙鱼','红锦鲤','星斑鳐','蓝旗鱼','石斑鱼','虎鲸','深渊龙王')
widths.push(91,105,97,134,157,201,128,232,383)
reward.push(5,7,6,12,18,24,11,42,600)
hp.push(2,3,3,5,8,11,5,19,240)
const kings=new Image(),kingArt=document.createElement('canvas')
const variants=[[48,73,562,418],[3,44,427,301],[6,445,425,315],[2,832,426,391]]
const colors=['#ffae27','#39caff','#12ec90','#d257ff','#49ffbf']
rects.splice(17,0,...variants.slice(1))
names.push('冰晶鲨皇','金甲玄龟','紫冠章皇')
widths.push(368,395,323)
reward.push(480,800,1000)
hp.push(192,300,360)
const regionalArt=new Image(),friendsArt=new Image()
const regional=[
 ['冰川鲑鱼',112,7,3,[10,88,354,196]],
 ['极地白鲸',193,28,13,[376,78,348,222]],
 ['冰晶神仙鱼',113,10,5,[732,31,306,303]],
 ['独角鲸',248,50,22,[1042,68,406,227]],
 ['赤鳍食人鱼',103,7,3,[8,398,344,252]],
 ['铜甲鱼',146,16,7,[356,402,335,251]],
 ['铁锚锤头鲨',231,44,20,[696,390,362,251]],
 ['重甲龙虾',197,30,14,[1077,385,371,275]],
 ['荧光灯笼鱼',107,8,4,[0,766,355,250]],
 ['紫金蝶鱼',129,12,6,[354,718,325,329]],
 ['花锦鲤',166,21,9,[675,712,391,325]],
 ['星辉蝠鲼',243,48,21,[1068,705,380,300]]
]
const horse=20+regional.length,jelly=horse+1,baby=horse+2,goldfish=baby+1,serpent=baby+2
const duoImage=new Image(),duoArt=document.createElement("canvas")
regional.push(
 ['彩冠海马',91,9,4,[193,0,478,724]],
 ['桃花水母',145,17,7,[729,87,696,622]],
 ['萌萌小绿龟',115,12,5,[1530,170,536,456]],
 ['红冠金鱼',103,10,4,[44,33,212,205]],
 ['赖皮蛇',420,720,270,[309,4,404,236]]
)
const isFriend=i=>i>=horse&&i<=baby
const turretIndex=names.length+regional.length
rects.pop()
for(const [name,width,gold,health,rect] of regional){
 names.push(name);widths.push(width);reward.push(gold);hp.push(health);rects.push(rect)
}
rects.push(cannon)
const bossIds=[16,17,18,19,serpent]
const isBoss=i=>bossIds.includes(i)
// Classify by unscaled sprite width so a phone and a desktop use identical health.

const smallFish=i=>widths[i]<=115
hp.forEach((value,i)=>{if(!smallFish(i))hp[i]=2*value})
const swimRate=1.30
const habitats=[
 Array.from({length:BOSS},(_,i)=>i),
 [20,21,22,23,2,6,8,10,12,13,14,15],
 [24,25,26,27,0,5,6,7,8,11,13,14],
 [28,29,30,31,1,2,3,4,7,9,10,12],
 [24,27,28,31,0,5,6,7,9,11,13,26]
]
const visitors=[[horse,jelly,baby,goldfish],[jelly,goldfish],[baby],[horse,jelly,goldfish],[horse,baby]]
habitats.forEach((list,i)=>list.push(...visitors[i]))
function addVisitors(){
 for(const i of visitors[gear.map]){
  if(fish.some(f=>f.i===i))continue
  const k=i-horse
  const x=W*[.25,.59,.79,.62][k],y=[227,366,515,219][k]
  let best=0,score=-Infinity
  for(const offset of [0,-.12,.12,-.2,.2]){
   const px=x+offset*W
   if(px<widths[i]*scale*.5||px>W-widths[i]*scale*.5)continue
   const gap=Math.min(...fish.map(f=>Math.hypot(px-f.x,y-f.y)-f.w*.48))
   if(gap>score){best=offset;score=gap}
  }
  spawn(i,x+best*W,y,k%2?-1:1)
 }
}
let schools={}
function populateMap(){
 const ids=habitats[gear.map]
 const order=[0,6,1,7,8,2,9,3,4,10,5,11,12,13,14,15]
 order.forEach((idx,j)=>{
  const row=Math.floor(j/4),col=j%4
  const id=ids[idx<ids.length-visitors[gear.map].length?idx:[0,2,0,4][idx-12]]
  spawn(id,W*(col+.45+.1*sin(j))/4,156+row*145+sin(j*3.8)*30,row%2?-1:1)
 })
}
function switchMap(i){
 schools[gear.map]={school:fish.filter(f=>!isBoss(f.i)),shots,W,scale}
 fish=fish.filter(f=>isBoss(f.i))
 effects=[];shots=[];gear.map=i
 const saved=schools[i]
 if(saved){
  for(const f of saved.school){
   f.x*=W/saved.W;f.w=widths[f.i]*scale;f.v*=scale/saved.scale;f.glide=undefined;fish.push(f)
  }
  shots=saved.shots
  for(const b of shots){b.x*=W/saved.W;b.tx*=W/saved.W}
  delete schools[i]
 }else populateMap()
 addVisitors();applyMap()
}

const sheet=i=>i===goldfish||i===serpent?duoArt:isFriend(i)?friendsArt:i>=20&&i<turretIndex?regionalArt:i>=17&&i<=19?kingArt:i>=8&&i<=BOSS?extra:atlas
let nextBoss=bossIds.indexOf(serpent)
let raid={active:false,left:20,respawn:0}
function expandSchool(){
 // Replace duplicate fish in earlier saves unless they have unfinished hits.
 const seen=new Set(),spares=[]
 for(const f of fish){
  if(seen.has(f.i)&&!Object.keys(f.damage).length)spares.push(f)
  seen.add(f.i)
 }
 for(let i=0;i<BOSS;i++)if(!seen.has(i)){
  const old=spares.pop()
  if(old)fish.splice(fish.indexOf(old),1)
  spawn(i,old?.x??rand()*W,old?.y??120+rand()*480,old?.d??1)
 }
}
function summon(){
 spawn(bossIds[nextBoss],X,360,-1)
 nextBoss=(nextBoss+1)%bossIds.length
 raid.alert=3
 raid.respawn=0
}
function tickRaid(dt){
 raid.alert=Math.max(0,(raid.alert||0)-dt)
 raid.left-=dt
 if(raid.left<=0){
  if(raid.active){
   fish=fish.filter(f=>!isBoss(f.i))
   raid={active:false,left:300,respawn:0}
   note('警报解除 · 渔场恢复平静')
  }else{
   raid={active:true,left:180,respawn:0}
   summon()
   for(let j=0;j<3;j++){
    voice('triangle',330,680,.55,.22,j*.62)
    voice('sine',165,340,.54,.16,j*.62)
   }
  }
 }
 if(!raid.active){$('danger').hidden=true;return}
 if(raid.respawn>0){
  raid.respawn=Math.max(0,raid.respawn-dt)
  if(!raid.respawn&&raid.left>8)summon()
 }
 const boss=fish.find(f=>isBoss(f.i)),sec=Math.ceil(raid.left)
 $('danger').hidden=!boss
 if(!boss)return
 $('warning').hidden=!raid.alert
 const name=names[boss.i]
 $('warning').textContent='⚠ 危险 · '+name+'来袭'
 $('clock').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
 const remain=hp[boss.i]-(boss.damage[multiplier()]||0)
 $('health').style.width=100*remain/hp[boss.i]+'%'
 $('bossName').textContent=name+(raid.left<=8?'撤离':'')
}
function aura(f){
 const tint=colors[bossIds.indexOf(f.i)]
 const r=f.w*(.53+.012*sin(t*3))
 c.save();c.translate(f.x,f.y);c.rotate(t*.5)
 const glow=c.createRadialGradient(0,0,0,0,0,r*1.19)
 glow.addColorStop(0,'#6d0813aa');glow.addColorStop(.77,tint+'60')
 glow.addColorStop(.84,tint+'aa');glow.addColorStop(1,'#ff510000')
 circle(0,0,r*1.19,glow)
 c.shadowBlur=13;c.shadowColor=tint;c.lineWidth=4
 circle(0,0,r,null,'#fff5ac')
 c.lineWidth=2;circle(0,0,r*.92,null,tint)
 for(let j=0;j<36;j++){
  c.rotate(pi/18)
  c.fillStyle=j%3?tint:'#fffad4'
  c.beginPath();c.moveTo(-r*.025,r*1.025);c.lineTo(0,r*(j%3?1.064:1.13));c.lineTo(r*.025,r*1.025);c.fill()
  if(j%3===0)circle(0,r*.96,r*.019,'white')
 }
 c.restore()
}

reward.forEach((value,i)=>reward[i]=value*(isBoss(i)?52:13))
const wares=new Image()
const catalog=[
 ['经典红炮',0,'基础炮台',6,20],
 ['深海双星',3000,'快速连发',7,25],
 ['雷霆之翼',8000,'高速电弹',9,35],
 ['金龙至尊',16000,'重型炮台',12,50],
 ['冰封海域',500,'普通鱼减速 70% · 30 秒'],
 ['双倍赏金',1500,'捕获奖励翻倍 · 30 秒'],
 ['烈焰增幅',1000,'每发伤害翻倍 · 30 秒']
]
const specials=[
 ['幻彩流星',5000,'彩虹拖尾，弹速提升 50%','#48f6ff'],
 ['极光星环',10000,'每发积攒 2 点充能','#71ffbd'],
 ['雷霆连锁',15000,'电弧跳向附近 2 条鱼，各造成 50% 伤害','#bda0ff'],
 ['幽冥魂环',20000,'魂环扩散，附近其他鱼受 40% 伤害','#ff71eb'],
 ['天陨星核',30000,'星核碎裂，直接命中伤害变为 3 倍','#ffbe39']
]
const specialActive=i=>gear.time[3+i]>0
function specialStore(goods){
 specials.forEach(([name,fee,desc,color],i)=>{
  const left=Math.ceil(gear.time[i+3])
  const row=document.createElement('section')
  row.className='special'
  row.style.setProperty('--tint',color)
  row.innerHTML='<canvas width="144" height="144"></canvas><div>'+name+'<small>'+desc+'</small><strong>'+fee.toLocaleString('en-US')+' 金币 / 分钟</strong></div><button class="gold"></button>'
  const btn=row.lastChild
  btn.disabled=money<fee
  btn.textContent=left?'续 1 分钟':'购 1 分钟'
  if(left)row.children[1].querySelector('strong').append(' · 生效中')
  btn.onclick=()=>{
   if(money<fee)return
   money-=fee;extendBuff(3+i)
   hud()
   const top=goods.scrollTop
   store(3,name+' 已增加 60 秒'+(saveSlot(0)?'':' · 本机保存失败'))
   goods.scrollTop=top
  }
  goods.append(row)
 })
}
function previewSpecials(now){
 if($('overlay').hidden||$('market').hidden||$('specialTab').getAttribute('aria-pressed')!=='true')return
 $('goods').querySelectorAll('canvas').forEach((el,i)=>{
  const g=el.getContext('2d'),phase=now*.003+i
  g.clearRect(0,0,144,144);g.save();g.translate(72,72)
  const grad=g.createRadialGradient(0,0,0,0,0,71)
  grad.addColorStop(0,specials[i][3]+'85');grad.addColorStop(1,'#00102b00')
  g.fillStyle=grad;g.fillRect(-72,-72,144,144)
  if(i===0){g.rotate(-.72);g.translate(48,0)}
  if(i===2){g.rotate(-.98);g.translate(-54,0)}
  emblem(g,i,phase,55)
  g.restore()
 })
}
// The shop and the live playfield share the same drawing routines.
// Cache small transparent tiles, never full-screen frames. Animation uses a bounded set of phases.
const fxTiles=new Map()
function fxTile(key,w,h,paint){
 let tile=fxTiles.get(key)
 if(!tile){
  tile=document.createElement('canvas');tile.width=w;tile.height=h
  paint(tile.getContext('2d'))
  fxTiles.set(key,tile)
 }
 return tile
}
function emblem(g,id,phase,r,burst=0){
 if(g!==c)return paintEmblem(g,id,phase,r,burst)
 const frames=burst?18:24
 const period=id===0?2*pi/3:2*pi
 const index=burst?Math.min(frames-1,Math.floor(burst*frames)):Math.floor((phase%period)*frames/period)
 const size=id===3?320:(id===1||burst&&id===4)?224:144
 const anchor=id===0?.78:id===2?.1:.5
 const key=(burst?'blast':'flight')+id+'-'+index
 const tile=fxTile(key,size,size,ctx=>{
  const u=(index+.5)/frames
  ctx.translate(size*anchor,size*.5)
  const angle=u*(burst?5:period)
  if(id===1)ctx.rotate(-angle*.43)
  paintEmblem(ctx,id,angle,size*.4,burst?u:0)
 })
 const d=r*2.5
 if(id===1){g.save();g.rotate(phase*.43)}
 g.drawImage(tile,-d*anchor,-d*.5,d,d)
 if(id===1)g.restore()
}
function paintEmblem(g,id,phase,r,burst=0){
 g.save()
 g.scale(r/55,r/55)
 const tint=specials[id][3]
 g.lineCap='round';g.lineJoin='round';g.shadowColor=tint;g.shadowBlur=9
 function stroke(path,color,size){
  g.strokeStyle=color;g.lineWidth=size;g.stroke(path)
 }
 function spark(x,y,s){
  g.fillStyle='#fffde6';g.beginPath()
  for(let k=0;k<8;k++){
   const a=k*pi/4,d=k%2?s*.24:s
   g.lineTo(x+d*cos(a),y+d*sin(a))
  }
  g.fill()
 }
 if(id===0){
  const palette=['#ff589e','#ffbe34','#ffff90','#52ffd5','#80caff','#b18aff']
  palette.forEach((color,j)=>{
   const path=new Path2D()
   for(let k=0;k<=16;k++)path.lineTo(-k*6,(j-2.5)*k*.31+sin(phase*3-k*.32)*k*.47)
   stroke(path,color,4)
   spark(-j*16,14*sin(j*4+phase),3)
  })
  spark(0,0,19)
 }else if(id===1){
  g.rotate(phase*.43)
  for(let j=0;j<3;j++){
   g.rotate(pi/3)
   const p=new Path2D();p.ellipse(0,0,52,19,0,0,pi*2)
   stroke(p,j===1?'#d9ff89':tint,3)
   spark(52*cos(phase+j),19*sin(phase+j),7)
  }
  spark(0,0,17)
 }else if(id===2){
  const p=new Path2D();p.moveTo(0,0)
  for(let j=1;j<12;j++){
   const y=(j%2?1:-1)*(8+6*sin(phase*6+j*3))
   p.lineTo(j*9,y)
   if(j%4===0){p.lineTo(j*9-3,y*2);p.lineTo(j*9+15,y*3);p.moveTo(j*9,y)}
  }
  p.lineTo(110,0);stroke(p,'#813aff',10);stroke(p,'#f0eaff',3)
  spark(0,0,10);spark(110,0,13)
 }else if(id===3){
  // Keep the center transparent so the target remains visible through the rings.
  const band=g.createRadialGradient(0,0,25,0,0,59)
  band.addColorStop(0,'#44138800');band.addColorStop(.65,'#8622e96e');band.addColorStop(1,'#a459ff00')
  g.fillStyle=band;g.fillRect(-59,-59,118,118)
  const rings=new Path2D()
  for(const radius of [33,50,54]){
   rings.moveTo(radius,0);rings.arc(0,0,radius,0,2*pi)
  }
  stroke(rings,'#9525f4',4);stroke(rings,'#ffd6ff',1.3)
  g.rotate(phase*.56)
  const runes=new Path2D()
  for(let j=0;j<12;j++){
   const m=new DOMMatrix().rotate(30*j)
   runes.addPath(new Path2D(j%2?'M-6 -45 L0 -38 L6 -45 M0 -38 V-35':'M0 -49 L5 -42 L0 -35 L-5 -42 Z'),m)
  }
  stroke(runes,tint,2.4)
  g.rotate(-phase*1.4)
  const inner=new Path2D()
  for(let j=0;j<6;j++){
   const a=j*pi/3
   inner.moveTo(27*cos(a),27*sin(a));inner.arc(0,0,27,a,a+.74)
   spark(54*cos(a),54*sin(a),j%2?4:8)
  }
  stroke(inner,'#bc9cff',2.6)
 }else{
  const core=new Path2D('M0 -39 L26 -8 L16 18 L0 34 L-20 15 L-26 -12 Z')
  if(burst<.55){
   g.save();g.rotate(-.35+.18*sin(phase))
   g.scale(1-burst,1-burst)
   const glow=g.createLinearGradient(-18,-28,16,29)
   glow.addColorStop(0,'#fffbb6');glow.addColorStop(.38,'#ffbb16');glow.addColorStop(1,'#ff390c')
   g.fillStyle=glow;g.fill(core);stroke(core,'#fff2ae',2.6)
   g.fillStyle='#ff6510';g.fill(new Path2D('M0 -39 L26 -8 L9 -9 L0 34 L-8 -10 Z'))
   g.fillStyle='#fff9cb';g.fill(new Path2D('M0 -32 L6 -9 L-2 18 L-9 -11 Z'))
   stroke(new Path2D('M-26 -12 L-9 -11 L-20 15 M-9 -11 L9 -9 L26 -8 M9 -9 L16 18'),'#ffe88c',1.6)
   spark(-9,-10,11);g.restore()
  }
  g.rotate(phase*.54)
  const orbit=new Path2D()
  orbit.ellipse(0,0,53,burst?49:23,-.65,.25,pi*1.9)
  stroke(orbit,'#ff790d',4);stroke(orbit,'#fff9bd',1.5)
  g.shadowBlur=3
  for(let j=0;j<(burst?14:7);j++){
   g.rotate(pi*2/(burst?14:7))
   const radius=burst?34+19*sin(j*7)**2:46+5*sin(phase+j)
   g.save();g.translate(radius,0);g.rotate(burst?phase+j:.4)
   const p=new Path2D('M-9 0 L1 -4 L10 0 L1 4 Z')
   g.fillStyle=j%2?'#ff7b12':'#ffd536';g.fill(p);stroke(p,'#fff6b3',1.3)
   g.restore()
  }
 }
 g.restore()
}
function specialImpact(b,primary){
 const {x,y,cost,power}=b
 const splash=(kind,r,life)=>effects.push({kind:'special',id:kind,x,y,r,age:0,life})
 if(b.starCore??b.phoenix)splash(4,116*scale,.54)
 if(!b.chain&&!(b.soulRing??b.vortex))return
 const nearby=fish.filter(f=>f!==primary&&f.x>0&&f.x<W).map(f=>({f,d:Math.hypot(f.x-x,f.y-y)}))
 const shocks=new Map()
 if(b.chain){
  for(const {f,d} of nearby.filter(o=>o.d<=285*scale).sort((a,b)=>a.d-b.d).slice(0,2)){
   effects.push({kind:'special',id:2,x,y,r:d/2,angle:Math.atan2(f.y-y,f.x-x),age:0,life:.28})
   shocks.set(f,.5)
  }
 }
 if(b.soulRing??b.vortex){
  splash(3,150*scale,.72)
  for(const {f,d} of nearby)if(d<=150*scale)shocks.set(f,(shocks.get(f)||0)+.4)
 }
 for(const [f,ratio] of shocks)applyDamage(f,cost,Math.ceil(power*ratio))
}

const emptyGear=()=>({map:0,maps:[0],owned:[0],equipped:0,charge:0,boost:0,time:Array(3+specials.length).fill(0),duration:Array(3+specials.length).fill(0)})
let gear=emptyGear()
function multiplier(index=level,turret=gear.equipped){
 return index===baseLevels.length?catalog[turret][4]:baseLevels[index]
}
const damage=()=>catalog[gear.equipped][3]*(gear.time[2]>0?2:1)
const payout=(i,rate=multiplier())=>reward[i]*rate*(gear.time[1]>0?2:1)
const price=()=>multiplier()*100
function product(ctx,i,x,y,w){
 if(!i)return sprite(ctx,turretIndex,x,y,w*.88)
 const n=i-1
 ctx.drawImage(wares,n%3*512,Math.floor(n/3)*512,512,512,x-w/2,y-w/2,w,w)
}
const buffUnit=i=>i<3?30:60
function extendBuff(i){
 gear.time[i]+=buffUnit(i)
 gear.duration[i]=gear.time[i]
}
const buffColors=['#75edff','#ffdb51','#ff7943',...specials.map(item=>item[3])]
function buffIcon(i){
 return fxTile('buff'+i,128,128,g=>{
  g.translate(64,64)
  const tint=buffColors[i]
  const bg=g.createRadialGradient(0,-18,4,0,0,64)
  bg.addColorStop(0,'#164575');bg.addColorStop(1,'#010d28')
  g.beginPath();g.arc(0,0,63,0,2*pi);g.fillStyle=bg;g.fill()
  g.strokeStyle=tint+'55';g.lineWidth=3;g.beginPath();g.arc(0,0,48,0,2*pi);g.stroke()
  if(i<3)product(g,i+4,0,0,96)
  else{
   if(i===3){g.rotate(-.72);g.translate(32,0)}
   if(i===5){g.rotate(-.98);g.translate(-36,0)}
   paintEmblem(g,i-3,.7,38)
  }
 })
}
const buffDock=document.querySelector('.dock')
let buffLayout
function layoutBuffs(){
 const box=buffDock.getBoundingClientRect(),autoButton=$('auto')
 const gap=Math.max(4,box.height*.14)
 const room=box.left-gap-5
 const target=Math.max(28,box.height*.71)
 const spacing=Math.max(3,target*.15)
 const free=autoButton.getBoundingClientRect().left-box.right-gap-5
 const raise=free<4*24+3*spacing

 const available=raise?room:free
 const columns=available<4*22+3*spacing?2:4
 const size=Math.max(12,Math.min(target,(available-(columns-1)*spacing)/columns))
 const px=H/innerHeight
 buffLayout={raise,edge:(box.width/2+gap)*px,center:(box.top+box.height/2)*px,
  size:size*px,step:(size+spacing)*px,columns}
}
new ResizeObserver(layoutBuffs).observe(buffDock)
function drawBuffs(){
 if(!buffLayout)layoutBuffs()
 const {raise,edge,center,size,step,columns}=buffLayout
 const moveAuto=raise&&gear.time.some(v=>v>0)
 if(moveAuto!==buffLayout.moved){
  $('auto').classList.toggle('aboveBuffs',moveAuto)
  buffLayout.moved=moveAuto
 }
 const lift=columns===2&&gear.time.filter(v=>v>0).length>4?size*.18:0
 let n=0
 for(let i=0;i<gear.time.length;i++){
  const remaining=gear.time[i]
  if(!(remaining>0))continue
  const ratio=Math.min(1,remaining/(gear.duration[i]||buffUnit(i)))
  const side=n%2?1:-1,slot=n>>1
  const x=X+side*(edge+size/2+step*(slot%columns))
  const y=center-step*Math.floor(slot/columns)+lift
  n++
  c.save();c.translate(x,y)
  c.drawImage(buffIcon(i),-size/2,-size/2,size,size)
  const start=-pi/2,end=start+2*pi*ratio
  c.beginPath();c.moveTo(0,0);c.arc(0,0,size*.38,end,start+2*pi);c.closePath()
  c.fillStyle='#000b24a8';c.fill()
  c.beginPath();c.arc(0,0,size*.437,start,end)
  c.lineWidth=size*.071;c.strokeStyle=buffColors[i];c.lineCap='round';c.stroke()
  c.restore()
 }
}
const maps=[
 ['珊瑚浅湾',0,'reef.png'],
 ['极地雪湾',3000,'ice.png'],
 ['沉船战场',5000,'wreck.png'],
 ['星辉遗迹',8000,'ruins.png'],
 ['熔潮海峡',10000,'lava.png']
]
const twinMap=4
const dual=()=>gear.map===twinMap
const volleyFee=()=>price()*(dual()?2:1)
const feeText=()=>dual()?'齐射 '+volleyFee()+' 金币':'每发 '+price()+' 金币'
const upperY=()=>innerWidth<=650?110:66
let upperAngle=Math.PI
function applyMap(){
 document.body.style.backgroundImage='url("'+maps[gear.map][2]+'")'
 document.body.dataset.map=gear.map
}
function mapStore(goods){
 maps.forEach(([name,fee,src],i)=>{
  const owned=gear.maps.includes(i),active=i===gear.map
  const row=document.createElement('section')
  row.innerHTML='<img alt=""><div>'+name+'</div><button></button>'
  if(i===twinMap){
   row.className='twin'
   row.children[1].innerHTML=name+'<small>上下双炮台 · 每次齐射 2 发</small>'
  }
  row.firstChild.src=src
  row.children[1].title=habitats[i].slice(0,4).map(id=>names[id]).join('、')
  const btn=row.lastChild
  btn.disabled=active||(!owned&&money<fee)
  btn.textContent=active?'使用中':owned?'切换':fee.toLocaleString('en-US')+' 金币'
  if(!btn.disabled)btn.className='gold'
  btn.onclick=()=>{
   if(!gear.maps.includes(i)){
    if(money<fee)return
    money-=fee;gear.maps.push(i)
   }
   switchMap(i);hud()
   store(2,'已切换到'+name+(saveSlot(0)?'':' · 本机保存失败'))
  }
  if(i===twinMap)goods.prepend(row);else goods.append(row)
 })
}
function atmosphere(){
 if(!gear.map)return
 const snow=gear.map===1,fire=gear.map===2||dual()
 c.save()
 c.fillStyle=snow?'#ffffff':fire?'#ffab38':'#ffcaff'
 for(let j=0;j<65;j++){
  const x=W*(j*.618%1)+16*sin(j+t*.85)
  const y=(j*149+t*(24+j%39))%810
  c.globalAlpha=.44+.32*sin(j+t*2)
  c.beginPath();c.arc(x,snow?y:800-y,1+j%4*.55,0,2*pi);c.fill()
 }
 c.restore()
}

function store(tab=0,msg=''){
 $('title').textContent='海底商店'
 $('market').hidden=false
 $('wallet').textContent='金币余额  '+money.toLocaleString('en-US')
 $('info').textContent=msg||(tab===2?'购买后立即切换，可在当前存档中反复使用。':tab?'兑换后立即生效，重复兑换可延长时间。':'永久解锁，购买后自动装备。')
 $('gearTab').setAttribute('aria-pressed',!tab)
 $('itemTab').setAttribute('aria-pressed',tab===1)
 $('specialTab').setAttribute('aria-pressed',tab===3)
 $('mapTab').setAttribute('aria-pressed',tab===2)
 const goods=$('goods');goods.replaceChildren()
 if(tab===3){
  $('info').textContent=msg||'特效可叠加，重复购买可续时。仅在游戏进行时计时。'
  return specialStore(goods)
 }
 if(tab===2)return mapStore(goods)
 catalog.forEach(([name,fee,desc,power,maxRate],i)=>{
  if((i>=4)!==!!tab)return
  const owned=gear.owned.includes(i),active=gear.equipped===i
  const row=document.createElement('section')
  const tail=tab?(gear.time[i-4]>0?' · 生效中':''):' · '+power+' 点伤害<br><strong>最高档 '+(maxRate*100).toLocaleString('en-US')+' 金币/发</strong>'
  row.innerHTML='<canvas width="170" height="170"></canvas><div>'+name+'<small>'+desc+tail+'</small></div><button></button>'
  product(row.firstChild.getContext('2d'),i,85,85,158)
  const btn=row.lastChild
  btn.disabled=active||(!owned&&money<fee)
  btn.textContent=active?'已装备':owned?'装备':fee.toLocaleString('en-US')+' 金币'
  if(!btn.disabled)btn.className='gold'
  btn.onclick=()=>{
   if(!owned){
    if(money<fee)return
    money-=fee
    if(tab)extendBuff(i-4)
    else gear.owned.push(i)
   }
   if(!tab)gear.equipped=i
   hud()
   const ok=saveSlot(0)
   store(tab,name+(tab?' 已生效':' 已装备')+(ok?'':' · 本机保存失败'))
  }
  goods.append(row)
 })
}
$('shop').onclick=()=>{modal();store()}
$('gearTab').onclick=()=>store()
$('mapTab').onclick=()=>store(2)
$('itemTab').onclick=()=>store(1)
$('specialTab').onclick=()=>store(3)

function hud(){
 $('cash').textContent=money.toLocaleString('en-US')
 $('count').textContent=count
 $('fee').textContent=feeText()
 $('mult').textContent=multiplier()+'×'
 $('minus').disabled=!level
 $('plus').disabled=level===baseLevels.length

}
function note(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',1700)}
function change(n){level=Math.max(0,Math.min(baseLevels.length,level+n));hud();note(feeText()+' · 奖励 ×'+multiplier())}
$('plus').onclick=()=>change(1)
$('minus').onclick=()=>change(-1)
const musicLevel=.48
let master,music,noise,beat=0,nextBeat=0,activeUntil=0
function setAudioRunning(running){
 const ctx=audio
 if(!ctx||ctx.state==='closed')return
 const change=running?ctx.resume():ctx.suspend()
 // Restoring a save may replace the context before the transition finishes.
 change.catch(error=>{if(ctx===audio)console.error(error)})
}
function initSound(){
 if(!window.AudioContext)return
 if(!audio){
  audio=new AudioContext()
  setupAudio()
 }
 if(!paused&&audio.state==='suspended')setAudioRunning(true)
}
function setupAudio(){
  master=audio.createGain();master.gain.value=mute?0:1
  music=audio.createGain();music.gain.value=musicLevel;music.connect(master)
  const warmth=audio.createBiquadFilter(),cut=audio.createBiquadFilter()
  warmth.type='highshelf';warmth.frequency.value=2300;warmth.gain.value=-7
  cut.type='lowpass';cut.frequency.value=5600;cut.Q.value=-3
  const limiter=audio.createDynamicsCompressor()
  limiter.threshold.value=-16;limiter.knee.value=12;limiter.ratio.value=5
  limiter.attack.value=.003;limiter.release.value=.14
  // Round off only the loudest overlapping transients.
  const ceiling=audio.createWaveShaper()
  ceiling.curve=Float32Array.from({length:4097},(_,i)=>{
   const x=i/2048-1,a=Math.abs(x)
   return a<=.68?x:Math.sign(x)*(.68+.28*Math.tanh((a-.68)/.28))
  })
  master.connect(warmth).connect(cut).connect(limiter).connect(ceiling).connect(audio.destination)
  noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=rand()*2-1
}
document.addEventListener('pointerdown',initSound)
function voice(type,a,b,length,volume,delay=0,bus=master){
 if(!audio||mute)return
 const start=audio.currentTime+delay,end=start+length,g=audio.createGain()
 let src,pitch
 if(type==='lowpass'||type==='bandpass'){
  src=audio.createBufferSource();src.buffer=noise
  const filter=audio.createBiquadFilter()
  filter.type=type;filter.Q.value=.65;pitch=filter.frequency
  src.connect(filter).connect(g)
 }else{
  src=audio.createOscillator();src.type=type;pitch=src.frequency;src.connect(g)
 }
 pitch.setValueAtTime(a,start);pitch.exponentialRampToValueAtTime(b,end)
 g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(volume,start+Math.min(.012,length*.038))
 g.gain.exponentialRampToValueAtTime(volume*.001,end)
 g.connect(bus);src.start(start,src.buffer?rand():0);src.stop(end)
}
const themes=[
 {name:'街机狂潮',bpm:140,bass:[110,87.31,130.81,98],win:[330,392,494,587,659,784,988]},
 {name:'星际脉冲',bpm:156,bass:[82.41,98,130.81,110],win:[247,330,392,494,587,659,784]},
 {name:'积木连消',bpm:124,bass:[130.81,110,87.31,98],win:[262,294,330,392,440,523,587,659,784,880,1047,1175]}
]
let theme=0
try{const saved=Number(localStorage.reefTheme);if(themes[saved])theme=saved}catch{}
const menu=$('themeMenu')
function showThemes(open){
 menu.hidden=!open
 $('themeSwitch').setAttribute('aria-expanded',String(open))
}
function themeLabel(){
 $('themeSwitch').title='音效主题 · '+themes[theme].name
 $('themeSwitch').setAttribute('aria-label',$('themeSwitch').title)
 Array.from(menu.children).forEach((button,i)=>button.setAttribute('aria-pressed',i===theme))
}
themes.forEach(({name,bpm},i)=>{
 const button=document.createElement('button')
 button.innerHTML='<span>0'+(i+1)+'　'+name+'</span><small>'+bpm+' BPM</small>'
 button.onclick=()=>{
  theme=i;themeLabel();showThemes(false)
  try{localStorage.reefTheme=i}catch{}
  if(!audio)initSound()
  if(!mute&&audio){
   beat=0;nextBeat=audio.currentTime;fireSound()
   activeUntil=audio.currentTime+1.7
   boom(.21,.79);victory(2,.46);coinPile(2,.57)
  }
  note(name+(mute?' · 静音中':''))
 }
 menu.append(button)
})
themeLabel()
$('themeSwitch').onclick=()=>{showThemes(menu.hidden)}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#themeMenu,#themeSwitch'))showThemes(false)})
// Build reusable stereo samples from coin impacts, rebounds and a rolling tail.
let pileSample
function buildPile(){
 const rate=32000,duration=1.56
 const buffer=audio.createBuffer(2,Math.ceil(rate*duration),rate)
 const l=buffer.getChannelData(0),r=buffer.getChannelData(1)
 const samples=Array.from({length:15},(_,i)=>{
  const hz=620+65*i
  const wave=new Float32Array(6400)
  for(let k=0;k<wave.length;k++){
   const a=k/rate,p=a*hz*2*pi
   const metal=sin(p)*.42+sin(2.38*p)*.24+sin(3.77*p)*.115+sin(5.14*p)*.045
   wave[k]=metal*Math.exp(-a*(28+i))+(rand()-.5)*2.4*Math.exp(-a*520)+sin(p*.26)*.55*Math.exp(-a*135)
  }
  return wave
 })
 function strike(start,amp,pan,index){
  const wave=samples[index],offset=Math.floor(start*rate)
  const left=amp*Math.sqrt(1-pan),right=amp*Math.sqrt(pan)
  for(let k=0;k<wave.length&&offset+k<l.length;k++){
   l[offset+k]+=wave[k]*left;r[offset+k]+=wave[k]*right
  }
 }
 for(let j=0;j<155;j++){
  const p=rand(),time=(.015+.63*p*p+.085*rand())*duration
  const pan=.06+.88*rand(),amp=(.34+.66*rand())*(1-.48*p),i=Math.floor(rand()*15)
  strike(time,amp,pan,i)
  strike(time+.014+rand()*.064,amp*.57,pan,(i+3)%15)
  strike(time+.09+rand()*.1,amp*.25,pan,(i+7)%15)
 }
 for(let i=0;i<4;i++){
  let at=duration*(.49+.12*rand())
  for(let k=0;k<18;k++){
   strike(at,.4*(1-k/19),.15+i*.23,(i*3+k%2)%15)
   at+=.063*Math.pow(.91,k)
  }
 }
 for(let k=0;k<l.length;k++){
  const fade=Math.min(1,(l.length-k)/1600)
  l[k]=Math.tanh(l[k]*.38)*fade;r[k]=Math.tanh(r[k]*.38)*fade
 }
 return buffer
}
let nextPile=0
function coinPile(tier,delay=0){
 if(!audio||mute)return
 const start=audio.currentTime+delay
 if(tier<2&&start<nextPile)return
 nextPile=start+.16
 const sample=pileSample??=buildPile()
 const layers=tier===4?3:tier>=2?2:1
 for(let i=0;i<layers;i++){
  const source=audio.createBufferSource(),gain=audio.createGain()
  source.buffer=sample
  source.playbackRate.value=1.06+rand()*.08-i*.14
  const at=start+i*.33,volume=(.125+.033*tier)/(1+i*.48)
  gain.gain.setValueAtTime(volume,at)
  gain.gain.setValueAtTime(volume*.65,at+.53+tier*.18)
  gain.gain.exponentialRampToValueAtTime(.001,at+1.2+tier*.32)
  source.connect(gain).connect(master);source.start(at)
 }
}
// A short attack followed by a slower bass decay keeps rapid shots distinct.
function impact(pitch,body,duration,level,delay){
 const start=audio.currentTime+delay,end=start+duration
 const osc=audio.createOscillator(),env=audio.createGain()
 osc.frequency.setValueAtTime(pitch,start)
 osc.frequency.exponentialRampToValueAtTime(body,start+.035)
 osc.frequency.exponentialRampToValueAtTime(body*.72,end)
 env.gain.setValueAtTime(0,start)
 env.gain.linearRampToValueAtTime(level,start+.004)
 env.gain.exponentialRampToValueAtTime(level*.52,start+duration*.28)
 env.gain.exponentialRampToValueAtTime(.0001,end)
 osc.connect(env).connect(master);osc.start(start);osc.stop(end)
}
// Electronic shots use a short resonant sweep and a delayed pulse.
function pulseShot(turret,boost,d){
 const n=[620,830,980,485][turret]*(boost?1.18:1)
 voice('triangle',n,85,.19,.22,d)
 voice('sine',n*.52,58,.25,.24,d+.006)
 voice('sine',n*.75,135,.12,.092,d+.075)
 if(boost)voice('triangle',n*.6,70,.2,.15,d+.124)
}
// A dry click and two short resonances give each block a hollow wooden tap.
function blockTap(n,level,d,bus=master){
 voice('bandpass',1650,710,.041,level*.86,d,bus)
 voice('sine',n*1.08,n,.146,level,d+.001,bus)
 voice('sine',n*2.61,n*2.57,.064,level*.43,d,bus)
}
function blockPop(n,level,d){
 voice('sine',n*.58,n,.066,level*.76,d)
 voice('sine',n,n,.235,level,d+.017)
 voice('triangle',n*2,n*2,.094,level*.18,d+.018)
}
// Short rising whistle with a noisy air trail. Keep the pitch below the sharp treble range.
function fireSound(delay=0,boost=false){
 if(!audio||mute)return
 const start=audio.currentTime+delay,turret=gear.equipped
 activeUntil=start+1.45
 if(theme===1)return pulseShot(turret,boost,delay)
 if(theme===2){
  const n=[262,330,392,196][turret]
  blockTap(n,.28,delay)
  if(boost)blockTap(n*1.5,.22,delay+.061)
  return
 }
 const length=[.24,.162,.205,.29][turret]*(boost?1.2:1)
 const peak=[1020,1180,1100,870][turret]*(.94+Math.random()*.12)
 impact(166,83,.19,boost?.43:.32,delay)
 voice('lowpass',1850,320,.18,.36,delay)
 const whistle=audio.createOscillator(),air=audio.createBufferSource()
 const band=audio.createBiquadFilter(),env=audio.createGain(),tone=audio.createGain()
 air.buffer=noise;band.type='bandpass';band.Q.value=1.4
 tone.gain.value=boost?.19:.135
 for(const [source,mul] of [[whistle,1],[band,1.45]]){
  source.frequency.setValueAtTime(peak*.42*mul,start)
  source.frequency.exponentialRampToValueAtTime(peak*mul,start+length*.72)
  source.frequency.exponentialRampToValueAtTime(peak*.87*mul,start+length)
 }
 env.gain.setValueAtTime(0,start)
 env.gain.linearRampToValueAtTime(.53,start+.033)
 env.gain.linearRampToValueAtTime(.29,start+length*.65)
 env.gain.exponentialRampToValueAtTime(.001,start+length)
 whistle.connect(tone).connect(env);air.connect(band).connect(env);env.connect(master)
 whistle.start(start);air.start(start,Math.random());whistle.stop(start+length);air.stop(start+length)
}
const sparkSounds=new Map()
function crackle(delay,large,level){
 const key=(large?3:0)+Math.floor(Math.random()*3)
 let sample=sparkSounds.get(key)
 if(!sample){
  const rate=32000,duration=large?1.24:.26
  sample=audio.createBuffer(2,rate*duration,rate)
  const l=sample.getChannelData(0),r=sample.getChannelData(1)
  for(let i=0;i<(large?94:13);i++){
   const u=Math.random(),offset=Math.floor(u*u*(duration-.04)*rate)
   const pan=Math.random(),freq=650+Math.random()*1650
   const gain=(.23+Math.random()*.55)*(1-.76*u)
   let smooth=0
   for(let j=0;j<960;j++){
    const t=j/rate
    smooth+=.53*(Math.random()*2-1-smooth)
    const v=(smooth+.31*sin(2*pi*freq*t))*gain*Math.exp(-t*205)*Math.min(1,j/8)
    l[offset+j]+=v*Math.sqrt(pan);r[offset+j]+=v*Math.sqrt(1-pan)
   }
  }
  sparkSounds.set(key,sample)
 }
 const src=audio.createBufferSource(),g=audio.createGain()
 src.buffer=sample;src.playbackRate.value=.9+Math.random()*.2
 g.gain.value=level;src.connect(g).connect(master);src.start(audio.currentTime+delay)
}
let lastPop=-1
function fireworkHit(boost,style=theme){
 if(!audio||mute||audio.currentTime-lastPop<.078)return
 lastPop=audio.currentTime
 if(style===1){
  voice('sine',390,780,.143,.145)
  voice('triangle',780,390,.124,.076,.044)
  impact(144,60,.21,boost?.31:.19,0)
  return
 }
 if(style===2){
  blockPop(boost?659:523,.15,0)
  if(boost)blockPop(784,.12,.051)
  return
 }
 voice('lowpass',3100,430,.15,boost?.66:.48)
 impact(208,boost?62:84,boost?.39:.26,boost?.34:.235,.005)
 crackle(.028,false,boost?.48:.32)
}
function backing(type,a,b,length,volume,delay){
 voice(type,a,b,length,volume,delay,music)
}
function rhythm(lookahead=.08){
 if(!audio||mute||audio.currentTime>activeUntil)return
 const now=audio.currentTime,style=themes[theme]
 if(nextBeat<now-.15){nextBeat=now;beat=0}
 while(nextBeat<now+lookahead){
  const d=Math.max(0,nextBeat-now),step=beat%16,root=style.bass[beat>>4]
  if(theme===1){
   if(step%4===0)backing('sine',169,49,.22,.24,d)
   if(step%4===2)backing('triangle',root,root,.21,.19,d)
   if(step%2===0){
    const n=root*[2,3,4,6,4,3,6,4][step/2]
    backing('triangle',n,n,.17,.084,d+.041)
    backing('sine',n*2,n*2,.15,.035,d+.115)
   }
  }else if(theme===2){
   if(step%8===0)backing('sine',root,root,.48,.17,d)
   if(step%4===2)blockTap(root*(step===6?4:3),.105,d,music)
   if(step===7||step===15)backing('sine',root*2,root*2,.21,.085,d)
  }else{
   if(step%4===0)backing('sine',148,43,.255,.26,d)
   if(step%8===4){
    backing('bandpass',1850,720,.22,.18,d)
    backing('triangle',205,132,.127,.083,d)
   }
   if(step%4===2)backing('bandpass',3950,2300,.12,.066,d)
   if([0,3,6,8,11,14].includes(step)){
    const n=root*(step===6||step>=14?1.5:1)
    backing('triangle',n,n,.32,.128,d)
    backing('sine',n*2,n*2,.21,.063,d+.016)
   }
   if([2,6,10,13].includes(step)){
    const n=root*[3,4,3,2][step>>2]
    backing('sine',n,n,.39,.075,d)
    backing('triangle',n*1.5,n*1.5,.28,.035,d+.018)
    backing('sine',n,n,.25,.019,d+22.5/style.bpm)
   }
  }
  beat=(beat+1)%64;nextBeat+=15/style.bpm
 }
}
// All themes use the original arcade capture sounds and timing.
function victory(tier,offset=0){
 const style=themes[0],notes=style.win.slice(0,tier<2?2+tier:3+tier)
 notes.forEach((n,j)=>{
  const delay=offset+j*13/style.bpm
  voice('sine',n,n,.4,.065+tier*.009,delay)
  voice('triangle',n*.5,n*.5,.34,.054,delay+.006)
  if(tier>=2)voice('sine',n*.75,n*.75,.52,.037,delay+.09)
 })
}
function boom(delay,power){
 voice('lowpass',3400,760,.14,.46*power,delay)
 impact(186,66,.59,.46*power,delay+.008)
 voice('triangle',264,84,.35,.18*power,delay+.018)
 if(power>=.65){
  impact(102,48,.91,.31*power,delay+.085)
  voice('lowpass',620,140,1.6,.72*power,delay+.15)
 }
 voice('lowpass',1150,100,1.75,1.28*power,delay+.02)
 for(let k=0;k<3;k++)voice('lowpass',1800,220,.72,.32*power/(k+1),delay+.14+k*.18)
 crackle(delay+.067,power>=.65,.64*power)
}
let lastAward=-1,lastTier=-1
function celebration(i){
 if(!audio||mute)return
 const tier=captureTier(i),big=tier>=2
 if(audio.currentTime-lastAward<.14&&tier<=lastTier)return
 lastAward=audio.currentTime;lastTier=tier
 if(big){
  const now=audio.currentTime
  music.gain.cancelScheduledValues(now)
  music.gain.setTargetAtTime(tier===4?.085:.19,now,.018)
  music.gain.setTargetAtTime(musicLevel,now+(tier===4?1.18:.56),.27)
  const power=[0,.35,.68,1,1.35][tier]
  boom(0,power)
  if(tier>=3){boom(.24,power*.68);boom(tier===4?.67:.47,power*.88)}
 }else if(tier===1)boom(0,.35)
 victory(tier,big?.18:0)
 coinPile(tier,big?.21:.045)
}
$('sound').onclick=()=>{
 mute=!mute
 if(master)master.gain.setTargetAtTime(mute?0:1,audio.currentTime,.008)
 $('waves').setAttribute('d',mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
 voice('sine',700,950,.18,.1)
}
let ready=false,lastSave=0,autoSaveEnabled=false
function saveSlot(slot){
 if(!ready)return false
 // A fresh session cannot replace an existing automatic checkpoint.
 if(slot===0&&!autoSaveEnabled)return true
 const data={bossRoster:2,date:Date.now(),money,count,level,t,W,scale,fish,cd,angle,raid,gear,nextBoss,schools,fireShot,chargedShot,shotAngle,shotCost,
  shots}
 const raw=JSON.stringify(data)
 const cached=cacheSlot(slot,raw)
 if(folder)scheduleWrite(slot,raw)
 return cached||!!folder
}
const diskNames=['自动存档.json','存档1.json','存档2.json','存档3.json']
const memorySlots=[]
let folder=null,remembered=null,pendingWrite=Promise.resolve(),diskMessage=''
const access={mode:'readwrite'}
function folderDB(handle){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('reef-save-location',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('directory')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result
   const tx=db.transaction('directory',handle?'readwrite':'readonly')
   const store=tx.objectStore('directory')
   let op
   try{op=handle?store.put(handle,'game'):store.get('game')}
   catch(error){db.close();reject(error);return}
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function validSave(d){
 return d&&Number.isFinite(d.date)&&Number.isFinite(d.money)&&Number.isFinite(d.count)&&
  Number.isInteger(d.level)&&d.level>=0&&d.level<=baseLevels.length&&d.W>0&&d.scale>0&&
  Number.isFinite(d.t)&&Array.isArray(d.shots)&&Array.isArray(d.fish)&&d.fish.length>0&&
  d.fish.every(f=>Number.isInteger(f.i)&&names[f.i]&&f.damage&&Number.isFinite(f.x)&&Number.isFinite(f.y))&&
  (!d.gear||(maps[d.gear.map??0]&&Number.isInteger(d.gear.equipped)&&d.gear.equipped<4&&d.gear.equipped>=0&&Array.isArray(d.gear.time)&&Array.isArray(d.gear.owned)))
}
function cacheSlot(slot,raw){
 memorySlots[slot]=raw
 try{localStorage.setItem('reef.slot.'+slot,raw);return true}catch{return false}
}
function readSlot(slot){
 try{
  const raw=memorySlots[slot]??localStorage.getItem('reef.slot.'+slot)
  const d=JSON.parse(raw)
  if(validSave(d))return d
 }catch{}
}
async function diskRead(dir,name){
 try{
  const h=await dir.getFileHandle(name)
  const data=JSON.parse(await (await h.getFile()).text())
  if(!validSave(data))throw Error('存档格式错误')
  return data
 }catch(e){
  if(e.name==='NotFoundError')return null
  throw Error(name+' 无法读取，已停止同步以保护原文件')
 }
}
async function diskWrite(dir,name,raw){
 const h=await dir.getFileHandle(name,{create:true})
 const stream=await h.createWritable()
 try{await stream.write(raw);await stream.close()}
 catch(e){await stream.abort().catch(()=>{});throw e}
}
function folderStatus(){
 if(!$('folderState'))return
 $('folderState').textContent=diskMessage||(folder?'已连接「'+folder.name+'」 · 本地备份':remembered?'请重新授权存档文件夹':'当前只保存在浏览器中')
 $('connectFolder').textContent=folder?'更换文件夹':remembered?'重新授权':'连接存档文件夹'
}
function scheduleWrite(slot,raw){
 const dir=folder
 pendingWrite=pendingWrite.then(async()=>{
  if(!dir||folder!==dir)return false
  try{
   await diskWrite(dir,diskNames[slot],raw)
   diskMessage='已同步到「'+dir.name+'」 · '+new Date().toLocaleTimeString('zh-CN')
   folderStatus()
   return true
  }catch{
   folder=null;diskMessage='文件写入失败，请重新连接文件夹'
   folderStatus();note(diskMessage)
   return false
  }
 })
 return pendingWrite
}
async function attachFolder(dir,manual){
 await pendingWrite
 const files=await Promise.all(diskNames.map(n=>diskRead(dir,n)))
 const local=diskNames.map((_,i)=>readSlot(i))
 if(manual&&files.some(Boolean)){
  const d=files[0]
  const detail=d?new Date(d.date).toLocaleString('zh-CN')+'，'+d.money+' 金币':'已有手动存档'
  if(!confirm('文件夹已有存档（'+detail+'）。读取文件夹中的进度并替换浏览器同名档位吗？取消将保留双方数据，不连接。'))return false
 }
 folder=remembered=dir
 diskMessage=''
 // On reconnection after clearing browser data, disk slots take priority.
 for(let i=0;i<4;i++){
  const disk=files[i],cached=local[i]
  if(disk&&(manual||!cached||disk.date>=cached.date))cacheSlot(i,JSON.stringify(disk))
  else if(cached)await scheduleWrite(i,JSON.stringify(cached))
 }
 if(!folder)throw Error('存档写入失败，请检查文件夹权限')
 if(manual&&files[0])autoSaveEnabled=false
 if(manual)await folderDB(dir).catch(()=>{})
 folderStatus()
 return true
}
async function reconnect(){
 try{
  remembered=await folderDB()
  if(!remembered)return
  if(await remembered.queryPermission(access)==='granted')await attachFolder(remembered,false)
  else diskMessage='存档文件夹需要重新授权'
 }catch(e){diskMessage=e.message||'请重新连接存档文件夹'}
}
async function selectFolder(){
 if(!window.showDirectoryPicker){$('folderState').textContent='请使用桌面版 Chrome 或 Edge 连接文件夹';return}
 $('connectFolder').disabled=true
 try{
  let dir
  if(!folder&&remembered&&await remembered.requestPermission(access)==='granted')dir=remembered
  else dir=await showDirectoryPicker({...access,id:'reef-saves',startIn:'desktop'})
  if(await attachFolder(dir,true))slots('文件夹已连接，点击「读取」继续之前的游戏。')
 }catch(e){
  if(e.name!=='AbortError'){
   diskMessage=e.message||'连接失败，请重新选择文件夹'
   remembered=null;folderStatus()
  }
 }finally{if($('connectFolder'))$('connectFolder').disabled=false}
}

function restore(data){
 ;({money,count,level,t,fish,shots,cd,angle}=data)
 for(const f of fish){f.x*=W/data.W;f.w=widths[f.i]*scale;f.v*=scale/data.scale;f.glide=undefined}
 for(const b of shots){delete b.target;b.x*=W/data.W;b.tx*=W/data.W}
 gear={...emptyGear(),...data.gear}
 gear.time=emptyGear().time.map((_,i)=>gear.time[i]||0)
 gear.duration=gear.time.map((v,i)=>Math.max(v,gear.duration?.[i]||buffUnit(i)))
 fireShot=!!data.fireShot;chargedShot=data.chargedShot??false;shotAngle=data.shotAngle??angle;shotCost=data.shotCost??multiplier()
 schools=data.schools??{}
 // Older saves could contain one ordinary serpent in each visited map.
 if(!data.bossRoster){
  fish=fish.filter(f=>f.i!==serpent)
  for(const saved of Object.values(schools))saved.school=saved.school.filter(f=>f.i!==serpent)
 }
 if(!data.schools&&gear.map!==0){
  schools[0]={school:fish.filter(f=>!isBoss(f.i)),shots:[],W,scale}
  fish=fish.filter(f=>isBoss(f.i));populateMap()
 }
 nextBoss=data.bossRoster?data.nextBoss:bossIds.indexOf(serpent);applyMap()
 raid=data.raid??{active:false,left:20,respawn:0}
 if(!data.raid&&!gear.map)expandSchool()
 addVisitors()
 tickRaid(0)
 effects=[];held=false;toggle(false);hud();lastSave=t
 activeUntil=0;nextBeat=0;beat=0;nextPile=0
 if(audio){audio.close();audio=null;master=null;initSound()}
}
function slots(msg=''){
 modal()
 $('title').textContent='游戏存档'
 $('info').textContent=msg||(autoSaveEnabled?'每次打开从新手局开始，点击「读取」继续存档。':'旧自动档已保护。本局请手动保存，或点击「启用」替换自动档。')
 const list=$('slots');list.hidden=false;list.replaceChildren()
 const panel=document.createElement('div')
 panel.innerHTML='<span id="folderState"></span><button id="connectFolder">连接存档文件夹</button>'
 list.append(panel);folderStatus()
 $('connectFolder').onclick=selectFolder
 for(let i=0;i<=3;i++){
  const label=i?'存档 '+i:'自动存档'
  const data=readSlot(i),row=document.createElement('div')
  row.innerHTML='<span>'+label+'　'+(data?'<strong>'+data.money+' 金币</strong> · '+multiplier(data.level,data.gear?.equipped??0)+'×<br><small>'+new Date(data.date).toLocaleString('zh-CN')+' · '+data.count+' 条</small>':'空档位')+'</span><button>保存</button><button>读取</button>'
  const [save,load]=row.querySelectorAll('button')
  load.disabled=!data
  if(!i){save.textContent=autoSaveEnabled?'已启用':'启用';save.disabled=autoSaveEnabled}
  save.onclick=async()=>{
   if(data&&!confirm('用当前进度覆盖'+label+'？'))return
   if(!i)autoSaveEnabled=true
   const connected=!!folder
   const ok=saveSlot(i)
   const written=connected&&await pendingWrite
   if(!$('slots').hidden&&paused)slots(written?'已写入 '+diskNames[i]:connected?'本地文件未写入，请检查权限':ok?'已保存到浏览器 · '+label:'保存失败，请检查存储权限')
  }
  load.onclick=()=>{
   if(!confirm('读取'+label+'将替换当前游戏进度，继续吗？'))return
   autoSaveEnabled=i===0||!readSlot(0)
   restore(data);$('resume').click();note('已读取'+label)
  }
  list.append(row)
 }
}
$('saves').onclick=()=>slots()
window.addEventListener('pagehide',()=>saveSlot(0))
function toggle(v){if(v){releaseControls();keyboardAim=false;$('reticle').classList.remove('keyboard')}queuedAim=null;auto=v;$('auto').setAttribute('aria-pressed',v)}
$('auto').onclick=()=>toggle(!auto)
function sprite(ctx,i,x,y,w){
 let [a,b,u,v]=rects[i],h=w*v/u
 ctx.drawImage(sheet(i),a,b,u,v,x-w/2,y-h/2,w,h)
}
function modal(book=false){
 releaseControls();showThemes(false);paused=true;held=false;queuedAim=null;$('market').hidden=true;setAudioRunning(false);$('slots').hidden=true;saveSlot(0)
 $('overlay').hidden=false;$('grid').hidden=!book
 $('title').textContent=book?maps[gear.map][0]+'图鉴 · '+multiplier()+'倍场':'游戏暂停'
 $('info').innerHTML=book?'← → 转向，空格连发。移动鼠标可重新瞄准。'+(dual()?'上下两炮各发一弹，共 '+volleyFee()+' 金币。':'每发 '+price()+' 金币。')+'<br>每 '+chargeLimit+' 次'+(dual()?'齐射':'发射')+'充满能量，接下来 3 次穿透沿途鱼群，伤害翻倍，费用不变。<br>各倍率分别累计命中。首领挑战持续 3 分钟，捕获后至少间隔 60 秒，最后 8 秒撤离。':'已捕获 '+count+' 条 · 剩余 '+money+' 金币'
 $('grid').replaceChildren()
 if(book)habitats[gear.map].concat(bossIds).forEach(i=>{
 const n=names[i]
 let d=document.createElement('div')
 if(isBoss(i))d.className='bossCard'
 d.innerHTML='<canvas width="210" height="145"></canvas>'+n+'<br><strong>+'+payout(i)+' 金币</strong><br>'+(isBoss(i)?hp[i]+' 血量 · ':'')+Math.ceil(hp[i]/damage())+' 发'
 sprite(d.firstChild.getContext('2d'),i,105,72,Math.min(150,138*rects[i][2]/rects[i][3]));$('grid').append(d)
 })
}
$('book').onclick=()=>modal(true)
$('pause').onclick=()=>modal()
$('resume').onclick=()=>{paused=false;last=performance.now();setAudioRunning(true);$('overlay').hidden=true}
const keys=new Set()
let keyboardAim=false,steerTime=0
function releaseControls(){
 keys.clear();held=false;queuedAim=null;steerTime=0
}
function aimWithKeys(delta){
 keyboardAim=true
 angle=Math.min(1.48,Math.max(-1.48,angle+delta))
 const reach=Math.min(435,Math.max(1,X-14)/Math.max(.001,Math.abs(sin(angle))))
 aim={x:X+sin(angle)*reach,y:Y-cos(angle)*reach}
 const reticle=$('reticle')
 reticle.classList.add('keyboard')
 reticle.style.transform='translate3d('+(aim.x*innerWidth/W-33)+'px,'+(aim.y*innerHeight/H-33)+'px,0)'
}
function updateSteering(dt){
 const direction=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
 if(!direction){steerTime=0;return}
 steerTime+=dt
 aimWithKeys(direction*dt*(.85+Math.min(1,steerTime*3)*1.25))
}
document.onkeydown=e=>{
 if(e.key==='Escape'){
  if(!menu.hidden)showThemes(false)
  else if(paused)$('resume').click()
  else modal()
  return
 }
 const key=e.code==='Space'?'Space':e.key
 if(!ready||paused||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','Space'].includes(key))return
 e.preventDefault()
 if(e.repeat||keys.has(key))return
 initSound();showThemes(false)
 if(auto){toggle(false);aimWithKeys(0)}
 keys.add(key)
 if(key==='Space'){
  if(cd>0)queuedAim={...aim}
  shoot()
 }else aimWithKeys(key==='ArrowLeft'?-.036:.036)
}
document.onkeyup=e=>keys.delete(e.code==='Space'?'Space':e.key)
document.onvisibilitychange=()=>{if(document.hidden&&!paused)modal()}
function resize(){
 layoutBuffs()
 const oldW=W,oldScale=scale
 W=H*innerWidth/innerHeight;X=W/2;Y=H-79;scale=Math.min(1,Math.max(.53,W/1100))
 let r=Math.min(devicePixelRatio,2)*innerHeight/H
 sea.width=W*r;sea.height=H*r;c.setTransform(r,0,0,r,0,0)
 if(keyboardAim)aimWithKeys(0)
 else aim={x:X,y:250}
 fish.forEach(f=>{f.x*=W/oldW;f.v*=scale/oldScale;f.glide=undefined;f.w=widths[f.i]*scale})
 shots.forEach(b=>{b.x*=W/oldW;b.tx*=W/oldW})
}
window.onresize=resize;resize();hud()
function spawn(i,x,y,d){
 let f={i,x,y,base:y,d,w:widths[i]*scale,v:(42+Math.max(0,170-widths[i])*.5+rand()*20)*scale,turn:t+rand()*3,tail:rand()*6,pace:1,vy:0,p:rand()*6,damage:{},flash:0}
 if(isFriend(i))f.v=([36,44,56][i-horse]+rand()*7)*scale
 fish.push(f)
}
async function start(){
 await reconnect()
 applyMap()
 ready=true
 if(diskMessage)note('请在存档菜单检查文件夹连接')
 autoSaveEnabled=!readSlot(0)&&!diskMessage
 if(!autoSaveEnabled&&!diskMessage)note('新手开局 · 可在存档中读取旧进度')
 const rows=[
 [[0,.08],[0,.15],[0,.22],[4,.42],[2,.65],[2,.74],[2,.83]],
 [[5,.17],[1,.34],[7,.71]],
 [[6,.28],[3,.52],[0,.84],[0,.92]],
 [[2,.1],[1,.39],[1,.47],[4,.7],[3,.87]]]
 rows.forEach((row,j)=>row.forEach(([i,x],k)=>{if(W>740||i>=3||k%3===0)spawn(i,x*W,149+j*148+sin(k*4)*32,j%2?-1:1)}))
 expandSchool();addVisitors()
 requestAnimationFrame(loop)
}
function point(e){
 if(e.type==='pointermove'&&keyboardAim&&!e.movementX&&!e.movementY)return
 keyboardAim=false
 $('reticle').classList.remove('keyboard')
 const reticle=$('reticle')
 reticle.classList.toggle('ready',e.pointerType!=='touch')
 reticle.style.transform='translate3d('+(e.clientX-33)+'px,'+(e.clientY-33)+'px,0)'
 aim={x:e.clientX*W/innerWidth,y:e.clientY*H/innerHeight}
 if(!paused&&(!auto||held))angle=Math.atan2(aim.x-X,Y-aim.y)
}
sea.onpointerenter=sea.onpointermove=point
let queuedAim=null
sea.onpointerdown=e=>{
 if(!ready||paused||e.button!==0)return
 const wasAuto=auto
 toggle(false)
 sea.setPointerCapture(e.pointerId)
 point(e);held=true
 // Preserve a quick tap during the previous automatic shot's cooldown.
 queuedAim=wasAuto&&cd>0?{...aim}:null
 shoot()
}
window.onpointerup=window.onpointercancel=()=>held=false
window.onblur=releaseControls
const turnSheet=new Image()

const masks=[]
function prepareMasks(){
 // Cache silhouettes once. Local file previews may disallow canvas readback.
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 ctx.canvas.width=ctx.canvas.height=160
 try{
  rects.slice(0,BOSS).concat(variants).forEach((r,i)=>{
   ctx.clearRect(0,0,160,160)
   ctx.drawImage(i>BOSS?kingArt:i>=BOSS?turnSheet:sheet(i),...r,0,0,160,160)
   masks[i]=ctx.getImageData(0,0,160,160).data
  })
  regional.forEach((entry,j)=>{
   ctx.clearRect(0,0,160,160)
   ctx.drawImage(sheet(j+20),...entry[4],0,0,160,160)
   masks['regional'+j]=ctx.getImageData(0,0,160,160).data
  })
 }catch(e){if(e.name!=='SecurityError')throw e}
}
const bossBuffer=document.createElement('canvas').getContext('2d')
bossBuffer.canvas.width=640;bossBuffer.canvas.height=512
const bossFrame=document.createElement('canvas').getContext('2d')
bossFrame.canvas.width=640;bossFrame.canvas.height=512
// Separate the strokes of the lower fins and arms from the spine wave.
// The collision test uses the same two offsets in reverse order.
function finSweep(f,v){
 const kind=f.i-BOSS
 const q=Math.max(0,(v-[.69,.66,.64,.39][kind])/[.31,.34,.36,.61][kind])
 if(!q)return 0
 if(kind===2)return .085*q*q*sin(f.tail-.65*q)
 if(kind===3)return q*(.046*sin(f.tail-4*q)+.028*sin(1.6*f.tail-7*q))
 return .024*q*sin(f.tail-1.8*q)
}
function spineWave(f,u){
 const k=f.i-BOSS
 if(k===2)return 0
 if(k===3){
  const q=Math.max(0,(u-.3)/.7)
  return q*(.055*sin(f.tail-5*u)+.025*sin(f.tail*1.5-10*u))
 }
 const q=Math.max(0,(u-.19)/.81)
 return q*q*(k===1?.129:.112)*sin(f.tail-4.4*q)
}
function bossPath(f,age){
 const k=bossIds.indexOf(f.i),exit=Math.max(0,(age-172)/8)
 const elapsed=Math.min(age,172)
 const phase=elapsed*[23,27,15,19,21][k]*pi/172
 const a=phase+.18*sin(phase*2)*cos(.47*phase+f.p)+.1*sin(4*phase)
 const start=X-Math.max(0,X-f.w*.64)*sin(a)
 const x=start+(W+f.w*.64-start)*(exit+.22*exit*(1-exit))
 const y=362-[86,105,52,76,92][k]*cos(a)+[25,34,8,44,39][k]*sin(2*a)+33*sin(elapsed*.39+f.p)-95*exit+22*sin(exit*2*pi)
 return {x,y,d:cos(a)>0?-1:1,pace:Math.abs(cos(a))}
}
function dragon(f,dt){
 const kind=bossIds.indexOf(f.i),age=180-raid.left
 const p=bossPath(f,age),ahead=bossPath(f,age+.12)
 f.x=p.x;f.y=p.y;f.d=p.d
 const rate=[4.4,5.2,2.55,3.8,3.35][kind]
 f.tail+=dt*rate*(.58+.28*p.pace+.08*sin(age*1.5+f.p))
 const pitch=-Math.atan2(ahead.y-p.y,Math.abs(ahead.x-p.x)+12)
 const desired=Math.max(-.21,Math.min(.21,pitch))*(kind===2?.35:1)
 f.tilt=(f.tilt||0)+(desired-(f.tilt||0))*(1-Math.exp(-dt*4))
 f.bw=f.w
 f.bh=f.w*[.737,.71,.74,.91,236/404][kind]
 f.flash-=dt
 aura(f)
 c.save();c.translate(f.x,f.y);c.scale(-f.d,1);c.rotate(f.tilt)
 if(f.i===serpent){
  if(f.flash>0)c.filter='brightness(130%)'
  drawSerpent(f,...rects[serpent])
  c.restore()
  return
 }
 const [x,y,w,h]=variants[kind],ctx=bossBuffer
 ctx.clearRect(0,0,640,512)
 // Integer boundaries keep neighboring strips seamless.
 for(let j=0;j<384;j+=3){
  const shift=finSweep(f,j/384)*512
  ctx.drawImage(kind?kingArt:turnSheet,x,y+h*j/384,w,h*3/384,64+shift,j,512,3)
 }
 bossFrame.clearRect(0,0,640,512)
 for(let j=0;j<640;j+=2){
  const lift=spineWave(f,(j-64)/512)*384
  bossFrame.drawImage(ctx.canvas,j,0,2,384,j,64+lift,2,384)
 }
 if(f.flash>0)c.filter='brightness(130%)'
 c.drawImage(bossFrame.canvas,-f.bw*.625,-f.bh*2/3,f.bw*1.25,f.bh*4/3)
 c.restore()
}
function lightning(length,amp,color){
 c.save();c.lineJoin='round';c.lineCap='round'
 c.beginPath();c.moveTo(0,0)
 for(let i=1;i<=12;i++){
  const x=length*i/12,y=(rand()-.5)*amp*sin(i*pi/12)
  c.lineTo(x,y)
  if(i===4||i===8){
   const branch=amp*(rand()>.5?1:-1)
   c.lineTo(x+length*.04,y+branch*.54);c.lineTo(x+length*.15,y+branch*.81);c.moveTo(x,y)
  }
 }
 c.shadowBlur=14;c.shadowColor=color;c.strokeStyle=color;c.lineWidth=6;c.stroke()
 c.shadowBlur=0;c.lineWidth=2;c.strokeStyle='#efffff';c.stroke();c.restore()
}
function fireTrail(length){
 c.save()
 const glow=c.createRadialGradient(0,0,1,0,0,40)
 glow.addColorStop(0,'#fff690');glow.addColorStop(.45,'#ff5500c0');glow.addColorStop(1,'#ff260000')
 circle(0,0,40,glow)
 const frame=Math.floor(t*42)%24
 const trail=fxTile('flame'+frame,192,96,g=>{
  g.translate(170,48);g.shadowColor='#ff4500';g.shadowBlur=10
  const phase=frame*pi/12
  for(let i=0;i<9;i++){
   const side=sin(i*2.4+phase*2),r=17-i*1.3
   const reach=166*(.68+.21*cos(phase*3+i*4)-i*.038)
   g.fillStyle=i<3?'#ff3700df':i<6?'#ff9700':'#fff57c'
   g.beginPath();g.moveTo(5,-r)
   g.bezierCurveTo(-reach*.42,-r*1.8,-reach*.67,side*28,-reach,side*21)
   g.quadraticCurveTo(-reach*.43,side*15+r,5,r);g.fill()
  }
 })
 if(length>0)c.drawImage(trail,-170*length/166,-48,192*length/166,96)
 for(let j=0;j<14;j++){
  const u=(t*3+j*.618)%1
  circle(-length*u,cos(j*5+t*6)*(10+22*u),2.7*(1-u),j%2?'#fff692':'#ff6100')
 }
 circle(0,0,13,'#ffaf13');circle(2,0,9,'#fffde2')
 c.restore()
}
function scorch(e,u){
 const f=e.fish
 if(f&&fish.includes(f)){
  const dx=f.x-e.originX
  if(Math.abs(dx)<W*.5)c.translate(dx,f.y-e.originY)
 }
 if(u<.5){
  c.lineWidth=6*(1-u*2)
  circle(0,0,14+u*120,null,'#ffaf17')
 }
 const frame=Math.floor((u*2.3%1)*20)
 const flame=fxTile('burn'+frame,128,144,g=>{
  g.translate(64,108)
  const glow=g.createRadialGradient(0,-15,0,0,-15,57)
  glow.addColorStop(0,'#ff47008c');glow.addColorStop(1,'#ff490000')
  g.fillStyle=glow;g.fillRect(-64,-108,128,144)
  for(let j=0;j<21;j++){
   const v=(frame/20+j*.618)%1
   const x=sin(j*2.7)*40+sin(7*v+j)*7,y=13-v*(40+28*cos(j))
   const r=(1-v)*10
   g.fillStyle=j%3?'#ff5100':'#ffc821'
   g.beginPath();g.moveTo(x-r,y)
   g.quadraticCurveTo(x-r,y-r,x+sin(frame*pi/10+j)*9,y-r*3.7)
   g.quadraticCurveTo(x+2*r,y+4,x-r,y);g.fill()
   g.fillStyle='#fff194';g.beginPath();g.arc(x,y,r*.58,0,2*pi);g.fill()
  }
 })
 c.drawImage(flame,-64,-108)
}

const inks=['#ff3825','#16cdff','#9f41ff','#ff9700']
const rims=['#ffb479','#aaffff','#f7c4ff','#fff284']
function flare(r,color){
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'white');g.addColorStop(.32,color);g.addColorStop(1,color+'00')
 circle(0,0,r,g)
}
function star(x,y,r,color){
 c.fillStyle=color;c.beginPath()
 for(let k=0;k<8;k++){
  const a=k*pi/4,s=k%2?r*.25:r
  c.lineTo(x+cos(a)*s,y+sin(a)*s)
 }
 c.closePath();c.fill()
}
function discharge(rot,cost,origin,zoom){
 const id=gear.equipped
 c.save();c.translate(X,origin);c.scale(zoom,zoom);c.rotate(rot-pi/2);c.translate(96,0)
 if(fireShot){c.save();c.rotate(pi);fireTrail(77);c.restore()}
 c.globalCompositeOperation='lighter'
 if(id===1){
  for(const side of [-1,1]){
   c.save();c.translate(0,side*18);flare(24,inks[1])
   lightning(42,10,inks[1]);c.restore()
  }
 }else{
  flare(id===3?48:33,inks[id])
  if(id===3){
   for(let j=-2;j<=2;j++)star(29+16*cos(j),j*16,13, rims[3])
  }else for(let j=-1;j<=1;j++){
   c.save();c.rotate(j*(id===2?.88:.45));lightning((id===2?100:64)/(1+Math.abs(j)),21,inks[id]);c.restore()
  }
 }
 c.restore()
}
function projectile(b,length){
 if(b.rainbow)emblem(c,0,t*6,Math.min(92,length*.55))
 if(b.starCore??b.phoenix){c.save();c.rotate(pi/2);emblem(c,4,t*8,39);c.restore()}
 const id=b.turret??0
 if(b.fire)fireTrail(Math.min(166,length))
 if(b.boosted){c.lineWidth=3;circle(0,0,19,null,'#ffef5c')}
 c.shadowColor=inks[id];c.shadowBlur=10;c.lineCap='round'
 if(id===0){
  lightning(-Math.min(99,length),16,inks[id])
  circle(0,0,11,inks[id],rims[id]);circle(3,0,6,'#fff')
 }else if(id===1){
  for(const side of [-1,1]){
   c.beginPath()
   for(let j=0;j<=26;j++){
    const x=Math.min(length,126)*j/26,y=side*12*cos(x*.067-t*17)
    c.lineTo(-x,y)

   }
   c.strokeStyle=side>0?'#008aff':'#50ffff';c.lineWidth=6;c.stroke()
   c.strokeStyle='white';c.lineWidth=1.7;c.stroke()
   circle(0,side*12*cos(t*17),8,'#0098ff','#cfffff')
  }
 }else if(id===2){
  for(let k=-1;k<=1;k++){
   c.save();c.rotate(.18*k);lightning(-Math.min(160,length),36,inks[id]);c.restore()
  }
  c.rotate(t*8);star(0,0,22,inks[id]);star(0,0,14,'white')
 }else{
  for(let j=Math.min(21,Math.floor(length/7));j>0;j--){
   const r=15-j*.58,y=sin(t*17-j*.47)*j*.72
   c.shadowBlur=0;circle(-j*7,y,r,'#ed7400','#ffec6a')
   circle(-j*7,y-r*.32,r*.46,'#fff5a3')
  }
  c.shadowBlur=12
  for(const side of [-1,1]){
   c.strokeStyle='#fff292';c.lineWidth=3;c.beginPath()
   c.moveTo(7,side*5);c.quadraticCurveTo(-21,side*29,-43,side*17);c.stroke()
  }

  c.save();c.scale(-1,1);c.drawImage(extra,818,839,209,274,-23,-22,46,53);c.restore()
 }
}
function netPulse(e,u){
 const id=e.turret??0,r=(24+Math.min(1,u*3)*[52,61,67,78][id])*scale
 c.lineWidth=3;c.shadowColor=inks[id];c.shadowBlur=9
 circle(0,0,r*1.14,null,e.fire?'#ffb02e':rims[id])
 if(id===1){
  for(let j=0;j<10;j++){c.rotate(pi/5);circle(r,0,4+u*9,'#3adfff66','#caffff')}
  circle(0,0,r*.7,null,inks[id])
 }else if(id===3){
  c.rotate(u*1.2);circle(0,0,r*.94,null,'#ff9c00')
  for(let j=0;j<12;j++){c.rotate(pi/6);star(r,0,10,rims[id])}
 }else if(u<.42){
  const n=id===2?6:3
  for(let j=0;j<n;j++){c.rotate(2*pi/n);lightning(r,21,inks[id])}
 }
 c.shadowBlur=0;c.strokeStyle=e.fire?'#ffe680':rims[id];c.lineWidth=2
 c.beginPath()
 for(let i=0;i<10;i++){
  c.rotate(pi/5);c.moveTo(0,0);c.lineTo(r,0)
  for(let k=1;k<=4;k++){let q=r*k/4;c.moveTo(q,0);c.quadraticCurveTo(q*.72,q*.24,q*cos(pi/5),q*sin(pi/5))}
 }
 c.stroke()
}
function captureTier(i){
 return isBoss(i)?4:widths[i]>=225?3:widths[i]>=165?2:smallFish(i)?0:1
}
function jackpot(x,y,tier){
 const n=[2,6,16,30,55][tier],radius=[35,72,123,188,275][tier]*scale
 if(tier)effects.push({kind:'nova',x,y,age:0,life:.44+tier*.19,radius:radius*1.4})
 for(let j=0;j<n;j++){
  const a=j*2.4,r=radius*(.5+rand()*.65)
  effects.push({kind:'coin',x,y,dx:r*cos(a),dy:r*sin(a),phase:a,age:-rand()*.09*tier,life:.65+tier*.17+rand()*.4})
 }
 const waves=[0,0,1,3,5][tier]
 for(let j=0;j<waves;j++){
  const a=(j-1)*pi/2,r=j?radius*.61:0
  burst(x+cos(a)*r,y+sin(a)*r,j*.2,tier)
 }
 if(tier>=3)effects.push({kind:'halo',x,y,tier,age:0,life:1.5})
}
function loot(e,u){
 if(e.kind==='nova'){
  const r=e.radius??125*scale
  c.globalCompositeOperation='lighter';c.rotate(u*.8)
  for(let i=0;i<26;i++){
   c.rotate(pi/13);c.fillStyle=i%2?'#ffaa003b':'#ffea7170'
   c.beginPath();c.moveTo(0,0);c.lineTo(r*sin(u*pi)*(.7+i%2*.4),-12);c.lineTo(r*sin(u*pi)*(.7+i%2*.4),12);c.fill()
  }
  c.lineWidth=6*(1-u);c.shadowBlur=15;c.shadowColor='#ff8200'
  circle(0,0,r*(1-(1-u)**3),null,'#ffef87')
  circle(0,0,r*u*.82,null,'#fff')
 }else{
  const gather=Math.max(0,(u-.43)/.57)**2
  const spread=(1-(1-u)**6)*(1-gather)
  c.translate(e.dx*spread+(75-e.x)*gather,(e.dy+100*u)*spread+(50-e.y)*gather)
  c.globalAlpha=1-u**8
  c.scale(.15+.85*Math.abs(cos(e.phase+u*12)),1)
  c.drawImage(coinTile,-14,-14,28,28)
 }
}
function touches(f,x,y){
 const w=f.bw||f.w,h=f.bh||w*rects[f.i][3]/rects[f.i][2]
 const dx=x-f.x,dy=y-f.y
 if(Math.abs(dx)>w*.75||Math.abs(dy)>Math.max(w,h)*.75)return false
 const angle=f.tilt||0,m=-f.d
 let u=(dx*m*cos(angle)+dy*sin(angle))/w+.5
 let v=(-dx*m*sin(angle)+dy*cos(angle))/h+.5
 if(f.i===serpent){
  v-=snakeWave(f,u)
  u-=neckShift(f,v)
 }else if(isBoss(f.i)){
  v-=spineWave(f,u)
  u-=finSweep(f,v)
 }else if(isFriend(f.i)){
  u=1-u
  if(f.i===baby){
   const edge=u<.35?.35:.72
   const shift=trailOffset(f,v,u)
   if(shift)u=edge+(u-edge)/(1+shift/(u<.35?-edge:1-edge))
  }else u-=trailOffset(f,v,u)
  if(f.i===jelly&&v<.49)v-=bellLift(f,u)
 }else if(f.i===4){
  if(v>178/270)u-=sin(f.tail)*30/419*((v*270-178)/92)**1.4
 }else{
  const q=Math.max(0,(u-.28)/.72),phase=f.tail-q*2.6
  v-=w*q*q*.052*cos(phase)/h
 }
 if(u<0||u>=1||v<0||v>=1)return false
 const mask=masks[f.i>=20?'regional'+(f.i-20):f.i]
 return mask?mask[4*(Math.floor(v*160)*160+Math.floor(u*160))+3]>80:
  ((u-.5)/.47)**2+((v-.5)/.4)**2<=1
}
// Match the visible golden wake to the width of the piercing corridor.
const pierceRadius=()=>32*scale
function pierceTrail(b){
 const dx=b.x-X,dy=b.y-(b.origin??Y),len=Math.hypot(dx,dy)
 if(len<1)return
 const r=pierceRadius(),trail=Math.min(len,320)
 c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(dy,dx))
 const glow=c.createLinearGradient(-trail,0,0,0)
 glow.addColorStop(0,'#ff9d0000');glow.addColorStop(.78,'#ffbe2844');glow.addColorStop(1,'#fff8a6aa')
 c.fillStyle=glow;c.fillRect(-trail,-r,trail,2*r)
 glow.addColorStop(.95,'#fffab0')
 c.strokeStyle=glow;c.lineWidth=2;c.shadowBlur=7;c.shadowColor='#ffac00'
 for(const side of [-1,1]){
  c.beginPath();c.moveTo(-trail,r*side);c.lineTo(0,r*side);c.stroke()
 }
 c.restore()
}
// Walk the segment in travel order, independently of the fish draw order.
function advance(b,dt){
 const dx=b.tx-b.x,dy=b.ty-b.y,len=Math.hypot(dx,dy)
 const dist=Math.min(len,dt*(b.speed||1150)),steps=Math.max(1,Math.ceil(dist/2))
 const sx=dx/(len||1)*dist/steps,sy=dy/(len||1)*dist/steps
 if(b.boosted){
  const r=pierceRadius(),nx=-dy/(len||1),ny=dx/(len||1)
  // Only test fish that existed before this pass. Captures can spawn replacements.
  const targets=fish.slice()
  const struck=b.struck??=[]
  for(let j=0;j<steps;j++){
   b.x+=sx;b.y+=sy
   if(b.x<0||b.x>W||b.y<0||b.y>H)return false
   for(let k=targets.length-1;k>=0;k--){
    const f=targets[k],reach=f.w*.78+r
    if(Math.abs(f.x-b.x)>reach||Math.abs(f.y-b.y)>reach)continue
    if(f.hitId&&struck.includes(f.hitId)){targets.splice(k,1);continue}
    for(let m=-6;m<=6;m++){
     const offset=r*m/6,x=b.x+nx*offset,y=b.y+ny*offset
     if(!touches(f,x,y))continue
     // Plain ids keep the once-per-projectile rule across saves and map changes.
     f.hitId??=Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-')
     struck.push(f.hitId);targets.splice(k,1)
     hit({...b,x,y},f)
     break
    }
   }
  }
  return dist<len
 }
 for(let j=0;j<steps;j++){
  b.x+=sx;b.y+=sy
  const first=fish.find(f=>touches(f,b.x,b.y))
  if(first){hit(b,first);return false}
 }
 return dist<len&&b.x>=0&&b.x<=W&&b.y>=0&&b.y<=H
}
const chargeLimit=25,boostLimit=3
let chargedShot=false
function chargeShot(){
 const boosted=gear.boost>0
 if(boosted)gear.boost--
 else if((gear.charge+=specialActive(1)?2:1)>=chargeLimit){
  gear.charge=0;gear.boost=boostLimit
  voice('sine',392,784,.27,.09)
  voice('triangle',494,988,.22,.045,.1)
 }
 return boosted
}
function energyArc(){
 const active=gear.boost>0,n=active?boostLimit:chargeLimit,filled=active?gear.boost:gear.charge
 const color=active?'#ffbd22':'#38faff'
 c.save();c.translate(X,Y-4)
 const start=pi+.09,end=2*pi-.09,span=(end-start)/n
 function arc(a,b,width,ink){
  c.lineWidth=width;c.strokeStyle=ink;c.beginPath();c.arc(0,0,117,a,b);c.stroke()
 }
 c.lineCap='round'
 arc(start,end,17,active?'#ffd883':'#8fdef7')
 arc(start,end,14,'#001b3d')
 arc(start,end,9,'#235181')
 if(filled>0){
  const stop=start+span*filled
  c.shadowColor=color;c.shadowBlur=active?13+5*sin(t*9):7
  arc(start,stop,9,color);arc(start,stop,3,active?'#fff6a8':'#caffff')
 }
 c.shadowBlur=0
 if(!active){c.restore();return}
 c.beginPath();c.roundRect(-42,-162,84,32,16)
 c.fillStyle='#803500';c.fill()
 c.lineWidth=2;c.strokeStyle=color;c.stroke()
 c.fillStyle='#ffef87';c.textAlign='center';c.textBaseline='middle'
 c.font='bold 17px "Microsoft YaHei",sans-serif'
 c.fillText('强化×'+filled,0,-146)
 c.restore()
}

let fireShot=false,shotAngle=0,shotCost=1
function shoot(){
 if(cd>0||paused)return
 const cost=multiplier()
 const manualTarget=queuedAim&&!held&&!keys.has("Space")?queuedAim:aim
 queuedAim=null
 if(money<volleyFee()){toggle(false);releaseControls();note('金币不足，请降低倍率');return}
 const target=auto&&!held?fish.filter(f=>f.x>0&&f.x<W).sort((a,b)=>reward[b.i]-reward[a.i])[0]:manualTarget
 if(!target)return
 angle=Math.atan2(target.x-X,Y-target.y)
 upperAngle=Math.atan2(target.x-X,upperY()-target.y)
 const range=Math.hypot(W,H)+10
 chargedShot=chargeShot()
 fireShot=gear.time[2]>0
 const shot={turret:gear.equipped,cost,fire:fireShot,boosted:chargedShot,power:damage()*(chargedShot?2:1),speed:(gear.equipped===2?1750:1150)*(specialActive(0)?1.5:1),
 rainbow:specialActive(0),chain:specialActive(2),soulRing:specialActive(3),starCore:specialActive(4)}
 function launch(origin,rot){
  shots.push({...shot,x:X,y:origin,origin,tx:X+range*sin(rot),ty:origin-range*cos(rot)})
 }
 launch(Y,angle)
 if(dual())launch(upperY(),upperAngle)
 shotAngle=angle;shotCost=cost
 money-=volleyFee();hud();cd=gear.equipped===1?.15:.21;fireSound(0,chargedShot)
}
function burst(x,y,delay,tier){
 for(let j=0;j<16*tier;j++){
 let a=j*2.4,s=(80+rand()*tier*80)*scale
 effects.push({kind:'spark',x,y,dx:cos(a)*s,dy:sin(a)*s,color:['#ffdd27','#ff438c','#fff','#55ffff','#ff8b19'][j%5],age:-delay,life:1.1})
 }

}
function hit(b,f){
 const {x,y,cost}=b
 if(b.boosted)effects.push({kind:'nova',x,y,age:0,life:.38,boss:false})
 effects.push({kind:'net',x,y,turret:b.turret,fire:b.fire,age:0,life:.38})
 if(b.fire){
  effects.push({kind:'burn',x,y,age:0,life:.82,fish:f,originX:f?.x,originY:f?.y})
  voice('lowpass',3200,170,.36,.19)
 }
 if(!f)return
 const amount=(b.power||6)*((b.starCore??b.phoenix)?3:1)
 const capture=(f.damage[cost]||0)+amount>=hp[f.i]
 fireworkHit(b.boosted,capture?0:theme)
 specialImpact(b,f)
 applyDamage(f,cost,amount)
}
function applyDamage(f,cost,amount){
 f.flash=.105
 f.damage[cost]=(f.damage[cost]||0)+amount
 if(f.damage[cost]<hp[f.i])return
 fish.splice(fish.indexOf(f),1)
 const tier=captureTier(f.i),prize=payout(f.i,cost)
 money+=prize;count++;hud()
 jackpot(f.x,f.y,tier)
 effects.push({kind:'text',x:Math.max(75,Math.min(W-75,f.x)),y:Math.max(135,f.y),tier,prize,age:0,life:1+tier*.35})
 celebration(f.i)
 if(isBoss(f.i)){
  $('danger').hidden=true
  raid.respawn=raid.left>68?60:0
  note(names[f.i]+'已捕获 · +'+prize+' 金币')
  return
 }
 let d=rand()<.5?1:-1
 let base=110+rand()*508
 for(let n=0;n<12&&fish.some(o=>Math.abs(o.base-base)<(o.w+f.w)*.28);n++)base=110+rand()*508
 spawn(f.i,d>0?-f.w/2:W+f.w/2,base,d)
}
function circle(x,y,r,fill,stroke){
 c.beginPath();c.arc(x,y,r,0,2*pi)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.stroke()}
}
const bodyCtx=document.createElement('canvas').getContext('2d')
bodyCtx.canvas.width=480;bodyCtx.canvas.height=500
const shade=c.createRadialGradient(0,0,0,0,0,.55)
shade.addColorStop(0,'#00245566');shade.addColorStop(1,'#00245500')
// Coordinates are local to the right-facing art. Reuse the same joints for hit testing.
function trailOffset(f,v,u){
 if(f.i===baby){
  const rear=u<.35,front=u>.72
  if(!rear&&!front)return 0
  const q=Math.max(0,(v-(rear?.73:.65))/.25)
  return .049*q*sin(f.tail+(rear?pi:0))
 }
 const q=Math.max(0,(v-.49)/.51)
 return q*(f.i===horse?.078:.104)*sin(f.tail-2.4*q)
}
function bellLift(f,u){
 const q=Math.min(1,Math.abs(u-.65)/.42)
 return .052*q*q*sin(f.tail-q*1.3)
}
const friendFrame=document.createElement('canvas').getContext('2d')
friendFrame.canvas.width=440;friendFrame.canvas.height=440
function drawVisitor(f,a,b,w,h){
 const ctx=friendFrame,W=360,H=360
 ctx.clearRect(0,0,440,440)
 const split=f.i===jelly?.49:f.i===horse?.49:.65
 if(f.i===jelly){
  for(let x=0;x<W;x+=4){
   const lift=H*bellLift(f,(x+2)/W)
   ctx.drawImage(friendsArt,a+w*x/W,b,w*4/W,h*split,40+x,40+lift,4,H*split)
  }
 }else ctx.drawImage(friendsArt,a,b,w,h*split,40,40,W,H*split)
 const zones=f.i===baby?[0,.35,.72,1]:[0,1]
 for(let i=1;i<zones.length;i++){
  const left=zones[i-1],span=zones[i]-left
  for(let y=H*split;y<H;y+=4){
   const step=Math.min(4,H-y),dx=W*trailOffset(f,(y+step*.5)/H,left+span*.5)
   // Anchor each paddle at the shell so its stroke never opens a gap.
   const start=f.i===baby&&left>0?0:dx
   const width=W*span+(f.i===baby?(left===0?-dx:dx):0)
   ctx.drawImage(friendsArt,a+w*left,b+h*y/H,w*span,h*step/H,40+W*left+start,40+y,width,step)
  }
 }
 const height=f.w*h/w
 c.scale(-1,1)
 c.drawImage(ctx.canvas,-220*f.w/W,-220*height/H,440*f.w/W,440*height/H)
}
// The neck leads each stroke. The wave reaches the narrow tail later.
function neckShift(f,v){
 const q=Math.max(0,Math.min(1,(v-.31)/.64))
 return .034*q*sin(f.tail-2*q)
}
function snakeWave(f,u){
 const q=Math.max(0,Math.min(1,(u-.27)/.73))
 return (.036*q+.085*q*q)*sin(f.tail-2-6.4*q)
}
function drawSerpent(f,a,b,w,h){
 const ctx=bodyCtx,frame=friendFrame
 ctx.clearRect(0,0,480,500)
 for(let y=0;y<h;y+=3){
  const n=Math.min(3,h-y),dx=w*neckShift(f,(y+n*.5)/h)
  ctx.drawImage(duoArt,a,b+y,w,n,18+dx,y,w,n)
 }
 frame.clearRect(0,0,440,440)
 for(let x=0;x<440;x+=4){
  const dy=h*snakeWave(f,(x+2-18)/w)
  frame.drawImage(ctx.canvas,x,0,4,h,x,40+dy,4,h)
 }
 const k=f.w/w
 c.drawImage(frame.canvas,0,0,440,h+80,-220*k,-(h/2+40)*k,440*k,(h+80)*k)
}
function swim(f,dt){
 const turtle=f.i===4
 if(isBoss(f.i))return dragon(f,dt)
 dt*=swimRate
 if(turtle){
  f.tail+=dt*1.95
  f.x+=f.v*f.d*dt*(1+.045*sin(f.tail))
  f.tilt=0;f.vy=0
 }else{
 f.glidePhase=(f.glidePhase??f.p)+dt*(.34+.12*sin(f.p))
 const p=f.glidePhase
 // Steer gradually toward a new depth, keeping space between nearby swimmers.
 if(t>=f.turn){
  f.turn=t+2.4+rand()*4
  f.base=Math.max(121,Math.min(616,f.y+rand()*290-145))
  f.pace=.84+rand()*.32
 }
 let steer=(f.base-f.y)*.46+sin(p*2)*8
 if(isFriend(f.i))steer+=sin(f.tail-.65)*[19,24,6][f.i-horse]
 for(const o of fish){
  if(o===f)continue
  const dx=(o.x-f.x)*f.d,dy=f.y-o.y,r=(o.w+f.w)*.44
  if(dx>0&&dx<r*1.55&&Math.abs(dy)<r)
   steer+=Math.tanh(dy/(r*.25))*(1-Math.abs(dy)/r)*sin(pi*dx/(r*1.55))*41
 }
 const cruise=f.v*(f.pace+.065*sin(p*2))
 f.glide=(f.glide??f.v)+(cruise-(f.glide??f.v))*(1-Math.exp(-dt*1.6))
 const speed=f.glide*(isFriend(f.i)?1+.08*sin(f.tail):1)
 if(f.y<115)steer=Math.max(steer,24)
 if(f.y>620)steer=Math.min(steer,-24)
 f.vy+=(Math.max(-speed*.41,Math.min(speed*.41,steer))-f.vy)*(1-Math.exp(-dt*1.5))
 f.y+=f.vy*dt
 f.x+=speed*f.d*dt
 f.tail+=dt*(isFriend(f.i)?[1.86,2.27,2.55][f.i-horse]:2.3+Math.min(3.3,speed/f.w*2.35))
 const pitch=-Math.atan2(f.vy,speed)*(isFriend(f.i)?.29:1)
 f.tilt=(f.tilt??0)+(pitch-(f.tilt??0))*(1-Math.exp(-dt*3))
 }
 if(((f.x>W+f.w*.6&&f.d>0)||(f.x< -f.w*.6&&f.d<0))){
  f.d=rand()<.5?1:-1
  f.x=f.d>0?-f.w*.56:W+f.w*.56
  f.y=f.base=123+rand()*482;f.turn=t
 }
 c.save();c.translate(f.x,f.y);c.scale(-f.d,1)
 c.rotate(f.tilt)
 f.flash-=dt
 const [a,b,u,v]=rects[f.i],h=f.w*v/u
 c.save();c.translate(0,h*.31);c.scale(1,.49)
 c.fillStyle=shade;c.scale(f.w,h);c.fillRect(-.55,-.55,1.1,1.1);c.restore()
 if(f.flash>0)c.filter='brightness(145%)'
 if(isFriend(f.i))drawVisitor(f,a,b,u,v)
 else if(turtle){
  // Keep head and shell rigid. Sweep only the flipper below the shell.
  const seam=178,k=f.w/u
  c.drawImage(atlas,a,b,u,seam,-f.w/2,-h/2,f.w,seam*k)
  for(let j=seam;j<v;j+=4){
   const offset=sin(f.tail)*30*((j-seam)/(v-seam))**1.4
   c.drawImage(atlas,a,b+j,u,Math.min(4,v-j),-f.w/2+offset*k,-h/2+j*k,f.w,4*k+.35)
  }
 }else{
 // Bend progressively from the spine to the tail, with a delayed wave at the tip.
 const ctx=bodyCtx
 ctx.clearRect(0,0,480,500)
 // A stable source grid avoids rounding the moving edges of every strip.
 const stride=5,head=Math.floor(u*.28),sprite=sheet(f.i)
 ctx.drawImage(sprite,a,b,head,v,0,60,head,v)
 for(let x=head;x<u;x+=stride){
  const width=Math.min(stride,u-x),z=(x+width*.5)/u
  const q=Math.max(0,(z-.28)/.72),lift=u*q*q*.052*cos(f.tail-q*2.6)
  ctx.drawImage(sprite,a+x,b,width,v,x,60+lift,width,v)
 }
 c.drawImage(ctx.canvas,0,0,480,500,-f.w/2,-h/2-60*f.w/u,480*f.w/u,500*f.w/u)
 }
 c.restore()
}
const coinTile=fxTile('coin',56,56,g=>{
 g.scale(2,2);g.translate(14,14);g.lineWidth=2
 for(const [r,fill,stroke] of [[12,'#ff9e00','#fff39b'],[8,'#ffd000','#cd6600']]){
  g.beginPath();g.arc(0,0,r,0,2*pi);g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.stroke()
 }
 g.fillStyle='#fff7b6';g.font='bold 14px Arial';g.textAlign='center';g.fillText('★',0,5)
})
const haloStars=['#fff','#fffdae'].map(color=>fxTile('halo'+color,56,56,g=>{
 g.translate(28,28);g.shadowBlur=8;g.shadowColor='#ff9500';g.fillStyle=color
 g.fill(new Path2D('M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z'))
}))
function sparkTile(color){
 return fxTile(color,48,24,g=>{
  g.shadowBlur=7;g.shadowColor=color;g.lineCap='round'
  g.strokeStyle=color;g.lineWidth=3;g.beginPath();g.moveTo(9,12);g.lineTo(38,12);g.stroke()
  g.fillStyle='white';g.beginPath();g.arc(38,12,2.5,0,2*pi);g.fill()
 })
}
function drawSpark(e,a,u){
 const x=e.x+e.dx*a,y=e.y+e.dy*a+125*a*a
 if(x< -45||x>W+45||y< -45||y>H+45)return
 const vy=e.dy+250*a
 c.save();c.translate(x,y);c.rotate(Math.atan2(vy,e.dx))
 c.globalAlpha=1-u*u
 const k=Math.max(.4,Math.sqrt(e.dx*e.dx+vy*vy)*.065/29)
 c.drawImage(sparkTile(e.color),-38*k,-12,48*k,24)
 c.restore()
}
function effect(e,dt){
 e.age+=dt;if(e.age<0||e.age>=e.life)return
 let a=e.age,u=a/e.life
 if(e.kind==='spark')return drawSpark(e,a,u)
 c.save();c.globalAlpha=Math.max(0,1-u*u)
 c.translate(e.x,e.y)
 if(e.kind==='special'){
  c.rotate(e.angle||0)
  emblem(c,e.id,u*5,e.r*(e.id===2?1:.22+.78*Math.sin(Math.min(1,u*2)*pi/2)),u)
 }else if(e.kind==='nova'||e.kind==='coin'){
 loot(e,u)
 }else if(e.kind==='burn'){
 scorch(e,u)
 }else if(e.kind==='net'){
 netPulse(e,u)
 }else if(e.kind==='halo'){
  c.rotate(u*2)
  const dist=(78+u*34)*e.tier*.46*scale
  for(let j=0;j<e.tier*6;j++){
   c.rotate(pi/(e.tier*3))
   const r=(9+5*sin(20*u+j))*scale
   const sprite=haloStars[j%2]
   c.drawImage(sprite,dist-2*r,-2*r,4*r,4*r)
  }
 }else{
 c.translate(0,-70*u)
 c.font='900 '+Math.round((30+e.tier*10)*Math.max(.7,scale))+'px Arial';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#8c3900';c.fillStyle='#fff070'
 c.strokeText('+'+e.prize,0,0);c.fillText('+'+e.prize,0,0)
 }
 c.restore()
}
function drawTurret(origin,rot,zoom){
 c.save();c.translate(X,origin);c.scale(zoom,zoom);c.rotate(rot)
 if(specialActive(1))emblem(c,1,t*3,103)
 product(c,gear.equipped,0,-23+Math.max(0,cd)*47,166);c.restore()
 if(cd>.065)discharge(rot,shotCost,origin,zoom)
}
function loop(now){
 requestAnimationFrame(loop)
 const elapsed=last?(now-last)/1000:0,dt=Math.min(.035,elapsed);last=now
 if(paused){previewSpecials(now);return}
 if(gear.time.some(v=>v>0)){
  gear.time=gear.time.map(v=>Math.max(0,v-elapsed))
 }
 tickRaid(elapsed)
 rhythm()
 if(t-lastSave>1){saveSlot(0);lastSave=t}
 t+=dt;cd-=dt;c.clearRect(0,0,W,H)
 atmosphere()
 for(let j=0;j<64;j++){
 let x=(j*.618%1)*W+12*sin(j+t),y=800-(j*113+t*(15+j%30))%810,r=2+j%7
 circle(x,y,r,'#baffff22','#deffff66');circle(x-r*.32,y-r*.45,r*.22,'#ffffffab')
 }
 fish.forEach(f=>{if(!isBoss(f.i))swim(f,gear.time[0]>0?dt*.3:dt)})
 const boss=fish.find(f=>isBoss(f.i))
 if(boss)swim(boss,dt)
 updateSteering(dt)
 if(held||auto||keys.has('Space')||queuedAim)shoot()
 if(!auto||held){
  angle=Math.atan2(aim.x-X,Y-aim.y)
  upperAngle=Math.atan2(aim.x-X,upperY()-aim.y)
 }
 shots=shots.filter(b=>{
 if(!advance(b,dt))return false
 if(b.boosted)pierceTrail(b)
 const dx=b.tx-b.x,dy=b.ty-b.y
 c.save();c.translate(b.x,b.y);if(b.boosted)c.scale(1.45,1.45);c.rotate(Math.atan2(dy,dx))
 projectile(b,Math.hypot(b.x-X,b.y-(b.origin??Y)))
 c.restore();return true
 })
 let live=0
 for(const e of effects){
  effect(e,dt)
  if(e.age<e.life)effects[live++]=e
 }
 effects.length=live
 drawTurret(Y,angle,1)
 if(dual())drawTurret(upperY(),upperAngle,innerWidth<=650?.62:.84)
 energyArc()
 drawBuffs()
 if(money<(dual()?200:100)&&!shots.length){money+=3000;level=0;hud();toggle(false);held=false;note('补给到账 +3000 金币')}
}
duoImage.src='duo.png';friendsArt.src='friends.png';regionalArt.src='localfish.png';kings.src='kings.png';wares.src='shop.png';turnSheet.src='bank.png';extra.src='extra.png';atlas.src='atlas.png'

Promise.all([duoImage.decode(),friendsArt.decode(),atlas.decode(),extra.decode(),turnSheet.decode(),wares.decode(),regionalArt.decode(),kings.decode()]).then(()=>{
 duoArt.width=724;duoArt.height=242
 const art=duoArt.getContext('2d')
 art.imageSmoothingQuality='high'
 art.drawImage(duoImage,0,0,724,724/3)
 kingArt.width=kings.width;kingArt.height=kings.height
 const ctx=kingArt.getContext('2d')
 ctx.drawImage(kings,0,0)
 ctx.globalCompositeOperation='destination-in'
 for(let i=0;i<4;i++)ctx.drawImage(kings,0,0)
 prepareMasks();start()
})


