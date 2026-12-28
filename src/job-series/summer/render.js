import * as T from './vendor/three.module.js'
import {range} from './shift.js'

// UI와 실제 캔버스의 크기를 따로 재서 화면 회전 직후에도 피부와 조작 핀이 같은 위치를 가리키게 한다.
export function createWorld(makeStage,onLost,onRestore){
  const el=document.getElementById('viewport'),canvas=/** @type {HTMLCanvasElement} */(document.getElementById('scene'))
  const field=document.getElementById('spots')
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.025,150)
  let renderer
  try{renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'})}
  catch{throw Error('graphics')}
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const frame=makeStage(scene)
  let width=0,height=0,low=null,dirty=true,ratio=0,layout='',rebuild=true
  const v=new T.Vector3(),pins=new Map(),centers=new Map()
  const pointer={x:0,y:0}
  const ray=new T.Raycaster(),touch=new T.Vector2(),surface=new T.Plane(new T.Vector3(0,1,0),0)
  let placement=null
  const resize=()=>{dirty=true}
  new ResizeObserver(resize).observe(el)
  addEventListener('resize',resize)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();onLost()})
  canvas.addEventListener('webglcontextrestored',()=>{low=null;resize();onRestore()})
  function size(light){
    dirty=false
    const w=el.clientWidth,h=el.clientHeight
    if(!w||!h)return
    const d=Math.min(devicePixelRatio||1,light?1:1.8,Math.sqrt((light?680000:2200000)/(w*h)))
    if(w===width&&h===height&&low===light&&ratio===d)return
    width=w;height=h;ratio=d;low=light
    renderer.shadowMap.enabled=!light
    renderer.setPixelRatio(d);renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  function pin(a,i,isSource){
    const b=document.createElement('span')
    b.dataset.key=a.id
    b.className='spot'+(isSource?' source':'')
    b.textContent=isSource?'↗':String(i+1)
    field.appendChild(b)
    pins.set(a.id,b)
  }
  function refresh(step){
    pins.clear();centers.clear();field.replaceChildren()
    if(!step)return
    field.classList.toggle('tool',!step.source&&step.actions.length===1)
    field.classList.toggle('nameplate',step.kind==='room'||step.scene==='pos'||step.scene==='gear'||step.scene==='cups')
    if(step.source)pin(step.source,-1,true)
    step.actions.forEach((a,i)=>pin(a,i,false))
  }
  function draw(f){
    if(dirty||low!==f.low)size(f.low)
    if(!width||!height)return
    const aspect=width/height
    if(layout!==f.step||rebuild){layout=f.step;rebuild=false;refresh(f.step)}
    // 끄는 물체가 목적지로 도착해도 출발점 판정은 제자리에 남겨 둔다.
    const sourceId=f.step?.source?.id
    const origin=f.dragSource&&sourceId?centers.get(sourceId):null
    const markers=frame({...f,camera,width,height,aspect,pointer})||[]
    if(f.dragSource)document.body.classList.toggle('carrying',!!f.dragSource.follows)
    renderer.render(scene,camera)
    if(!f.step)return
    centers.clear()
    placement=markers[0]?.placement||null
    if(origin)centers.set(sourceId,origin)
    for(const q of markers){
      if(origin&&q.id===sourceId)continue
      const b=pins.get(q.id)
      if(!b)continue
      v.set(q.x,q.y,q.z).project(camera)
      if(Math.abs(v.x)>1.035||Math.abs(v.y)>1.035||v.z< -1||v.z>1||!Number.isFinite(v.x+v.y))continue
      const x=range((1+v.x)*width*.5,19,width-19)
      const y=range((1-v.y)*height*.5,19,height-19)
      let cx=x,cy=y
      if(q.center){
        v.fromArray(q.center).project(camera)
        if(Math.abs(v.z)<=1){cx=(1+v.x)*width*.5;cy=(1-v.y)*height*.5}
      }
      centers.set(q.id,{x,y,cx,cy,radius:q.radius})
      const transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)'
      if(b.style.transform!==transform)b.style.transform=transform
    }
    for(const [id,b] of pins){
      const hide=!centers.has(id)
      if(b.hidden!==hide)b.hidden=hide
    }
  }
  function orient(clientX,clientY){
    pointer.x=range(clientX/Math.max(1,innerWidth)*2-1,-1,1)
    pointer.y=range(1-clientY/Math.max(1,innerHeight)*2,-1,1)
  }
  function pick(clientX,clientY,source='',loose=false){
    const rect=el.getBoundingClientRect(),x=clientX-rect.left,y=clientY-rect.top
    let which='',nearest=Infinity
    const unit=Math.min(width,height)
    for(const [id,p] of centers){
      if(id===source)continue
      const d=Math.hypot(p.x-x,p.y-y)
      const span=Math.max(pins.size===1?56:28,unit*(p.radius||(pins.size>3?.095:.122)))*(loose?1.38:1)
      const dist=d<=21?d-22:Math.min(d,Math.hypot(p.cx-x,p.cy-y))
      if(dist<=span&&dist<nearest){nearest=dist;which=id}
    }
    return which
  }
  // 같은 카메라로 손끝에서 수평 작업대로 광선을 쏜다. 화면이 돌아가도 목표는 판 위에 남는다.
  function dropAt(x,y){
    if(!placement)return null
    const r=el.getBoundingClientRect()
    touch.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2)
    ray.setFromCamera(touch,camera)
    surface.constant=-placement.y
    if(!ray.ray.intersectPlane(surface,v))return null
    const inside=Math.abs(touch.x)<=1&&Math.abs(touch.y)<=1&&Math.abs(v.x-placement.x)<=placement.dx&&Math.abs(v.z-placement.z)<=placement.dz
    return {x:range(v.x,-.67,.67),z:range(v.z,-.49,.566),inside}
  }
  function effect(id){
    const pt=centers.get(id)??{x:width/2,y:height*.55}
    return {x:pt.x,y:pt.y,w:width,h:height}
  }
  function shot(role,prize,mode,shift,shot,progress=.5){
    const w=1440,h=810
    const ctxCanvas=document.createElement('canvas')
    ctxCanvas.width=w;ctxCanvas.height=h
    const ratioBefore=renderer.getPixelRatio(),oldShadows=renderer.shadowMap.enabled
    try{
      renderer.setPixelRatio(1);renderer.setSize(w,h,false)
      renderer.shadowMap.enabled=true
      frame({camera,aspect:w/h,width:w,height:h,t:1.82,dt:0,age:4*progress,mode,shot,shotTime:progress,role,shift,prize,
        free:false,low:false,reduced:false,openView:true,card:null,step:null,index:0,actions:[],meter:0,held:'',hit:null,pointer:{x:0,y:0}})
      renderer.render(scene,camera)
      ctxCanvas.getContext('2d').drawImage(canvas,0,0)
    }finally{
      renderer.shadowMap.enabled=oldShadows
      renderer.setPixelRatio(ratioBefore);renderer.setSize(width,height,false)
      rebuild=true;resize()
    }
    return ctxCanvas
  }
  function stats(){return {width,height,ratio,calls:renderer.info.render.calls,faces:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures}}
  return {draw,orient,pick,dropAt,effect,stats,pins,shot,invalidate(){resize();rebuild=true}}
}
