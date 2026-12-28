import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {group,box,plane,words,decal,ease} from './kit.js'
import {actor} from './actors.js'
import {batch} from './batch.js'
import {lens} from './stage7-world.js'
import {brass,peach,mint,cream,ink,pi,soft,orb,rod,ring,halo,shadow,unlit,bucket,ticket,moon,kernel} from './stage7-craft.js'

const {sin,cos}=Math
// 소품과 함께 손을 회전하고 손바닥의 중심을 팔의 역운동학 목표로 쓴다.
function hold(prop,hand,cup){
  const skin='#eaa980',tip='#f5b78c',nail='#ffd4ab'
  hand.children[0].visible=false
  const grip=sculpt(cup?'통 받치는 손':'표를 집은 손',({oval,sweep})=>{
    if(cup){
      oval(skin,-.131,.07,.006,.029,.047,.052,-.05)
      sweep(skin,[[-.13,.087,0],[-.112,.106,-.044],[-.082,.121,-.08]],.014,.013,[0,1,0])
      for(let i=0;i<4;i++){
        const x=-.051-.006*i-.009*Math.abs(i-1),y=.103-i*.019
        const z=Math.sqrt((.102+.16*y)**2-x*x)
        sweep(skin,[[-.134,y,.018],[-.112,y+.002,.056],[-.091,y+.003,z*.83],[x,y+.007,z]],.0102,.011,[0,1,0],t=>1.12-.22*t)
        oval(tip,x,y+.007,z,.01,.0093,.009,0,10,6)
        oval(nail,x-.004,y+.007,z+.007,.0078,.0053,.003,.18,9,5)
      }
    }else{
      oval(skin,.145,-.039,-.025,.035,.046,.044,.22)
      for(let i=0;i<4;i++){
        const x=.075+.012*i,y=.013-.019*i
        sweep(skin,[[.153,y-.023,-.022],[.128,y-.006,-.014],[x,y,-.011]],.0107,.01)
        oval(tip,x,y,-.011,.009,.009,.009,0,9,5)
      }
      sweep(skin,[[.154,-.053,-.017],[.138,-.049,.013],[.115,-.045,.016],[.098,-.042,.013]],.014,.014,[0,0,1],t=>1.27-.42*t)
      oval(tip,.098,-.042,.013,.013,.012,.012,-.22,12,7)
      oval(nail,.101,-.042,.024,.008,.006,.002,-.22,10,6)
    }
  })
  grip.scale.setScalar(1/prop.scale.x)
  prop.add(grip)
  const palm=cup?[-.128,.071,.008]:[.146,-.044,-.018]
  const target=new T.Vector3(),coords=[]
  return ()=>target.fromArray(palm).applyQuaternion(prop.quaternion).add(prop.position).toArray(coords)
}
export function front(scene){
  const root=group(scene)
  const jin=actor('jinwoo','cinema')
  root.add(jin.root)
  shadow(root,0,.023,0,.79,.53)
  const popcorn=bucket(jin.root,-.169,1,.36,1.04)
  const stub=ticket(jin.root,.27,1.25,.36,.56)
  stub.bend()
  const left=hold(popcorn.root,jin.handL,true),right=hold(stub.root,jin.handR,false)
  stub.update({date:'7월 11일',slot:2,room:3,movie:'밤의 정류장'})
  const kernels=Array.from({length:4},(_,i)=>kernel(jin.root,i%2?'#ffdc87':'#fff0ba',0,0,0,.018))
  // 복고풍 천장 아래에 전구가 달린 영화 릴을 낮게 두어 제목 자리까지 은은하게 밝힌다.
  const decor=group(root),reels=group(root)
  for(const [x,y,z] of [[-1.5,1.18,-.7],[1.44,1.24,-.75]]){
    const reel=group(reels,x*.66,y+.12,z)
    reel.rotation.set(.08,Math.sign(x)*-.44,.16)
    reel.scale.setScalar(.72)
    rod(reel,ink,0,0,0,.546,.162).rotation.x=pi/2
    ring(reel,brass,0,0,.078,.53,.014,48)
    ring(reel,unlit('#ffc079'),0,0,.078,.493,.014,48)
    for(let j=0;j<36;j++){
      const a=j*pi/18
      orb(reel,unlit('#ffda91'),.455*sin(a),.455*cos(a),.09,.02,.02,.012,7)
    }
    const crescent=decal((g,w,h)=>{
      moon(g,w*.5,h*.404,w*.24,peach)
      words(g,'달빛극장',w*.5,h*.78,w*.161,cream,w*.9)
    },512,512)
    plane(reel,crescent,0,0,.094,.71,.71)
    halo(reel,'#ffb470',0,0,.103,1.96,1.96,.2)
    box(reel,brass,0,-.544,-.038,.122,1.2,.084)
    soft(reel,ink,0,-1.085,-.05,.835,.18,.38,.075)
  }
  for(const s of [-1,1]){
    const x=s*.96
    for(let j=0;j<9;j++){
      const y=.8+j*.161
      orb(decor,j%3===0?unlit(mint):unlit(cream),x,y,-1.652,.045,.045,.035,8)
      halo(decor,'#ff9e6b',x,y,-1.61,.254,.254,.54)
    }
    rod(decor,brass,x,1.45,-1.694,.027,1.43)
  }
  batch(decor);batch(reels)
  function tick(f){
    const portrait=f.aspect<=1.15,title=f.mode==='title'||f.mode==='report'
    const p=title?1:ease(f.shotTime)
    const t=f.reduced?.37:f.t
    const dx=(f.reduced?0:f.pointer?.x||0)*.08
    const dy=(f.reduced?0:f.pointer?.y||0)*.025
    const sway=sin(t*2.76),offer=p*(.5-.5*cos(t*2.1))
    const ax=-.168+.012*cos(t*1.67),ay=1.202+.012*sway
    const bx=.201+.011*sin(t*2.68),by=1.226+.086*p+.044*offer
    popcorn.root.position.set(ax,ay-.079,.317+.018*sway)
    popcorn.root.rotation.set(.115,.031,.107+.028*cos(t*1.2))
    stub.root.position.set(bx,by,.291+.091*offer)
    stub.root.rotation.set(-.155+.098*sway,-.235+.072*sway,.227+.092*offer)
    jin.root.rotation.y=-.045+.037*sin(t*.86)
    jin.animate(t,{smile:.85+.143*offer,talk:title?.08+.14*offer:.36+.26*sin(t*11),
      yaw:.119-.092*offer+dx,pitch:.044-.087*offer+dy,gaze:dx*2+.32*(1-offer),
      left:left(),right:right()})
    decor.visible=title
    reels.visible=!title
    for(const [i,k] of kernels.entries()){
      const a=(t*.49+i*.134)%1,arc=sin(pi*a/.34)
      k.visible=!f.reduced&&a<.34
      if(!k.visible)continue
      k.position.set(ax-.028+.082*sin(i*3.51)+a*.086,ay+.165+arc*(.082+.019*i),.325+.032*cos(i*4.5))
      k.rotation.set(16*a,6*a+2*i,8*a)
    }
    const height=title?portrait?2.12:1.12:1.31-.16*p
    const top=portrait?(title?.129+.087*ease(f.aspect,.46,.62):.097):title?.02:.073
    const side=title&&!portrait?-.15-.03*ease(f.aspect,1.19,1.54):0
    lens(f,[0,1.437,0],portrait?1.074:title?1.66:1.22,height,.046+.016*cos(t*.79)+dy,.013+.015*sin(t*.444)+dx*.53,top,side)
    return []
  }
  return {root,tick}
}
