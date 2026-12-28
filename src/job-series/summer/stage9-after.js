import * as T from './vendor/three.module.js'
import {group,box,mesh,plane,words,star,decal,view,ease,mix} from './kit.js'
import {batch} from './batch.js'
import {actor} from './actors.js'
import {makeMinjae} from './minjae.js'
import {PI,sin,cos,ink,iron,ice,milk,gold,rose,berry,lit,soft,rod,disk,ball,emblem,shade,halo,sign} from './stage9-craft.js'
import {band} from './stage9-band.js'
import {stringLights} from './stage9-fair.js'

const mint='#307c73',peach='#eb9360'
function littleMart(parent){
  const buildings=group(parent)
  const night=decal((c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#13143f');sky.addColorStop(.46,'#594784');sky.addColorStop(.78,'#9c6682');sky.addColorStop(1,'#40416b')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    for(let i=0;i<300;i++)star(c,w*(.5+.48*cos(i*431.87)),h*(.31+.3*sin(i*11.128)),.9+1.4*cos(i*2.43)**2,'#fff1b3')
  },1024,512)
  plane(buildings,night,0,4,-11,50,24)
  box(buildings,'#58506b',0,-.061,0,60,.121,60)
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const x=s*(4.43+j*2.456),height=4.431+(j%4)*1.52
      box(buildings,j%2?'#3c3952':'#55425e',x,height/2,-3.76,2.22,height,2.452)
      for(let k=0;k<3;k++)for(let i=0;i<4+(j%4);i++){
        const color=(i+j+k)%3===0?lit('#f4bc84'):iron
        box(buildings,color,x+(k-1)*.582,i*.839+.65,-2.481,.385,.425,.029)
      }
    }
  }
  box(buildings,'#87749c',0,.056,.126,49,.106,3.208)
  box(buildings,'#e8b99c',0,.007,2.083,51,.009,.043)
  box(buildings,'#453d59',0,.008,4.398,51,.012,4.182)
  for(let i=-13;i<=13;i++){
    box(buildings,'#6d627d',i*.91,.118,1.278,.016,.009,.921)
    box(buildings,lit('#dda975'),i*1.73,.016,4.463,.821,.008,.066)
  }
  for(let j=0;j<6;j++)box(buildings,'#c6b7bd',-3.31,.021,2.54+j*.623,1.826,.011,.304)
  for(const side of [-1,1]){
    rod(buildings,iron,3.253*side,1.21,1.397,.044,2.18)
    ball(buildings,lit('#fff1a0'),3.253*side,2.37,1.397,.169,.212,.169)
    halo(parent,gold,3.253*side,2.37,1.477,1.41,.618)
    soft(buildings,mint,side*2.56,.196,1.379,.97,.208,.439)
    for(let i=0;i<5;i++){
      ball(buildings,'#397c67',side*2.56+(i-2)*.177,.346,1.35,.142,.161,.122)
      ball(buildings,i%2?rose:gold,side*2.56+(i-2)*.177,.452,1.412,.065)
    }
  }
  box(buildings,'#d9ba97',0,1.617,-.133,6.961,3.23,2.034)
  box(buildings,mint,0,2.736,.917,6.974,.645,.241)
  box(buildings,lit('#f69e71'),0,2.45,1.05,6.97,.063,.022)
  box(buildings,lit(ice),0,3.016,1.05,6.97,.038,.023)
  sign(buildings,'우리동네 마트',0,2.757,1.049,3.012,.467,milk)
  for(const s of [-1,1])emblem(buildings,lit(gold),s*1.727,2.735,1.03,.139)
  box(buildings,lit('#ffe4a8'),0,1.269,.929,6.287,2.142,.046)
  for(let j=0;j<2;j++){
    const x=j?1.786:-1.786
    for(let n=0;n<3;n++){
      box(buildings,mint,x,.437+.347*n,.984,1.92,.04,.036)
      for(let k=0;k<6;k++)box(buildings,[rose,peach,mint,berry][(j+n+k)%4],x+(k-2.5)*.286,.594+.347*n,.972,.222,.25,.021)
    }
  }
  for(const x of [-3.18,-1.81,-.719,0,.719,1.81,3.18])box(buildings,'#406364',x,1.211,1.039,.061,2.355,.029)
  for(const x of [-.116,.116])rod(buildings,mint,x,1.077,1.093,.026,.43)
  for(const x of [-1.335,.964]){
    box(buildings,lit('#fff7d9'),x,1.801,1.091,.022,.512,.016).rotation.z=-.489
    box(buildings,lit('#fff7d9'),x+.107,1.864,1.091,.033,.369,.016).rotation.z=-.489
  }
  const stand=group(buildings,-1.167,.5,1.425)
  stand.rotation.set(-.176,.213,.012)
  soft(stand,mint,0,0,0,.653,.779,.081)
  soft(stand,lit('#fff7d6'),0,0,.04,.608,.722,.021)
  sign(stand,'뜨끈한',0,.159,.061,.451,.186,mint)
  sign(stand,'컵라면',0,-.031,.061,.541,.194,'#b65032')
  emblem(stand,gold,0,-.233,.071,.078)
  for(let k=-3;k<=3;k++)box(buildings,lit(milk),k*.83,2.109,.976,.714,.037,.026)
  const street=group(parent)
  const glows=stringLights(street,[-6.42,4.97,9.2],[2.842,4.17,2.486],.592,19)
  rod(street,iron,2.842,2.098,2.486,.049,4.2)
  stringLights(street,[2.842,4.17,2.486],[5.3,4.716,-2.714],.784,9)
  for(const s of [-1,1]){
    const t=group(street,s*3.7,.089,1.183)
    rod(t,'#855e67',0,.976,0,.089,1.852)
    for(let k=0;k<5;k++)ball(t,k%2?'#386078':'#4f8182',.407*cos(k*2),1.652+.425*sin(k*2),.226*sin(k),.613,.69,.64)
  }
  batch(buildings)
  return f=>{
    const p=ease(f.shotTime),v=p*.742+.258
    const x=mix(-6.42,2.842,v)
    const y=mix(4.97,4.17,v)-4*.592*v*(1-v)
    const z=mix(9.2,2.486,v)
    for(const [k,bulb] of glows.entries())bulb.material.opacity=.48+.18*cos(f.t*3+k)
    view(f.camera,f.aspect,[x-.487-1.327*p,y+.467-1.483*p,z+1.862+1.079*p],
      [mix(x+1.213,0,ease(p,0,.74)),mix(y-.467,1.908,p),mix(z-.822,.483,p)],43,1.647+3.019*p,.015)
  }
}

