import * as T from './vendor/three.module.js'

const storage = '점장님 보관함', wrap = '포장함'
export const SURPRISES = [
  {
    id:'plush', title:'인형 친구를 찾아요', target:storage,
    items:[{name:'토끼 인형'},{name:'고양이 인형'},{name:'곰 인형'}],
    request:['길쭉한 귀 두 개! 제 토끼 인형이 여기 있나요?', '수염이 쫑긋한 고양이 인형을 두고 갔어요.', '귀가 동글동글한 곰 인형을 찾고 있어요.'],
    thanks:'점장님과 함께 확인할게요. 찾아줘서 고마워요!'
  },
  {
    id:'umbrella', title:'비가 그친 뒤', target:storage,
    items:[{name:'별 우산'},{name:'달 우산'},{name:'하트 우산'}],
    request:['제 접이식 우산 손잡이에는 별이 달렸어요!', '초승달 손잡이 우산을 두고 갔나 봐요.', '손잡이가 하트 모양인 우산을 찾고 있어요.'],
    thanks:'제 우산이 맞는지 점장님과 확인해 볼게요!'
  },
  {
    id:'bottle', title:'체육 대회가 끝나고', target:storage,
    items:[{name:'고래 물통'},{name:'오리 물통'},{name:'개구리 물통'}],
    request:['머리에서 물을 뿜는 고래 물통을 잃어버렸어요.', '납작한 부리가 달린 오리 물통 보셨나요?', '눈이 볼록 튀어나온 개구리 물통을 찾고 있어요.'],
    thanks:'휴, 점장님께 확인을 부탁드려 볼게요!'
  },
  {
    id:'badge', title:'동네 축제 기념 배지', target:wrap,
    items:[{name:'해님 배지'},{name:'구름 배지'},{name:'무지개 배지'}],
    request:['반짝반짝! 해님 배지로 포장해 주세요.', '솜사탕 같은 구름 배지를 골랐어요!', '무지개 배지를 친구에게 선물하고 싶어요.'],
    thanks:'축제 때 가방에 달고 올게요!'
  },
  {
    id:'lunch', title:'소풍 가는 날', target:wrap,
    items:[{name:'딸기 보자기'},{name:'포도 보자기'},{name:'바나나 보자기'}],
    request:['도시락 보자기는 꼭 딸기 무늬로 부탁해요!', '알알이 포도가 그려진 보자기로 싸 주세요.', '제 도시락은 바나나 그림 보자기로 부탁해요!'],
    thanks:'도시락 들고 소풍 갈 준비 끝!'
  },
  {
    id:'tote', title:'다시 쓰는 장바구니', target:wrap,
    items:[{name:'빵 장바구니'},{name:'당근 장바구니'},{name:'물고기 장바구니'}],
    request:['폭신폭신한 식빵이 그려진 장바구니로 주세요.', '토끼가 좋아하는 당근 장바구니를 골랐어요.', '물고기가 헤엄치는 장바구니에 담아 주세요!'],
    thanks:'다음에 올 때도 이 장바구니를 들고 올게요.'
  }
]

function shuffle(values, rng) {
  const result = values.slice()
  for(let i=result.length-1; i>0; i--){
    const j = Math.floor(rng()*(i+1))
    ;[result[i],result[j]] = [result[j],result[i]]
  }
  return result
}

// answer는 화면의 위치가 아니라 items에 있는 원래 소품 번호다.
export function surprisesFor(shift, rng=Math.random) {
  return shuffle(SURPRISES,rng).slice(0,shift+1).map(({id},i)=>({
    after:2*(i+1), id, answer:Math.floor(rng()*3), order:shuffle([0,1,2],rng)
  }))
}

const sphere = new T.SphereGeometry(1,16,12), cylinder = new T.CylinderGeometry(1,1,1,24)
const button = new T.CylinderGeometry(.95,1,1,24).rotateX(Math.PI/2)
const material = new T.MeshStandardMaterial({vertexColors:true,roughness:.7})
const ivory='#fff6da', cocoa='#422539', mint='#36b792', cherry='#f34b63'
const orange='#ff952e', gold='#ffda43', sky='#399ddb', plum='#865ec2'

