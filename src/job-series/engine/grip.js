import {Vector3,CatmullRomCurve3,Color} from './vendor/three.module.js'
import {sculpt} from './minjae.js'

// 물건의 접점을 원점으로 삼고 왼손은 같은 자세를 좌우로 뒤집는다.
// 접시와 쟁반은 아래에서 받치고, 유리잔은 아랫부분, 수저는 손잡이만 잡는다.
const hands=new Map()
// 식당의 가까운 1인칭 장면에서 손목–팔꿈치–상완의 방향을 분리한다.
// 손가락 원점은 그대로 둬 펜과 판독기에서 손가락의 접촉점이 바뀌지 않는다.
function foldedSleeve({grid,sweep,oval},wrist,kind){
  const [x,y,z]=wrist
  const p=(u,v,w)=>[x+u,y+v,z+w]
  const pen=kind==='pen',cash=kind==='cashGrip'
  // 수저와 카드를 잡는 팔은 시야의 아래쪽에서 들어온다. 상완을 화면을 가로지르는 방향으로 펴지 않는다.
  const path=pen?[p(.039,.029,.017),p(.112,.035,.046),p(.181,.041,.07),p(.264,.041,.108),
      p(.334,.045,.164),p(.395,.103,.26),p(.574,.223,.446),p(.953,.33,.65)]:
    cash?[p(.027,.004,.052),p(.044,.005,.122),p(.083,.01,.201),p(.117,.016,.297),
      p(.151,.031,.387),p(.201,.103,.503),p(.335,.215,.692),p(.662,.371,1.055)]:
    [p(.029,.005,.059),p(.068,.008,.136),p(.123,.013,.219),p(.184,.016,.307),
      p(.228,.026,.393),p(.269,.057,.552),p(.341,.099,.898),p(.534,.223,1.932)]
  const curve=new CatmullRomCurve3(path.map(v=>new Vector3(...v)))
  const axis=new Vector3(),normal=new Vector3(),across=new Vector3(),up=new Vector3(0,1,0)
  const seam=new Color('#bb987d'),linen=new Color('#ebd2b6')
  const point=(t,a,lift=0)=>{
    const where=curve.getPoint(t)
    curve.getTangent(t,axis)
    across.crossVectors(axis,up).normalize()
    normal.crossVectors(across,axis).normalize()
    const elbow=Math.exp(-(((t-.532)/.099)**2))
    const ripple=.0009*Math.sin(61*t+.8*Math.cos(a))+.0007*Math.cos(6*a+12*t)
    const pleat=elbow*(.0036*Math.sin(74*t+1.913*Math.cos(a))-.0017*Math.cos(3*a))
    const cuff=cash?.034:.039
    const forearm=.012*Math.exp(-(((t-.384)/.149)**2))
    const shoulder=(cash?.017:.021)*Math.max(0,Math.min(1,(t-.535)*3.95))
    const radius=cuff+.0028*t+forearm+shoulder+pleat+ripple+lift
    return where.addScaledVector(across,radius*Math.sin(a)).addScaledVector(normal,.939*radius*Math.cos(a))
  }
  sweep('#e7a479',[p(-.017,-.004,-.007),wrist,path[0],path[1]],.031,.028,[0,1,0],t=>.919+.169*t,10,17)
  grid(23,65,(u,t)=>{
    const a=2*Math.PI*u
    const shade=.173+.118*Math.sin(61*t+1.9*Math.cos(a))+.057*Math.sin(5*a+14*t)+.132*Math.exp(-(((t-.556)/.076)**2))
    return [point(t,a),linen.clone().lerp(seam,shade)]
  })
  const hem=[path[0],curve.getPoint(.042).toArray(),curve.getPoint(.085).toArray()]
  const band=cash?.038:.043
  sweep('#714639',hem,band,band*.951,[0,1,0],t=>1+.059*t,9,21)
  for(const v of [.013,.068])sweep('#d8a260',[curve.getPoint(v).toArray(),curve.getPoint(v+.007).toArray()],
    band+.0009+v*.026,band*.946+.001+v*.026,[0,1,0],false,2,24)
  const pin=point(.042,.31,.006)
  oval('#cf9a58',pin.x,pin.y,pin.z,.005,.003,.005,0,9,7)
  sweep('#be9974',Array.from({length:29},(_,i)=>point(.081+i*.032,-.69,.0006).toArray()),.001,.00091,[0,1,0],false,35,5)
}

