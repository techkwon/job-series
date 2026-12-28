import * as T from './vendor/three.module.js'
import {box,group,plane,mesh,star,words,decal} from './kit.js'
import {batch} from './batch.js'
import {dice} from './dice.js'
import {band} from './stage9-band.js'
import {PI,cos,sin,ink,iron,milk,gold,rose,ice,berry,lit,soft,rod,disk,ball,bar,arc,emblem,sign,halo} from './stage9-craft.js'

const lamp='#ffe1a6',violet='#765bb0',teal='#256d82'
export const fairX=-1.46,fairZ=-5.3,h=.61

// 비스듬한 구름 가장자리와 강변의 등불을 한 장의 원경으로 그린다.
const skies=[
  ['#4e9bc3','#7cc7e6','#9bdaed','#cfe4ee','#fff2cc','#ffdfb4','#85a8bf','#456093'],
  ['#50739f','#8daada','#e2afc4','#f2ad99','#fbba82','#ffd892','#7e688b','#433466'],
  ['#495977','#647794','#778997','#8d9faf','#a6b1cb','#baafb7','#776b87','#3c4260'],
  ['#071136','#2d255d','#5c4090','#bc5e94','#fc9374','#ffd781','#524978','#241f54']
]
function twilight(c,w,a,index=3){
  const r=dice(1987245)
  const sky=c.createLinearGradient(0,0,0,a)
  const stops=[0,.34,.48,.61,.7,.77,.86,1]
  stops.forEach((v,i)=>sky.addColorStop(v,skies[index][i]))
  c.fillStyle=sky;c.fillRect(0,0,w,a)
  for(let k=0;k<(index===3?350:0);k++){
    const x=w*r.float(),y=a*.65*r.float()
    star(c,x,y,r.float()**4*3+.68,k%3?'#c1c7ff':'#ffdbad')
  }
  for(let i=0;i<56;i++){
    const x=r.float()*w,y=((index===3?.4:.05)+r.float()*(index===3?.32:.615))*a
    c.globalAlpha=.17+r.float()*.16
    c.fillStyle=index===0?'#ffffff':index===2?'#475876':i%3?'#f19bab':'#fccc9e'
    c.beginPath();c.ellipse(x,y,r.float()*180+33,r.float()*10+4,-.055,0,2*PI);c.fill()
  }
  c.globalAlpha=1
  const x=w*(index===2?1.2:.621),y=a*[.188,.411,.492,.565][index]
  const d=c.createRadialGradient(x,y,0,x,y,180)
  d.addColorStop(0,'rgba(255,209,128,.8)');d.addColorStop(1,'rgba(255,124,119,0)')
  c.fillStyle=d;c.fillRect(x-183,y-183,366,366)
  c.fillStyle='#ffe8b8';c.beginPath();c.arc(x,y,46,0,2*PI);c.fill()
  for(let layer=0;layer<3;layer++){
    c.fillStyle=['#8d5a89','#644777','#433966'][layer]
    c.beginPath();c.moveTo(0,a)
    for(let i=0;i<=w+25;i+=25)c.lineTo(i,a*(.71+layer*.038)+20*sin(i*.016+layer)+12*sin(i*.049+layer*.7)+r.float()*6)
    c.lineTo(w,a);c.fill()
  }
  for(let i=0;i<w;i+=33){
    const b=r.int(74)+25,t=a*.842-b
    c.fillStyle=i%2?'#332b57':'#493966'
    c.fillRect(i,t,34,b)
    for(let j=0;j<3;j++)for(let k=0;k<b-8;k+=11){
      if(r.float()>.57)continue
      c.fillStyle=r.pick(['#ffab78','#a48fb4','#ffc77d'])
      c.fillRect(i+j*9+4,t+k+7,5,4)
    }
  }
  c.fillStyle='#433468';c.fillRect(0,a*.841,w,a*.16)
  for(let i=0;i<530;i++){
    c.fillStyle=r.pick(['#685188','#c87599','#a97394'])
    c.fillRect(r.float()*w,(.844+r.float()*.15)*a,8+r.float()*45,1+r.float()*3)
  }
}
function backdrop(g){
  const horizon=plane(g,decal(twilight,2560,1088),0,10,-30,90,38.25)
  const top=plane(g,lit('#071136'),0,38.965,-30,90,19.72)
  let last=3
  horizon.userData.day=index=>{
    if(last===index)return
    last=index
    const map=horizon.material.map,canvas=map.image
    twilight(canvas.getContext('2d'),canvas.width,canvas.height,index)
    map.needsUpdate=true
    top.material=lit(skies[index][0])
  }
  const s=group(g)
  box(s,'#4d416a',0,-.12,0,64,.23,24)
  for(let j=0;j<3;j++){
    box(s,j%2?'#e49886':'#bd826c',0,-.005,-4.4-j*.06,36,.014,.027)
  }
  for(const side of [-1,1]){
    const t=group(s,side*6.65,0,-7.2)
    for(let i=0;i<3;i++){
      const x=i*side*2.85
      const canopy=[rose,teal,'#e4b456'][i]
      for(const a of [-1,1])for(const b of [-1,1])rod(t,milk,x+a*1.198,1.122,b*1.07,.034,2.244,8)
      box(t,canopy,x,1.99,0,2.76,.329,2.43)
      const roof=rod(t,canopy,x,2.621,0,1.915,.966,4,.086)
      roof.rotation.y=PI/4;roof.scale.z*=.91
      for(let k=0;k<11;k++)ball(t,k%2?canopy:milk,x+(k-5)*.242,1.855,1.228,.127,.173,.024)
      box(t,'#c47c62',x,.46,.825,2.493,.92,.7)
      box(t,milk,x,.93,.825,2.564,.09,.76)
      for(let j=0;j<5;j++){
        bar(t,lit(iron),[x+(j-2)*.44,1.866,1],[x+(j-2)*.44,1.571,1],.014)
        ball(t,lit(lamp),x+(j-2)*.44,1.567,1,.076,.105,.076)
      }
      box(t,lit('#ffa881'),x,1.32,-1.095,2.436,1.51,.069)
      for(let j=0;j<3;j++){
        const tx=x+side*(j-1)*1.3
        rod(t,'#63475e',tx,1.12,-3-j,.15,2.24,7)
        const crown=mesh(t,new T.DodecahedronGeometry(1,0),'#275275',tx,2.39+j*.46,-3-j)
        crown.scale.set(1+j*.39,1.2+j*.47,1.3)
      }
    }
  }
  batch(s)
  return horizon
}

