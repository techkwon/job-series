import {actor} from './actors.js'
import {group,box} from './kit.js'
import {rail,butter,teal,logo} from './stage10-food.js'
import {sculpt} from './minjae.js'
import {batch} from './batch.js'
import {diner} from './stage10-diner.js'
import {cinema} from './stage10-film.js'
import {workSurface} from './stage10-work.js'

// 머리와 함께 움직이는 근무용 모자. 서윤의 쪽머리를 따로 감싸고 진우의 파란색을 살린다.
export function crewMember(key){
  const a=actor(key,'burger')
  const cap=group(a.head)
  const blue=key==='jinwoo',bun=key==='seoyun'
  const color=blue?'#315b91':bun?'#b02e38':'#b12c2a'
  const band=blue?'#233555':'#782436'
  const y=blue?.093:.065
  cap.add(sculpt('조리용 머리 덮개',({shell,oval,sweep})=>{
    if(bun)oval('#802733',.008,.164,-.124,.12,.113,.107,0,26,15)
    shell(color,[[y-.014,.197,.202,-.006],[y+.028,.2,.206,-.006],
      [y+.07,.193,.195,-.011],[y+.103,.178,.181,-.018],
      [y+.138,.139,.143,-.026],[y+.155,.078,.097,-.028],[y+.164,0,0,-.028]],40)
    shell(band,[[y-.019,.198,.203,-.006],[y+.006,.202,.208,-.006]],40)
    shell(butter,[[y+.005,.202,.208,-.005],[y+.012,.202,.208,-.005]],40)
    oval(band,0,y-.008,.166,.187,.012,.108,0,36,8)
    oval(color,0,y-.002,.167,.187,.011,.108,0,36,8)
    oval(butter,0,y+.164,-.027,.018,.009,.018)
    for(const side of [-1,1])sweep(band,[[0,y+.163,-.027],[side*.084,y+.14,.088],[side*.138,y+.088,.128],[side*.151,y+.016,.133]],.0023)
  }))
  const mark=logo(cap,0,y+.064,.196,.094,butter)
  mark.rotation.x=-.27
  return a
}
function courier(){
  const rider=actor('guest5')
  rider.root.name='자전거 배달 기사'
  const gear=group(rider.root.getObjectByName('body'))
  rail(gear,'#163543',0,.219,-.267,.492,.496,.295,.042)
  rail(gear,teal,0,.255,-.268,.497,.367,.306,.04)
  rail(gear,butter,0,.155,-.269,.508,.048,.317,.041)
  rail(gear,'#254859',0,.431,-.267,.513,.062,.336,.042)
  for(const s of [-1,1]){
    box(gear,'#243440',s*.135,.305,.112,.039,.292,.034).rotation.z=.098*s
    box(gear,butter,s*.14,.339,.132,.041,.039,.005).rotation.z=.098*s
  }
  batch(gear)
  return rider
}

export function makeStage(scene){
  const room=diner(scene)
  const actors={
    minjae:crewMember('minjae'),seoyun:crewMember('seoyun'),jinwoo:crewMember('jinwoo'),
    guest:actor('guest4'),neighbor:actor('guest3'),regular:actor('guest2'),courier:courier()
  }
  const cast=Object.values(actors)
  for(const a of cast)scene.add(a.root)
  const movie=cinema(scene,room,actors)
  const serve=workSurface(scene,room,actors)
  return function frame(f){
    for(const a of cast)a.root.visible=false
    const close=f.mode==='work'&&f.step.scene!=='seat'||f.mode==='title'||f.mode==='report'
    // 정면 카메라에서 카운터 뒤 가림벽 바깥의 거리, 좌우 벽, 좌석은 모두 보이지 않는다.
    room.world.visible=!close||f.aspect>2.68
    const place=f.mode==='work'?f.step.scene:''
    room.focusShadow(!place||place==='seat'?'wide':
      place==='people'||place==='reply'?'people':'bench')
    movie(f)
    return serve(f)
  }
}
