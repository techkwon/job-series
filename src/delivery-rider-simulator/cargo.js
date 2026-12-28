import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'

const {sin,cos,PI}=Math
const tau=PI*2, tilt=.93, up=sin(tilt), forward=cos(tilt)
const creamEdge='#fffaf1',ivory='#fff3d8',paper='#fff7e3',ink='#263446',trim='#384757'
const orange='#ff7336',peel='#ffae4d',leather='#89482d',mint='#2a987c'
const match={
  hot:['보온','#b7362e','#ff7763','#ffdfc4'],
  fix:['고정','#086961','#46c4a9','#cbf4de'],
  cold:['보냉','#205da4','#62abed','#d5efff']
}
const lane=['hot','fix','cold']
export const menus=[
  ['떡볶이','김밥','식혜'],['갓 구운 빵','케이크','우유'],['도시락','소스 병','과일컵'],
  ['어묵국','김밥','냉국수'],['유자차','꿀단지','아이스티'],['단호박죽','참기름 병','물김치']
]
const add=(parent,node,x=0,y=0,z=0)=>{
  parent.add(node)
  node.position.set(x,y,z)
  return node
}
const group=(parent,...where)=>add(parent,new T.Group(),...where)

// 테두리, 용기, 식재료는 같은 기하를 재사용한다. 음식 하나 안에서 고정된
// 부분은 정점 색으로 합쳐 음식이 움직여도 드로 콜 수가 늘지 않는다.
const shapes={
  box:new T.BoxGeometry(),sphere:new T.SphereGeometry(1,16,10),
  cylinder:new T.CylinderGeometry(1,1,1,32),cup:new T.CylinderGeometry(1,.77,1,32),
  ring:new T.TorusGeometry(1,.067,7,40),band:new T.TorusGeometry(1,.023,6,48)
}
const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide})
function model(parent,draw,material=surface){
  const position=[],normal=[],color=[],indices=[]
  const node=new T.Object3D(),p=new T.Vector3(),n=new T.Vector3()
  const matrix=new T.Matrix3(),tint=new T.Color()
  function put(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const geom=shapes[shape],base=position.length/3
    node.position.set(x,y,z)
    node.rotation.set(rx,ry,rz)
    node.scale.set(w,h,d)
    node.updateMatrix()
    matrix.getNormalMatrix(node.matrix)
    tint.set(c)
    for(let i=0;i<geom.attributes.position.count;i++){
      p.fromBufferAttribute(geom.attributes.position,i).applyMatrix4(node.matrix)
      n.fromBufferAttribute(geom.attributes.normal,i).applyNormalMatrix(matrix)
      position.push(p.x,p.y,p.z)
      normal.push(n.x,n.y,n.z)
      color.push(tint.r,tint.g,tint.b)
    }
    for(const index of geom.index.array)indices.push(base+index)
  }
  draw({
    box:(...a)=>put('box',...a),
    oval:(...a)=>put('sphere',...a),
    can:(c,x,y,z,r,h,rx=0,rz=0)=>put('cylinder',c,x,y,z,r,h,r,rx,0,rz),
    cup:(c,x,y,z,r,h)=>put('cup',c,x,y,z,r,h,r),
    rim:(c,x,y,z,r,thin=false)=>put(thin?'band':'ring',c,x,y,z,r,r,r,PI/2)
  })
  const geo=new T.BufferGeometry()
  for(const [key,values] of Object.entries({position,normal,color}))geo.setAttribute(key,new T.Float32BufferAttribute(values,3))
  geo.setIndex(indices)
  geo.computeBoundingSphere()
  const mesh=add(parent,new T.Mesh(geo,material))
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}
function texture(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function decal(parent,map,w,h,x,y,z,angle=-tilt){
  const mesh=add(parent,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false
  })),x,y,z)
  mesh.rotation.x=angle
  return mesh
}
function icon(g,type,x,y,r){
  g.save()
  g.translate(x,y)
  g.scale(r,r)
  g.lineWidth=.16;g.lineCap='round';g.lineJoin='round'
  g.beginPath()
  if(type==='hot'){
    for(const u of [-.57,0,.57]){
      g.moveTo(u-.04,.46)
      g.bezierCurveTo(u+.39,0,u-.39,-.17,u+.06,-.75)
    }
    g.moveTo(-.81,.78);g.lineTo(.81,.78)
  }else if(type==='cold'){
    for(let i=0;i<6;i++){
      g.moveTo(0,0);g.lineTo(0,-.94)
      g.moveTo(-.26,-.69);g.lineTo(0,-.45);g.lineTo(.26,-.69)
      g.rotate(PI/3)
    }
  }else{
    for(let i=0;i<4;i++){
      g.moveTo(-.34,-.8);g.lineTo(-.8,-.8);g.lineTo(-.8,-.34)
      g.rotate(PI/2)
    }
    g.moveTo(-.48,.01);g.lineTo(-.11,.37);g.lineTo(.47,-.31)
  }
  g.stroke()
  g.restore()
}
function label(name,type,key,slot=false){
  return texture(512,166,(g,w,h)=>{
    const [,accent]=match[type]
    g.fillStyle=slot?accent:paper
    g.strokeStyle=slot?'#ffffff':'#fff9e6'
    g.beginPath();g.roundRect(5,5,w-10,h-10,33);g.fill()
    g.lineWidth=7;g.stroke()
    g.fillStyle=slot?'#fffef0':'#26394d'
    g.beginPath();g.roundRect(18,26,103,114,21);g.fill()
    g.font='920 85px P,sans-serif';g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=slot?accent:'#fff9e2'
    g.fillText(key,69,h*.523)
    g.fillStyle=slot?'#fffdf5':ink
    g.font='950 '+(slot?106:91)+'px P,Apple SD Gothic Neo,sans-serif'
    g.fillText(name,305,h*.515,340)
  })
}
function floorMark(type){
  return texture(320,320,(g,w)=>{
    g.fillStyle=match[type][3]
    g.beginPath();g.roundRect(6,6,308,308,53);g.fill()
    g.strokeStyle=match[type][1];g.lineWidth=4;g.setLineDash([10,9])
    g.stroke();g.setLineDash([])
    icon(g,type,w/2,w/2,84)
  })
}

