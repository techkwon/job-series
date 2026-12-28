import * as T from './vendor/three.module.js'

const {sin,cos,PI}=Math
const ink='#26313e',rubber='#242637',silver='#d4dadd',cream='#fff4d4',dark='#475261'
const enamel=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})

// 평면과 곡면을 차량 단위로 묶고, 움직이는 바퀴와 와이퍼만 별도 인스턴스로 둔다.
function builder(){
  const positions=[],colors=[],indices=[],tint=new T.Color()
  function face(c,a,b,d,e,top=c){
    const n=positions.length/3
    positions.push(...a,...b,...d,...e)
    tint.set(c)
    colors.push(tint.r,tint.g,tint.b,tint.r,tint.g,tint.b)
    tint.set(top)
    colors.push(tint.r,tint.g,tint.b,tint.r,tint.g,tint.b)
    indices.push(n,n+1,n+2,n,n+2,n+3)
    return n
  }
  // 폭과 길이가 다른 팔각 단면을 포개 범퍼와 지붕의 모서리를 접는다.
  function shell(c,rows){
    let prev
    for(const [y,w,f,b,r] of rows){
      const row=[[-w+r,y,f],[w-r,y,f],[w,y,f+r],[w,y,b-r],[w-r,y,b],[-w+r,y,b],[-w,y,b-r],[-w,y,f+r]]
      if(prev)for(let i=0;i<8;i++){
        const j=(i+1)%8
        face(c,prev[i],prev[j],row[j],row[i])
      }
      prev=row
    }
    face(c,prev[0],prev[1],prev[4],prev[5])
    face(c,prev[1],prev[2],prev[3],prev[4])
    face(c,prev[5],prev[6],prev[7],prev[0])
  }
  function box(c,x,y,z,w,h,d){
    const l=x-w/2,r=x+w/2,u=y+h/2,v=y-h/2,f=z-d/2,b=z+d/2
    const A=[l,v,f],B=[r,v,f],C=[r,v,b],D=[l,v,b]
    const E=[l,u,f],F=[r,u,f],G=[r,u,b],H=[l,u,b]
    for(const args of [[A,B,F,E],[B,C,G,F],[C,D,H,G],[D,A,E,H],[E,F,G,H],[D,C,B,A]])face(c,...args)
  }
  function build(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return geometry
  }
  return {face,box,shell,build}
}

function wheel(){
  const {face,build}=builder()
  const ring=(a,r,x)=>[x,r*cos(a),r*sin(a)]
  for(let i=0;i<16;i++){
    const a=i*PI/8,b=a+PI/8
    function band(color,r,x,R,X){
      face(color,ring(a,r,x),ring(b,r,x),ring(b,R,X),ring(a,R,X))
    }
    band(rubber,.29,-.09,.29,.09)
    band('#363542',.29,.09,.259,.112)
    band(rubber,.259,.112,.187,.112)
    band(silver,.187,.112,.157,.115)
    band(i%2?dark:'#edf1eb',.157,.115,.069,.12)
    band(ink,.069,.12,.046,.125)
    band(silver,.046,.125,0,.125)
    band(ink,0,-.09,.29,-.09)
  }
  return build()
}
const wheelShape=wheel()
const blade=builder()
blade.box(ink,.172,.014,0,.344,.014,.012)
blade.box(rubber,.343,.029,0,.31,.023,.011)
const bladeShape=blade.build()

