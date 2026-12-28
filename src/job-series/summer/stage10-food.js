import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {at,box,group,mesh,plane,decal,words} from './kit.js'
import {batch} from './batch.js'

const {sin,cos,sqrt,PI}=Math, tau=PI*2
const blend=(a,b,s)=>new T.Color(a).lerp(new T.Color(b),s)
const point=(x,y,z)=>new T.Vector3(x,y,z)
export const red='#d84139',butter='#ffe38f',milk='#fff8df',dark='#552e36',teal='#22897f'
const shapeCache=new Map(),modelCache=new Map(),decalCache=new Map()
function shape(id,build){
  if(!shapeCache.has(id))shapeCache.set(id,build())
  return shapeCache.get(id)
}
function texture(id,draw,w,h){
  if(!decalCache.has(id))decalCache.set(id,decal(draw,w,h))
  return decalCache.get(id)
}
export function rail(g,c,x,y,z,w,h,d,r=.014){
  const rad=Math.min(r,w*.48,d*.48),edge=Math.min(rad*.35,h*.3)
  const geo=shape([w,h,d,r].join('/'),()=>{
    const curve=new T.Shape(),a=w/2-edge,b=d/2-edge,k=rad-edge
    curve.moveTo(-a+k,-b);curve.lineTo(a-k,-b);curve.quadraticCurveTo(a,-b,a,-b+k)
    curve.lineTo(a,b-k);curve.quadraticCurveTo(a,b,a-k,b)
    curve.lineTo(-a+k,b);curve.quadraticCurveTo(-a,b,-a,b-k)
    curve.lineTo(-a,-b+k);curve.quadraticCurveTo(-a,-b,-a+k,-b)
    const e=new T.ExtrudeGeometry(curve,{depth:h-2*edge,bevelThickness:edge,bevelSize:edge,bevelSegments:2,curveSegments:4})
    return e.rotateX(-PI/2).center()
  })
  return mesh(g,geo,c,x,y,z)
}
export function rod(g,c,x,y,z,r,h,top=r,n=16){
  const geo=shape('c'+top/r+'-'+n,()=>new T.CylinderGeometry(top/r,1,1,n))
  const o=mesh(g,geo,c,x,y,z)
  o.scale.set(r,h,r)
  return o
}
export function orb(g,c,x,y,z,a,b=a,d=a){
  const o=mesh(g,shape('orb',()=>new T.SphereGeometry(1,14,9)),c,x,y,z)
  o.scale.set(a,b,d)
  return o
}
export function shadow(g,x,y,z,w,d){
  const m=texture('shadow',(ctx,W,H)=>{
    const radial=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2)
    radial.addColorStop(0,'rgba(45,16,4,.47)');radial.addColorStop(.62,'rgba(47,16,8,.23)');radial.addColorStop(1,'rgba(41,14,7,0)')
    ctx.fillStyle=radial;ctx.fillRect(0,0,W,H)
  },128,128)
  m.depthWrite=false;m.alphaTest=.006
  const s=plane(g,m,x,y,z,w,d);s.rotation.x=-PI/2
  return s
}
// 사각 받침용 접촉 음영. 재질과 128px 텍스처 하나를 모든 기기가 공유한다.
export function footprint(g,x,y,z,w,d){
  const m=texture('footprint',(ctx,W,H)=>{
    const image=ctx.createImageData(W,H)
    const edge=v=>{
      const t=Math.min(1,(1-Math.abs(v))/.3)
      return t*t*(3-2*t)
    }
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const k=(j*W+i)*4
      image.data[k]=45;image.data[k+1]=20;image.data[k+2]=9
      image.data[k+3]=128*edge((i+.5)/W*2-1)*edge((j+.5)/H*2-1)
    }
    ctx.putImageData(image,0,0)
  },128,128)
  m.depthWrite=false;m.alphaTest=.006
  const s=plane(g,m,x,y,z,w,d)
  s.rotation.x=-PI/2;s.renderOrder=1
  return s
}
export function linen(g,x,y,z,w,d){
  const cloth=texture('cloth',(ctx,W,H)=>{
    ctx.fillStyle=milk;ctx.fillRect(0,0,W,H)
    ctx.fillStyle='#f375672b'
    for(let i=0;i<W;i+=64){ctx.fillRect(i,0,32,H);ctx.fillRect(0,i, W,32)}
    ctx.strokeStyle='#d34e3e88';ctx.lineWidth=2
    ctx.strokeRect(10,10,W-20,H-20)
  },512,384)
  const p=plane(g,cloth,x,y,z,w,d);p.rotation.x=-PI/2
  return p
}
export function bunMark(g,x,y,r,color=red){
  g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=color;g.strokeStyle=color;g.lineWidth=.16;g.lineCap='round'
  g.beginPath();g.arc(0,-.04,.8,PI,tau);g.fill()
  g.beginPath();g.moveTo(-.81,.16);g.bezierCurveTo(-.16,-.15,.14,.5,.81,.15);g.stroke()
  g.beginPath();g.moveTo(-.72,.45);g.bezierCurveTo(-.7,.8,.7,.8,.72,.45);g.fill()
  g.lineWidth=.085
  for(let i=0;i<=4;i++){
    const a=PI*(1+(i+1)/6)
    g.beginPath();g.moveTo(.96*cos(a),.96*sin(a));g.lineTo(1.13*cos(a),1.13*sin(a));g.stroke()
  }
  g.restore()
}
export function logo(g,x,y,z,w,f=red){
  const m=texture('m'+f,(ctx,W,H)=>bunMark(ctx,W/2,H/2+H*.05,W*.4,f),192,192)
  return plane(g,m,x,y,z,w,w)
}
export function writing(g,s,x,y,z,w,h,ink=milk){
  const m=texture('w'+ink+s,(ctx,W,H)=>words(ctx,s,W/2,H/2,H*.78,ink,W*.95),512,128)
  return plane(g,m,x,y,z,w,h)
}
export const thickness={base:.023,crown:.045,lettuce:.012,cheese:.005,patty:.021,pickle:.008,tomato:.012}
const grilled=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58})
const juicy=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.34})
const raw=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})