// 한 끼의 표면은 선명하게 보이고 투명 포장 테두리는 얇은 빛으로 보인다.
function meal(parent,name){
  const node=group(parent)
  node.name=name
  const green='#539b43',seed='#ffe9ac',red='#eb4934',gold='#ffb624',ruby='#cb3348'
  const bowl=['떡볶이','어묵국','냉국수','단호박죽','물김치'].includes(name)
  const drink=['식혜','유자차','아이스티','과일컵'].includes(name)
  model(node,({box,oval,can,cup,rim})=>{
    if(bowl){
      const soup={떡볶이:'#df3520',어묵국:'#e5a750',냉국수:'#b97032',단호박죽:'#ffb119',물김치:'#f9bc8e'}[name]
      can(ink,0,.034,0,.298,.061)
      cup(name==='떡볶이'?ruby:ivory,0,.151,0,.361,.232)
      can(soup,0,.274,0,.34,.025)
      rim(paper,0,.272,0,.356)
      rim(creamEdge,0,.315,0,.361,true)
      if(name==='떡볶이'){
        for(let j=0;j<10;j++){
          const a=j*2.4,x=.227*cos(a),z=.231*sin(a)
          can(j%2?'#ff7929':'#ff8d40',x,.293+.005*(j%3),z,.046,.181,PI/2+.11,a)
          oval(green,x,.346,z,.016,.011,.042,0,a,.04)
        }
        oval(creamEdge,0,.309,0,.102,.064,.127)
        oval(gold,0,.372,0,.064,.015,.076)
      }else if(name==='어묵국'){
        for(let j=-1;j<=1;j++){
          for(let i=-1;i<=1;i++)box(i%2?'#d37c32':'#f4b65b',j*.141,.321,i*.122,.114,.076,.125,i*.22,0,j*.19)
          can('#b7783f',j*.141,.345,-.089,.009,.613,PI/2)
        }
      }else if(name==='냉국수'){
        for(let i=0;i<9;i++)rim('#ffe4b7',.018*cos(i),.309+.009*i,0,.27-i*.023)
        for(let i=0;i<4;i++)box(green,.04*i-.048,.399,-.045,.024,.031,.235,0,.66)
        oval(creamEdge,-.079,.398,.081,.101,.047,.127)
        oval(gold,-.079,.447,.081,.057,.011,.069)
        for(let i=0;i<4;i++)box('#f74a38',.071+i*.023,.417,.037,.019,.027,.15,0,-.59)
      }else if(name==='단호박죽'){
        for(let j=0;j<5;j++){
          const a=PI*j*.4
          oval(creamEdge,.176*cos(a),.293,.176*sin(a),.054,.046,.054)
          oval(green,.078*cos(a),.299,.078*sin(a),.026,.012,.051,0,-a+PI/2)
        }
      }else{
        for(let i=0;i<12;i++){
          const a=i*2.4,d=.114+.058*(i%3)
          box(i%3?'#fff1d2':'#92b640',d*cos(a),.296+.008*(i%3),d*sin(a),.105,.067,.095,.06,a)
          if(i%3===0)oval(red,d*cos(a),.361,d*sin(a),.029,.018,.061,0,a)
        }
      }
      if(name!=='물김치')for(let j=0;j<18;j++){
        const a=2.4*j,d=.28-.042*(j%6)
        oval(seed,d*cos(a),.352,d*sin(a),.012,.006,.019,0,a)
      }
    }else if(name==='김밥'){
      box('#283944',0,.03,0,.709,.062,.562)
      box('#efe1ae',0,.067,0,.676,.022,.533)
      for(let j=0;j<6;j++){
        const x=(j%3-1)*.208,z=j<3?-.128:.128
        can('#183b33',x,.162,z,.101,.159)
        can('#fff7dd',x,.241,z,.091,.013)
        for(let i=0;i<4;i++)box(['#f18d29',gold,green,'#df5e56'][i],x+.038*cos(i*PI/2),.253,z+.038*sin(i*PI/2),.051,.014,.05,0,.58)
      }
      for(const s of [-1,1]){
        box(ivory,s*.347,.093,0,.016,.09,.572)
        box(ivory,0,.093,s*.28,.71,.09,.016)
      }
    }else if(name==='도시락'){
      box('#583431',0,.089,0,.743,.17,.605)
      box('#332a37',0,.18,0,.758,.025,.62)
      box('#f0d1a8',0,.195,0,.71,.018,.579)
      box(creamEdge,-.191,.214,0,.298,.054,.536)
      oval('#b62733',-.197,.254,0,.061,.031,.058)
      for(let j=0;j<4;j++)box(j%2?'#b55628':'#d78642',.152,.23,-.171+j*.078,.281,.065,.076,.15,.06,j*.035)
      for(let i=0;i<3;i++)oval([green,'#91b33d',red][i],.066+.106*i,.249,.185,.058,.057,.066)
      box(ink,-.026,.229,0,.016,.058,.57)
      for(const s of [-1,1])box('#de6b32',0,.189,s*.301,.734,.025,.022)
    }else if(name==='케이크'){
      box('#b57f56',0,.025,0,.704,.047,.669)
      can('#db9253',0,.191,0,.297,.311)
      for(const y of [.108,.231])can('#ffefd9',0,y,0,.298,.051)
      can(creamEdge,0,.341,0,.313,.059)
      for(let i=0;i<12;i++){
        const a=i*PI/6,x=.239*cos(a),z=.239*sin(a)
        oval(i%2?red:'#ffeed8',x,.406,z,.056,.066,.056)
        if(i%2)oval(green,x,.463,z,.037,.015,.024,0,a)
      }
      for(let i=0;i<6;i++)oval('#ff9fae',.06*cos(i*PI/3),.398,.06*sin(i*PI/3),.052,.029,.032,0,-i*PI/3)
      oval(gold,0,.414,0,.033,.025,.033)
      rim(paper,0,.064,0,.331,true)
    }else if(name==='갓 구운 빵'){
      can('#b96530',0,.061,0,.355,.116)
      rim('#efb562',0,.121,0,.342)
      for(let i=0;i<3;i++){
        const a=i*tau/3,x=.174*cos(a),z=.167*sin(a)
        oval(i%2?'#d46e2d':'#e48b3c',x,.19,z,.164,.142,.165)
        for(let k=-1;k<=1;k++)oval('#ffce76',x+k*.064,.329-.012*Math.abs(k),z,.012,.009,.072,0,.34)
      }
    }else if(drink){
      const colors={식혜:'#da9f46',유자차:'#ec8f21',아이스티:'#b8602a',과일컵:'#fda56b'}
      cup(colors[name],0,.251,0,.239,.491)
      rim(paper,0,.484,0,.242)
      rim('#ffefbd',0,.052,0,.182,true)
      can(name==='아이스티'?'#4898b6':'#fff0da',0,.233,0,.22,.113)
      if(name==='과일컵'){
        for(let i=0;i<10;i++){
          const a=2.4*i
          oval([green,red,gold,'#a5cc52'][i%4],.151*cos(a),.516+.052*(i%2),.145*sin(a),.075,.061,.073)
        }
        oval('#eb382c',0,.567,0,.071,.075,.069)
      }else{
        can(colors[name],0,.493,0,.22,.029)
        if(name==='식혜'){
          for(let i=0;i<18;i++){
            const a=2.39*i
            oval('#fff5c4',(.182-i*.008)*cos(a),.516,(.182-i*.008)*sin(a),.014,.009,.029,0,a)
          }
        }else{
          for(let i=0;i<4;i++)if(name==='아이스티')box('#ffe4b1',.12*cos(i*1.57),.51,.12*sin(i*1.57),.088,.042,.084,0,i)
          can(ivory,-.042,.549,.023,.128,.012)
          can('#ffb91e',-.042,.558,.023,.115,.012)
          for(let j=0;j<4;j++)box(ivory,-.042,.567,.023,.221,.005,.008,0,j*PI/4)
          oval(green,.086,.574,-.095,.057,.012,.034,0,-.67)
        }
        rim(creamEdge,0,.538,0,.243,true)
      }
    }else if(name==='우유'){
      box(ivory,0,.263,0,.39,.511,.328)
      box('#5597ca',0,.169,0,.394,.207,.335)
      for(const s of [-1,1])box('#83c4ec',s*.096,.579,0,.25,.031,.34,0,0,-s*.68)
      box('#437daf',0,.676,0,.025,.057,.336)
      oval(creamEdge,0,.215,.169,.089,.092,.012)
      oval('#4481b8',0,.216,.183,.042,.055,.006)
    }else{
      const jar=name==='꿀단지',sauce=name==='소스 병',r=jar?.247:.158
      can(sauce?'#b73822':jar?'#ed9a25':'#71402c',0,.206,0,r,.384)
      can(creamEdge,0,.204,0,r+.003,.167)
      oval(jar?gold:sauce?red:ink,0,.208,r+.008,.063,.061,.01)
      if(jar){
        can(red,0,.423,0,r+.012,.067)
        for(let i=-2;i<=2;i++){
          const length=Math.sqrt(r*r-(i*.089)**2)*2
          box(creamEdge,0,.461,i*.089,length,.01,.029)
          box(creamEdge,i*.089,.461,0,.029,.01,length)
        }
      }else{
        oval(sauce?'#e94424':'#9d5c29',0,.381,0,r,.119,r)
        can(sauce?red:leather,0,.488,0,.074,.142)
        can(sauce?'#fbcb54':'#f3c16e',0,.584,0,.093,.082)
        if(sauce)cup(red,0,.655,0,.042,.074)
      }
    }
  })
  return node
}

