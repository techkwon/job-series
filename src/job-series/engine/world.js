import * as T from './vendor/three.module.js'
import {makePlay} from './play.js'
import {makeFilm} from './film.js'
import {makeSpecial} from './special-scene.js'
import {makeIncident} from './incident-scene.js'
import {edition} from './work.js'
import {isFilm,station,remaining,controls,availableTargets,recheckDue} from './model.js'

export function makeWorld(canvas,overlay){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const eye=new T.PerspectiveCamera(44,1,.028,130)
  const playScene=new T.Scene(),cinema=new T.Scene()
  const play=makePlay(playScene)
  let event=null,eventScene=null
  let film=null,puzzle=null,puzzleScene=null,w=0,h=0,low,picture=null,person=null
  const point=new T.Vector3()
  let hitCard=null,items=[],targets=[]
  function project({id,x,y,z,reach=null,surface=null}){
    let area=null
    if(surface){
      // 모서리 자체를 화면에 투영한다. 원근 때문에 사다리꼴이 되는 검사대에도 맞는다.
      area=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
        point.set(x+surface[0]*a,y,z+surface[1]*b).project(eye)
        return [(point.x+1)*w/2,(1-point.y)*h/2]
      })
    }
    point.set(x,y,z).project(eye)
    return {id,x:(point.x+1)*w/2,y:(1-point.y)*h/2,reach,area}
  }
  function within(area,x,y){
    let side=0
    for(let j=0;j<area.length;j++){
      const [x1,y1]=area[j],[x2,y2]=area[(j+1)%area.length]
      const dx=x2-x1,dy=y2-y1
      const cross=dx*(y-y1)-dy*(x-x1)
      if(Math.abs(cross)<=Math.hypot(dx,dy)*3)continue
      const sign=Math.sign(cross)
      if(side&&sign!==side)return false
      side=sign
    }
    return true
  }
  // 클릭과 끌어 놓기 모두 실제 카메라에서 가장 가까운 물건·목적지 하나를 고른다.
  function pick(card,{u,v},source=false){
    if(card!==hitCard||u<0||u>1||v<0||v>1)return ''
    const radius=source?.071:card.id==='puzzle'?.125:card.targets.length>=5?.07:.102
    let limit=Math.max(source?19:23,Math.min(h,w)*radius),id=''
    for(const p of source?items:targets){
      if(p.area&&within(p.area,w*u,h*v))return p.id
      if(p.reach&&Math.abs(p.x/w-u)<p.reach[0]&&Math.abs(p.y/h-v)<p.reach[1])return p.id
      const d=Math.hypot(p.x-w*u,p.y-h*v)
      if(d<limit){id=p.id;limit=d}
    }
    return id
  }
  function resize(light){
    if(!canvas.clientWidth||!canvas.clientHeight)return
    if(light===low&&w===canvas.clientWidth&&h===canvas.clientHeight)return
    w=canvas.clientWidth;h=canvas.clientHeight;low=light
    renderer.shadowMap.enabled=!low
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,light?1:1.75,Math.sqrt((light?760000:2250000)/w/h)))
    renderer.setSize(w,h,false)
  }
  function photo(people){
    if(picture&&person===people)return picture
    film??=makeFilm(cinema)
    const ratio=edition.ratio,x=1500,y=Math.round(x/ratio)
    const previous=renderer.getPixelRatio()
    renderer.setPixelRatio(1);renderer.setSize(x,y,false)
    const copy=document.createElement('canvas')
    copy.width=x;copy.height=y
    film({t:4.05,aspect:ratio,camera:eye,beat:people?6:7,people})
    renderer.render(cinema,eye)
    copy.getContext('2d').drawImage(canvas,0,0)
    renderer.setPixelRatio(previous);renderer.setSize(w,h,false)
    picture=copy;person=people
    return copy
  }
  function save(people){
    const image=photo(people)
    const out=document.createElement('canvas')
    out.width=1572;out.height=image.height+171
    const g=out.getContext('2d')
    g.fillStyle='#fff7e8';g.fillRect(0,0,out.width,out.height);g.drawImage(image,36,35)
    g.fillStyle=edition.id===5?'#853e2c':'#663255'
    g.font='870 46px P,sans-serif'
    g.fillText(people?edition.photo:edition.alternate,51,out.height-53)
    g.textAlign='right';g.font='700 32px P,sans-serif'
    g.fillText(edition.name+'   /   한서윤의 필름',1516,out.height-53)
    const a=document.createElement('a')
    a.href=out.toDataURL('image/jpeg',.96);a.download=edition.name+'-'+(people?edition.photo:edition.alternate)+'.jpg'
    document.body.appendChild(a);a.click();a.remove()
  }
  const pins=new Map()
  function pin(id){
    if(!pins.has(id)){
      const b=document.createElement('button')
      b.className='spot';b.dataset.act='spot';b.dataset.id=id;b.hidden=true
      overlay.appendChild(b);pins.set(id,b)
    }
    return pins.get(id)
  }
  function setSpots(g,spots,selected,mode){
    const a=station(g)
    const ids=new Set()
    const pending=remaining(g),active=pending.find(i=>i.id===selected)
    const choices=availableTargets(g,a)
    const labels=a.plates||a.chairCheck||a.seatSearch&&!g.done.length?controls(g):choices.length?choices:pending
    for(const spot of spots){
      const {id,x,y,z}=spot
      const data=labels.find(q=>q.id===id)
      if(!data||ids.has(id))continue
      point.set(x,y,z).project(eye)
      const left=(point.x+1)*w/2,top=(1-point.y)*h/2
      if(!Number.isFinite(left+top)||Math.abs(point.z)>1||left<-2||left>w+2||top<-2||top>h+2)continue
      ids.add(id)
      const el=pin(id),full=a.seatSearch&&!g.done.length?data.label+(data.wait?' · 빈 의자':' · 보라색 가방'):a.chairCheck?data.label+(data.wait?' · 등받이가 금색 선보다 원탁 쪽':' · 등받이가 금색 선보다 통로 쪽'):a.plates&&id!=='ask'?data.label+(data.wait?' · 식사 중':' · 다 드심'):data.label
      const compact=!a.order&&a.id!=='group'&&a.id!=='pay'&&a.id!=='cover'&&a.id!=='calls'&&a.id!=='sorting'&&(labels.length>4||w<525)
      const time=edition.id===6&&a.id==='ticket'?(a.windows?id==='desk'?'직원 확인':full:a.doorHours[id==='left'?0:1]):''
      const table=a.id==='scan'&&/^t[1-4]$/.test(id)
      const action=a.id==='group'&&id==='request'?'일행에게 묻기':a.id==='glass'&&id==='fresh'?(a.stained?'교체 확인':'준비대'):a.order&&({purse:'인계',cloth:'닦기',chop:'수저',note:'표시',notify:'주방 전달',block:'표지',dry:'물기 제거',look:'통로 확인',listen:'확인',assist:'책임자',return:'교체 확인',tray:'내려놓기',barrier:'표지',clean:'닦기',open:'통로 확인',share:'나누기'})[id]
      const detail=action?action:a.clock&&/^m/.test(id)?full.replace('시간 30분','시간 반'):table?(id==='t1'?'1번':full):time||(/^s\d+$/.test(id)?String(Number(id.slice(1))+1):/^t[1-4]$/.test(id)?id.slice(1)+'번':compact&&full.length>6?String((labels===pending?a.items:labels).indexOf(data)+1):full)
      const name=spot.mark||detail
      const half=Math.max(18,Math.min(66,14+name.length*7.4))
      // 입구에는 홀 이름이 실물 간판에 있다. 빈칸에는 놓기 기호만 남긴다.
      const slot=!spot.mark&&edition.id===6&&(a.id==='signs'||!!a.windows)
      if(slot){
        if(!el.firstElementChild)el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'
      }else if(el.firstElementChild||el.textContent!==name)el.textContent=name
      el.style.left=Math.max(half,Math.min(w-half,left)).toFixed(1)+'px'
      el.style.top=Math.max(19,Math.min(h-19,top)).toFixed(1)+'px'
      const style='spot'+(a.plates||a.chairCheck?' plate-choice':'')+(table?' location':'')+(slot?' sign-slot':time?' ticket-time':'')+(active&&mode&&(g.special?g.tip?.target:active.to||active.id)===id?' suggested':'')+(name.length===1?' number':'')
      if(el.className!==style&&!el.classList.contains('over'))el.className=style
      const description=data.observation?' · '+data.observation:a.linen&&id.startsWith('edge')?(id==='edge'+a.short?' · 금테가 위에 접힘':' · 금테가 아래로 내려감'):
        a.id==='size'&&a.portion?(id==='small'?' · 만두 두 개':id==='large'?' · 만두 네 개':''):''
      const spoken=description?full+description:time&&time!==full?full+' · '+time:table&&id==='t1'&&!full.startsWith('1번')?'1번 · '+full:full
      if(el.getAttribute('aria-label')!==spoken)el.setAttribute('aria-label',spoken)
      if(el.hidden)el.hidden=false
    }
    for(const [id,b] of pins)if(!ids.has(id))b.hidden=true
  }
  function paint({g,screen,t,age,move=null,drag=null,selected='',prefs,actorPos=null,assist=false,inspect=false,survey=0}){
    resize(prefs.light)
    if(!w||!h)return
    const aspect=w/h,still=prefs.slow
    if(g&&isFilm(g)){
      overlay.hidden=true
      film??=makeFilm(cinema)
      const print=g.beat===8?photo(g.people):null
      film({t:still?4.1:age,aspect,camera:eye,beat:g.beat,people:g.people,picture:print})
      renderer.render(cinema,eye)
    }else{
      const a=g?station(g):null
      const frame={screen,t:still?1.73:t,age:still?3.8:age,camera:eye,aspect,g,a,move,drag,selected,reduced:still,light:!!prefs.light,actorPos,inspect,survey}
      if(g?.special&&!puzzle){
        puzzleScene=new T.Scene()
        puzzle=makeSpecial(puzzleScene)
      }
      const arrived=screen==='work'&&a.id==='incident'
      if(arrived&&!event){
        eventScene=new T.Scene()
        event=makeIncident(eventScene)
      }
      const {spots=[],sources=[],zones=[]}=g?.special?puzzle({...frame,s:g.special}):arrived?event(frame):play(frame)
      renderer.render(g?.special?puzzleScene:arrived?eventScene:playScene,eye)
      overlay.hidden=screen!=='work'||!!move||recheckDue(g)||!remaining(g).length
      // 제스처 중에는 표식만 숨긴다. 원위치로 놓고 다음 프레임 전에 다시 잡아도 실물은 그대로다.
      hitCard=overlay.hidden&&!(move?.raw!==undefined&&a===hitCard)?null:a
      if(hitCard&&!overlay.hidden){
        items=sources.map(project)
        targets=availableTargets(g,a).length?[...spots,...zones].map(project):[]
        setSpots(g,spots,selected,assist)
      }
    }
  }
  return {paint,photo,save,renderer,pick}
}