const shade=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){vec2 q=max(abs(p)-vec2(.67,.81),0.)/vec2(.33,.19);gl_FragColor=vec4(.037,.025,.081,.49*(1.-smoothstep(.05,1.,length(q))));}'
})
const ground=new T.PlaneGeometry()
const styles={
  // 차체 반길이, 창문 하단 높이, 지붕 높이, 앞뒤 유리 하단·상단의 z 좌표
  compact:[1.53,.795,1.438,-1.035,-.56,1.385,1.076],
  taxi:[1.685,.816,1.408,-1.048,-.502,1.195,.717],
  van:[1.682,.896,1.807,-1.48,-1.084,1.61,1.507],
  truck:[1.694,.906,1.763,-1.607,-1.245,-.452,-.492]
}
export const halfLength=kind=>(styles[kind]||styles.compact)[0]
export function makeCar(kind='compact',color='#69c2b1'){
  const truck=kind==='truck',taxi=kind==='taxi',van=kind==='van'
  const [length,low,high,front,roofFront,back,roofBack]=styles[kind]||styles.compact
  const car=new T.Group()
  car.name=({truck:'동네 택배차',compact:'경차',van:'승합차',taxi:'택시'})[kind]
  const {face,box,shell,build}=builder()
  const light=builder(),zones=[]
  const end=truck?-.4:length,cap=high-.061
  const trim=new T.Color(color).multiplyScalar(.53)
  shell(ink,[[.155,.642,-length+.107,length-.107,.11],[.31,.704,-length+.054,length-.054,.1]])
  shell(color,[[.234,.703,-length+.03,end-.03,.094],[.322,.742,-length,end,.094],
    [low-.105,.742,-length,end,.094],[low-.035,.717,-length+.062,end-.061,.102],
    [low,.703,front-.064,back+.051,.104]])
  shell(color,[[low,.703,front,back,.092],[cap,.61,roofFront,roofBack,.081],[high,.555,roofFront+.065,roofBack-.059,.065]])
  // 4개의 창틀에 하늘색 틴팅과 반사 띠를 준다.
  const at=(a,b,u)=>a+(b-a)*u
  for(const side of [-1,1]){
    if(truck&&side===1)continue
    const u=side===-1?front:back,v=side===-1?roofFront:roofBack
    function glass(a,b,col,top=col){
      const edge=(t,s)=>[s*at(.582,.497,t),at(low,cap,t),at(u,v,t)+side*.009]
      face(col,edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),top)
    }
    glass(.032,.085,ink)
    glass(.908,.948,ink)
    glass(.085,.745,'#354959','#6293a4')
    glass(.745,.836,'#8cb8bc','#729dab')
    glass(.836,.908,'#6896a4')
  }
  for(const s of [-1,1]){
    const pane=(a,b,c,d,p,q,col,top=col)=>{
      const point=(y,z)=>[s*(at(.703,.61,y)+.008),at(low,cap,y),z]
      face(col,point(a,c),point(a,d),point(b,q),point(b,p),top)
    }
    const mid=truck?back-.137:van?-.317:.142
    const L=front+.166,R=back-.151,l=roofFront+.166,r=roofBack-.151
    pane(.037,.094,L-.078,R+.066,L-.049,R+.049,ink)
    pane(.885,.932,l-.049,r+.049,l-.026,r+.031,ink)
    pane(.094,.885,L-.049,L,l-.049,l,ink)
    pane(.094,.885,R,R+.049,r,r+.049,ink)
    if(truck)pane(.094,.885,L,R,l,r,'#354b5d','#79a1b2')
    else{
      pane(.094,.885,L,mid-.042,l,mid-.042,'#354b5d','#79a1b2')
      pane(.094,.885,mid-.042,mid+.042,mid-.042,mid+.042,ink)
      if(van){
        pane(.094,.885,mid+.042,.624,mid+.042,.624,'#35475c','#7399ad')
        pane(.094,.885,.624,.684,.624,.684,ink)
      }
      const tail=van?.684:mid+.042
      pane(.094,.885,tail,R,tail,r,'#35475c','#7399ad')
    }
    box(ink,s*.73,low+.046,front+.234,.098,.046,.048)
    box(color,s*.787,low+.095,front+.22,.104,.102,.14)
    box(silver,s*.787,low+.095,front+.293,.084,.078,.008)
    box(trim,s*.745,.323,(end-length)/2,.01,.052,end+length-.27)
    for(const z of truck?[mid-.05]:[mid-.119,back-.351]){
      box(silver,s*.749,low-.152,z,.018,.042,.159)
      box(trim,s*.744,low-.252,z+.093,.008,.36,.01)
    }
    if(taxi)for(let k=0;k<8;k++){
      box(k%2?ink:cream,.748*s,.54,-.49+k*.133,.008,.072,.133)
      box(k%2?cream:ink,.748*s,.61,-.49+k*.133,.008,.072,.133)
    }
  }
  function lamp(zone,x,y,z,w,h){
    zones.push([light.face(cream,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]),zone])
  }
  box(ink,0,.445,-length-.004,.715,.219,.025)
  for(const dy of [-.06,0,.06])box(dark,0,.441+dy,-length-.019,.665,.018,.014)
  for(const s of [-1,1]){
    box(ink,.511*s,.547,-length-.005,.294,.181,.045)
    lamp('head',.486*s,.547,-length-.031,.207,.121)
    lamp('marker',.621*s,.547,-length-.031,.038,.118)
    const y=truck ? .397 : .574,rear=truck?1.724:length
    box(ink,.529*s,y,rear+.002,.247,.168,.04)
    lamp('tail',.528*s,y+.024,rear+.024,.217,.084)
    lamp('marker',.596*s,y-.042,rear+.024,.08,.032)
  }
  lamp('brake',0,truck?2:cap-.052,truck?1.728:at(back,roofBack,1-.069/(cap-low))+.017,.313,.034)
  // 번호판에는 가상 숫자만 넣는다.
  for(const s of [-1,1]){
    const z=s*(length+.034)
    box(ink,0,.347,z,.406,.117,.022)
    box(taxi?'#ffbf32':cream,0,.347,z+.013*s,.379,.092,.008)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.054+(i<2?-.013:.013)
      box(ink,x,.347,z+.019*s,.025,.055,.005)
      box(cream,x,.348+(i%3-1)*.012,z+.022*s,.011,.015,.003)
    }
  }
  if(taxi){
    box(ink,0,high+.027,0,.526,.052,.217)
    box('#ffc74b',0,high+.131,0,.497,.161,.171)
    for(const s of [-1,1])lamp('taxi',0,high+.131,s*.087,.493,.158)
    const letters=['111 010 010 010 010','010 101 111 101 101','101 101 010 101 101','111 010 010 010 111']
    for(const s of [-1,1])letters.forEach((glyph,n)=>{
      glyph.split(' ').forEach((row,j)=>{
        for(let k=0;k<3;k++)if(row[k]==='1'){
          const x=(4*n+k-7)*.024*s,y=high+.13+(.046-j*.023),z=.089*s
          face(ink,[x-.012,y-.012,z],[x+.012,y-.012,z],[x+.012,y+.012,z],[x-.012,y+.012,z])
        }
      })
    })
  }
  if(truck){
    box(dark,0,.425,.682,1.492,.221,2.073)
    box('#f2eadd',0,1.317,.677,1.494,1.562,2.06)
    box(silver,0,1.317,1.713,.026,1.551,.012)
    for(const s of [-1,1]){
      box(silver,.74*s,1.317,1.704,.036,1.578,.032)
      box(dark,.09*s,1.26,1.721,.018,1.313,.016)
      box(ink,.14*s,1.126,1.731,.115,.03,.02)
      for(const y of [.624,1.948])box(color,.75*s,y,.669,.017,.085,2.05)
      // 택배 상자와 날개 표식
      box(color,.752*s,1.331,.614,.016,.513,.606)
      box('#ffe3b8',.765*s,1.487,.614,.01,.201,.087)
      for(let j=0;j<3;j++)box('#e89545',.751*s,1.439-j*.091,1.151,.012,.05,.369-j*.076)
    }
  }
  const body=new T.Mesh(build(),enamel)
  body.castShadow=body.receiveShadow=true
  const bulbs=new T.Mesh(light.build(),lamps)
  const shadow=new T.Mesh(ground,shade)
  shadow.renderOrder=3
  shadow.rotation.x=-PI/2
  shadow.position.y=.026
  shadow.scale.set(1.68,length*2,1)
  const wheels=new T.InstancedMesh(wheelShape,enamel,4)
  // 원판 회전에 따라 사각 경계가 불필요하게 지면 아래로 돌출되지 않도록 한다.
  const axle=length-.498
  wheels.boundingBox=new T.Box3(new T.Vector3(-.792,0,-axle-.29),new T.Vector3(.792,.58,axle+.29))
  const wipers=new T.InstancedMesh(bladeShape,enamel,2)
  const point=new T.Object3D()
  car.add(shadow,body,bulbs,wheels,wipers)
  const pitch=Math.atan2(roofFront-front,cap-low)
  let lighting=-1,lastSpin=Infinity,lastWipe=Infinity
  car.userData.drive=(distance,braking,period,weather,t)=>{
    const wet=weather==='rain'||weather==='snow',on=period!=='day'||wet
    const key=Number(on)*2+Number(!!braking)
    if(key!==lighting){
      lighting=key
      const palette={taxi:on?'#ffed89':'#ffbe3f',head:on?'#fffac9':'#bcd0d9',marker:on?'#ffc05e':'#e18532',
        tail:braking?'#ff4230':on?'#f52c27':'#a21c26',brake:braking?'#ff3529':'#75222b'}
      const attrs=bulbs.geometry.attributes.color,c=new T.Color()
      for(const [start,zone] of zones){
        c.set(palette[zone])
        for(let j=start;j<start+4;j++)attrs.setXYZ(j,c.r,c.g,c.b)
      }
      attrs.needsUpdate=true
    }
    if(lastSpin!==distance){
      lastSpin=distance
      for(let i=0;i<4;i++){
        const side=i%2?1:-1
        point.position.set(.666*side,.29,(i<2?-1:1)*axle)
        point.rotation.set(-distance/.29,side===1?0:PI,0)
        point.updateMatrix()
        wheels.setMatrixAt(i,point.matrix)
      }
      wheels.instanceMatrix.needsUpdate=true
    }
    const wipe=wet ? .65+.59*sin(t*(weather==='rain'?7:4.4)) : .047
    if(lastWipe!==wipe){
      lastWipe=wipe
      for(let i=0;i<2;i++){
        point.position.set(i?.012:-.526,low+.035,front+.035*Math.tan(pitch)-.026)
        point.rotation.set(pitch,0,wipe)
        point.updateMatrix()
        wipers.setMatrixAt(i,point.matrix)
      }
      wipers.instanceMatrix.needsUpdate=true
    }
  }
  car.userData.drive(0,false,'day','clear',0)
  return car
}