function table(scene){
  const rng=i=>Math.sin(i*13.3)*.5+.5
  model(scene,({box,oval,can})=>{
    for(let i=-12;i<=12;i++){
      box('#7e4837',0,-.145,i*.74,28,.13,.743)
      box(['#d8965c','#d88b52','#db955e','#ca834c'][Math.abs(i)%4],0,-.049,i*.74,28,.098,.731)
      for(let j=0;j<15;j++){
        const k=i*17+j
        box(j%2?'#eaa668':'#b97642',rng(k)*15-7.5,.0005,i*.74+rng(k*9)*.67-.33,
          .27+rng(k*5)*1.47,.002,.003+.006*rng(k*8))
      }
    }
    // 두꺼운 면 행주와 가게에서 함께 내어 준 냅킨, 화분
    for(const s of [-1,1]){
      const x=3.86*s
      box('#f7ddae',x,.029,.36,1.52,.056,8)
      for(let i=-5;i<=5;i++){
        box('#d66648',x+i*.129,.061,.36,.022,.003,8)
        box('#f2b395',x+i*.129+.024,.061,.36,.031,.003,8)
      }
      for(let i=-19;i<=19;i++)box('#df9c7f',x,.064,.23+i*.204,1.52,.003,.018)
      for(let i=0;i<4;i++)box(i%2?ivory:paper,x,.083+i*.019,1.04,.874,.016,.85,0,.05*i*s)
      cupPot(x,s<0?-.76:-1.17)
    }
    function cupPot(x,z){
      can('#944b36',x,.306,z,.268,.483)
      can('#f2ac78',x,.536,z,.312,.086)
      can('#593f2c',x,.582,z,.267,.012)
      for(let j=0;j<16;j++){
        const a=j*2.4
        oval(['#477a49','#a3bb4e','#6eaa4a'][j%3],x+.241*sin(a),.616+.014*j,z+.241*cos(a),.121,.306,.081,.55,a,1.21-j*.046)
      }
    }
  })
}

