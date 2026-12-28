import * as T from './vendor/three.module.js'
import {group,mesh,decal,plane,star,mat} from './kit.js'
import {batch} from './batch.js'

export const ink='#194458',teal='#10998a',sea='#52d1b4',red='#f06c4a',gold='#ffc348',blush='#ff8587',cream='#fff2ce',sky='#5caed8',dark='#123449'
const {PI,sin,cos}=Math
export const tau=2*PI
const sphere=new T.SphereGeometry(1,12,8)
// 가는 기둥은 그대로 두고, 윤곽이 크게 보이는 원판만 촘촘하게 만든다.
const cylinder=new T.CylinderGeometry(1,1,1,18)
const cylinderMid=new T.CylinderGeometry(1,1,1,36)
const cylinderWide=new T.CylinderGeometry(1,1,1,64)
const normal=new T.Vector3(0,1,0),dir=new T.Vector3()
const shapes=new Map(),prints=new Map()
function cached(map,name,make){
  if(!map.has(name))map.set(name,make())
  return map.get(name)
}
export function ball(p,c,x,y,z,w,h=w,d=w){
  const o=mesh(p,sphere,c,x,y,z);o.scale.set(w,h,d)
  return o
}
export function tube(p,c,x,y,z,r,h){
  const geo=r>=1?cylinderWide:r>=.3?cylinderMid:cylinder
  const o=mesh(p,geo,c,x,y,z)
  o.scale.set(r,h,r)
  return o
}
export function rod(p,c,a,b,r){
  dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  const o=tube(p,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,dir.length())
  o.quaternion.setFromUnitVectors(normal,dir.normalize());return o
}
export function arch(p,c,points,r,n=14){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(k=>new T.Vector3(...k))),n,r,6,false),c)
}
export function ring(p,c,x,y,z,r,d,n=48){
  return mesh(p,cached(shapes,'hoop'+[r,d,n],()=>new T.TorusGeometry(r,d,7,n)),c,x,y,z)
}
export function plate(p,c,x,y,z,w,h,d,r=.05){
  const corner=Math.min(r,w*.47,h*.47)
  const geo=cached(shapes,'base'+[w,h,d,r],()=>{
    const a=-w/2,b=-h/2,f=corner
    const shape=new T.Shape()
    shape.moveTo(a+f,b);shape.lineTo(-a-f,b);shape.quadraticCurveTo(-a,b,-a,b+f)
    shape.lineTo(-a,-b-f);shape.quadraticCurveTo(-a,-b,-a-f,-b)
    shape.lineTo(a+f,-b);shape.quadraticCurveTo(a,-b,a,-b-f)
    shape.lineTo(a,b+f);shape.quadraticCurveTo(a,b,a+f,b)
    const bevel=Math.min(.0095,d*.15,r*.25)
    return new T.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel,curveSegments:4}).center()
  })
  return mesh(p,geo,c,x,y,z)
}
export function ornament(p,c,x,y,z,r,id='star'){
  const geo=cached(shapes,'charm'+id,()=>{
    const shape=new T.Shape()
    if(id==='heart'||id==='leftHeart'||id==='rightHeart'){
      shape.moveTo(0,-.82)
      if(id!=='rightHeart'){
        shape.bezierCurveTo(-.1,-.62,-1.3,.13,-.78,.68)
        shape.bezierCurveTo(-.61,.92,-.2,.93,0,.59)
      }else shape.lineTo(0,.59)
      if(id!=='leftHeart'){
        shape.bezierCurveTo(.2,.93,.61,.92,.78,.68)
        shape.bezierCurveTo(1.30,.13,.1,-.62,0,-.82)
      }
      shape.closePath()
    }else for(let i=0;i<10;i++){
      const a=(i/10)*tau,u=i%2?.48:.965
      if(i===0)shape.moveTo(0,u);else shape.lineTo(u*sin(a),u*cos(a))
    }
    return new T.ExtrudeGeometry(shape,{depth:.11,bevelThickness:.04,bevelSize:.062,bevelSegments:3,curveSegments:10}).translate(0,0,-.055)
  })
  const o=mesh(p,geo,c,x,y,z);o.scale.setScalar(r);return o
}
export function label(p,str,x,y,z,w,h,c=cream){
  const map=cached(prints,'label'+str+c,()=>decal((g,W,H)=>{
    g.fillStyle=c;g.font='900 160px P, sans-serif'
    g.fillText(str,W*.5,H*.53,W*.97)
  },Math.max(224,Math.min(1360,Math.round(w/h*205))),205))
  return plane(p,map,x,y,z,w,h)
}
export function ovalShadow(p,x,z,w,d){
  const m=cached(prints,'ground',()=>{
    const t=decal(g=>{
      const grad=g.createRadialGradient(64,64,7,64,64,64)
      grad.addColorStop(0,'rgba(39,41,59,.49)');grad.addColorStop(.5,'rgba(51,38,56,.28)');grad.addColorStop(1,'rgba(34,32,51,0)')
      g.fillStyle=grad;g.fillRect(0,0,128,128)
    },128,128)
    t.depthWrite=false;t.alphaTest=.001
    return t
  })
  const o=plane(p,m,x,.006,z,w,d)
  o.rotation.x=-PI/2
  return o
}
function icon(g,id){
  g.lineCap='round';g.lineJoin='round'
  g.fillStyle=ink;g.strokeStyle=ink;g.lineWidth=15
  const curve=(a,b,c,d,e,f)=>{g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,d,e,f);g.stroke()}
  const path=(p,stroke=false)=>{const d=new Path2D(p);if(stroke)g.stroke(d);else g.fill(d)}
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  if(id==='stop'){
    g.fillStyle=red;path('M82 39H158L201 82V158L158 201H82L39 158V82Z')
    g.strokeStyle=cream;g.lineWidth=18;path('M77 120H163',true)
  }else if(id==='wave'){
    g.fillStyle=gold
    path('M65 123 L60 91 Q65 77 78 84 L96 109 L92 61 Q93 45 108 57 L115 92 L115 49 Q125 36 131 50 L134 94 L142 54 Q154 47 157 61 L153 99 L165 77 Q178 69 181 84 L175 145 Q161 183 133 187 Q96 187 81 156 Z')
    path('M65 123 L60 91 Q65 77 78 84 L96 109 L92 61 Q93 45 108 57 L115 92 L115 49 Q125 36 131 50 L134 94 L142 54 Q154 47 157 61 L153 99 L165 77 Q178 69 181 84 L175 145 Q161 183 133 187 Q96 187 81 156 Z',true)
    g.lineWidth=8;curve(129,131,113,134,109,150)
    curve(49,62,32,79,36,108);curve(190,131,197,98,190,74)
  }else if(id==='swap'){
    g.lineWidth=19;curve(62,106,92,30,167,75);curve(184,139,147,207,82,162)
    path('M171 48 L174 89 L137 87 M104 151 L62 147 L76 188',true)
  }else if(id==='go'){
    path('M55 120H185M127 63L185 120L127 176',true)
  }else if(id==='mallet'){
    g.strokeStyle=ink;g.lineWidth=28
    path('M72 181L151 86',true)
    g.strokeStyle='#b56737';g.lineWidth=16;path('M79 172L147 91',true)
    g.strokeStyle=teal;g.lineWidth=19;path('M72 181L96 153',true)
    circle(159,76,36,ink);circle(159,76,28,red)
    circle(152,67,8,cream)
  }else if(id==='beat'){
    path('M74 169 L151 85 M166 169 L90 86',true)
    circle(158,72,30,ink);circle(158,72,19,red)
    circle(79,72,30,ink);circle(79,72,19,gold)
  }else if(id==='heart'){
    g.fillStyle='#e64c62';path('M120 190 C83 158 15 112 53 66 C72 42 104 47 120 71 C135 47 167 43 187 66 C224 112 157 158 120 190Z')
  }else if(id==='bow'){
    path('M53 129 Q60 52 119 59 Q177 57 187 129 L189 135 L51 135 Z')
    g.strokeStyle=ink;path('M42 141L198 141',true)
    g.strokeStyle=red;g.lineWidth=11;curve(77,165,120,202,162,165)
    circle(119,54,15,gold)
  }else if(id==='help'){
    path('M53 137 Q52 59 120 59 Q188 59 187 137 L203 152 L37 152 Z');circle(120,52,13,ink);circle(120,169,21,red)
    g.strokeStyle=cream;curve(86,112,87,93,103,90)
  }else if(id==='leaf'){
    g.fillStyle=teal;path('M54 156 Q48 48 191 54 Q190 196 75 179 Z');path('M58 192L135 106',true)
  }else if(id==='sun'){
    for(let i=0;i<8;i++){
      const x=sin(i*PI/4),y=cos(i*PI/4)
      g.strokeStyle=red;curve(120+x*63,120+y*63,120+x*71,120+y*71,120+x*79,120+y*79)
    }
    circle(120,120,46,gold)
  }else if(id==='camera'){
    circle(120,120,73,ink);circle(120,120,57,cream);circle(120,120,43,red);circle(100,100,8,'#fff')
  }else star(g,120,119,89,gold)
}
export function glyph(p,id,x,y,z,size){
  const m=cached(prints,'icon'+id,()=>decal(g=>icon(g,id),240,240))
  return plane(p,m,x,y,z,size,size)
}
export function dial(p,id){
  const obj=group(p)
  const core=group(obj)
  const c=({stop:red,go:teal,swap:sky,heart:blush,beat:gold,help:red,bow:sky})[id]||teal
  tube(core,ink,0,0,0,.50,.14).rotation.x=PI/2
  tube(core,c,0,0,.074,.48,.099).rotation.x=PI/2
  tube(core,cream,0,0,.128,.407,.032).rotation.x=PI/2
  ring(core,mat(cream,false),0,0,.122,.461,.012,26)
  batch(core)
  glyph(obj,id,0,0,.15,.803)
  return obj
}