function layer(kind){
  return sculpt(kind,({grid,shell,oval,sweep})=>{
    if(kind==='base')shell((j,a)=>blend(['#ab542e','#e69040','#f4af51','#ffd17a','#d7863e','#ffd897'][j],'#ffa95b',.11+.1*sin(15*a)),
      [[0,0,0],[.001,.081,.081],[.005,.091,.091],[.019,.094,.094],[.022,.089,.089],[.023,0,0]],42)
    else if(kind==='crown'){
      // 잘린 단면은 밝게 두고 둥근 윗면은 구워진 얼룩과 가장자리의 잔주름을 살린다.
      grid(76,14,(u,v)=>{
        const a=tau*u,r=.096*cos(v*1.571)*(1+.008*sin(12*a)+.006*cos(17*a+v))
        const h=.006+.041*sin(v*1.571)+.0007*cos(31*a+v*4)*(1-v)
        const ink=blend('#f5b251','#ac431c',.09+.81*v+.06*cos(15*a+v*5)+.061*sin(25*a-v*12))
        return [point(r*sin(a),h,r*cos(a)),ink]
      })
      shell((j,a)=>blend(['#bf662e','#f2bd6d','#ffdb90','#f2a647'][j],'#fff4c2',.05+.042*sin(12*a)),
        [[0,0,0],[.001,.089,.089],[.003,.094,.094],[.0065,.0963,.0963]],76)
      for(let i=1;i<=42;i++){
        const a=2.399*i,r=.087*sqrt(i/43),h=.006+.041*sqrt(1-(r/.096)**2)
        const p=point(sin(a)*r,h+.001,cos(a)*r)
        const angle=i*5.74,A=new T.Vector3(cos(angle),0,sin(angle))
        A.y=-4.45*(A.x*p.x+A.z*p.z)/sqrt(1-(r/.096)**2)
        A.normalize()
        const B=point(-sin(angle),0,cos(angle))
        B.y=-4.45*(B.x*p.x+B.z*p.z)/sqrt(1-(r/.096)**2);B.normalize()
        grid(6,4,(u,v)=>{
          const t=PI*(v-.5)
          return [p.clone().addScaledVector(A,.0053*sin(t)).addScaledVector(B,.002*cos(t)*cos(tau*u)).add(point(0,.00165*cos(t)*sin(tau*u),0)),i%3?milk:'#ffe2ab']
        })
      }
    }else if(kind==='patty'){
      grid(64,10,(u,v)=>{
        const a=tau*u
        const edge=.096*(1+.024*cos(19*a)+.01*sin(a*31+v*4))
        const radius=edge*Math.min(1,Math.max(.001,2.35*sin(v*PI)))
        const relief=Math.min(1,radius*10)
        const h=v*.021+sin(a*29)*.0013*relief+.00065*sin(a*7+v*25)*relief
        return [point(sin(a)*radius,h,cos(a)*radius),blend('#351b19','#a04d28',.26+relief*(.17*cos(11*a)*sin(36*v)+.18*sin(35*a+v*41)))]
      })
      for(let i=0;i<54;i++){
        const a=i*2.393,r=.0945+.002*cos(19*a)
        oval(i%3===0?'#5a2819':'#8c472b',r*sin(a),.011+.003*cos(23*a),r*cos(a),.0048,.0038,.0047,0,6,4)
      }
      for(let i=-2;i<=2;i++){
        const x=i*.03,d=sqrt(.087**2-x*x)
        sweep('#321a18',[[x,.021,-d],[x+.002,.021,0],[x,.021,d]],.0031,.001,[0,1,0],true,8,5)
      }
    }else if(kind==='lettuce'){
      // 넓이가 다른 잎 세 장을 포개고 줄기에서 가장자리 쪽으로 갈라지는 잎맥을 얹는다.
      for(const [i,angle] of [-.42,1.74,3.58].entries()){
        const c=cos(angle),s=sin(angle)
        const at=(u,v)=>{
          const edge=(.061+.003*i)*Math.max(.024,sin(PI*v**1.28))**.64
          const ruffle=(.048*sin(19*v+i)+.037*cos(58*v+2*i)+.064*cos(31*v+i))*u**4
          const x=edge*u*(1+ruffle)+.012*sin(3.93*v+i)
          const z=(.156+.004*i)*v-.059+.005*cos(11*u+i)*v**3+.003*sin(18*v)*u
          const h=.0019+.0038*i+.0012*sin(9*v+i)+.0037*(1-Math.abs(u))+
            u**2*(.002+.004*cos(22*v+3*u+i)+.003*sin(46*v+4*u))
          return [x*c-z*s,h,x*s+z*c]
        }
        grid(20,27,(x,v)=>{
          const u=2*x-1
          const base=i===0?'#29702c':i===1?'#388c27':'#499326'
          const tone=.096+.19*v+.25*u**4+.115*Math.max(0,1-6*Math.abs(u))+.046*cos(29*v-8*u)
          return [point(...at(u,v)),blend(base,'#e6f87b',tone)]
        })
        const vein=(u,v)=>{
          const a=at(u,v)
          a[1]+=.00065
          return a
        }
        sweep('#cedd85',[.014,.23,.47,.73,.97].map(v=>vein(0,v)),.002,.0011,[0,1,0],t=>1.04-.88*t,10,6)
        for(let n=0;n<4;n++)for(const side of [-1,1]){
          const a=.13+.166*n+.021*side
          sweep('#bada6e',[[0,a],[.39*side,a+.055],[.78*side,a+.173]].map(([u,v])=>vein(u,v)),.00085,.00065,[0,1,0],true,6,4)
        }
      }
    }else if(kind==='cheese'){
      grid(22,22,(u,v)=>{
        const a=(u-.5)*.165,b=(v-.5)*.165,r=sqrt(a*a+b*b),h=.006-Math.max(0,r-.085)**2*(20+6*sin(a*19+b*18))
        return [point(.859*a-.512*b,h,.512*a+.859*b),blend('#e56415','#ffce35',Math.max(.1,.96-(r/.114)**4))]
      })
    }else if(kind==='pickle'||kind==='tomato'){
      const pickle=kind==='pickle'
      const n=pickle?4:2,r=pickle?.031:.053,p=pickle?.047:.043,h=thickness[kind]
      for(let i=0;i<n;i++){
        const a=tau*i/n+.74-.21*(i%2),x=p*cos(a),z=p*sin(a),y=i*.00054
        shell((j,b)=>!pickle?['#a6261e','#c52317','#ee3528','#ff6c49','#e8391b'][j]:
          j<3?blend('#16462d','#759e22',.5+.44*sin(b*17)):'#829834',[
            [y,0,0,z,x],[y,r*.95,r*.95,z,x],[y+h*.83,r,r,z,x],[y+h,r*.92,r*.92,z,x],[y+h,0,0,z,x]],32)
        grid(44,9,(u,v)=>{
          const b=tau*u,d=r*.918*v,seed=cos(b*(pickle?3:5)+i*1.79)
          const value=pickle?.17+.41*(1-v)+.24*seed+.16*cos(12*b)*v:.29+.27*seed+.24*sin(v*9)
          const color=pickle?blend('#7a9b22','#fff2a6',Math.max(.07,value)):blend('#bb1c14','#ff8658',Math.max(.05,value))
          return [point(x+d*sin(b),y+h+.0003+.00055*cos(11*d/r)*v,z+d*cos(b)),color]
        })
        for(let j=0;j<12;j++){
          const f=tau*j/12+i,radius=r*(.45+.18*sin(j*1.7))
          oval(pickle?'#e8df8f':'#ffb468',x+radius*sin(f),y+h+.001,z+radius*cos(f),pickle?.002:.0025,.0008,.00135,0,5,3)
        }
      }
    }
  },['pickle','tomato','cheese'].includes(kind)?juicy:kind==='lettuce'?raw:grilled)
}
function full(kind){
  const g=new T.Group()
  let y=0
  const pieces=['base','lettuce','patty',...(kind==='double'||kind==='signature'?['cheese']:[]),'tomato',...(kind==='last'?[]:['pickle']),'crown']
  for(const p of pieces){food(g,p,0,y,0);y+=thickness[p]}
  return batch(g)
}
function chips(){
  const g=new T.Group()
  const colors=['#ffbf46','#ffe184','#f6ac37']
  for(let i=0;i<23;i++){
    const h=.094+.032*sin(i*3.573)
    const s=box(g,colors[i%3],(i%7-3)*.016,.098+h*.33,(Math.floor(i/7)-1.5)*.015,.014,h,.013)
    s.rotation.set(.22*sin(i*.51),.28*cos(i*.87),.16*cos(i*3.57)-(i%7-3)*.066)
  }
  const sleeve=sculpt('감자 봉투',({grid,shell})=>{
    shell('#9f292a',[[0,0,0],[.002,.043,.022],[.012,.047,.025]])
    grid(28,5,(u,v)=>{
      const a=u*tau
      return [point((.045+.018*v)*sin(a),.003+v*(.106-.035*cos(a)),(.024+.01*v)*cos(a)),v>.9?butter:red]
    })
  })
  g.add(sleeve)
  logo(g,0,.042,.03,.058,butter).rotation.x=-.09
  return batch(g)
}
export const liquid={juice:'#ffa13a',cola:'#743324',lime:'#a7cf64'}
const glassWall=new T.MeshStandardMaterial({color:'#b7e3ef',roughness:.15,transparent:true,opacity:.31,depthWrite:false})
const trims={juice:'#e87740',lime:'#288873',cola:'#bd4036'}
// 고를 때부터 폭과 입구, 밴드 색과 로고가 이어진다. 음료와 덮개는 각각 다른 동작에서 추가한다.
export function cupBody(parent,kind){
  const g=group(parent),tone=trims[kind]
  const shell=mesh(g,shape('openCup',()=>new T.CylinderGeometry(.084,.068,.166,32,1,true)),glassWall,0,.083,0)
  shell.castShadow=false
  rod(g,tone,0,.007,0,.07,.014,.071,30)
  // 윗면이 없는 얇은 띠여서 빈 컵의 내부와 바닥까지 보인다.
  const sleeve=mesh(g,shape('cupSleeve',()=>new T.CylinderGeometry(.078,.0715,.061,32,1,true)),tone,0,.065,0)
  sleeve.castShadow=false
  const rim=mesh(g,shape('lip',()=>new T.TorusGeometry(.084,.0038,7,32)),milk,0,.165,0)
  rim.rotation.x=PI/2
  for(const side of [-1,1])box(g,matGlass(),side*.073,.089,.023,.003,.149,.006).rotation.z=-side*.093
  for(let j=0;j<3;j++)box(g,milk,.03,.108+j*.017,.075,.024,.002,.004)
  logo(g,0,.065,.078,.064,milk).rotation.x=-.092
  return batch(g)
}
function matGlass(){
  return shape('cupHighlights',()=>new T.MeshBasicMaterial({color:'#e6fffd'}))
}
export function cupLid(parent){
  const g=group(parent)
  rod(g,milk,0,0,0,.086,.013,.085,32)
  rod(g,'#ffe3b6',0,.009,0,.081,.011,.074,32)
  rod(g,milk,0,.016,0,.074,.007,.069,32)
  rod(g,red,0,.02,0,.014,.004)
  return batch(g)
}
function glass(kind,open=false){
  const g=new T.Group()
  cupBody(g,kind)
  if(!open){
    rod(g,liquid[kind],0,.065,0,.066,.116,.078,28)
    cupLid(g).position.y=.167
  }
  return g
}
function tray(){
  const g=new T.Group()
  rail(g,'#862b30',0,.01,0,.424,.02,.301,.026)
  rail(g,red,0,.02,0,.418,.014,.296,.026)
  linen(g,0,.028,0,.38,.254)
  return batch(g)
}
function kraft(){
  const g=new T.Group()
  g.add(sculpt('손잡이 종이봉투',({panel,sweep})=>{
    panel('#dc985b',[[-.12,.011,.073],[.12,.011,.073],[.12,.254,.071],[-.12,.254,.071]])
    panel('#b16a35',[[-.12,.011,-.073],[.12,.011,-.073],[.12,.254,-.071],[-.12,.254,-.071]])
    for(const s of [-1,1]){
      panel('#bd7943',[[s*.12,.011,.073],[s*.12,.011,-.073],[s*.12,.254,-.071],[s*.12,.254,.071]])
      panel('#a66938',[[s*.121,.011,0],[s*.121,.254,-.071],[s*.121,.238,.019]])
      const z=s*.038
      sweep('#9d562c',[[-.042,.204,z],[-.044,.264,z],[-.029,.303,z],[0,.31,z],[.029,.303,z],[.044,.264,z],[.042,.204,z]],.007,.004)
    }
  }))
  box(g,'#edb879',0,.231,0,.247,.035,.148)
  box(g,red,0,.022,0,.244,.02,.147)
  box(g,red,0,.229,.075,.036,.063,.004)
  logo(g,0,.144,.075,.102)
  writing(g,'노을버거',0,.08,.075,.135,.036,dark)
  return batch(g)
}
function clamshell(){
  const g=new T.Group()
  rail(g,'#f0d191',0,.025,0,.208,.05,.192,.021)
  rail(g,'#faedcb',0,.073,0,.218,.052,.202,.025)
  rail(g,red,0,.05,0,.226,.007,.209,.024)
  logo(g,0,.1,.005,.119).rotation.x=-PI/2
  writing(g,'노을버거',0,.078,.103,.123,.032,red)
  return batch(g)
}
function gloves(kind){
  const tray=new T.Group()
  const used=kind==='usedGloves',wet=kind==='wetGloves'
  const color=used?'#f4ac36':wet?'#b7daef':'#fffbe6'
  for(const side of [-1,1]){
    const hand=group(tray,side*.051,.077,0)
    hand.rotation.x=.961;hand.rotation.z=side*.123
    rail(hand,color,0,0,0,.077,.029,.083,.019)
    rail(hand,used?'#c77821':wet?'#568ca6':'#5bb6ac',0,0,.059,.077,.026,.037,.011)
    for(let i=0;i<4;i++){
      const l=[.027,.037,.041,.038][side===1?i:3-i]
      orb(hand,color,(i-1.5)*.018,.002,-.03-l*.53,.009,.011,l)
    }
    orb(hand,color,-side*.04,.001,-.006,.011,.015,.027).rotation.y=side*.53
    if(wet)for(let i=0;i<3;i++)orb(hand,'#328bb2',.023*sin(3.7*i+.9),.016,.018-.027*i,.008,.007,.011)
  }
  return batch(tray)
}
// 받침에 놓인 찬 치즈는 납작한 정사각형이다. 버거에 얹은 뒤에만 모서리가 처지는 치즈 메시를 쓴다.
function squareSlice(){
  const slice=sculpt('조립 전 사각 치즈',({grid,oval})=>{
    const top=(u,v,h)=>point((u-.5)*.172,h+(1-v)*.019,(v-.5)*.166)
    grid(8,8,(u,v)=>[top(u,v,.008),blend('#ffb731','#ffdc66',.14+.58*u+.11*v)])
    grid(8,8,(u,v)=>[top(1-u,v,.0005),'#ed9427'])
    for(const s of [0,1]){
      grid(8,1,(u,v)=>[top(s,u,.0005+.0075*v),'#e69522'])
      grid(8,1,(u,v)=>[top(u,s,.0005+.0075*v),'#ef9c26'])
    }
    for(const [u,v,r] of [[.21,.24,.0092],[.69,.34,.0063],[.38,.69,.0048]]){
      const p=top(u,v,.0081)
      oval('#ed9826',p.x,p.y,p.z,r,.0011,r,0,15,5)
      oval('#ffbf38',p.x+.0006,p.y+.0008,p.z+.001,r*.764,.00098,r*.764,0,13,4)
    }
  })
  return slice
}
function make(kind){
  if(kind==='cheeseSlice')return squareSlice()
  if(kind.endsWith('Gloves'))return gloves(kind)
  if(kind.endsWith('-empty'))return glass(kind.slice(0,-6),true)
  if(kind==='courierBag'){
    const b=new T.Group()
    rail(b,'#123b49',0,.099,0,.222,.196,.146,.016)
    rail(b,teal,0,.112,0,.229,.139,.15,.014)
    rail(b,butter,0,.073,0,.232,.016,.152,.011)
    for(const x of [-.061,.061])box(b,'#203b48',x,.221,0,.011,.071,.03)
    box(b,'#233d48',0,.251,0,.128,.014,.03)
    logo(b,0,.139,.077,.083,milk)
    return batch(b)
  }
  if(['burger','double','signature','last'].includes(kind))return full(kind)
  if(kind==='tray')return tray()
  if(kind==='bag')return kraft()
  if(kind==='box')return clamshell()
  if(kind==='fries')return chips()
  if(kind in liquid)return glass(kind)
  if(kind in thickness)return layer(kind)
  const g=new T.Group()
  rail(g,kind==='tag'?butter:milk,0,.004,0,.15,.008,.105,.009)
  logo(g,0,.01,.004,.075).rotation.x=-PI/2
  return g
}
export function food(g,kind,x=0,y=0,z=0,size=1){
  if(!modelCache.has(kind))modelCache.set(kind,make(kind))
  const m=modelCache.get(kind).clone()
  m.name=kind;m.scale.setScalar(size)
  return at(g,m,x,y,z)
}
export function setMeal(g,x,y,z,size=1,meal='signature',flavor='cola'){
  const root=group(g,x,y,z);root.scale.setScalar(size)
  food(root,'tray')
  food(root,meal,-.059,.029,.022,.98)
  food(root,'fries',.067,.029,-.051,.89).rotation.y=.32
  food(root,flavor,.139,.029,.035,.82)
  return root
}
export function mealTicket(g,x,y,z){
  const t=group(g,x,y,z)
  box(t,milk,0,0,0,.15,.22,.003)
  logo(t,0,.064,.002,.058)
  const digits=placard(t,.139,.056)
  digits.position.z=.003;digits.userData.show('100',milk,dark)
  t.userData.digits=digits
  for(let i=0;i<16;i++)box(t,dark,.006*i-.045,-.072,.002,.002+i%3*.001,.029,.001)
  return batch(t)
}
export function glows(g,c,x,y,z,w){
  const matl=texture('glow'+c,(ctx,W,H)=>{
    const radius=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2)
    radius.addColorStop(0,c+'e0');radius.addColorStop(.28,c+'4e');radius.addColorStop(1,c+'00')
    ctx.fillStyle=radius;ctx.fillRect(0,0,W,H)
  },128,128)
  matl.alphaTest=.002;matl.depthWrite=false;matl.blending=T.AdditiveBlending
  return plane(g,matl,x,y,z,w,w)
}
export function printStrip(g,x,y,z,w,h,draw){
  const matl=decal(draw,512,1024)
  matl.side=T.DoubleSide
  const p=plane(g,matl,x,y,z,w,h)
  return p
}
// 별도의 렌더 타깃 없이 주문번호와 안내 문구가 바뀔 때만 텍스처를 다시 그린다.
export function placard(g,w=.28,h=.089){
  const matl=decal(()=>{},448,144),label=plane(g,matl,0,0,0,w,h)
  let prev=''
  label.userData.show=(s,background=dark,color=milk)=>{
    const key=s+'|'+background+'|'+color
    if(prev===key)return
    prev=key
    const ctx=matl.map.image.getContext('2d')
    ctx.clearRect(0,0,448,144)
    ctx.fillStyle=background;ctx.beginPath();ctx.roundRect(3,3,442,138,23);ctx.fill()
    ctx.strokeStyle=color+'55';ctx.lineWidth=3;ctx.stroke()
    words(ctx,s,224,73,79,color,411)
    matl.map.needsUpdate=true
  }
  return label
}
export function printedClock(g,x,y,z,w,h,time='19:20'){
  const base=group(g,x,y,z)
  box(base,'#502d32',0,0,0,w,h,.035)
  const sign=placard(base,w*.92,h*.86)
  sign.position.z=.019;sign.userData.show(time,'#382333','#ffbe62')
  return base
}


