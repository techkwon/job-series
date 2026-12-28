import {group,box} from './kit.js'
import {batch} from './batch.js'
import {actor} from './actors.js'
import {extra} from './actor-crowd.js'
import {PI,cos,sin,ink,milk,gold,rose,ice,iron,lit,soft,rod,disk,ball,emblem,shade,bar,plectrum} from './stage9-craft.js'

const steel='#afacbc',dark='#352745',lacquer='#934e60'

function tripod(g,x,z,h){
  rod(g,steel,x,h/2,z,.012,h,9)
  const u=h*.6
  rod(g,iron,x,u,z,.019,.054,9)
  for(let k=0;k<3;k++){
    const end=[x+.194*cos(k*PI*2/3),.018,z+.194*sin(k*PI*2/3)]
    bar(g,steel,[x,.18,z],end,.011)
    ball(g,dark,end[0],.015,end[2],.021,.014,.021)
  }
}
function drum(g,x,y,z,r,h,kick=false){
  const o=group(g,x,y,z)
  if(kick)o.rotation.x=PI/2
  rod(o,lacquer,0,0,0,r,h,28)
  for(const s of [-1,1]){
    rod(o,steel,0,s*(h/2-.006),0,r+.008,.02,30)
    rod(o,kick?dark:milk,0,s*h/2,0,r-.008,.01,30)
  }
  for(let k=0;k<8;k++){
    const q=k*PI/4,xx=cos(q)*r,zz=sin(q)*r
    rod(o,steel,xx,0,zz,.005,h,7)
    rod(o,ink,xx,0,zz,.01,h*.47,8)
  }
  if(kick){
    emblem(g,gold,x,y,z+h/2+.009,.126)
    for(const s of [-1,1])bar(g,steel,[x+s*.24,y*.8,z],[x+s*.31,.016,z+.1])
  }
}
function kit(g,kind){
  const pad=kind==='pad',electric=kind==='electric'
  const chassis=group(g)
  shade(g,0,.007,.43,1.95,2,.73)
  rod(chassis,dark,0,.436,0,.196,.078,24)
  tripod(chassis,0,0,.4)
  if(!pad&&!electric)drum(chassis,0,.301,.845,.293,.36,true)
  if(pad){
    tripod(chassis,0,.547,.639)
    rod(chassis,dark,0,.644,.547,.234,.052,36)
    rod(chassis,ice,0,.665,.547,.223,.039,36)
    rod(chassis,'#f8dbab',0,.685,.547,.203,.01,36)
    rod(chassis,'#ffe7c3',0,.691,.547,.097,.004,28)
  }else for(const s of [-1,1]){
    const x=.238*s
    if(electric){
      bar(chassis,dark,[s*.54,.02,.7],[s*.54,.88,.7],.026)
      bar(chassis,dark,[-.542,.55,.7],[.542,.55,.7],.029)
      bar(chassis,dark,[s*.54,.031,.34],[s*.54,.031,.96],.033)
      for(const m of [0,1]){
        const y=.672+.11*m,z=.55+m*.331
        bar(chassis,steel,[x,.55,.7],[x,y,z],.017)
        rod(chassis,dark,x,y-.014,z,.165,.066,26)
        rod(chassis,'#767795',x,y+.015,z,.148,.019,26)
        rod(chassis,ink,x,y+.025,z,.128,.009,26)
        rod(chassis,lit(ice),x,y-.029,z,.166,.006,26)
      }
      soft(chassis,dark,-.524,.808,.649,.234,.081,.174)
      for(let i=0;i<3;i++)disk(chassis,lit(i===2?gold:ice),-.584+i*.046,.807,.742,.011,.009,12)
    }else{
      tripod(chassis,x,.568,.53)
      drum(chassis,x,.59,.568,.172,.194)
      drum(chassis,s*.17,.702,.923,.155,.166)
      bar(chassis,steel,[0,.494,.84],[s*.17,.68,.91])
    }
    const xx=s*.513,y=s<0?.931:1.024
    tripod(chassis,xx,.635,y+.076)
    const plate=group(chassis,xx,y,.635)
    plate.rotation.z=s*.106
    rod(plate,electric?dark:'#d49b45',0,0,0,.21,.014,34,.6)
    rod(plate,electric?iron:'#ffca6c',0,.017,0,.087,.023,22,.37)
    rod(plate,dark,0,.049,0,.025,.064)
    if(electric){
      rod(chassis,iron,0,.088,.788,.09,.175)
      soft(chassis,iron,.109,.041,.511,.085,.052,.20)
    }
  }
  batch(chassis)
}

