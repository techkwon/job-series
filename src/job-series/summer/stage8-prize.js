import * as T from './vendor/three.module.js'
import {group,box,mesh} from './kit.js'
import {batch} from './batch.js'
import {tube,ring,ball,plate,label,ornament,rod,ink,dark,teal,red,cream,gold,sea} from './stage8-paint.js'

const {PI,sin,cos}=Math

function pad(p,x,y,z,r,small=false){
  const k=group(p,x,y,z)
  k.scale.setScalar(r)
  tube(k,dark,0,-.16,0,1,.279)
  tube(k,small?teal:'#d76f35',0,-.086,0,1.021,.087)
  tube(k,ink,0,-.01,0,.932,.117)
  ring(k,small?'#8ecabb':cream,0,.051,0,.855,.027).rotation.x=PI/2
  ring(k,'#365569',0,.052,0,.314,.014).rotation.x=PI/2
  for(let i=0;i<8;i++)ball(k,cream,.971*sin(i*PI/4),.011,.971*cos(i*PI/4),.037,.012,.037)
  k.rotation.x=.237
}
function tripod(p,x,y,z){
  tube(p,ink,x,y/2,z,.021,y)
  tube(p,'#97b5bb',x,y*.817,z,.017,.389*y)
  for(let i=0;i<3;i++){
    const d=i*2*PI/3
    rod(p,dark,[x,.285,z],[x+.18*cos(d),.019,z+.18*sin(d)],.016)
    ball(p,dark,x+.18*cos(d),.021,z+.18*sin(d),.026)
  }
}
function cymbal(p,x,y,z,r){
  tripod(p,x,y,z)
  const disc=group(p,x,y,z)
  disc.rotation.x=.155;disc.rotation.z=x<0?-.14:.14
  ball(disc,dark,0,0,0,r,.028,r)
  ring(disc,'#46768b',0,.011,0,r*.89,.006,32).rotation.x=PI/2
  ball(disc,ink,0,.034,0,r*.312,.032,r*.312)
  ball(disc,gold,0,.061,0,.022,.026,.022)
}
function electronic(p){
  tripod(p,0,.752,.305)
  pad(p,0,.814,.305,.223,true)
  for(const s of [-1,1]){
    tripod(p,s*.317,.968,.424)
    pad(p,s*.317,.968,.425,.162,true)
    cymbal(p,s*.529,1.143,.158,.209)
    rod(p,ink,[s*.489,.601,.36],[0,.601,.364],.018)
  }
  tube(p,dark,0,.3,.501,.199,.103).rotation.x=PI/2
  tube(p,teal,0,.3,.549,.175,.04).rotation.x=PI/2
  ornament(p,cream,0,.298,.581,.088)
  plate(p,dark,.496,.902,.324,.211,.125,.048,.016)
  plate(p,sea,.488,.919,.35,.153,.044,.007,.003)
  for(let i=0;i<3;i++)ball(p,[gold,red,cream][i],.448+.042*i,.876,.356,.013)
  batch(p)
}
function ticket(p){
  const sub=group(p)
  plate(sub,'#ca6b30',0,0,-.012,.545,.318,.021,.027)
  plate(sub,'#fff4d5',0,0,0,.541,.305,.013,.023)
  plate(sub,teal,-.208,0,.014,.101,.302,.009,.012)
  ornament(sub,gold,-.209,0,.027,.044)
  for(let i=0;i<9;i++)box(sub,'#b0a58e',-.143,(i-4)*.029,.011,.006,.012,.005)
  label(sub,'합주실',.056,.064,.009,.282,.117,ink)
  label(sub,'1회 이용권',.053,-.05,.009,.234,.072,'#974725')
  box(sub,red,.055,-.10,.01,.258,.006,.004)
  batch(sub)
  sub.rotation.x=-.072
}
function stick(p){
  const piece=group(p)
  tube(piece,'#f7bd74',0,.169,0,.011,.432)
  tube(piece,teal,0,.012,0,.014,.116)
  tube(piece,cream,0,.068,0,.014,.018)
  const tip=mesh(piece,new T.CylinderGeometry(.006,.012,.033,10),'#fdd297',0,.39,0)
  tip.rotation.y=PI
  ball(piece,'#fbd180',0,.41,0,.012,.021,.012)
  batch(piece)
  return piece
}
export function rewards(scene){
  const rack=group(scene),voucher=group(scene),practice=group(scene)
  const sticks=[stick(scene),stick(scene)]
  electronic(rack)
  ticket(voucher)
  tripod(practice,0,.748,.412)
  pad(practice,0,.818,.412,.278)
  batch(practice)
  const hand=new T.Vector3(),head=new T.Vector3(),up=new T.Vector3(0,1,0)
  function hide(){
    rack.visible=practice.visible=voucher.visible=false
    for(const x of sticks)x.visible=false
  }
  function present(f,a,t){
    const pass=f.prize===1,electric=f.prize===2
    const x=a.root.position.x,z=a.root.position.z
    const wave=sin(t*7.432)
    a.root.rotation.y=0
    a.animate(t,{sit:true,smile:.94,yaw:.121*sin(t*2.4),pitch:.126+.087*wave,
      left:pass?[-.253,.917,.318]:[-.19,.893+.091*wave,.267],
      right:pass?[.253,.917,.318]:[.19,.893-.091*wave,.278]})
    if(pass){
      voucher.visible=true
      voucher.position.set(x,.942+.012*wave,z+.408)
      voucher.rotation.set(-.123,.127*cos(t),.032*sin(t))
      return
    }
    const obj=electric?rack:practice
    obj.visible=true
    obj.position.set(x,0,z+.199)
    for(const [i,part] of sticks.entries()){
      const s=i===0?-1:1
      const palm=i===0?a.handL:a.handR
      palm.getWorldPosition(hand)
      part.visible=true
      part.position.copy(hand)
      const v=.5+.5*s*wave
      const peripheral=electric&&s<0
      head.set(x+s*(peripheral?.328:.093),peripheral?1.011:.876,z+(peripheral?.72:.632))
      head.y+=.31*v
      part.quaternion.setFromUnitVectors(up,head.sub(hand).normalize())
    }
  }
  return {hide,present}
}