export function stringLights(g,a,b,sag,n,litBulbs=true){
  const fixed=group(g)
  const position=u=>[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])-4*u*(1-u)*sag,a[2]+u*(b[2]-a[2])]
  const bulbs=[]
  let prev=a
  for(let i=1;i<=n;i++){
    const pt=position(i/n)
    bar(fixed,'#2a2242',prev,pt,.013,6)
    const [x,y,z]=pt
    const deep=i%4?.082:.165
    rod(fixed,iron,x,y-deep/2,z,.026,deep,8)
    const tint=[lamp,'#ffac80','#fff1b3','#ffbb8e'][i%4]
    ball(fixed,lit(tint),x,y-deep-.062,z,.059,.08,.059)
    if(litBulbs&&(i%2===0||n<10))bulbs.push(halo(g,tint,x,y-deep-.062,z+.032,.66,.64))
    prev=pt
  }
  batch(fixed)
  return bulbs
}

function waves(c,w,a,lettering=false){
  const ramp=c.createLinearGradient(0,0,w,a)
  ramp.addColorStop(0,'#403789');ramp.addColorStop(.45,'#a34d9f');ramp.addColorStop(1,'#28467b')
  c.fillStyle=ramp;c.fillRect(0,0,w,a)
  const r=dice(42)
  for(let i=0;i<140;i++)star(c,w*r.float(),a*r.float(),r.float()**4*10+1,r.pick(['#ffe496','#efabc8','#b4c4ff']))
  for(let i=0;i<14;i++){
    c.strokeStyle=['#fcb17a','#ff8da4','#a48fff','#73f1ed'][Math.floor(i/4)]
    c.lineWidth=3;c.beginPath()
    const y=a*(.63+i*.03)
    c.moveTo(0,y)
    c.bezierCurveTo(w*.25,y-a*.4,w*.4,y+a*.34,w*.54,y+a*.04)
    c.bezierCurveTo(w*.8,y-a*.32,w*.7,y-a*.15,w,y+a*.04);c.stroke()
  }
  if(lettering){
    words(c,'물결 여름축제',w*.5,a*.32,a*.236,'#fff0bc',w*.7)
  }else{
    // 큰 표제 뒤에서는 무대 이름을 되풀이하지 않고 물결과 별로 잇는다.
    const x=w*.5,y=a*.34
    const bloom=c.createRadialGradient(x,y,4,x,y,217)
    bloom.addColorStop(0,'rgba(255,211,120,.46)');bloom.addColorStop(1,'rgba(235,97,156,0)')
    c.fillStyle=bloom;c.fillRect(x-221,y-221,442,442)
    for(let j=0;j<3;j++){
      c.lineWidth=j===1?4:2
      c.strokeStyle=['#f6b6a0','#ffe8a4','#f7b6bd'][j]
      c.beginPath();c.arc(x,y,106+12*j,0,PI*2);c.stroke()
    }
    for(const s of [-1,1]){
      for(let k=0;k<15;k++){
        const height=6+47*(.65+.35*cos(2.91*k))*sin(PI*(k+.5)/15)
        c.fillStyle=k%2?'#f3a9b6':'#fecc88'
        c.fillRect(x+s*(154+19*k)-3.5,y-height,7,height*2)
      }
      star(c,x+s*457,y,21,'#ffefbd')
    }
    star(c,x,y,89,'#ffd680')
    star(c,x,y,46,'#fff3b3')
  }
}
function ending(c,w,a){
  c.fillStyle='#201733';c.fillRect(0,0,w,a)
  for(let j=0;j<6;j++)star(c,w*(.09+(j%2)*.82),a*(.17+Math.floor(j/2)*.32),j%3?9:17,'#ffbd6b')
  words(c,'오늘 무대를 함께 만든 사람들',w*.5,a*.21,a*.115,gold,w*.74)
  words(c,'다은   ·   진우   ·   하진',w*.5,a*.47,a*.17,milk,w*.77)
  words(c,'진행팀    무대팀    안내대    관객 여러분',w*.5,a*.735,a*.095,ice,w*.82)
}
function truss(g,x,y,z,len,rotate){
  const t=group(g,x,y,z)
  if(rotate)t.rotation.z=-PI/2
  const steps=Math.ceil(len/.37)
  for(const k of [-1,1]){
    rod(t,'#776487',k*.103,len/2,0,.025,len,8)
    rod(t,'#413857',k*.103,len/2,-.176,.024,len,8)
  }
  for(let i=0;i<steps;i++){
    const a=len*i/steps,b=len*(i+1)/steps
    for(const k of [-1,1])bar(t,'#9687a6',[k*.105,a,0],[-k*.105,b,0],.012,6)
  }
}
function beams(g){
  const rays=[]
  const grad=decal((c,w,a)=>{
    const ramp=c.createLinearGradient(0,0,0,a)
    ramp.addColorStop(0,'rgba(255,255,255,.68)');ramp.addColorStop(.25,'rgba(255,255,255,.26)');ramp.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=ramp;c.fillRect(0,0,w,a)
  },24,192).map
  // 직선형 광축의 중심을 밝게 두고 바깥 경계는 반투명하게 남긴다.
  const geo=new T.CylinderGeometry(.067,.59,3.78,16,1,true)
  geo.translate(0,-1.89,0)
  for(let i=0;i<6;i++){
    const tint=[ice,'#ffd27f','#e897ff','#75cfff','#ff91a2','#ffce94'][i]
    const pivot=group(g,(i-2.5)*1.17,3.636,.467)
    const housing=group(pivot)
    rod(housing,ink,0,.08,0,.128,.226,12)
    rod(housing,lit(tint),0,-.042,0,.11,.038,12)
    const m=new T.MeshBasicMaterial({color:tint,transparent:true,map:grad,depthWrite:false,blending:T.AdditiveBlending})
    const ray=mesh(pivot,geo,m,0,-.065,0)
    const bulb=halo(pivot,tint,0,-.121,.052,.914,.77)
    rays.push({pivot,ray,bulb})
  }
  return (t,blackout,quiet,cue)=>{
    const send=cue?.step.kind==='cue'
    const hit=cue?.hit?.ok?sin(PI*cue.hit.p):0
    for(const [i,r] of rays.entries()){
      const pair=Math.floor(i/2)
      const active=cue&&(!send||cue.step.lamp===pair)
      const bright=active&&(cue.inZone||cue.assisted||!send)
      const aim=Math.atan2((pair-1)*1.414-r.pivot.position.x,3.022)
      const sweep=.22*sin(t*.866+i*.88)+(.2*(2.5-i))
      r.pivot.rotation.z=active?aim+.057*sin(t*3.12+i):sweep
      r.pivot.rotation.x=active?.294+.041*cos(t+i):.19+.077*cos(t+i)
      r.ray.visible=!blackout
      r.ray.material.opacity=active?bright?.817+.13*hit:.534:cue?.183:quiet?.32:.53
      r.bulb.material.opacity=blackout?.12:bright?.92:cue&&!active?.28:.62+.1*sin(t*2.65+i)
    }
  }
}
function proscenium(g){
  const deck=group(g)
  box(deck,ink,0,h/2-.046,-1.28,7.643,h-.086,4.176)
  box(deck,'#786583',0,h-.042,-1.28,7.788,.084,4.289)
  for(let i=-14;i<=14;i++){
    box(deck,lit(i%2?ice:'#c0a6eb'),i*.252,h-.201,.829,.194,.065,.012)
  }
  box(deck,'#242038',0,2.464,-3.29,7.53,3.76,.221)
  for(const s of [-1,1]){
    truss(deck,s*3.564,0,.283,4.249,false)
    truss(deck,s*3.564,0,-2.9,4.249,false)
    const u=group(deck,s*3.564,4.205,.292)
    u.rotation.y=PI/2;truss(u,0,0,0,3.27,true)
    for(let j=0;j<4;j++){
      soft(deck,ink,s*3.076,1.004+j*.599,-.37,.532,.576,.519)
      disk(deck,iron,s*3.076,.96+j*.599,-.091,.191,.026)
      disk(deck,'#181428',s*3.076,.96+j*.599,-.072,.142,.028)
      disk(deck,'#615372',s*3.076,.96+j*.599,-.052,.069,.022)
    }
    for(let j=0;j<6;j++){
      const x=s*(2.53+j*.035)
      box(deck,lit([rose,gold,ice,berry,rose,'#ef91cd'][j]),x,2.134,-1.611+j*.269,.029,2.79,.028)
    }
    for(let j=0;j<3;j++){
      box(deck,'#564975',s*(4.063+j*.34),h*(.375-j*.125),0,.36,h*(.75-j*.25),1.43)
    }
  }
  truss(deck,-3.68,4.076,.295,7.367,true)
  box(deck,'#352853',0,4.376,-1.347,7.895,.189,3.97)
  box(deck,lit(rose),0,4.33,.647,7.907,.064,.04)
  box(deck,lit(gold),0,4.41,.649,7.907,.031,.039)
  for(let k=0;k<24;k++){
    const x=(k-11.5)*.308
    disk(deck,lit(k%3?lamp:rose),x,4.084,.353,.047,.072,10)
  }
  for(let i=-1;i<2;i++){
    const w=i?.068:.109
    arc(deck,lit(i?gold:milk),0,4.393,.687,.443+i*.103,w*.26)
  }
  emblem(deck,lit(gold),0,4.466,.714,.36)
  const screen=plane(g,decal(waves,1216,628),0,2.5,-3.161,6.23,3.36)
  const original=screen.material
  const title=decal((g,w,h)=>waves(g,w,h,true),1216,628)
  const names=plane(g,decal(ending,1216,550),0,2.592,-2.986,6.238,2.86)
  batch(deck)
  return {screen,names,original,title}
}

