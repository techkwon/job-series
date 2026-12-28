import * as T from './vendor/three.module.js'
import {group,box,plane,mat,decal,words,ease,mix} from './kit.js'

// 카트는 반대쪽 가장자리에서 들어온다. 멈춘 뒤에만 차단대와 정리 과정이 보인다.
export function makeWetRoute(scene){
  const root=group(scene)
  const cart=group(root),barrier=group(root,-.82,0,3.17),sign=group(root,-1.38,.03,2.72)
  const coating=new T.MeshLambertMaterial()
  const block=new T.BoxGeometry(),pose=new T.Object3D()
  function assemble(parent,parts){
    const batch=new T.InstancedMesh(block,coating,parts.length)
    parts.forEach(([color,x,y,z,w,h,d],i)=>{
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix()
      batch.setMatrixAt(i,pose.matrix)
      batch.setColorAt(i,new T.Color(color))
    })
    batch.receiveShadow=true;parent.add(batch)
  }
  const navy='#1b3142',aqua='#258a8c',gold='#ffbb42',steel='#c7d5d6'
  const frame=[
    [navy,0,.195,0,.96,.094,.574],[aqua,0,.253,0,.954,.047,.57],
    [gold,0,.209,.292,.937,.042,.012],[steel,.447,.96,0,.044,.043,.51],
    [navy,.447,.963,0,.052,.052,.371],
    ['#cd8643',-.047,.45,0,.714,.344,.463],['#f0bf78',-.052,.46,0,.081,.34,.475],
    [aqua,-.047,.715,0,.75,.218,.486],['#5cc5b6',-.047,.822,0,.775,.04,.5],
    [navy,-.047,.726,.249,.179,.037,.011]
  ]
  const fence=[]
  for(const side of [-1,1]){
    frame.push([steel,.447,.588,side*.23,.04,.737,.04],[navy,.448,.312,side*.23,.073,.21,.066])
    fence.push([navy,.699*side,.056,0,.247,.106,.216],[gold,.699*side,.4,0,.089,.691,.08],
      [navy,.699*side,.68,0,.104,.125,.098],[navy,.699*side,.302,0,.106,.125,.099])
  }
  assemble(cart,frame)
  assemble(barrier,fence)
  const rubber=new T.CylinderGeometry(.085,.085,.058,16).rotateX(Math.PI/2)
  const wheels=new T.InstancedMesh(rubber,mat('#162030'),4)
  const matrix=new T.Matrix4()
  for(let i=0;i<4;i++)wheels.setMatrixAt(i,matrix.makeTranslation(i%2?.335:-.335,.086,i>1?.211:-.211))
  cart.add(wheels)
  const sleeve=box(cart,mat('#ffce42',false),-.455,.257,.24,.065,.065,.116)
  const stop=mat('#ff4a35',false),go=mat('#40ffb8',false)
  const parcel=decal((g,w,h)=>{
    g.fillStyle='#fffae6';g.fillRect(0,0,w,h)
    words(g,'03',w*.5,h*.54,97,'#153d51')
  },192,108)
  plane(cart,parcel,-.193,.47,.24,.214,.119)
  const pool=group(root,-.834,.032,2.96)
  // 타일 이음새를 따라 번진 물의 가장자리, 작은 방울과 얕은 수막을 한 번만 그린다.
  const film=decal((g,w,h)=>{
    const profile=new Path2D()
    profile.moveTo(48,246)
    for(const [a,b,c,d,e,f] of [
      [95,203,26,162,82,133],[126,108,132,166,187,122],[218,99,189,81,256,62],
      [308,47,333,93,393,63],[437,42,444,89,503,77],[567,64,558,121,588,140],
      [638,162,653,109,689,177],[708,211,652,234,680,263],[703,289,676,309,622,296],
      [557,281,591,347,513,321],[442,299,443,367,373,327],[307,287,264,367,189,322],
      [156,303,126,321,98,301],[79,287,16,287,48,246]
    ])profile.bezierCurveTo(a,b,c,d,e,f)
    profile.closePath()
    for(const [x,y,rx,ry] of [[30,169,15,12],[173,74,10,6],[211,55,14,11],[81,333,17,13],[638,335,24,15],[696,317,8,6],[723,196,12,8],[436,35,15,10]]){
      profile.moveTo(x+rx,y);profile.ellipse(x,y,rx,ry,-.49,0,Math.PI*2)
    }
    g.lineJoin='round'
    g.strokeStyle='#162c4699';g.lineWidth=11;g.stroke(profile)
    const gradient=g.createLinearGradient(0,0,0,h)
    for(const [k,shade] of [[0,'#426b80e4'],[.34,'#789daed4'],[.56,'#29617bd4'],[.82,'#548da4da'],[1,'#96cad3dd']])gradient.addColorStop(k,shade)
    g.fillStyle=gradient;g.fill(profile)
    g.strokeStyle='#b1dbe5';g.lineWidth=3;g.stroke(profile)
    g.save();g.clip(profile)
    for(let i=0;i<41;i++){
      const x=(i*183)%w,y=(i*49+24)%h
      g.fillStyle=i%3?'#d3faff32':'#00345026'
      g.fillRect(x,y,8+i%7*9,2+i%3)
    }
    g.fillStyle='#fff3cfb3'
    for(const x of [127,423,632]){
      g.beginPath();g.moveTo(x,72);g.lineTo(x+19,74)
      g.lineTo(x+87,335);g.lineTo(x+52,335);g.closePath();g.fill()
    }
    g.fillStyle='#17294190';g.fillRect(97,169,569,18)
    g.fillStyle='#ffd391ad';g.fillRect(93,184,522,5)
    g.restore()
  },768,384)
  const water=new T.ShaderMaterial({
    uniforms:{film:{value:film.map},age:{value:0},wheel:{value:1}},
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 waterUV;
      void main(){
        waterUV=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }`,
    fragmentShader:`
      uniform sampler2D film;
      uniform float age;
      uniform float wheel;
      varying vec2 waterUV;
      void main(){
        vec2 p=waterUV;
        float a=length((p-vec2(.34,.45))*vec2(1.0,.58));
        float wave=sin(a*77.0-age*3.2)*.005+sin(p.y*131.0+age*1.1)*.003;
        p.x+=wave;
        vec4 base=texture2D(film,p);
        if(base.a<.04)discard;
        float trace=(1.0-smoothstep(.03,.16,abs(a-.175)))*pow(max(0.0,sin(82.0*a-age*3.2)),10.0);
        float reflected=1.0-smoothstep(.02,.135,abs(p.x-wheel+wave*2.2));
        vec3 shade=mix(base.rgb,vec3(.019,.13,.12),reflected*.67);
        shade+=vec3(.26,.39,.4)*trace;
        gl_FragColor=vec4(shade,base.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  plane(pool,water,0,0,0,1.908,.964).rotation.x=-Math.PI/2
  const board=(msg,bg,fg)=>decal((g,w,h)=>{
    g.fillStyle=bg;g.fillRect(0,0,w,h)
    words(g,msg,w/2,h*.53,72,fg,w-14)
  },410,100)
  const caution=board('통행 정지','#a43227','#fff4db'),open=board('통로 확인','#07685a','#fff9dd')
  const banner=plane(barrier,caution,0,.5,.058,1.35,.312)
  const stripe=decal((g,w,h)=>{
    g.fillStyle='#ffd35c';g.fillRect(0,0,w,h)
    g.fillStyle='#26313c'
    for(let x=-80;x<w;x+=64){
      g.beginPath();g.moveTo(x,0);g.lineTo(x+30,0);g.lineTo(x+54,h);g.lineTo(x+24,h);g.fill()
    }
  },512,54)
  plane(barrier,stripe,0,.273,.051,1.37,.14)
  box(sign,gold,0,.343,0,.494,.659,.052)
  const support=box(sign,gold,0,.324,-.152,.49,.711,.048)
  support.rotation.x=.41
  plane(sign,decal((g,w,h)=>{
    g.fillStyle='#ffca4e';g.fillRect(0,0,w,h)
    words(g,'!',w/2,102,176,'#a33123')
    words(g,'물기 주의',w/2,231,48,'#41291d',203)
  },240,302),0,.351,.035,.468,.601)
  const stopPlate=board('멈춤','#a03526','#fff6d8')
  const stopTag=plane(cart,stopPlate,-.04,.729,.268,.547,.144)
  return {root,update(age,wrong,progress,still){
    const t=still?3:age
    const hazard=!!wrong
    const brake=hazard?ease(t,0,.5):0
    const stopped=hazard||progress>0
    const cross=ease(progress,.08,.35)
    sign.visible=wrong===1||cross>.15
    barrier.visible=cross>0
    barrier.scale.y=Math.max(.01,cross)
    banner.material=progress>.85?open:caution
    const dry=ease(progress,.46,.84)
    pool.visible=dry<1
    pool.scale.set(1-dry*.93,1,1-dry*.87)
    const x=hazard?.58-.53*brake:mix(1.23,.58,ease(t,.12,1.85))
    cart.position.set(x+.41*cross,0,2.887)
    water.uniforms.age.value=t
    water.uniforms.wheel.value=.5+(cart.position.x-.344-pool.position.x)/1.908
    cart.rotation.y=hazard?-.18*brake*(1-cross):0
    stopTag.visible=stopped&&progress<.85
    sleeve.material=progress>.85?go:stopped?stop:mat('#ffce42',false)
    return cart.position.x
  }}
}