function keys(g){
  const x=0,y=.967,z=.406
  const holder=group(g)
  for(const s of [-1,1]){
    bar(holder,iron,[s*.40,.04,z],[-s*.375,y,z],.022)
    bar(holder,ink,[s*.40,.04,z-.164],[s*.40,.04,z+.164],.026)
  }
  shade(g,0,.004,.218,1.65,1.07)
  soft(holder,'#a63f52',x,y,z,1.11,.121,.307)
  soft(holder,iron,x,y+.078,z+.071,1.065,.078,.107)
  for(let k=0;k<24;k++){
    const a=x+(k-11.5)*.041
    box(holder,milk,a,y+.071,z-.058,.039,.045,.177)
    if(k<23&&![0,3].includes(k%7))box(holder,ink,a+.018,y+.097,z-.021,.017,.046,.094)
  }
  for(let k=-4;k<=4;k++)rod(holder,k%2?ink:gold,x+k*.048,y+.129,z+.072,.013,.024,8)
  box(holder,lit(ice),x,y-.011,z+.158,.31,.018,.012)
  batch(holder)
}
function shaker(g){
  const staticParts=group(g)
  shade(g,0,.004,.168,1.23,1.01)
  tripod(staticParts,-.23,.46,1.22)
  bar(staticParts,iron,[-.23,1.19,.46],[-.03,1.435,.234],.017)
  ball(staticParts,ink,-.035,1.431,.245,.045,.058,.051)
  batch(staticParts)
  const pair=[]
  for(const s of [-1,1]){
    const o=group(g)
    rod(o,'#86453c',0,.045,0,.022,.223,12,.8)
    ball(o,s<0?ice:rose,0,.169,0,.059,.086,.059)
    rod(o,gold,0,.17,0,.061,.019)
    batch(o)
    pair.push(o)
  }
  return pair
}
function mount(root,id){
  const a=actor(id)
  root.add(a.root)
  return a
}

// 연출상의 손과 채는 동일한 손잡이 좌표를 쓴다. 패드와 스네어의 타격점은 서로 다르다.
export function band(parent,player='guest3',kind='studio'){
  const root=group(parent),drumSet=group(root),organ=group(root),vocal=group(root)
  const drummer=mount(drumSet,player),keyboard=mount(organ,'guest1'),singer=mount(vocal,player==='jinwoo'?'guest4':'guest0')
  kit(drumSet,kind);keys(organ)
  const maracas=shaker(vocal)
  const left=plectrum(drummer.handL),right=plectrum(drummer.handR)
  left.rotation.z=-.06;right.rotation.z=.06
  const pad=kind==='pad'
  organ.position.set(-1.38,0,.54);organ.rotation.y=.32
  vocal.position.set(1.43,0,.762);vocal.rotation.y=-.25
  const footShade=shade(drumSet,0,.003,0,1.8,1)
  let simple
  function lightBand(t,u){
    if(!simple){
      simple=[extra(1),extra(4)]
      organ.add(simple[0].root)
      vocal.add(simple[1].root)
    }
    // 저사양 원경에서도 세 방향의 신호 아래 사람이 보인다. 손목에 셰이커를 맞춘다.
    for(const [i,a] of simple.entries()){
      a.root.visible=true
      a.animate(t,{nod:.304})
      const bones=a.root.skeleton.bones
      for(let hand=0;hand<2;hand++){
        const shoulder=bones[2+5*hand],arm=bones[3+5*hand]
        const beat=cos(u+hand*PI)
        shoulder.rotation.x=-.303+.032*beat
        arm.rotation.x=i?-1.956+.219*beat:-1.537+.086*beat
        if(i){
          const shaker=maracas[hand]
          arm.localToWorld(shaker.position.set(0,-.316,.007))
          vocal.worldToLocal(shaker.position)
          shaker.rotation.x=.399*beat
        }
      }
    }
  }
  function play(t,show=true,close=false,perform=true,low=false){
    organ.visible=vocal.visible=show
    footShade.visible=!close
    const u=perform?t*9.45:1.2,b=cos(u)*.5+.5
    const grip=pad?.09:.21
    drummer.animate(t,{sit:true,nod:perform?.53:.16,smile:.94,pitch:perform?.09:.02,
      left:[-grip,.751+b*.118,.279],right:[grip,.751+(1-b)*.118,.279]})
    left.rotation.x=PI/2+.219-b*.91
    right.rotation.x=PI/2+.219-(1-b)*.91
    if(!show)return
    keyboard.root.visible=singer.root.visible=!low
    if(low){lightBand(t,u);return}
    if(simple)for(const player of simple)player.root.visible=false
    keyboard.animate(t,{smile:.82,pitch:.245,nod:.38,yaw:.095*sin(u*.26),
      left:[-.214+.104*cos(u*.5),1.116+.021*sin(u*1.7),.327],
      right:[.198+.148*sin(u*.36),1.108+.02*cos(u*1.95),.327]})
    const l=[-.306,1.142+.122*sin(u),.267]
    const r=[.313,1.154+.119*cos(u),.237]
    singer.animate(t,{smile:.75,talk:.54,nod:.28,left:l,right:r})
    maracas[0].position.fromArray(l);maracas[1].position.fromArray(r)
    maracas[0].rotation.x=.49*cos(u)
    maracas[1].rotation.x=-.55*sin(u)
  }
  return {root,play,drummer,organ,vocal}
}
