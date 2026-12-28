import * as T from './vendor/three.module.js'
import {box,group} from './kit.js'
import {sculpt} from './minjae.js'
import {rail,rod,orb,writing,footprint,teal,milk,red} from './stage10-food.js'
import {batch} from './batch.js'
import {forearm,faceArm} from './stage10-sleeve.js'

const {cos,sin,PI}=Math
const seal='#f3aa43',pale='#ffce67',deep='#c77936'

export const wipeWave=p=>sin(p*PI*2.986-1.551)
export const wipeDepth=p=>-.186+.395*p

// 손목이 돌아가는 방향을 천, 손, 부스러기 판정에서 하나로 맞춘다.
export function clothPose(p){
  const x=wipeWave(p)*.411,z=wipeDepth(p)
  const turn=Math.atan2(.5-.68*x,.79-.906*z)+.039*sin(p*5*PI)
  return {x,z,turn}
}

// 화면을 다시 그릴 때는 타이밍만 조회한다. 닦기 동작을 취소해도 같은 경로로 돌아간다.
export function crumbTrail(count){
  const path=Array.from({length:361},(_,i)=>clothPose(i/360))
  return Array.from({length:count},(_,i)=>{
    const at=.074+.86*i/Math.max(1,count-1)
    const a=clothPose(at),dx=.07*sin(i*4.629),dz=.042*cos(i*1.037)
    const x=a.x+dx*cos(a.turn)+dz*sin(a.turn),z=a.z-dx*sin(a.turn)+dz*cos(a.turn)
    const touch=path.findIndex(b=>{
      const u=x-b.x,v=z-b.z
      return Math.abs(u*cos(b.turn)-v*sin(b.turn))<=.11&&Math.abs(u*sin(b.turn)+v*cos(b.turn))<=.061
    })
    return {x,z,contact:touch/360,yaw:i*2.17,
      w:.0125+.0035*(i*7%5)/4,h:.0085+.003*(i*3%4)/3}
  })
}

// 행주 표면을 0으로 보고 네 손가락 끝의 납작한 부분이 같은 면에 닿게 한다.
export function wipingGrip(root){
  const palm=group(root)
  const rubber=sculpt('청소 장갑 · 손등과 손마디',({sweep,oval})=>{
    oval(seal,0,.026,.024,.061,.025,.059,-.048,22,14)
    oval(seal,-.021,.022,.03,.041,.021,.048,-.13,16,12)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.027,y=i===3?.0113:.0126
      const tip=[-.073,-.084,-.074,-.058][i]
      const outward=x*1.16
      const line=[[x,.026,.025],[x,.025,-.011],[x*1.08,.019,tip*.62],[outward,y,tip]]
      sweep((_t,a)=>cos(a)>.27?pale:seal,line,y*1.118,y*.953,[0,1,0],
        t=>1.16-.26*t+.045*cos(6*PI*t),15,11)
      oval(seal,outward,y,tip,y*.962,y,.016,.035,13,9)
      for(const at of [.52,.67]){
        const z=tip*at,h=.033-(at-.52)*.019
        sweep(deep,[[x*1.1-.0085,h-.004,z],[x*1.1,h,z+.003],[x*1.1+.0085,h-.004,z]],
          .0011,.0011,[0,1,0],true,6,5)
      }
      sweep('#e99740',[[x,.047,.031],[x,.046,.011],[x,.04,-.015]],.0018,.0014,[1,0,0],true,8,6)
    }
    sweep(seal,[[-.022,.027,.051],[-.052,.021,.03],[-.073,.016,.009],[-.083,.013,-.019]],
      .016,.015,[0,1,0],t=>1.32-.55*t,16,12)
    oval(pale,-.083,.013,-.019,.014,.013,.017,0,12,9)
    for(let i=0;i<3;i++)sweep(i===1?deep:pale,[[-.04,.039,.041+i*.005],[0,.05,.046+i*.003],[.036,.041,.044+i*.004]],.0018,.0013,[0,1,0],true,10,6)
    oval(seal,.001,.036,.068,.046,.029,.044,-.037,18,10)
  })
  palm.add(rubber)
  const arm=sculpt('서윤의 청소 장갑과 소맷단',({shell})=>{
    // 팔뚝의 중심선은 바깥으로 살짝 굽히고 주름과 소매를 실제 손에 연결한다.
    shell((_i,a)=>cos(a)>.43?pale:seal,[
      [-.026,.034,.027,0],[-.01,.039,.03],[.032,.042,.036],
      [.083,.047,.04,.003,.002],[.126,.049,.045,.005,.006],
      [.15,.05,.045,.005,.006],[.174,.048,.045,.006,.007]
    ],24)
    for(let i=0;i<3;i++){
      const y=.105+.022*i
      shell(i===1?'#f7c36a':'#d88c36',[[y,.05,.045,.004,.006],[y+.008,.052,.047,.004,.006],[y+.013,.05,.045,.004,.006]],22)
    }
  })
  const sleeve=forearm(1)
  sleeve.position.set(.006,.164,.006)
  arm.add(sleeve)
  root.add(arm)
  const elbow=new T.Vector3(),along=new T.Vector3()
  palm.rotation.order='YXZ'
  return ({x,z,turn},y)=>{
    elbow.set(.5+.32*x,.188,.79+.094*z)
    palm.position.set(x,y,z)
    palm.rotation.y=turn
    arm.position.set(0,.037,.067).applyQuaternion(palm.quaternion).add(palm.position)
    along.subVectors(elbow,arm.position)
    faceArm(arm,along)
  }
}

