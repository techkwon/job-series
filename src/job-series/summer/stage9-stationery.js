import {sculpt} from './minjae.js'
import {group,ease} from './kit.js'
import {batch} from './batch.js'
import {sin,cos,PI,ink,milk,iron,gold,lit,soft,bar,ball,disk} from './stage9-craft.js'

import {staffSleeve} from './stage9-handset.js'

// 종이에 닿는 펜촉과 도장 바닥은 그대로 둔다. 엄지와 검지가 손잡이의 서로 다른 쪽을 감싼다.
function handPose(stamping){
  const skin='#eaa776',warm='#efb07f',shade='#cd835d',end='#f1b282',nail='#ffcfab'
  return sculpt(stamping?'손잡이를 누르는 손':'펜을 잡은 손',({oval,sweep})=>{
    // 손등에서 중수골과 엄지 두덩을 거쳐 손목까지 폭과 깊이가 달라진다.
    const wrist=[[.296,-.181,.268],[.344,-.225,.273]]
    const back=stamping
      ?[[.117,-.029,.22],[.163,-.049,.245],[.207,-.087,.249],[.253,-.132,.255],...wrist]
      :[[.152,-.083,.179],[.183,-.11,.208],[.215,-.134,.231],[.25,-.155,.247],...wrist]
    sweep((t,a)=>cos(a)>.34?warm:t>.94?shade:skin,back,stamping?.107:.086,.062,[0,0,1],
      t=>.408+.61*sin(PI*(.025+t*.82))+.074*t,24,22)
    oval(skin,.215,-.146,.233,.088,.058,.049,-.47,18,10)
    const finger=(path,r,slope,thumb=false)=>{
      const tip=path.at(-1)
      const [x,y,z]=tip
      sweep((t,a)=>t>.76?end:cos(a)>.43?warm:skin,path,r,r*.91,[0,0,1],
        t=>1.04-.24*t+.064*cos(PI*4*t),20,12)
      oval(end,x,y,z,r*.873,r*.82,r*.804,slope,13,9)
      const ox=.011*cos(slope),oy=.011*sin(slope)
      const w=thumb?.023:.017,h=thumb?.016:.012
      oval('#dc8d69',x+ox,y+oy,z+r*.724,w+.002,h+.002,.004,slope,15,8)
      oval(nail,x+ox,y+oy,z+r*.788,w,h,.0041,slope,15,8)
      oval('#ffdfbc',x+ox*.44,y+oy*.44,z+r*.884,w*.465,h*.636,.0022,slope,11,6)
      const middle=path[path.length-3]
      const [mx,my,mz]=middle
      const nx=-sin(slope)*r*.415,ny=cos(slope)*r*.415
      for(const e of [0,.006]){
        const cx=mx+cos(slope)*e,cy=my+sin(slope)*e
        sweep('#c47e58',[[cx-nx,cy-ny,mz+r*.762],[cx,cy,mz+r*.858],[cx+nx,cy+ny,mz+r*.762]],
          .0015,.0011,[0,0,1],true,6,5)
      }
    }
    if(stamping){
      // 검지와 중지는 붉은 손잡이의 위와 뒤를, 엄지는 가까운 쪽을 잡아 윗면 표식을 남긴다.
      finger([[.177,-.033,.235],[.137,.023,.244],[.078,.081,.242],[.008,.107,.232],[-.06,.085,.221],[-.094,.049,.211],[-.105,.008,.193]],.031,1.182)
      finger([[.18,-.044,.22],[.136,.012,.185],[.084,.043,.152],[.003,.087,.134],[-.065,.052,.125],[-.095,.006,.131],[-.093,-.045,.159]],.028,.977)
      finger([[.198,-.09,.212],[.151,-.096,.17],[.101,-.081,.138],[.067,-.046,.125],[.074,-.007,.117]],.026,-1.364)
      finger([[.241,-.12,.219],[.183,-.143,.167],[.144,-.117,.141],[.122,-.089,.126],[.13,-.066,.122]],.022,-1.241)
      finger([[.237,-.126,.263],[.18,-.138,.256],[.122,-.13,.239],[.079,-.108,.227],[.038,-.102,.217],[-.008,-.106,.205]],.039,.195,true)
    }else{
      // 펜은 검지와 엄지의 지문 쪽으로 눌러 중지 위에 받친다.
      finger([[.221,-.098,.22],[.208,-.018,.219],[.161,.033,.208],[.117,.05,.193],[.085,.037,.173],[.066,.01,.146]],.029,1.044)
      finger([[.209,-.113,.198],[.173,-.068,.161],[.134,-.03,.136],[.118,-.011,.109],[.092,-.018,.077]],.026,.405)
      finger([[.20,-.122,.2],[.164,-.091,.142],[.13,-.077,.112],[.119,-.109,.086],[.151,-.139,.1]],.024,-.527)
      finger([[.236,-.13,.215],[.185,-.148,.151],[.17,-.143,.112],[.181,-.167,.093],[.203,-.179,.109]],.021,-.471)
      finger([[.242,-.14,.25],[.174,-.133,.232],[.138,-.101,.201],[.093,-.068,.165],[.072,-.054,.138]],.033,-.537,true)
    }
  })
}
function sealHandle(seal){
  disk(seal,'#673f41',0,0,.078,.071,.006,24)
  disk(seal,ink,0,0,.118,.059,.106,22)
  ball(seal,'#774446',0,0,.195,.087,.084,.074)
  disk(seal,lit(gold),0,0,.267,.037,.01,18)
  seal.add(handPose(true))
}
function sleeve(rig){
  const arm=staffSleeve(rig,gold)
  arm.position.set(.335,-.215,.273)
  arm.scale.set(.842,.865,.86)
  arm.rotation.set(-.16,0,.912,'ZXY')
}