function ramen(g){
  const p=group(g)
  const wrapper=decal((c,w,h)=>{
    c.fillStyle='#e26442';c.fillRect(0,0,w,h)
    for(let n=0;n<4;n++){
      const x=(n+.5)*w/4
      c.fillStyle='#fcd572';c.beginPath();c.ellipse(x,h*.473,w*.106,h*.327,-.137,0,PI*2);c.fill()
      words(c,'컵라면',x,h*.482,h*.291,'#822e29',w*.165)
      words(c,'얼큰한 맛',x,h*.872,h*.113,'#ffefb4',w*.17)
    }
  },768,192)
  mesh(p,new T.CylinderGeometry(.079,.057,.154,36),wrapper,0,.078,0)
  rod(p,milk,0,.007,0,.059,.012,32)
  rod(p,'#fff5d9',0,.154,0,.083,.009,32)
  const top=decal((c,w,h)=>{
    c.fillStyle='#db5537';c.beginPath();c.arc(w/2,h/2,w*.49,0,2*PI);c.fill()
    c.fillStyle='#ffd97f';c.beginPath();c.ellipse(w/2,h*.488,w*.408,h*.28,-.168,0,2*PI);c.fill()
    words(c,'컵라면',w/2,h*.475,h*.182,'#a73018',w*.73)
    words(c,'얼큰한 맛',w/2,h*.678,h*.068,'#692827',w*.416)
    for(let k=0;k<4;k++)star(c,112+k*97,139,14,milk)
  },512,512)
  plane(p,top,0,.159,0,.162,.162).rotation.x=-PI/2
  box(p,'#e97336',.059,.158,.052,.035,.002,.031).rotation.y=.579
  return p
}
function cashier(parent){
  const shop=group(parent)
  const counter='#cc8f66',apricot='#f1ca99',floor='#bf8b77'
  box(shop,'#f2d9b0',0,3,-1.537,9.27,6.343,.103)
  box(shop,'#dbb797',0,3.003,-.479,9.438,.14,5.803).castShadow=false
  for(const s of [-1,1])soft(shop,lit('#fff8ca'),1.11*s,2.921,-.293,1.528,.07,.222)
  box(shop,floor,0,-.05,0,9,.1,6)
  for(let j=-6;j<=6;j++){
    box(shop,'#9c685e',.487*j,.001,0,.008,.002,4.396)
    box(shop,'#9c685e',0,.001,.487*j,6.098,.002,.008)
  }
  box(shop,mint,0,2.311,-1.463,9,.59,.041)
  box(shop,lit(peach),0,2.052,-1.428,9,.064,.046)
  sign(shop,'우리동네 마트',-.835,2.334,-1.416,1.772,.327,milk)
  for(const x of [-1.85,1.722,0]){
    const rack=group(shop,x,0,-1.313)
    box(rack,'#ad6959',0,1,-.105,1.523,2,.181)
    for(let k=0;k<5;k++){
      const y=.362+k*.323
      box(rack,apricot,0,y,.118,1.537,.046,.423)
      for(let i=0;i<8;i++){
        const c=[rose,gold,'#fce7a1','#7cbad7',mint,'#d57d58'][(k+Math.floor(i/3))%6]
        const q=(i-3.5)*.18
        if(k%2){
          soft(rack,c,q,y+.152,.199,.144,.229,.112,.016)
          box(rack,milk,q,y+.189,.263,.126,.04,.009)
        }else{
          rod(rack,c,q,y+.13,.18,.062,.236,10)
          rod(rack,milk,q,y+.272,.18,.031,.044,10)
          rod(rack,'#ffe5bf',q,y+.116,.18,.063,.074,10)
        }
      }
    }
  }
  box(shop,mint,-.219,.441,.079,2.181,.882,.557)
  soft(shop,counter,-.221,.888,.085,2.198,.086,.609,.026)
  soft(shop,'#ffdda1',-.222,.926,.085,2.174,.014,.594,.005)
  box(shop,'#44646d',-.884,1.029,.098,.378,.196,.232)
  soft(shop,'#2c4052',-.884,1.262,.102,.48,.275,.073)
  soft(shop,lit('#4c767b'),-.884,1.262,.139,.418,.223,.009)
  sign(shop,'계산대  01',-.884,1.265,.15,.349,.101,milk)
  soft(shop,iron,-.35,.951,.143,.202,.043,.229)
  box(shop,lit(rose),-.35,.976,.143,.174,.009,.012)
  const pot=group(shop,.546,.962,.153)
  rod(pot,'#ba805c',0,.051,0,.075,.143,16,1.26)
  for(let j=0;j<8;j++){
    const q=j*2.82
    ball(pot,'#578c6c',.057*cos(q),.195+.086*sin(q*2),.046*sin(q),.038,.099,.038).rotation.z=.647*cos(q)
  }
  batch(shop)
  const min=makeMinjae('apron'),jin=actor('jinwoo')
  parent.add(min.root,jin.root)
  min.root.position.set(-.378,0,-.327);min.root.rotation.y=.537
  jin.root.position.set(.509,0,.429);jin.root.rotation.y=-1.219
  const cup=ramen(parent)
  const steam=shade(parent,.034,.937,.302,.261,.23,.59)
  const left=[-.234,1.091,.383]
  return f=>{
    const t=f.t,p=ease(f.shotTime),answer=f.shot==='answer',close=f.shot==='lid'
    const take=answer||close?1:ease(f.shotTime,.085,.647)
    const lift=answer?ease(f.shotTime,.1,.9):0
    const tap=close?(1+cos(t*11.8))*.5:0
    const y=.936+.207*(1-take),x=.056+.113*(1-take),z=.244+.119*(1-take)
    cup.position.set(x,y,z);steam.position.set(x,.936,z)
    steam.material.opacity=.275+.395*take
    min.animate(t,{smile:.79,talk:answer?.92:.012,yaw:.239,pitch:answer?.015:.116,
      right:[.257+.111*lift,1.024+.165*lift,close?.122:.384],left:[-.163,1.008,close?.172:.429]})
    const pt=jin.root.worldToLocal(new T.Vector3(x+.061,y+.06,z+.019))
    if(!close)pt.toArray(left)
    else{
      const hit=jin.root.worldToLocal(new T.Vector3(x+.046,y+.207+.045*tap,z-.019))
      hit.toArray(left)
    }
    jin.animate(t,{smile:answer?.92:.64,talk:!answer&&!close?.81:0,nod:answer?.42:.13,
      yaw:.089,pitch:close?.44:.063,left,right:[.269,.81,.131]})
    if(close){
      view(f.camera,f.aspect,[.097+.063*p,1.533,.576-.107*p],[x,1.083,z],35,.336,.031)
    }else if(answer){
      view(f.camera,f.aspect,[-.065+.155*p,1.471,1.656-.209*p],[-.331,1.418,-.203],34,.883,.015)
    }else{
      view(f.camera,f.aspect,[-.238+.165*p,1.501,2.78-.471*p],[.054,1.246,-.061],35,1.845,.036)
    }
  }
}