// 펜촉의 좌표를 원점으로 삼아 필기 순서와 손목의 움직임을 함께 계산한다.
function writer(){
  return sculpt('삼점 잡기로 인계표에 쓰는 오른손',({grid,oval,sweep})=>{
    const skin='#efab82',light='#ffd0ac',crease='#c47854',nail='#ffe0cc'
    const line=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
    const shaft=t=>[t*.116,t*.198,t*.038]
    const stick=(lo,hi,r,c,w=1)=>sweep(c,[shaft(lo),shaft((lo+hi)*.5),shaft(hi)],r,r,[0,0,1],t=>w+(1-w)*t,4,16)
    stick(0,.065,.004,'#273638',.18);stick(.055,.147,.0076,'#e3b364',.42)
    stick(.143,.833,.0081,'#144c4a')
    for(let j=0;j<5;j++)stick(.154+j*.027,.163+j*.027,.0085,j===0?'#ffdb86':'#082e30')
    stick(.82,.857,.0087,'#c98a41')
    stick(.849,.957,.008,'#143a39')
    stick(.949,.98,.007,'#ffcb68')
    sweep('#dba753',[[.111,.184,.042],[.095,.157,.04],[.084,.137,.036]],.0016,.0016,[0,0,1],false,6,6)
    const wrist=[.197,.04,.086]
    // 손등의 높이를 낮춰 손가락 마디와 손날이 구별되도록 단면을 누른다.
    const palm=[
      [.084,.048,.025,.008,.012],[.105,.042,.028,.017,.027],
      [.126,.037,.039,.024,.036],[.149,.032,.05,.028,.044],
      [.176,.032,.069,.023,.038],[.196,.04,.085,.023,.031],[.209,.048,.09,.024,.028]
    ]
    grid(28,palm.length-1,(u,_t,j)=>{
      const [x,y,z,ry,rz]=palm[j],a=Math.PI*2*u
      return [new Vector3(x,y+ry*Math.cos(a),z+rz*Math.sin(a)),new Color(skin).lerp(new Color(light),.27+.19*Math.cos(a))]
    })
    const digit=(points,r,polish=true)=>{
      const last=points.at(-1)
      sweep((_t,a)=>Math.cos(a)>.11?light:skin,points,r,r*.952,[0,1,0],t=>1.06-.224*t+.066*Math.cos(4*Math.PI*t),21,14)
      for(const bend of points.slice(1,-1)){
        oval(skin,...bend,r,r*.956,r*.934,0,13,9)
        const [x,y,z]=bend
        sweep(crease,[[x-.004,y+.007,z-.001],[x-.001,y+.009,z+.001],[x+.002,y+.008,z+.002]],.00051,.00049,[0,1,0],true,6,5)
      }
      oval(light,...last,r*.827,r*.815,r*.843,0,13,10)
      if(polish){
        const [x,y,z]=line(last,points.at(-2),.217)
        oval(nail,x,y+.006,z+.002,r*.543,r*.228,r*.579,.132,12,8)
      }
    }
    // 펜대의 세 방사 방향에 검지, 엄지, 중지를 접촉시킨다.
    const axis=new Vector3(...shaft(1)).normalize()
    const normal=new Vector3(-axis.y,axis.x,0).normalize()
    const across=new Vector3().crossVectors(axis,normal)
    const pinch=(t,a,r)=>new Vector3(...shaft(t))
      .addScaledVector(normal,r*Math.cos(a)).addScaledVector(across,r*Math.sin(a)).toArray()
    digit([[.132,.056,.028],[.091,.081,.019],[.053,.096,.006],pinch(.349,-.363,.0157)],.0107)
    digit([[.148,.037,.068],[.106,.039,.076],[.072,.057,.052],pinch(.297,1.768,.0167)],.0119)
    digit([[.134,.04,.011],[.092,.036,-.003],[.064,.034,-.009],pinch(.258,3.737,.0154)],.01)
    digit([[.154,.031,.049],[.111,.024,.026],[.083,.013,.018],[.089,.012,-.003]],.0096)
    digit([[.171,.027,.073],[.134,.015,.059],[.106,.009,.04],[.109,.01,.022]],.0082,false)
    oval(skin,.145,.016,.038,.026,.015,.023,-.041,19,11)
    foldedSleeve({grid,sweep,oval},wrist,'pen')
  })
}
export function grip(kind){
  if(kind==='pen'){
    if(!hands.has(kind))hands.set(kind,writer())
    return hands.get(kind).clone()
  }
  if(!hands.has(kind))hands.set(kind,sculpt('서윤의 손 · '+kind,({grid,oval,sweep})=>{
    const close=kind==='cashGrip'||kind==='setSpoon'
    const tray=kind==='tray',rim=tray||kind==='plate'||kind==='cashGrip',cup=kind==='glass'
    const skin='#f1ab83',peach='#ffc9a1',nail='#ffe2c8'
    function finger(path,r=.009){
      sweep((_t,a)=>Math.cos(a)>.2?peach:skin,path,r,r,[0,1,0],t=>1.13-.29*t,10,10)
      const [x,y,z]=path[path.length-1]
      oval(peach,x,y,z,r*.88,r*.85,r*.88,0,10,7)
      oval(nail,x,y+r*.81,z+.001,r*.61,.0016,r*.61,0,9,5)
    }
    // 엄지 밑과 손등은 곡선 단면으로 이어 팔을 내밀어도 부드러운 윤곽을 유지한다.
    const base=rim?.058:cup?.074:.012
    const up=rim?-.006:cup?.001:.048
    const wrist=[base+.042,up+.038,.134]
    sweep(skin,[[base+.002,up,.028],[base+.009,up+.008,.053],[base+.029,up+.025,.104],wrist],
      .044,.027,[0,1,0],t=>.76+.26*Math.sin(t*4.3),14,16)
    oval(skin,base-.01,up+.008,.058,.026,.024,.029,-.21,12,9)
    if(rim){
      for(let j=0;j<4;j++){
        const z=.006+j*.019
        finger([[base+.01,up,z+.016],[.042,up-.021,z],[.009,up-.033,z-.007],[-.025+j*.008,-.032,z-.014]],.0097-.00042*j)
      }
      finger([[base-.002,.002,.068],[.047,.026,.041],[.027,.033,.018],[.002,.019,.001]],.013)
    }else if(cup){
      for(let j=0;j<4;j++){
        const y=.036-j*.019
        finger([[.071,y*.61,.033],[.059,y,-.013],[.035,y,-.042],[-.012+.006*j,y,-.05]],.0097-.00042*j)
      }
      finger([[.078,.01,.057],[.053,.027,.05],[.026,.029,.046],[-.005,.02,.051]],.0126)
    }else{
      const span=kind==='napkin'?.041:.014
      for(let j=0;j<4;j++){
        const x=span+.018*j
        finger([[j*.017-.006,.056,.047],[x+.007,.053,.015],[x+.009,.029,-.012],[x,.006,.007+.009*j]],.0097-.00042*j)
      }
      finger([[.005,.041,.078],[-.017,.03,.05],[-span-.007,.022,.026],[-span,.008,.005]],.0127)
    }
    if(close){foldedSleeve({grid,sweep,oval},wrist,kind);return}
    const [x,y,z]=wrist
    // 멀리 있는 보충대에서도 소매 끝이 카메라 앞에서 끊기지 않도록 바깥쪽으로 굽힌다.
    const arm=t=>[x+.204*t+.211*Math.max(0,t-.49),y+.122*t,z+.48*t]
    sweep(skin,[arm(-.092),wrist,arm(.163)],.032,.029,[0,1,0],t=>.88+.224*t,7,16)
    const weave=(t,a)=>Math.cos(4*a+8*t)>.73?'#efd7bb':Math.cos(3*a-5*t)>.25?'#f7e2c6':'#feeccd'
    sweep(weave,[arm(.11),arm(.27),arm(.33),arm(.54),arm(.92),arm(1.64),arm(3.84)],.056,.051,
      [0,1,0],t=>.854+.716*t+.069*Math.sin(43*t)*Math.exp(-2.9*t),32,22)
    sweep('#c99569',[.178,.341,.523,.792,1.26].map(t=>{
      const [x,y,z]=arm(t)
      return [x-.019,y+.033+.022*t,z+.008]
    }),.00155,.00122,[0,1,0],false,11,6)
    sweep(tray?'#b7442d':'#74394d',[arm(.093),arm(.118),arm(.183),arm(.211)],.051,.048,[0,1,0],t=>.934+.097*t,5,18)
    for(const t of [.104,.198])sweep('#dcb17a',[arm(t),arm(t+.007)],.052,.049,[0,1,0],false,1,18)
    const [bx,by,bz]=arm(.157)
    oval('#ffd678',bx,by+.05,bz,.009,.004,.009,0,10,6)
  }))
  return hands.get(kind).clone()
}
