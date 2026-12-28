import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'

// 손목에서 팔꿈치 쪽으로 +y, 팔등 쪽으로 +z. 손목의 가로·세로 단면이 다르고
// 엄지 쪽 근육은 조금 더 먼저 두꺼워진다. 뼈와 소맷단까지의 길이는 집는 거리에 따라 늘리지 않는다.
const {PI,sin,cos,exp}=Math
const built=new Map()
const arc=(v,w)=>exp(-(v*v)/(w*w))
const vec=(x,y,z)=>new T.Vector3(x,y,z)
function arm(side,warm){
  const light=new T.Color(warm?'#e7a274':'#ffcba1')
  const shadow=new T.Color(warm?'#a3563d':'#c57253')
  const fabric=new T.Color('#da4438'),deep=new T.Color('#7c1e2b')
  const blend=(a,b,t)=>a.clone().lerp(b,Math.min(1,Math.max(0,t)))
  return sculpt('팔뚝과 접어 올린 소매',({grid,sweep,oval})=>{
    const sections=[
      [-.039,.026,.024],[-.022,.036,.028],[-.008,.039,.030],[.012,.038,.028],
      [.026,.035,.027],[.051,.036,.029],[.079,.039,.032],[.115,.044,.036],
      [.146,.052,.043],[.178,.055,.047],[.199,.056,.048],[.224,.053,.046],
      [.24,.05,.044],[.26,.048,.044],[.278,.046,.042]
    ]
    grid(32,sections.length-1,(u,_,k)=>{
      const [y,w,h]=sections[k],a=PI*2*u
      const sx=sin(a),cz=cos(a),toward=sx*side
      const radius=1+.074*arc(y-.008,.022)*arc(toward+.85,.48)+.029*arc(y-.12,.095)*sin(3*a+y*11)
      const tendon=.0026*arc(y-.083,.076)*arc(toward-.34,.21)
      const x=w*sx*radius+.010*side*sin((y+.013)*PI/.29)
      const z=h*cz*radius+tendon+.011*sin(y*PI/.284)
      const cavity=arc(y-.246,.026)+.24*arc(y-.024,.004)+.12*arc(y-.035,.005)
      return [vec(x,y,z),blend(shadow,light,.725+.185*cz-.39*cavity+.05*toward)]
    })
    oval(blend(shadow,light,.71),-.031*side,.011,.002,.0095,.015,.012,0,9,7)
    // 두 겹의 말아 올린 옷단과 비스듬한 봉제선은 팔꿈치 방향으로 함께 휜다.
    const rows=[
      [.235,.043,.040],[.236,.061,.057],[.241,.068,.064],[.249,.069,.063],
      [.253,.067,.06],[.261,.068,.063],[.274,.071,.066],[.278,.071,.065],
      [.281,.06,.058],[.286,.061,.058],[.296,.071,.065],[.305,.078,.072],
      [.312,.076,.07],[.325,.066,.059],[.338,.069,.066],[.36,.079,.069],
      [.389,.075,.069],[.413,.076,.071],[.476,.086,.08],[.59,.085,.081],
      [.688,.08,.078],[.798,.09,.087],[1.12,.123,.1],[1.72,.133,.112]
    ]
    const edgeY=(a,y)=>y+.005*sin(a*2+1)+.005*side*sin(a+.48)
    function section(a,y,w,h){
      const d=Math.max(0,y-.246),fold=arc(y-.321,.087)
      const crease=sin(a*6+21*d)+.69*cos(a*3+6*d)+.21*sin(a*12-8*d)
      const dr=(.0014+.0036*fold)*crease
      const elbow=Math.max(0,d-.093)
      return vec((w+dr)*sin(a)-side*(.011*d+.205*elbow*elbow+.024*sin(4.52*d)),
        edgeY(a,y)+.005*fold*sin(3*a+9*d),(h+dr)*cos(a)+.008+.015*sin(4.25*d)-.074*elbow)
    }
    grid(38,rows.length-1,(u,_,i)=>{
      const a=u*2*PI,[y,w,h]=rows[i]
      const crease=.041*cos(a*6+y*24)-.074*sin(3*a+y*19)
      const depth=[0,1,4,8,9,13,16,20].includes(i)?.36:0
      return [section(a,y,w,h),blend(deep,fabric,.793-depth+.109*cos(a)+crease)]
    })
    for(const [base,color]of [[.249,'#ffd879'],[.266,'#f9c062']]){
      grid(38,1,(u,v)=>[section(u*2*PI,Number(base)+v*.005,.070+(Number(base)-.25)*.13,.065+(Number(base)-.25)*.12),color])
    }
    for(let i=0;i<9;i++){
      const y=.356+i*.012
      const points=[0,.003,.006].map(d=>section(side*.646,y+d,.081,.074).toArray())
      sweep('#f77d57',points,.0011,.0011,[1,0,0],true,3,4)
    }
  })
}

function glove(){
  return sculpt('고무 장갑 손목의 주름',({grid})=>{
    const rows=[[-.047,.032,.028],[-.031,.042,.033],[-.009,.046,.036],[.006,.044,.033],
      [.014,.042,.034],[.021,.043,.033],[.025,.046,.035],[.031,.042,.033],
      [.038,.046,.039],[.044,.047,.04],[.05,.042,.036],[.049,.034,.03]]
    grid(30,rows.length-1,(u,_,i)=>{
      const a=2*PI*u,[y,w,h]=rows[i],crease=.002*cos(a*6-y*4)+.0013*sin(a*9+y*55)
      return [vec((w+crease)*sin(a),y+.003*sin(a*2+54*y)+.004*sin(a+.45),(h+crease)*cos(a)+.002),
        [3,7,11].includes(i)?'#b6d0c6':i===4?'#d9e8df':'#faffed']
    })
  })
}
export function forearm(side,warm=false,gloved=false){
  const id=side+(warm?'w':'n')
  if(!built.has(id))built.set(id,arm(side,warm))
  const model=built.get(id).clone()
  if(gloved){
    if(!built.has('glove'))built.set('glove',glove())
    model.add(built.get('glove').clone())
  }
  return model
}
const x=new T.Vector3(),up=new T.Vector3(0,1,0),z=new T.Vector3(),axes=new T.Matrix4()
export function faceArm(model,axis){
  axis.normalize()
  x.crossVectors(axis,up)
  if(x.lengthSq()<1e-6)x.set(1,0,0)
  x.normalize()
  z.crossVectors(x,axis)
  model.quaternion.setFromRotationMatrix(axes.makeBasis(x,axis,z))
}