function practice(parent,kind){
  const room=group(parent)
  const studio=kind==='studio',tint=studio?'#583d76':kind==='electric'?'#414170':'#7b544f'
  const panel=studio?'#855f8c':'#ae795e'
  box(room,'#c78456',0,-.062,0,19,.12,12)
  box(room,tint,0,3,-1.726,18,8.14,.163)
  box(room,'#3a2f4a',0,3.573,.421,13,.067,9).castShadow=false
  for(let i=-3;i<=3;i++){
    box(room,iron,i*.936,3.526,.31,.053,.094,6.34).castShadow=false
    rod(room,lit('#fba972'),i*.936,3.419,-.812,.091,.058)
  }
  for(let j=0;j<20;j++)box(room,panel,j*.324-3.09,.898,-1.62,.045,2.114,.021)
  const wall=group(room)
  soft(wall,ink,0,1.716,-1.511,2.18,1.277,.143,.052)
  soft(wall,lit('#514884'),0,1.724,-1.437,2.039,1.108,.015,.007)
  for(let k=0;k<21;k++){
    const j=1+cos(k*2.36)
    box(wall,lit(k%3?rose:ice),(k-10)*.087,1.508,-1.415,.044,.084+.133*j,.017)
  }
  sign(wall,studio?'물결 합주실':kind==='electric'?'우리 집 라이브':'첫 합주',0,1.962,-1.407,1.7,.284,milk)
  for(const s of [-1,1]){
    const tall=group(room,1.87*s,0,-.993)
    soft(tall,'#312841',0,.582,0,.665,1.127,.486,.055)
    for(let j=0;j<2;j++){
      disk(tall,'#544765',0,.341+j*.501,.261,.226,.041)
      disk(tall,'#221936',0,.341+j*.501,.297,.181,.042)
      disk(tall,berry,0,.341+j*.501,.324,.059,.039)
    }
    for(let j=0;j<6;j++){
      const shade=studio?'#3d2f57':'#4b3860'
      soft(tall,shade,s*(.634+.327*(j%3)),1.426+.607*Math.floor(j/3),-.432,.295,.529,.155)
    }
    const stand=group(room,s*2.315,0,.139)
    rod(stand,iron,0,.826,0,.028,1.652)
    rod(stand,ink,0,.038,0,.223,.072)
    rod(stand,lit('#fbc483'),0,1.654,0,.267,.404,24,.64)
    halo(parent,'#ffbb7e',s*2.315,1.533,.36,1.017,.52)
    for(let i=0;i<4;i++)box(room,'#ab6c50',i*.524*s+.22*s,.001,.487,.016,.008,5.514)
  }
  soft(room,'#6f405a',0,.004,.463,4.719,.013,2.422,.006)
  box(room,'#cf826c',0,.013,1.554,4.551,.004,.033)
  batch(room)
  stringLights(parent,[-2.95,2.841,-1.168],[2.968,2.902,-1.204],.471,17)
  const players=band(parent,'jinwoo',kind)
  return f=>{
    const p=ease(f.shotTime)
    const groupShot=f.shot==='ensemble'
    players.play(f.t,groupShot,false)
    if(groupShot){
      view(f.camera,f.aspect,[.277-.537*p,1.413+.195*p,4.167+.959*p],[0,1.055,.366],41,4.267,.041)
    }else{
      view(f.camera,f.aspect,[.756-.641*p,1.381+.177*p,2.091+.447*p],[0,.996,.297],39,kind==='pad'?1.018:1.552,.059)
    }
  }
}

export function makeAfter(g){
  const groups=new Map()
  return f=>{
    const final=f.shot==='ensemble'?['pad','studio','electric'][f.prize]||'pad':f.shot
    const id=['checkout','answer','lid'].includes(final)?'mart':final
    if(!groups.has(id)){
      const root=group(g)
      const play=id==='mart'?cashier(root):id==='wire'?littleMart(root):practice(root,id)
      groups.set(id,{root,play})
    }
    for(const [key,state] of groups)state.root.visible=key===id
    groups.get(id).play(f)
  }
}