function carrier(scene){
  const root=group(scene),caseBody=group(root),lid=group(root)
  const thermal=group(caseBody),cushion=group(caseBody)
  model(caseBody,({box,can})=>{
    box(ink,0,.061,0,3.78,.122,1.52)
    box('#596271',0,.127,0,3.62,.027,1.43)
    for(const s of [-1,1]){
      box(orange,0,.277,s*.761,3.741,.435,.092)
      box(ink,0,.49,s*.763,3.77,.061,.123)
      box(peel,0,.499,s*.763,3.72,.052,.07)
      box(orange,s*1.853,.273,0,.134,.418,1.52)
      box(ink,s*1.853,.49,0,.148,.076,1.534)
      box(peel,s*1.854,.505,0,.099,.047,1.51)
      box(ink,s*1.963,.257,0,.121,.13,.711)
      box(trim,s*1.971,.305,0,.078,.11,.535)
      box('#f7e3b9',0,.237,s*.814,3.735,.037,.012)
      box('#606d76',s*.608,.304,0,.086,.391,1.429)
      box('#d7ded9',s*.608,.507,0,.094,.036,1.423)
      for(const j of [-1,1]){
        box(trim,s*1.807,.256,j*.765,.126,.439,.119)
        box(ink,s*1.403,.24,j*.828,.193,.396,.049)
        box('#768483',s*1.403,.318,j*.855,.16,.117,.041)
        box(ink,s*1.403,.319,j*.88,.103,.059,.013)
        box('#f4a259',s*1.403,.177,j*.86,.11,.044,.029)
        box('#d65b26',s*1.853,.389,j*.58,.148,.143,.154)
        can('#f9c871',s*1.854,.473,j*.587,.042,.029)
      }
      for(let j=0;j<17;j++)box('#ffc58a',s*(.05+.075*j),.399,.813,.039,.011,.012)
      box(ink,s*1.17,.541,-.766,.636,.095,.127)
    }
    box(ink,0,.283,.83,.62,.203,.036)
    box('#d9a76d',0,.286,.851,.576,.158,.016)
    for(let i=-1;i<=1;i++){
      for(const s of [-1,1])box(ink,i*.139+s*.023,.284,.863,.071,.024,.011,0,0,s*.56)
    }
  })
  model(lid,({box,can})=>{
    box(ink,0,.444,-.067,3.782,.903,.101)
    box(orange,0,.441,-.017,3.693,.842,.076)
    box('#b2beb5',0,.456,.026,3.509,.687,.031)
    for(let i=-16;i<=16;i++)box('#d2d3bd',i*.105,.459,.045,.012,.641,.011)
    for(const s of [-1,1]){
      box('#f7914d',s*1.823,.426,.011,.12,.93,.07)
      box(ink,s*1.391,.897,-.061,.209,.122,.136)
      box('#b5c3c0',s*1.391,.918,.026,.145,.084,.041)
      box('#383f50',s*1.391,.91,.053,.092,.038,.018)
      can('#47545b',s*1.75,.243,.131,.031,.647,-.52)
    }
  })
  lid.rotation.x=-.31
  model(thermal,({box,can})=>{
    for(let j=-1;j<=1;j++)for(const s of [-1,1]){
      box('#386866',j*1.216+s*.483,.24,0,.099,.183,1.243)
      box('#66ccb4',j*1.216+s*.483,.34,0,.104,.029,1.25)
      for(const k of [-1,1])can('#ffd16d',j*1.216+s*.483,.365,k*.479,.039,.023)
    }
  })
  // 완충재는 모서리가 미끄러지지 않게 네 귀를 잡는다.
  model(cushion,({box,can})=>{
    for(let j=-1;j<=1;j++)for(const x of [-1,1])for(const z of [-1,1]){
      const edge=j*1.216+x*.474
      box('#4a4a68',edge,.221,z*.394,.118,.134,.314)
      box('#9d9ed6',edge,.289,z*.394,.116,.028,.309)
      box('#4a4a68',edge-x*.087,.221,z*.51,.201,.134,.093)
      box('#9d9ed6',edge-x*.087,.289,z*.51,.198,.028,.089)
      for(let k=0;k<3;k++)can(creamEdge,edge,.31,z*(.303+.091*k),.016,.012)
    }
  })
  return {root,caseBody,lid,thermal,cushion}
}

