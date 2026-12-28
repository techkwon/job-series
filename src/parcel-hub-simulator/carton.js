import * as T from './vendor/three.module.js'
import {group,box,plane,decal,star,words,mat} from './kit.js'
import {lanes,kinds} from './shift.js'

const ink='#142c41',paper='#fff9e8'
// 색상만 다른 상자끼리 종이결과 취급 표지를 공유한다.
const kraft=new Map()
let grain,arrows,gripSlot
export function cardboard(shade){
  if(!grain){
    const c=document.createElement('canvas')
    c.width=512;c.height=320
    const g=c.getContext('2d')
    let seed=4127
    const random=()=>((seed=seed*16807%2147483647)/2147483647)
    g.fillStyle='#fdfaf6';g.fillRect(0,0,512,320)
    // 약한 골판지 결 위에 길이가 다른 종이 섬유를 불규칙하게 얹는다.
    g.fillStyle='#65350e09'
    for(let x=0;x<512;x+=8)g.fillRect(x,0,3,320)
    for(let i=0;i<1500;i++){
      g.fillStyle=i%3?'#65350e12':'#ffffff55'
      g.fillRect(random()*512,random()*320,2+random()*9,1)
    }
    // 접힌 모서리는 안쪽을 눌러 주고 가장자리는 군데군데 닳게 한다.
    for(const [x0,y0,x1,y1] of [[0,0,22,0],[512,0,490,0],[0,0,0,22],[0,320,0,298]]){
      const edge=g.createLinearGradient(x0,y0,x1,y1)
      edge.addColorStop(0,'#6a351444');edge.addColorStop(1,'#6a351400')
      g.fillStyle=edge;g.fillRect(0,0,512,320)
    }
    g.fillStyle='#fff8eaa0'
    for(let i=0;i<34;i++){
      const length=5+random()*20
      g.fillRect(random()*500,i%2?0:318,length,2)
      g.fillRect(i%2?0:510,random()*310,2,length*.6)
    }
    grain=new T.CanvasTexture(c)
    grain.colorSpace=T.SRGBColorSpace
    grain.anisotropy=4
  }
  if(!kraft.has(shade))kraft.set(shade,new T.MeshStandardMaterial({color:shade,map:grain,roughness:.87}))
  return kraft.get(shade)
}
// 같은 규격의 화물은 모서리를 접은 메시를 공유한다. 광택이 강한 안내선과
// 눌린 단면의 색을 분리해 선택하지 않은 상자도 두께가 보이게 한다.
const shells=new Map(),papers=new Map()
function foldedCase(w,h,d){
  if(shells.has(w))return shells.get(w)
  const shape=new T.BoxGeometry(w,h,d,6,6,6)
  const {position,normal,uv}=shape.attributes
  const color=new T.BufferAttribute(new Float32Array(position.count*3),3)
  const edge=.024
  const half=new T.Vector3(w,h,d).multiplyScalar(.5)
  const p=new T.Vector3(),core=new T.Vector3(),n=new T.Vector3()
  const size=half.clone().addScalar(-edge)
  const limits=size.clone().negate()
  function compress(v,margin){
    const a=Math.round(Math.abs(v)*3/margin)
    return a===0?0:Math.sign(v)*(margin-[0,.078,edge,0][a])
  }
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i)
    for(const axis of ['x','y','z'])p[axis]=compress(p[axis],half[axis])
    core.copy(p).clamp(limits,size)
    n.subVectors(p,core).normalize()
    p.copy(core).addScaledVector(n,edge)
    position.setXYZ(i,p.x,p.y,p.z)
    const top=Math.abs(normal.getY(i))>.5
    const side=Math.abs(normal.getX(i))>.5
    const u=side?p.z/d:p.x/w,v=top?p.z/d:p.y/h
    uv.setXY(i,.5+u,.5+v)
    normal.setXYZ(i,n.x,n.y,n.z)
    const above=p.y+half.y
    const weight=.49+.51*T.MathUtils.smoothstep(above,0,.09)
    const rim=Math.max(0,1-Math.min(half.x-Math.abs(p.x),half.y-p.y,half.z-Math.abs(p.z))/.024)
    const folded=(Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z)>1.1?1:0)*rim
    color.setXYZ(i,weight*(1+.24*folded),weight*(1+.37*folded),weight*(1+.51*folded))
  }
  shape.setAttribute('color',color)
  shells.set(w,shape)
  return shape
}
function paperCase(parent,shade,w,h,d){
  if(!papers.has(shade)){
    const paper=cardboard(shade).clone()
    paper.vertexColors=true
    papers.set(shade,paper)
  }
  const mesh=new T.Mesh(foldedCase(w,h,d),papers.get(shade))
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
}
let paperEdge
export function edgeStock(){
  return paperEdge??=decal((g,w,h)=>{
    g.fillStyle='#d6a773';g.fillRect(0,0,w,h)
    g.fillStyle='#f2c893';g.fillRect(0,0,w,4);g.fillRect(0,h-3,w,3)
    g.beginPath()
    for(let x=0;x<=w;x+=12){
      g.moveTo(x,h-4);g.quadraticCurveTo(x+6,-h*.37,x+12,h-4)
    }
    g.lineWidth=2.2;g.strokeStyle='#91633b';g.stroke()
  },768,16)
}
export function upright(){
  return arrows??=decal(g=>{
    g.fillStyle='#73472b';g.fillRect(16,101,96,8)
    for(const x of [42,86]){
      g.fillRect(x-6,37,12,55)
      g.beginPath();g.moveTo(x,10);g.lineTo(x-20,42);g.lineTo(x+20,42);g.fill()
    }
  },128,128)
}
// 교육용 인쇄 무늬. 앞·뒷표식과 각 숫자의 네 자리 이진값을 굵고 가는 막대 쌍으로 그린다.
// 자릿수와 자릿값이 같으면 상자, 포장대, 돋보기와 연습 수첩에서 같은 무늬가 나온다.
function printBars(g,id){
  const bars=[3,1,2,1]
  for(const digit of String(id).padStart(3,'0')){
    for(const mask of [8,4,2,1]){
      if(Number(digit)&mask)bars.push(4,1)
      else bars.push(1,4)
    }
    bars.push(2)
  }
  bars.push(1,3,1,2)
  const step=271/bars.reduce((sum,bar)=>sum+bar+1.5,0)
  let x=24
  for(const bar of bars){
    g.fillRect(Math.round(x),163,Math.max(1,Math.round(step*bar)),70)
    x+=step*(bar+1.5)
  }
}
export function waybill(b,covered=false){
  return (g,w,h)=>{
    const lane=lanes[b.lane]
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.fillStyle=covered?'#535d6c':lane.color;g.fillRect(0,0,w,144)
    words(g,covered?'확인 중':lane.code+' '+lane.name,w*.50,76,111,paper,b.star?390:461)
    if(b.star)star(g,459,69,35,'#ffda62')
    g.fillStyle=ink
    printBars(g,b.id)
    words(g,String(b.id),399,201,78,ink,178)
    if(b.fault==='tape'&&covered){
      g.fillStyle='#ff7932';g.fillRect(0,112,512,25)
    }
  }
}
const print=(b,covered)=>decal(waybill(b,covered))
const badges={}
function badge(kind){
  if(!badges[kind])badges[kind]=decal((g,w,h)=>{
    g.fillStyle=kind==='heavy'?'#245179':'#b6382c';g.fillRect(0,0,w,h)
    words(g,kinds[kind],w/2,h/2+2,59,paper,363)
  },384,78)
  return badges[kind]
}
const outlineBase=new T.EdgesGeometry(new T.BoxGeometry())
const trim=new T.LineBasicMaterial({color:'#fff09c',transparent:true,opacity:.95})
const ghost=new T.MeshBasicMaterial({color:'#71ffe1',opacity:.21,transparent:true,depthWrite:false})
const aim=new T.MeshBasicMaterial({color:'#35ffd9',opacity:.55,transparent:true,depthWrite:false})
const bad=new T.MeshBasicMaterial({color:'#f3655f',opacity:.15,transparent:true,depthWrite:false})
export function placementSlot(parent){
  const o=group(parent),fog=box(o,ghost,0,0,0,.965,.743,.86)
  const edge=new T.LineSegments(outlineBase,trim)
  edge.scale.copy(fog.scale)
  o.add(edge)
  return {o,set(place,valid,preview=false){
    o.position.set(place.x-1.5,.62+.39+.78*place.y,-.58)
    fog.material=preview?aim:valid?ghost:bad
    edge.visible=preview||valid
  }}
}
let cooker
function riceLabel(){
  return cooker??=decal((g,w,h)=>{
    g.fillStyle='#fee5bc';g.fillRect(0,0,w,h)
    g.fillStyle='#245463'
    g.beginPath();g.roundRect(81,61,262,172,47);g.fill()
    g.fillStyle='#bf5135';g.fillRect(84,106,256,22)
    g.fillStyle='#ffd588';g.fillRect(167,147,90,47)
    g.fillStyle='#245463';g.fillRect(169,29,86,32)
    words(g,'밥솥',w/2,295,75,ink)
  },416,354)
}
// 넓은 짐의 양쪽 프레스 홈. 중앙 송장과 별도로 손을 대는 면을 구분한다.
function handhold(){
  return gripSlot??=decal((g,w,h)=>{
    const inset=(pad,color)=>{
      g.fillStyle=color;g.beginPath()
      g.roundRect(pad,pad,w-pad*2,h-pad*2,(h-pad*2)*.45);g.fill()
    }
    inset(0,'#88532f')
    inset(4,'#efba78')
    const shadow=g.createLinearGradient(0,9,0,h-9)
    shadow.addColorStop(0,'#301d14');shadow.addColorStop(.64,'#563320');shadow.addColorStop(1,'#95613a')
    inset(11,shadow)
    g.fillStyle='#b48050';g.fillRect(35,11,w-70,7)
    g.fillStyle='#ffd69c';g.fillRect(35,h-10,w-70,3)
  },156,86)
}
export function carton(b){
  const root=new T.Group()
  const w=b.w-.045,h=.744,d=.86
  const shade=b.star?'#df9c4e':['#be8658','#cf9258','#d69f61','#cb8d4e'][b.id%4]
  paperCase(root,shade,w,h,d)
  const tape=b.star?'#f9ca6b':'#e7bb78'
  box(root,tape,0,h/2+.003,0,w-.021,.008,.118)
  for(const side of [-1,1]){
    box(root,tape,w/2*side,0,0,.006,h-.021,.118)
    if(side>0)plane(root,edgeStock(),0,.352,.433,w-.044,.024)
    else box(root,'#855334',0,-.35,.43,w-.052,.021,.004)
    box(root,tape,w*.388*side,.223,d/2+.003,.075,.291,.008)
  }
  box(root,'#925834',0,h/2+.009,0,w-.021,.005,.007)
  if(!b.rice)plane(root,upright(),w/2-.086,-.261,.438,.143,.143)
  const front=plane(root,print(b,false),0,.044,.44,b.w===2&&!b.rice?1.113:.848,.45)
  const top=plane(root,front.material,0,.382,0,.688,.346)
  top.rotation.x=-Math.PI/2
  const original=front.material
  const hidden=b.fault?print(b,true):null
  if(b.kind!=='plain'){
    plane(root,badge(b.kind),b.w===1?-.035:0,-.26,.443,b.w===2?1.075:.707,.157)
    const band=mat(b.kind==='heavy'?'#254459':'#bd4c35')
    box(root,band,0,.319,.434,w,.033,.005)
    for(const sign of [-1,1])box(root,band,sign*w/2,.319,.001,.006,.033,d)
  }
  if(b.rice){
    for(const s of [-1,1])plane(root,riceLabel(),s*.635,.003,.443,.366,.312)
  }
  if(b.w===2&&!b.rice){
    for(const side of [-1,1])plane(root,handhold(),side*.774,-.018,.438,.232,.129)
  }
  const glow=new T.LineSegments(outlineBase,trim)
  glow.scale.set(w+.023,h+.021,d+.022)
  root.add(glow)
  const halo=box(root,ghost,0,0,0,w+.012,h+.014,d+.016)
  root.userData={glow,halo,front,top,original,hidden}
  return root
}
export function updateCarton(root,selected,covered){
  const {glow,halo,front,top,original,hidden}=root.userData
  glow.visible=halo.visible=selected
  front.material=top.material=(covered&&hidden)||original
}
export function releaseCarton(root){
  const {original,hidden}=root.userData
  for(const material of [original,hidden])if(material){
    material.map.dispose()
    material.dispose()
  }
  root.removeFromParent()
}