// 손가락, 손잡이, 손목은 용지 위에서 한 덩어리로 움직인다.
export function stampGrip(stamp){
  const grip=group(stamp)
  grip.name='정정 도장 쥔 손'
  sealHandle(grip)
  sleeve(grip)
  return batch(grip)
}
export function stationery(root){
  const rig=group(root)
  const pen=group(rig)
  const nib=[0,0,0],grip=[.12,-.016,.175],tip=[.436,-.062,.635]
  bar(pen,iron,nib,[.028,-.004,.039],.008,10)
  bar(pen,'#a8263f',[.025,-.003,.034],tip,.025,14)
  bar(pen,milk,[.044,-.006,.063],[.092,-.012,.127],.027,14)
  bar(pen,'#452547',grip,[.232,-.032,.337],.027,14)
  bar(pen,gold,[.314,-.046,.456],[.341,-.05,.495],.027,14)
  ball(pen,'#96233e',tip[0],tip[1],tip[2],.026)
  pen.add(handPose(false))
  batch(pen)
  const seal=group(rig)
  soft(seal,'#18605e',0,0,.021,.337,.158,.038,.012)
  soft(seal,'#d99456',0,0,.055,.348,.177,.04,.013)
  sealHandle(seal)
  batch(seal)
  sleeve(rig)
  rig.visible=false
  return (f,documents)=>{
    const stamping=f.step.kind==='stamp',striking=f.step.kind==='strike'
    const active=f.held||f.hit?.id
    const index=active?f.actions.findIndex(a=>a.id===active):-1
    rig.visible=(stamping||striking)&&index>=0
    if(!rig.visible)return
    pen.visible=striking;seal.visible=stamping
    const page=documents[index].page,a=page.rotation.z
    const p=f.hit?.p??0
    const amount=f.hit?.ok?1:Math.min(1,f.meter)
    const x=stamping?.138:-.363+cos(.514)*.822*amount
    const y=stamping?-.338:.193-sin(.514)*.822*amount
    const lift=f.reduced?0:stamping?(f.hit?.ok?.161*(1-sin(PI*p)):.113):.13*ease(p,.1,.9)
    rig.position.set(page.position.x+cos(a)*x-sin(a)*y,page.position.y+cos(a)*y+sin(a)*x,page.position.z+(stamping?.072:.053)+lift)
    rig.rotation.z=stamping?a+.126:a+.044*sin(PI*amount)
  }
}