const hitGeo=new T.PlaneGeometry()
const hitMaterial=new T.MeshBasicMaterial({side:T.DoubleSide,visible:false})
function touchPlane(parent){
  const plane=add(parent,new T.Mesh(hitGeo,hitMaterial))
  plane.rotation.x=-tilt
  return plane
}
function outlineMap(){
  return texture(256,256,g=>{
    g.strokeStyle='#ffb327';g.lineWidth=17
    g.beginPath();g.roundRect(11,11,234,234,42);g.stroke()
    g.strokeStyle='#fff8cd';g.lineWidth=5;g.stroke()
  })
}
function shadeMap(){
  return texture(160,160,g=>{
    const fill=g.createRadialGradient(80,80,14,80,80,80)
    fill.addColorStop(0,'#481c15a0');fill.addColorStop(.59,'#52221754');fill.addColorStop(1,'#28130c00')
    g.fillStyle=fill;g.fillRect(0,0,160,160)
  })
}
let recessMaterial
function recess(){
  return recessMaterial ||= new T.MeshBasicMaterial({transparent:true,depthWrite:false,
    map:texture(128,128,(g,w,h)=>{
      const edge=(x0,y0,x1,y1,alpha)=>{
        const ramp=g.createLinearGradient(x0,y0,x1,y1)
        ramp.addColorStop(0,'rgba(48,20,38,'+alpha+')')
        ramp.addColorStop(.4,'rgba(48,20,38,'+alpha*.3+')')
        ramp.addColorStop(1,'rgba(48,20,38,0)')
        g.fillStyle=ramp;g.fillRect(0,0,w,h)
      }
      edge(0,0,w*.3,0,.42)
      edge(0,h,0,h*.76,.36)
      edge(w,0,w*.86,0,.2)
      edge(0,0,0,h*.14,.24)
    })})
}
function makeSlot(scene,outline){
  const base=group(scene)
  const material=new T.MeshStandardMaterial({roughness:.82})
  const pad=add(base,new T.Mesh(shapes.box,material))
  pad.receiveShadow=true
  const hollow=add(base,new T.Mesh(hitGeo,recess()),0,.1575,0)
  hollow.rotation.x=-PI/2
  hollow.renderOrder=-1
  const floor=decal(base,null,1,1,0,.16,0,-PI/2)
  const title=decal(base,null,1,1,0,.872,0)
  const focus=decal(base,outline,1,1,0,.176,0,-PI/2)
  const area=touchPlane(base)
  const holder=model(base,({rim,box})=>{
    rim('#2b5059',0,.211,-.04,.469)
    rim(mint,0,.237,-.04,.467,true)
    for(const s of [-1,1]){
      box('#355d64',s*.449,.22,-.04,.122,.103,.229)
      box('#a1edd4',s*.444,.279,-.04,.096,.018,.157)
    }
  })
  return {base,pad,hollow,floor,title,focus,area,holder}
}
function makeItem(scene,outline,shade){
  const base=group(scene)
  const tray=group(scene)
  model(tray,({can,rim})=>{
    can('#9b5437',0,.018,0,.465,.029)
    can('#ffe5b9',0,.04,0,.458,.031)
    rim('#b76b40',0,.055,0,.42,true)
  })
  const shadow=decal(scene,shade,1.134,1.145,0,.057,0,-PI/2)
  const nameplate=decal(base,null,1.043,.338,0,.05,.501)
  nameplate.material.depthTest=false
  const ring=decal(base,outline,.934,.934,0,.014,0,-PI/2)
  const area=touchPlane(base)
  area.scale.set(1.104,1.154,1)
  area.position.set(0,.126,.044)
  return {base,tray,shadow,nameplate,ring,area,model:null,slot:-1,from:new T.Vector3(),
    target:new T.Vector3(),flying:false,moving:false,start:0}
}