// 사용한 도구와 조리용 도구를 분리한다. 파란 행주는 청소 구역 안에서만 쓴다.
export function supplyRail(parent){
  const frame=group(parent)
  const steel='#91b8bd'
  rail(frame,'#274655',0,.086,-.464,1.331,.169,.21,.028)
  rail(frame,steel,0,.177,-.466,1.376,.038,.229,.017)
  for(let j=-4;j<=4;j++)rail(frame,'#5c7c80',j*.14,.197,-.479,.013,.005,.13)
  for(let j=0;j<3;j++){
    const x=-.523+j*.133
    rail(frame,'#2d6263',x,.23,-.461,.117,.064,.156)
    for(let k=0;k<3;k++)rail(frame,[teal,'#f6c06c',milk][j],x,.268+k*.021,-.452,.099,.021,.133,.009)
  }
  rail(frame,'#1e716a',-.39,.1,-.348,.41,.127,.026)
  writing(frame,'청소용',-.39,.104,-.331,.29,.079,milk)
  rail(frame,'#e3e3d4',.077,.227,-.462,.49,.065,.14)
  const roll=group(frame,.082,.317,-.458)
  rod(roll,milk,0,0,0,.095,.426,.095,28).rotation.z=PI/2
  for(const side of [-1,1])rod(roll,'#997744',.213*side,0,0,.044,.01,.045,14).rotation.z=PI/2
  rail(roll,'#fff9df',-.022,-.061,.097,.362,.115,.009,.004)
  for(const [i,c] of [red,teal].entries()){
    const x=.423+.137*i
    rod(frame,'#f6f3cd',x,.287,-.469,.057,.19,.058,18)
    rod(frame,c,x,.285,-.469,.058,.082,.059,18)
    orb(frame,milk,x,.38,-.468,.055,.021,.055)
    rod(frame,c,x,.417,-.468,.02,.064,.027,16)
    rail(frame,c,x+.02,.443,-.466,.102,.021,.026,.008)
  }
  box(frame,'#c9ddca',.162,.091,-.351,.702,.091,.014)
  for(let i=0;i<9;i++)box(frame,'#4f7a77',-.129+i*.074,.091,-.34,.034,.021,.013)
  batch(frame)
  footprint(parent,0,0,-.457,1.54,.26)
}