// 각 소품의 입체 조각과 양각 무늬를 정점 색으로 묶어 한 번에 그린다.
function sculpt(draw,index) {
  const positions=[], normals=[], colors=[], indices=[]
  const matrix=new T.Matrix4(), normal=new T.Matrix3(), v=new T.Vector3()
  function add(geo,color,x,y,z,w=1,h=1,d=1,angle=0) {
    const offset=positions.length/3, rgb=new T.Color(color)
    matrix.makeRotationZ(angle).scale(v.set(w,h,d)).setPosition(x,y,z)
    normal.getNormalMatrix(matrix)
    for(let i=0;i<geo.attributes.position.count;i++){
      v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(matrix)
      positions.push(v.x,v.y,v.z)
      v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(normal)
      normals.push(v.x,v.y,v.z)
      colors.push(rgb.r,rgb.g,rgb.b)
    }
    if(geo.index) for(const i of geo.index.array)indices.push(i+offset)
    else for(let i=0;i<geo.attributes.position.count;i++)indices.push(i+offset)
  }
  function relief(color,x,y,z,path,depth=5){
    const s=new T.Shape()
    if(typeof path==='function')path(s)
    else path.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v))
    s.closePath()
    add(new T.ExtrudeGeometry(s,{depth,bevelThickness:1,bevelSize:1,bevelSegments:2,curveSegments:12}),color,x,y,z)
  }
  function panel(color,x,y,z,w,h,depth,r=10) {
    const a=w/2,b=h/2
    relief(color,x,y,z,s=>{
      s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r)
      s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b); s.lineTo(-a+r,b)
      s.quadraticCurveTo(-a,b,-a,b-r); s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b)
    },depth)
  }
  const ball=(...args)=>add(sphere,...args)
  draw(index,{ball,relief,panel,disc:(...args)=>add(button,...args),tube:(...args)=>add(cylinder,...args)})
  const mesh=new T.BufferGeometry()
  mesh.setIndex(indices)
  for(const [attr,data] of Object.entries({position:positions,normal:normals,color:colors}))
    mesh.setAttribute(attr,new T.Float32BufferAttribute(data,3))
  mesh.computeBoundingBox()
  const center=mesh.boundingBox.getCenter(new T.Vector3()), size=mesh.boundingBox.getSize(new T.Vector3())
  mesh.translate(-center.x,-mesh.boundingBox.min.y,-center.z)
  mesh.scale(Math.min(.0012,.16/size.x),.222/size.y,Math.min(.001,.14/size.z))
  return new T.Mesh(mesh,material)
}

function plush(i,{ball,relief}){
  const fur=['#ffeadd','#f3a146','#b97944'][i], accent=[cherry,sky,mint][i]
  ball(fur,0,66,0,53,62,43)
  ball(ivory,0,60,25,35,40,23)
  ball(fur,0,143,0,75,65,52)
  ball(accent,0,94,39,47,10,13)
  for(const s of [-1,1]){
    ball(fur,s*53,68,5,22,34,22,s*.41)
    ball(fur,s*33,22,20,30,23,32)
    if(i===1){
      relief(fur,0,0,-9,[[s*20,185],[s*66,229],[s*68,155]],23)
      relief('#ff9886',0,0,17,[[s*37,187],[s*61,213],[s*60,166]])
      for(const angle of [-.23,.23])ball(cocoa,s*60,129+angle*22,35,19,2,2,angle*s)
    }else{
      const bunny=i===0, h=bunny?54:27, x=s*(bunny?32:51)
      ball(fur,x,199,0,25,h,20,-.2*s)
      ball('#ff978b',x,199,14,14,h*.78,9,-.2*s)
    }
    ball(cocoa,s*28,146,48,6,9,5)
    ball(ivory,s*28-1,149,52,2,2,2)
    ball('#ff978b',s*40,129,42,9,4,4)
  }
  ball(ivory,0,128,50,22,15,7)
  ball(cocoa,0,133,56,8,5,4)
}

function umbrella(i,{ball,tube,relief}){
  const color=[orange,plum,cherry][i]
  tube(cocoa,0,81,0,7,162,7)
  relief(color,0,0,-17,[[-45,140],[45,140],[7,17],[-7,17]],34)
  for(const s of [-1,1]){
    relief(ivory,0,0,18,[[s*12,140],[s*34,140],[s*6,18]],3)
    ball(color,s*31,138,1,14,8,19)
  }
  ball(color,0,139,0,18,9,19)
  relief(color,0,0,-21,[[-34,99],[34,99],[26,77],[-26,77]],44)
  ball(ivory,0,88,24,7,7,3)
  ball(color,0,15,0,11,14,13)
  if(i===0)relief(gold,0,191,-12,Array.from({length:10},(_,k)=>{
    const a=k*Math.PI/5, r=k%2?22:46
    return [r*Math.sin(a),r*Math.cos(a)]
  }),24)
  if(i===1)relief(gold,0,194,-12,s=>{
    s.moveTo(19,42);s.bezierCurveTo(-60,56,-58,-64,33,-33);s.bezierCurveTo(-10,-26,-18,15,19,42)
  },24)
  if(i===2)relief(cherry,0,194,-12,s=>{
    s.moveTo(0,23);s.bezierCurveTo(29,68,83,16,0,-40);s.bezierCurveTo(-83,16,-29,68,0,23)
  },24)
}

function bottle(i,{ball,tube}){
  const color=[sky,gold,mint][i]
  tube(color,0,74,0,59,146,59)
  tube(ivory,0,73,0,60,82,60)
  tube(cocoa,0,144,0,61,6,61)
  ball(color,0,157,0,66,48,66)
  for(const s of [-1,1]){
    ball(color,s*55,83,0,24,42,21,.45*s)
    const x=s*(i===2?33:24),y=i===2?194:166,z=i===2?37:61
    if(i===2){
      ball(mint,x,y,7,25,26,26)
      ball(ivory,x,y,23,19,20,16)
    }
    ball(cocoa,x,y,z,6,9,5)
    ball(ivory,x-1,y+2,z+4,2,2,2)
    if(i===0)ball('#93e5ff',s*12,215,0,10,24,10,-s*.8)
  }
  for(let j=0;j<3;j++)ball(color,(j-1)*26,77,57-Math.abs(j-1)*5,8,8,5)
  if(i===1)ball(orange,0,151,63,23,9,15)
  else ball(cocoa,0,157,66,13,3,2)
}