// 투명한 밀봉 덮개 위로 창가 빛이 한 줄 스친다.
const clear=new T.MeshStandardMaterial({color:'#d9f4ff',roughness:.22,metalness:.08,
  transparent:true,opacity:.126,depthWrite:false})
function seal(node,name){
  if(['우유','꿀단지','소스 병','참기름 병'].includes(name))return
  const sizes={
    김밥:[.736,.605,.299],도시락:[.753,.625,.341],케이크:[.722,.684,.549],
    떡볶이:[.37,.414],어묵국:[.372,.423],냉국수:[.371,.483],단호박죽:[.371,.372],
    물김치:[.369,.407],'갓 구운 빵':[.364,.376],식혜:[.244,.568],유자차:[.245,.603],
    아이스티:[.245,.603],과일컵:[.254,.664]
  }
  const [w,d,h]=sizes[name]
  const base=h||d
  const lid=add(node,new T.Mesh(h?shapes.box:shapes.cylinder,clear),0,base*.62,0)
  lid.scale.set(w,base*.774,h?d:w)
  lid.renderOrder=1
  model(node,({box,rim})=>{
    if(h){
      for(const s of [-1,1]){
        box('#e4e7de',0,h,s*d*.5,w,.01,.011)
        box('#eee8dc',s*w*.5,h,0,.011,.01,d)
      }
      box(creamEdge,-w*.28,h+.006,-d*.29,w*.227,.009,.011,0,-.71)
    }else rim('#f3ebd5',0,d,0,w,true)
    box('#fffdeb',-.12,base+.007,-.127,.133,.006,.013,0,-.71)
    box('#fffdeb',-.147,base+.008,-.134,.064,.007,.013,0,-.71)
  })
}