// 종이의 가장자리 색, 그림과 주문 문자를 함께 써서 같은 숫자의 배달·매장·포장을 구분한다.
export function ticketStand(root){
  const paper=group(root)
  const frame=group(paper)
  rail(frame,'#2d3c4d',0,.018,.01,.388,.037,.316,.033)
  rail(frame,'#607479',0,.043,.01,.366,.016,.304,.028)
  rail(frame,'#374955',0,.063,.065,.342,.038,.05,.013)
  rail(frame,'#9a7653',0,.136,-.036,.333,.016,.313,.02).rotation.x=.87
  for(const side of [-1,1])box(frame,dark,.169*side,.057,.072,.022,.046,.05)
  const face=group(paper,0,.148,-.027)
  face.rotation.x=.87-PI/2
  const print=decal(()=>{},448,420)
  plane(face,print,0,0,0,.332,.313)
  rail(face,'#403e4c',0,.156,.011,.106,.022,.012,.006)
  let prev='',ink=dark
  batch(frame)
  function show(text,category=''){
    const key=category+' '+text
    if(prev===key)return ink
    prev=key
    const way=category||(text.startsWith('B-')?'배달':text.startsWith('매장')?'매장':text.startsWith('포장')?'포장':text.includes(':')?'시간':'주문')
    ink={담당:'#1e5167',변경:'#a43132',재료:'#396958',매장:'#a92e27',배달:'#155f66',포장:'#8a441c',시간:'#58478a',주문:'#5b3943'}[way]
    const c=print.map.image.getContext('2d')
    c.fillStyle=milk;c.fillRect(0,0,448,420)
    c.fillStyle=ink;c.fillRect(0,0,448,118)
    const round=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
    const line=(...pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
    c.fillStyle=milk;c.strokeStyle=milk;c.lineWidth=9;c.lineCap='round';c.lineJoin='round'
    if(way==='배달'){
      round(37,37,72,42,7);round(118,49,30,31,6)
      for(const x of [64,130]){c.beginPath();c.arc(x,88,12,0,tau);c.fill()}
      line([13,43],[26,43]);line([20,63],[26,63])
    }else if(way==='담당'&&text==='음료대'){
      line([82,49],[93,22],[118,18])
      line([41,46],[129,46]);line([51,49],[59,99],[112,99],[119,49])
      round(59,62,53,24,6)
    }else if(way==='포장'||(way==='담당'&&text==='포장대')){
      round(50,44,82,55,6);c.beginPath();c.arc(91,48,24,PI,tau);c.stroke()
    }else if(way==='매장'){
      line([38,89],[142,89]);round(52,73,77,6,3)
      c.beginPath();c.arc(90,69,35,PI,tau);c.fill()
      round(84,22,12,14,4)
    }else if(way==='시간'){
      c.beginPath();c.arc(91,62,39,0,tau);c.stroke()
      line([91,35],[91,62],[111,76])
    }else bunMark(c,85,65,43,milk)
    words(c,way,282,67,75,milk,213)
    const digits=text.replace(/^(매장|포장) /,'')
    words(c,digits,224,202,digits.length<6?112:88,'#292033',391)
    c.fillStyle=ink
    for(let i=0;i<15;i++)round(30+i*26,277,14,4,1)
    for(let i=0;i<38;i++)c.fillRect(38+i*10,299,3+(i*i%6),49)
    words(c,'노 을 버 거',224,381,38,ink,300)
    print.map.needsUpdate=true
    return ink
  }
  return {paper,show}
}