// 두 장의 사진을 연습실에도 가져온다. 유니폼을 벗은 뒤 달라진 진우의 시간을 보여 준다.
export function studio(scene,pictures){
  const room=group(scene)
  const wall=group(room)
  box(wall,'#233850',0,2.53,-1.603,22,5.38,.16)
  for(let i=-6;i<=6;i++){
    const x=i*.711
    for(let j=0;j<5;j++){
      const y=j*.69+.4
      plate(wall,(i+j)%2?'#265163':'#23455e',x,y,-1.462,.686,.667,.085,.057)
      for(let k=-2;k<=2;k++){
        if((j+i)%2)box(wall,'#1c354b',x+k*.106,y,-1.412,.033,.562,.034)
        else box(wall,'#193448',x,y+k*.103,-1.412,.544,.031,.033)
      }
    }
  }
  box(wall,'#ba845b',0,.677,-1.331,7,.116,.146)
  box(wall,'#fed897',0,.683,-1.251,7,.049,.041)
  for(let i=-6;i<14;i++)box(wall,i%2?'#945b48':'#a2684b',0,-.017,i*.243,15,.063,.241)
  tube(wall,'#4b4660',-.291,.022,.419,1.102,.018)
  ring(wall,'#e7ba74',-.291,.036,.419,.991,.012,54).rotation.x=PI/2
  tripod(wall,-.296,.401,.078)
  tube(wall,ink,-.296,.419,.078,.22,.079)
  tube(wall,'#b34d34',-.296,.466,.078,.224,.063)
  const equipment=group(wall,.612,.472,-.708)
  equipment.rotation.y=-.253
  plate(equipment,'#222537',0,0,0,.662,.923,.388,.045)
  plate(equipment,'#51454e',0,0,.198,.599,.858,.046,.032)
  for(const y of [-.196,.168]){
    tube(equipment,'#17192a',0,y,.215,.174,.039).rotation.x=PI/2
    tube(equipment,'#394051',0,y,.229,.144,.019).rotation.x=PI/2
    tube(equipment,'#17192a',0,y,.244,.067,.02).rotation.x=PI/2
    ring(equipment,'#bb8e62',0,y,.239,.166,.012)
  }
  for(let i=0;i<5;i++)tube(equipment,i===0?gold:cream,-.174+.086*i,.372,.234,.024,.033).rotation.x=PI/2
  for(const [i,picture] of pictures.entries()){
    const object=picture.frame.clone()
    object.children.forEach(c=>c.visible=true)
    object.scale.setScalar(.587)
    object.position.set(-1.24+.298*i,1.308+.068*i,-1.331)
    object.rotation.z= i===0?.086:-.123
    ball(wall,red,object.position.x,object.position.y+.154,-1.32,.016)
    room.add(object)
  }
  for(const s of [-1,1]){
    const x=s*1.581-.233
    tube(wall,ink,x,1.12,-1.302,.021,2.36)
    for(const y of [.791,1.131,1.47,1.82]){
      ball(wall,'#ffe484',x,y,-1.302,.069,.072,.069)
    }
  }
  for(const a of [-1,1]){
    const x=.437+a*.117
    ornament(wall,a<0?gold:sea,x,1.488+a*.071,-1.369,.083)
    ring(wall,'#769393',x,1.488+a*.071,-1.389,.099,.009,21)
  }
  const floorLight=group(wall,-1.021,0,-.357)
  tube(floorLight,'#162b3b',0,.575,0,.031,1.15)
  tube(floorLight,'#152e3c',0,.044,0,.161,.063)
  tube(floorLight,'#f7b268',0,1.15,0,.22,.036)
  mesh(floorLight,new T.CylinderGeometry(.13,.218,.222,26),'#ffdc88',0,1.278,0)
  ball(floorLight,cream,0,1.146,0,.115)
  batch(wall)
  return room
}