// 배달함에서 선택한 용기의 옆면을 네 손가락으로 감싸고 엄지로 반대편을 잡는다.
function carryingHand(){
  return sculpt('용기를 집는 장갑과 소매',({oval,sweep})=>{
    const glove='#213045',knuckle='#425875'
    sweep(t=>t<.045?'#14675e':t<.064?ivory:'#269b8a',
      [[.086,.02,.188],[.206,.108,.604],[.44,.182,1.37],[.97,.403,6.7]],
      .119,.129,[1,0,0],t=>1+.47*t,80,12)
    oval(glove,.066,.03,.055,.116,.122,.191)
    oval(knuckle,.079,.115,.022,.085,.047,.119)
    for(let i=0;i<4;i++){
      const y=.097-i*.055
      const z=-.175+.021*Math.abs(1-i)
      sweep(glove,[[.047,y,.053],[.018,y,z*.68],[-.061,y,z],[-.119,y,z-.021]],.033,.032,[0,1,0],t=>1-.25*t)
      oval(glove,-.119,y,z-.021,.025,.026,.026)
      oval(knuckle,.065,y+.013,-.043,.027,.022,.049)
    }
    sweep(glove,[[.042,.067,.118],[-.058,.094,.169],[-.15,.054,.194]],.043,.042,[0,1,0],t=>1-.25*t)
    oval(glove,-.15,.054,.194,.033,.032,.034)
  })
}
export function makeCargo(){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,60)
  scene.background=new T.Color('#a86449')
  scene.add(new T.HemisphereLight('#fff8e6','#f5cec0',1.84))
  const sun=add(scene,new T.DirectionalLight('#fff0d5',1.99),-3,8,2.5)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.4,far:19})
  sun.shadow.bias=-.00032
  sun.shadow.normalBias=.006
  table(scene)
  const cargo=carrier(scene)
  const hand=carryingHand()
  scene.add(hand)
  let grasp=-1
  const outline=outlineMap(),shade=shadeMap()
  const boxes=lane.map(()=>makeSlot(scene,outline))
  const foods=lane.map(()=>makeItem(scene,outline,shade))
  const slotMaps={}
  for(const type of lane)slotMaps[type]={floor:floorMark(type),titles:[...'QWE'].map(k=>label(match[type][0],type,k,true))}
  const models=new Map()
  const ray=new T.Raycaster(),pointer=new T.Vector2(),hits=[]
  let width,height,center,spacing,trayZ,size,depth,ratio
  let dragging=-1,lastTime=-Infinity,lastStore=-1
  function layout(aspect){
    ratio=aspect
    height=Math.max(6.05,4.65/aspect)
    width=height*aspect
    const stretch=T.MathUtils.clamp(width/4.8,1,1.5)
    size=Math.min(1.13,stretch)
    spacing=1.214*stretch
    depth=Math.min(2.43,1.52+(height-6.05)*.211)
    const gap=Math.min(2.05,(height-6.05)*.33)
    const lidScale=Math.min(1.98,1+(height-6.05)*.178)
    trayZ=depth/2+.887+gap
    center=.147+(gap*up-(lidScale-1)*.764)/2
    camera.left=-width/2;camera.right=width/2
    camera.top=height/2;camera.bottom=-height/2
    camera.position.set(0,10*up,10*forward+center/up)
    camera.lookAt(0,0,center/up)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    cargo.root.scale.x=stretch
    cargo.caseBody.scale.z=depth/1.52
    cargo.lid.position.set(0,.492,-depth/2)
    cargo.lid.scale.y=lidScale
    for(let i=0;i<3;i++){
      const x=(i-1)*spacing,b=boxes[i],f=foods[i]
      b.base.position.x=x
      b.pad.position.y=.144
      b.pad.scale.set(1.119*stretch,.023,depth*.891)
      b.hollow.scale.set(1.119*stretch,depth*.891,1)
      b.floor.scale.set(.807*size,.807*size,1)
      b.floor.position.z=-.064
      b.holder.scale.set(size,1,size)
      b.title.position.set(0,.491+.467*lidScale,-depth/2+.055)
      b.title.scale.set(1.089*stretch,.424*size,1)
      b.focus.scale.set(1.10*stretch,depth*.889,1)
      b.area.scale.set(1.206*stretch,depth*up+1.05+(lidScale-1)*.76,1)
      b.area.position.set(0,.53,-.21-(lidScale-1)*.476)
      f.nameplate.scale.y=aspect<.9?1.23:1.04
      f.tray.position.set(x,0,trayZ)
      f.tray.scale.setScalar(size)
    }
  }
  function hit(u,v){
    if(!ratio||u<0||u>1||v<0||v>1)return null
    pointer.set(u*2-1,1-v*2)
    ray.setFromCamera(pointer,camera)
    // 음식 표면과 명패가 우선이다. 그 사이의 빈 공간도 손가락으로 누를 수 있다.
    function touches(mesh){
      hits.length=0
      ray.intersectObject(mesh,false,hits)
      return hits.length>0
    }
    for(let i=0;i<3;i++){
      if(i===dragging)continue
      const f=foods[i]
      if(touches(f.model.children[0])||touches(f.nameplate))return {item:i}
    }
    for(let i=0;i<3;i++)if(i!==dragging&&touches(foods[i].area))return {item:i}
    for(let i=0;i<3;i++){
      const b=boxes[i]
      if(!touches(b.area)&&!touches(b.title)&&!touches(b.pad))continue
      const j=foods.findIndex((f,k)=>k!==dragging&&f.slot===i)
      return j<0?{slot:i}:{item:j}
    }
    return null
  }
  function update({aspect,t,store=0,placed,selected=-1,drag=null,rejected=-1,reduced=false,gear=false,slots=lane,items}){
    const reset=aspect!==ratio||t<lastTime||store!==lastStore||t-lastTime>1.5
    if(aspect!==ratio)layout(aspect)
    lastTime=t;lastStore=store
    dragging=drag&&selected>=0?selected:-1
    if(reset)grasp=-1
    if(selected>=0)grasp=selected
    hand.visible=false
    cargo.thermal.visible=gear&&(store===0||store===2)
    cargo.cushion.visible=gear&&(store===1||store===5)
    for(let i=0;i<3;i++){
      const b=boxes[i],type=slots[i]
      b.holder.visible=gear&&(store===3||store===4)&&type!=='fix'
      if(b.type!==type){
        b.type=type
        b.pad.material.color.set(match[type][2])
        b.floor.material.map=slotMaps[type].floor
        b.title.material.map=slotMaps[type].titles[i]
      }
      const f=foods[i],slot=placed[i],active=i===selected,isDrag=i===dragging
      const itemType=items?.[i].type||lane[i]
      const food=menus[store][lane.indexOf(itemType)]
      const name=items?.[i].name||food
      if(f.food!==food||f.label!==name){
        if(f.model?.parent===f.base)f.model.removeFromParent()
        if(!models.has(food)){
          const obj=meal(f.base,food)
          seal(obj,food)
          models.set(food,obj)
        }
        f.model=models.get(food)
        f.base.add(f.model)
        f.nameplate.material.map?.dispose()
        f.nameplate.material.map=label(name,itemType,String(i+1))
        f.food=food
        f.label=name
        f.slot=slot
        f.flying=false
      }
      const inside=slot>=0
      if(reset||reduced)f.flying=false
      else if(!isDrag&&(f.moving||f.slot!==slot)){
        f.start=t
        f.from.copy(f.base.position)
        f.flying=true
      }
      f.slot=slot;f.moving=isDrag
      const anchor=inside?.17:.058*size
      const level=anchor+(active?.126+(reduced?0:.021*sin(t*5)):0)
      f.target.set(((inside?slot:i)-1)*spacing,level,inside?-.072:trayZ)
      const at=f.base.position
      if(isDrag){
        f.flying=false
        at.set((drag[0]-.5)*width,.93,((drag[1]-.5)*height+center+1.16*forward)/up)
      }else if(f.flying){
        const p=T.MathUtils.clamp((t-f.start)/.42,0,1)
        at.lerpVectors(f.from,f.target,p*p*(3-2*p))
        at.y+=.819*sin(PI*p)
        if(p===1)f.flying=false
      }else at.copy(f.target)
      const scale=(inside&&!isDrag?.897:1)*size
      f.base.scale.setScalar(scale)
      if(i===grasp&&(active||f.flying)){
        const lift=active?0:T.MathUtils.smoothstep(t-f.start,.26,.42)
        const right=i===0?-1:1
        const drink=['우유','식혜','소스 병','유자차','아이스티','참기름 병','꿀단지'].includes(food)
        hand.visible=lift<1
        hand.position.set(at.x+right*scale*(drink?.222:.373)+right*lift*.84,
          at.y+scale*(drink?.34:.195)+lift*.54,at.z+.015+lift*.93)
        hand.scale.set(right*scale,scale,scale)
        hand.rotation.x=lift*.33
      }
      f.ring.visible=active
      f.nameplate.position.set(0,.104,inside&&!isDrag?.398:.528)
      f.nameplate.renderOrder=active?5:4
      f.shadow.position.set(at.x,at.z<depth/2?.163:.057*size,at.z)
      f.shadow.material.opacity=T.MathUtils.clamp(1-at.y*.78,.2,.93)
    }
    scene.updateMatrixWorld()
    const hover=dragging>=0?hit(...drag)?.slot:-1
    for(let i=0;i<3;i++){
      const focus=boxes[i].focus
      focus.visible=hover===i||rejected===i
      focus.material.color.set(rejected===i?0xff4237:0xffffff)
    }
  }
  return {scene,camera,update,hit}
}
