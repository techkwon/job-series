import {cinemaLights,foyer,theatre} from './stage7-world.js'
import {front} from './stage7-front.js'
import {admissions} from './stage7-counter.js'
import {snackStand} from './stage7-snack.js'
import {auditorium} from './stage7-floor.js'
import {movie} from './stage7-film.js'

const seatViews=new Set(['find','mark','clean','clear','flags','key','last','signal','radio','announce','reopen'])
const roomShots=new Set(['mentor','wait','credit','voice','last'])
const peopleViews=new Set(['ticket','admit','lane','scan','doors','pass','return','reopen','signal','radio','announce'])

// 핀은 단서 바깥에 놓고 손과 포인터는 번호표와 실제 물건에 모두 닿게 한다.
function target(f,p){
  const {x,y,z,id}=p
  const k=f.step.view
  const third=f.actions.findIndex(a=>a.id===id)
  const from=id===f.step.source?.id
  const reach=(radius,cx=x,cy=y,cz=z)=>({...p,radius,center:[cx,cy,cz]})
  switch(k){
    case 'ticket':case 'admit':return {...p,radius:from?.192:.155}
    case 'scan':return p.center?p:reach(.245,0,1.048,.086)
    case 'map':return reach(.185,x,y-.062,z)
    case 'print':return reach(.165,x*.75,y+.062,z-.043)
    case 'signal':case 'reopen':return p.center?{...p,radius:.149}:reach(.156)
    case 'claim':case 'radio':case 'announce':case 'record':case 'confirm':return reach(.155,x,y+.053,z-.043)
    case 'notify':return from?reach(.142,x-.152,y,z):{...p,radius:.148}
    case 'rip':return reach(.331,0,1.16,.118)
    case 'doors':return from?reach(.185,p.center?.[0]??0,y,z):reach(.247,x,1.866,z)
    case 'twins':return p.center?{...p,radius:.25}:reach(.234,x,y+.087,z-.037)
    case 'refer':return from?reach(.15,0,1,.239):reach(.181,x,y+.08,z)
    case 'size':return reach(.226,x,y-.163,z)
    case 'flavour':return from?reach(.159,0,.971,.469):reach(.161,x,1.013,.14)
    case 'fillcorn':return reach(.269)
    case 'ice':return p.center?p:reach(.195,x,y-.094,z)
    case 'spout':return from?reach(.161,x,1.081,z):reach(.139,x,1.45,z)
    case 'filldrink':return reach(.232,x,1.108,z)
    case 'lid':return reach(.264,0,1.114,.36)
    case 'trays':return reach(.238,x,1.017,.111)
    case 'pass':return from?reach(.218,0,1.033,.231):reach(.176,(third-.5)*.821,1.253,-.612)
    case 'find':case 'mark':case 'key':return from?reach(.178,0,y,z):reach(.153,x,.505,.205)
    case 'flags':return from?reach(.139,x+.176,.724,.16):reach(.145,(third-.5)*1.384,.274,.595)
    case 'clear':case 'clean':return reach(.303,x,.513,.257)
    case 'last':return reach(.394,0,2.41,4.81)
    case 'slot':return from?reach(.163,0,y+.028,z):reach(.149,x,y-.061,z)
    case 'return':return from?reach(.225,0,1.001,.133):reach(.182,x,1.31,-.851)
    default:return p
  }
}

// 업무용 도구는 첫 사용에 만들고 같은 교대와 자유 근무에서 다시 쓴다.
export function makeStage(scene){
  const light=cinemaLights(scene),lobby=foyer(scene),hero=front(scene)
  let room,booth,counter,row,story
  return function frame(f){
    if(f.step&&f.zoneCenter==null){
      const {low=.57,high=.88}=f.step
      f={...f,zoneCenter:(low+high)/2,inZone:f.meter>=low&&f.meter<=high}
    }
    const work=f.mode==='work',title=['title','report'].includes(f.mode)||f.shot==='first'
    const inHall=work?seatViews.has(f.step.view):roomShots.has(f.shot)
    let active
    if(title)active=hero
    else if(!work)active=story??=movie(scene)
    else if(f.card.zone==='매점'&&f.step.view!=='announce')active=counter??=snackStand(scene)
    else if(f.card.zone==='상영관'||f.step.view==='announce')active=row??=auditorium(scene)
    else active=booth??=admissions(scene)
    const dark=inHall&&(!work||f.step.view==='last')
    light(dark)
    lobby.visible=!inHall&&!['ride','note','beat'].includes(f.shot)
    if(lobby.visible)lobby.userData.frame(f)
    if(inHall)room??=theatre(scene)
    if(room)room.root.visible=inHall
    if(inHall)room.tick(f)
    for(const part of [hero,counter,booth,row,story])if(part)part.root.visible=part===active
    const points=active.tick(f,room)
    light.fit(work,work&&peopleViews.has(f.step.view))
    return work?points.map(p=>target(f,p)):[]
  }
}