function badge(i,{disc,ball,relief}){
  const color=[cherry,sky,plum][i]
  for(const s of [-1,1])relief(color,0,0,-6,[[0,107],[s*33,100],[s*64,16],[s*38,21],[s*21,0]],8)
  disc(color,0,137,0,81,81,24)
  disc(ivory,0,137,14,73,73,6)
  disc(i===0?'#3871ad':'#98defa',0,137,19,66,66,6)
  if(i===0){
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5
      ball(gold,49*Math.sin(a),137+49*Math.cos(a),26,6,12,4,-a)
    }
    disc(gold,0,137,28,34,34,9)
  }else if(i===1){
    for(const s of [-1,1])ball('#fffdfa',s*31,126,28,25,23,11)
    ball('#fffdfa',0,140,28,33,37,12)
  }else{
    for(const [j,c] of [cherry,gold,mint,sky,plum].entries()){
      const r=58-j*10
      relief(c,0,120,23+j*2,s=>{s.absarc(0,0,r,0,Math.PI);s.absarc(0,0,r-10,Math.PI,0,true)},3)
    }
    for(const s of [-1,1])ball(ivory,s*36,116,37,23,13,6)
  }
  if(i<2)for(const s of [-1,1])ball(cocoa,s*14,137,40,4,6,3)
}

function lunch(i,{ball,panel,relief}){
  const color=[cherry,plum,mint][i]
  panel(color,0,68,-55,162,130,110,19)
  panel(ivory,0,67,56,129,105,4,17)
  for(const s of [-1,1]){
    ball(color,s*31,164,0,22,51,29,-s*.84)
    ball(ivory,s*34,167,21,12,35,10,-s*.84)
  }
  ball(color,0,144,25,24,25,21)
  if(i===0){
    relief(cherry,0,64,62,s=>{
      s.moveTo(0,-37);s.bezierCurveTo(8,-37,70,36,0,32);s.bezierCurveTo(-70,36,-8,-37,0,-37)
    })
    for(const j of [-1,0,1]){
      ball(mint,j*11,96,70,8,16,4,-j*.9)
      ball(gold,j*13,65+Math.abs(j)*9,70,3,5,2)
    }
  }else if(i===1){
    ball(mint,13,105,65,18,7,4,.44)
    for(let row=0;row<3;row++)for(let k=0;k<3-row;k++)
      ball(plum,(k-1+row*.5)*24,85-row*22,66,14,14,9)
  }else{
    relief(gold,0,66,62,s=>{
      s.moveTo(-41,19);s.bezierCurveTo(-33,-63,53,-30,41,24);s.bezierCurveTo(22,-1,-14,-12,-41,19)
    })
    ball(cocoa,-41,85,66,6,6,4)
    ball(cocoa,42,90,66,6,6,4)
  }
}

function tote(i,{ball,panel,relief}){
  const color=[sky,mint,orange][i]
  for(const z of [-32,27])relief(color,0,131,z,s=>{
    s.moveTo(-44,0);s.bezierCurveTo(-44,109,44,109,44,0);s.lineTo(32,0);s.bezierCurveTo(32,90,-32,90,-32,0)
  },8)
  panel(color,0,67,-39,158,132,78,15)
  panel(ivory,0,68,40,129,106,4,17)
  if(i===0){
    for(const {size,c,z} of [{size:1,c:'#ac5829',z:46},{size:.76,c:'#ffcc80',z:52}]){
      panel(c,0,60,z,64*size,60*size,6,7)
      ball(c,0,82,z+4,42*size,25*size,4)
    }
    for(const s of [-1,1])ball(cocoa,s*14,67,63,4,6,3)
  }else if(i===1){
    for(const j of [-1,0,1])ball(mint,20+j*10,97,48,7,18,5,-j*.85)
    relief(orange,0,65,55,s=>{s.moveTo(-35,-35);s.bezierCurveTo(-42,-30,0,69,34,20);s.quadraticCurveTo(48,-5,-35,-35)})
  }else{
    relief(sky,0,68,48,[[11,0],[46,25],[46,-25]])
    ball(sky,-12,68,52,35,26,9)
    ball(cocoa,-29,72,60,5,5,3)
    ball(ivory,-3,66,60,10,5,3,.4)
  }
}

const models={plush,umbrella,bottle,badge,lunch,tote}
const cache=new Map()
export function prop(id,index) {
  const key=id+index
  if(!cache.has(key))cache.set(key,sculpt(models[id],index))
  const group=new T.Group()
  group.name=SURPRISES.find(item=>item.id===id).items[index].name
  group.add(cache.get(key).clone())
  return group
}