function drizzle(g){
  const r=dice(87),count=750,xyz=new Float32Array(count*6)
  const geo=new T.BufferGeometry()
  const attribute=new T.BufferAttribute(xyz,3)
  geo.setAttribute('position',attribute)
  const lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#d0edff',transparent:true,opacity:.72,depthWrite:false}))
  for(let i=0;i<count;i++){
    const j=i*6
    xyz[j]=r.float()*14-7
    xyz[j+2]=-5+r.float()*4.64
    xyz[j+3]=xyz[j]+.022
    xyz[j+5]=xyz[j+2]
  }
  lines.frustumCulled=false;g.add(lines)
  return (wet,t)=>{
    lines.visible=wet
    if(!wet)return
    for(let i=0;i<count;i++){
      const k=i*6,y=6-((i*12.357+t*(5.71+i%7*.32))%6)
      xyz[k+1]=y;xyz[k+4]=y-.153
    }
    attribute.needsUpdate=true
  }
}
export function fair(root){
  const horizon=backdrop(root)
  const base=group(root,fairX,0,fairZ)
  const {screen,names,original,title}=proscenium(base)
  const rays=beams(base)
  const cues=[-1,0,1].map(side=>{
    const x=side*1.654
    const lamp=group(base,x,3.176,-.812)
    const mount=group(lamp)
    for(const s of [-1,1])bar(mount,iron,[s*.119,.13,0],[s*.157,1.131,0],.018)
    soft(mount,ink,0,.208,-.001,.241,.061,.113,.021)
    disk(mount,ink,0,0,-.031,.219,.17)
    arc(mount,lit('#826697'),0,0,.051,.201,.013)
    batch(mount)
    const lens=disk(lamp,lit(gold),0,0,.064,.162,.044)
    const rim=arc(lamp,lit(milk),0,0,.089,.192,.012)
    const shine=halo(lamp,gold,0,0,.115,1.142)
    return {lamp,lens,rim,shine}
  })
  const players=band(base)
  players.root.position.set(0,h,-1.35)
  const shine=halo(base,'#fa9bff',-.82,2.725,-1.42,4.518,.24)
  const festoon=group(root)
  const bulbs=[
    ...stringLights(festoon,[-7.4,4.62,-2.37],[5.16,3.62,-2.54],1.067,19),
    ...stringLights(festoon,[2.824,3.382,-4.63],[5.402,3.52,1.826],1.187,12),
    ...stringLights(festoon,[-5.273,4.1,-4.377],[-3.263,2.647,.5],.902,8)
  ]
  const wetness=drizzle(root)
  const post=group(root,2.598,0,-.463)
  rod(post,iron,0,1.872,0,.076,3.742)
  for(const s of [-1,1]){
    const plate=group(post,0,1.788+.174*s,.16)
    plate.rotation.z=-s*.067
    soft(plate,s>0?violet:teal,0,0,0,1.049,.281,.078,.034)
    sign(plate,s>0?'대기실  →':'←  안내대',0,0,.045,.907,.221,milk)
  }
  batch(post)
  return function fairFrame(t,shot,wet,quiet,perform=true,cue=null,day=3){
    horizon.userData.day(wet?2:day)
    const blackout=shot==='credits'||shot==='yellow'
    festoon.visible=shot!=='credits'&&shot!=='river'
    screen.material=shot==='river'?title:original
    screen.visible=shot!=='credits'
    horizon.material.color.set(wet?'#cdd8f2':'#ffffff')
    screen.material.color.set(wet?'#705975':blackout?'#5f517a':'#ffffff')
    names.visible=shot==='credits'
    players.root.visible=!blackout&&!wet&&perform
    if(players.root.visible)players.play(t,!!cue||!quiet&&shot!=='drummer',shot==='drummer',true,!!cue&&quiet)
    shine.visible=!blackout&&!wet&&day!==0
    rays(t,blackout||wet,quiet,cue)
    for(const [i,{lamp,lens,rim,shine}] of cues.entries()){
      lamp.visible=cue?.step.kind==='cue'
      if(!lamp.visible)continue
      const on=cue.step.lamp===i,bright=cue.inZone||cue.assisted
      lens.material=lit(on?bright?ice:gold:'#615873')
      rim.visible=shine.visible=on
      shine.material.color.set(bright?ice:gold)
      shine.material.opacity=bright?.755:.232
      rim.scale.setScalar(bright?1.266:1)
    }
    for(const [k,b] of bulbs.entries())b.material.opacity=(wet?.25:.57)+.095*cos(t*1.87+k*2.48)
    wetness(wet,t)
  }
}
