import * as T from './vendor/three.module.js'

const {sin,cos,PI}=Math
const vector=(x,y,z)=>new T.Vector3(x,y,z)

// 하늘과 물에 같은 해를 띄운다. 강물의 반사광은 카메라와 물결의 각도에 따라 옮겨간다.
function river(scene){
  const uniforms={evening:{value:0},clock:{value:0}}
  const shared=`
    uniform float evening,clock;
    varying vec3 vPosition;
    vec3 lightDir(){return normalize(mix(vec3(-.43,.31,-1.),vec3(-.07,.137,-1.),evening));}
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    float noise(vec2 p){
      vec2 q=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(q),hash(q+vec2(1.,0.)),f.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),f.x),f.y);
    }
  `
  const vertexShader=`
    varying vec3 vPosition;
    void main(){
      vPosition=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(vPosition,1.);
    }
  `
  const sky=new T.Mesh(new T.SphereGeometry(64,32,24),new T.ShaderMaterial({
    uniforms,vertexShader,side:T.BackSide,depthWrite:false,
    fragmentShader:shared+`
      void main(){
        vec3 d=normalize(vPosition-cameraPosition);
        vec3 horizon=mix(vec3(1.,.926,.737),vec3(1.,.632,.246),evening);
        vec3 mid=mix(vec3(.39,.756,1.),vec3(.85,.209,.235),evening);
        vec3 high=mix(vec3(.097,.381,.78),vec3(.102,.085,.34),evening);
        vec3 sky=mix(horizon,mid,smoothstep(-.026,.196,d.y));
        sky=mix(sky,high,smoothstep(.135,.49,d.y));
        vec2 p=d.xy*vec2(4.,18.)+vec2(clock*.006,0.);
        float cloud=noise(p)+.31*noise(p*2.75)+.1*noise(p*8.);
        vec3 blush=mix(vec3(1.,.962,.872),vec3(1.,.56,.384),evening);
        sky=mix(sky,blush,smoothstep(.79,.84,cloud)*smoothstep(0.,.16,d.y)*.63);
        float r=length(d-lightDir());
        sky+=vec3(1.,.76,.343)*(.69*exp(-14.*r)+.15*exp(-4.*r));
        sky+=vec3(1.,1.,.852)*(1.-smoothstep(.036,.037,r));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder=-5
  scene.add(sky)
  const water=new T.Mesh(new T.PlaneGeometry(127,42),new T.ShaderMaterial({
    uniforms,vertexShader,
    fragmentShader:shared+`
      void main(){
        vec3 d=normalize(vPosition-cameraPosition);
        vec2 p=vPosition.xz*vec2(2.,11.);
        float a=noise(p+clock*vec2(.52,.3));
        float b=noise(1.8*p-clock*vec2(.22,.8));
        float ripple=a*.75+b*.25;
        float shore=smoothstep(.046,.38,-d.y);
        vec3 farCol=mix(vec3(.35,.707,.90),vec3(.882,.395,.261),evening);
        vec3 nearCol=mix(vec3(.062,.423,.567),vec3(.125,.15,.323),evening);
        vec3 col=mix(farCol,nearCol,shore);
        col+=.085*(ripple-.45);
        float delta=abs(d.x-lightDir().x+(b-.5)*.115);
        float reflection=exp(-delta*16.)*(1.-smoothstep(.2,.5,-d.y));
        float glitter=smoothstep(.61,.67,ripple);
        col+=vec3(1.,.71,.29)*reflection*(.55+glitter);
        col+=vec3(1.,.825,.616)*smoothstep(.71,.84,ripple)*(.32+.43*evening);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  water.rotation.x=-PI/2
  water.position.set(0,-.51,-23.3)
  scene.add(water)
  return (t,dusk)=>{
    uniforms.clock.value=t
    uniforms.evening.value=dusk?1:0
  }
}

export function makePark(scene){
  let seed=200405
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const between=(a,b)=>a+(b-a)*rnd()
  const choose=items=>items[Math.floor(items.length*rnd())]
  scene.fog=new T.FogExp2(0xfff0d5,.023)
  const updateWater=river(scene)
  const sky=new T.HemisphereLight(0xfff3dd,0xc4a4a7,1.45)
  const sun=new T.DirectionalLight(0xffd095,2.6)
  sun.position.set(-2.9,3.6,-3.25)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:14})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.005
  sun.shadow.bias=-.0002
  const fill=new T.DirectionalLight(0xffeedc,1.38)
  fill.position.set(1.4,2.9,4)
  scene.add(sky,sun,fill)

  // 각 종류의 물체를 한 번에 렌더링한다. 도시와 조명에는 별도의 노을색을 입힌다.
  const boxes=[],stems=[],puffs=[],joints=[],flowers=[],city=[],lights=[],bulbs=[],glows=[],fallen=[],contacts=[]
  const transform=new T.Object3D(),up=vector(0,1,0)
  function add(batch,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    transform.position.set(x,y,z)
    transform.scale.set(w,h,d)
    transform.rotation.set(rx,ry,rz)
    transform.updateMatrix()
    batch.push([transform.matrix.clone(),color])
  }
  const box=(...args)=>add(boxes,...args)
  const glow=(x,y,z,size)=>glows.push([x,y,z,size])
  function branch(c,start,end,r){
    const v=vector(...end).sub(vector(...start))
    transform.position.fromArray(start).addScaledVector(v,.5)
    transform.scale.set(r,v.length()+r*.52,r)
    transform.quaternion.setFromUnitVectors(up,v.normalize())
    transform.updateMatrix()
    stems.push([transform.matrix.clone(),c])
  }

  // 강 너머 아파트 단지, 언덕과 송신탑.
  const peaks=[]
  for(let i=-64;i<=64;i++){
    const a=i*PI/98,r=40+1.9*cos(11*a)
    const h=3.3+.83*cos(9*a)+.57*sin(14*a)+.42*sin(23*a)+rnd()*.31
    for(const y of [h,-1])peaks.push(r*sin(a),y,-r*cos(a))
  }
  const ridge=new T.BufferGeometry()
  ridge.setAttribute('position',new T.Float32BufferAttribute(peaks,3))
  const faces=[]
  for(let i=0;i<256;i+=2)faces.push(i,i+1,i+2,i+2,i+1,i+3)
  ridge.setIndex(faces)
  const mountains=new T.Mesh(ridge,new T.MeshBasicMaterial({color:'#8da7b2',side:T.DoubleSide}))
  scene.add(mountains)
  for(let i=-31;i<=31;i++){
    const a=i*PI/57,r=between(25,30)
    const x=r*sin(a),z=-r*cos(a)
    const h=between(1,3.88)+.24*cos(.48*i)
    add(city,choose(['#7693ad','#728296','#899eb1','#a1aabb']),x,h*.5-.48,z,1.37,h,1.75,0,-a)
    add(city,'#637e91',x-.23,h-.43,z,.7,.35,1.27,0,-a)
    for(let j=0;j<4;j++)for(let k=0;k<Math.floor(h/.4);k++){
      if(rnd()<.44)continue
      const offset=.29*j-.44
      add(lights,choose(['#ffd780','#ffeac7','#ffae59']),x+offset*cos(a)-.887*sin(a),k*.4-.24,z+offset*sin(a)+.887*cos(a),.152,.15,.032,0,-a)
    }
  }
  const towerX=2.65
  add(city,'#637d94',towerX,3,-29,.29,6.5,.3)
  add(city,'#5f7090',towerX,5.96,-29,1.11,.55,1.08)
  add(lights,'#ffc875',towerX,5.92,-28.438,1.13,.117,1.12)
  add(city,'#445b77',towerX,6.79,-29,.086,1.6,.088)
  add(lights,'#ff9855',towerX,7.61,-29,.11,.1,.11)

  // 아치교 바닥, 현수재, 야간 표지등과 교각.
  add(city,'#637587',0,.26,-14.2,65,.245,1.2)
  for(let i=-5;i<=4;i++){
    const x=6*i-3
    add(city,'#5a7184',x,-.1,-14,.47,.94,1.07)
    for(let j=0;j<20;j++){
      const a=PI*j/20,b=PI*(j+1)/20
      const y=.4+.845*sin(a),dx=.3,dy=.845*(sin(b)-sin(a))
      add(city,'#c56f60',x+.15+j*.3,y+.5*dy,-13.62,.322,.105,.142,0,0,Math.atan2(dy,dx))
      if(j%2===0){
        add(city,'#91565a',x+j*.3,(y+.4)/2,-13.62,.044,y-.39,.062)
        add(lights,'#ffe599',x+j*.3,.325,-13.55,.125,.072,.07)
      }
    }
  }

  // 데크 끝의 방부목 난간과 구리 마감.
  const steel='#384458',copper='#c88659',wood='#935843'
  for(let i=0;i<42;i++){
    const z=-2.32+i*.238
    for(let j=-4;j<=4;j++){
      const x=j*3.27+(i%2)*1.14
      box(choose(['#b77750','#c48961','#ba7650','#c99069']),x,-.057,z,3.256,.113,.23)
      if(Math.abs(x)<5)for(const s of [-1,1])box('#744944',x+s*1.54,.001,z,.017,.002,.017)
    }
  }
  for(let j=-9;j<9;j++){
    const x=(j+.5)*1.56
    box(steel,x,.36,-2.32,.083,.72,.085)
    box(copper,x,.67,-2.32,.093,.087,.098)
    box(steel,x,.062,-2.32,.145,.124,.145)
  }
  box(wood,0,.757,-2.32,28,.083,.128)
  for(const y of [.21,.43,.627])box(steel,0,y,-2.32,28,.02,.02)

  function bloom(x,y,z,r,close){
    const main=choose(['#ffc6cb','#ffb6be','#ffc6d5','#ffded1'])
    add(puffs,main,x,y,z,1.25*r,.71*r,r,0,rnd(),between(-.17,.17))
    const count=close?8:5
    for(let i=0;i<count;i++){
      const a=2*PI*i/count,dx=cos(a)*r,dz=sin(a)*.81*r,dy=between(-.31,.36)*r
      const color=choose(dy<0?['#df7685','#ea8491','#ef9cac']:['#ffbcc5','#ffccd5','#ffdedb'])
      add(puffs,color,x+dx,y+dy,z+dz,r*.59,r*.54,r*.52,rnd(),rnd(),rnd())
      if(close){
        for(let j=0;j<3;j++)add(flowers,choose(['#fff2eb','#ffddde','#ffc4c9','#ffe8e4']),
          x+dx+between(-.24,.24)*r,y+dy+between(-.71,.38)*r,z+dz+r*.37,
          .069,.069,.069,between(-1.2,1.2),between(-1.2,1.2),rnd()*PI)
      }
    }
  }
  function cherry(x,z,s,close){
    const bark='#70444a',fork='#774a4a'
    const top=[x+.09*s,1.42,z+.08],base=[x-.06*s,.81,z]
    add(contacts,'#fff',x,.003,z,1.38,1.31,1,-PI/2)
    box(steel,x,.102,z,.91,.204,.86)
    box(copper,x,.211,z,.96,.066,.91)
    box('#513839',x,.249,z,.82,.018,.79)
    for(let i=0;i<20;i++){
      const a=PI*i*.1
      const u=x+.32*cos(a),w=z+.31*sin(a)
      add(puffs,choose(['#a8bd65','#7a9752','#648351']),u,.3,w,.107,.09,.09,a)
      if(i%3===0)add(flowers,'#ffedaf',u,.39,w,.069,.069,.069,-.73,a,.33)
    }
    branch(bark,[x,0,z],base,.2)
    add(joints,bark,...base,.204,.196,.202)
    add(joints,bark,...top,.172,.175,.17)
    branch(bark,base,top,.171)
    for(let j=0;j<5;j++){
      const a=j*.94+1.45
      const elbow=[x+s*cos(a)*.88,1.94+.11*j,z+sin(a)*.73]
      branch(fork,top,elbow,.074)
      add(puffs,fork,...elbow,.072,.073,.072)
      for(let k=0;k<3;k++){
        const angle=a+(k-1)*.79
        const u=elbow[0]+s*cos(angle)*.76,v=elbow[1]+between(.36,.93),w=elbow[2]+sin(angle)*.69
        branch(fork,elbow,[u,v,w],.042)
        bloom(u,v,w,between(.34,.58),close)
      }
    }
    bloom(x,3.16,z,.84,false)
    if(close){
      const tip=[x-s*.98,2.16,z-.49]
      branch(fork,top,tip,.067)
      branch(fork,tip,[x-s*1.43,2.13,z-.48],.032)
      bloom(x-s*1.31,2.23,z-.44,.231,true)
    }
  }
  for(const s of [-1,1]){
    cherry(s*2.57,-1.79,s,true)
    cherry(s*3.27,2.78,s,false)
    for(let i=0;i<3;i++)cherry(s*(5.9+i*3.34),-1.5,s,false)
    for(let i=0;i<5;i++){
      const x=s*(1.74+i*3.3),z=-2.2
      add(contacts,'#fff',x,.003,z,.43,.43,1,-PI/2)
      box(steel,x,.91,z,.06,1.82,.06)
      box(copper,x,1.56,z,.102,.072,.102)
      box(steel,x,1.74,z,.265,.059,.265)
      add(bulbs,'#ffe7a3',x,1.91,z,.127,.182,.127)
      box(steel,x,2.07,z,.314,.052,.314)
      box(steel,x,2.131,z,.19,.076,.19)
      box(copper,x,2.185,z,.07,.065,.07)
      for(const side of [-1,1])box(steel,x+side*.11,1.91,z,.016,.32,.019)
      glow(x,1.91,z+.15,1.25)
    }
  }
  // 완만한 현수선은 얼굴 위에 놓고, 꽃송이를 뚫고 보이는 작은 전등을 매단다.
  for(let row=-1;row<=1;row++){
    for(let j=0;j<24;j++){
      const x=(j-12)*.217,z=-2.03,y=2.51+.062*x*x
      const u=x+row*5.208
      branch(steel,[u,y,z],[u+.217,2.51+.062*(x+.217)**2,z],.009)
      if(j%2!==0)continue
      const drop=between(.055,.19)
      box(steel,u,y-drop*.5,z,.016,drop,.016)
      box(copper,u,y-drop,z,.044,.052,.045)
      add(bulbs,'#fff4bd',u,y-drop-.063,z,.054,.063,.054)
      glow(u,y-drop-.063,z+.059,.58)
    }
  }
  for(let i=0;i<430;i++){
    const x=between(-5,5),z=between(-2,4)
    add(fallen,choose(['#f9b3c1','#ffd9d9','#fff0d5']),x,.005,z,.032,.014,.021,0,PI*rnd(),0)
  }

  function batch(list,geo,mat,receive=false){
    const object=new T.InstancedMesh(geo,mat,list.length)
    const color=new T.Color()
    list.forEach(([m,c],i)=>{
      object.setMatrixAt(i,m)
      object.setColorAt(i,color.set(c))
    })
    object.receiveShadow=receive
    object.computeBoundingSphere()
    scene.add(object)
    return object
  }
  const lit=new T.MeshLambertMaterial()
  const block=new T.BoxGeometry()
  batch(boxes,block,lit,true)
  batch(stems,new T.CylinderGeometry(.74,1.13,1,7,1,true),lit)
  batch(puffs,new T.IcosahedronGeometry(1,1),lit)
  batch(joints,new T.IcosahedronGeometry(1,1),lit)
  batch(contacts,new T.PlaneGeometry(),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      void main(){
        float r=length(max(abs(p)-.45,0.));
        gl_FragColor=vec4(.105,.041,.061,.44*(1.-smoothstep(.035,.57,r)));
      }`
  }))
  const skyline=batch(city,block,new T.MeshBasicMaterial())
  const windows=batch(lights,new T.PlaneGeometry(),new T.MeshBasicMaterial())
  const lamps=batch(bulbs,new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial())

  const vertices=[]
  for(let i=0;i<5;i++){
    const a=i*PI*.4
    for(const [offset,r] of [[0,0],[-.52,.72],[-.29,.98],[0,0],[-.29,.98],[.29,.98],[0,0],[.29,.98],[.52,.72]]){
      vertices.push(r*cos(a+offset),r*sin(a+offset),r*.29)
    }
  }
  const blossom=new T.BufferGeometry()
  blossom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  blossom.computeVertexNormals()
  batch(flowers,blossom,new T.MeshLambertMaterial({side:T.DoubleSide}))
  const petal=new T.OctahedronGeometry(1)
  batch(fallen,new T.CircleGeometry(1,5).rotateX(-PI/2),lit)
  const seeds=Array.from({length:72},()=>({x:between(-3.5,3.5),z:between(-2.1,1.4),phase:between(0,2*PI),speed:between(.19,.43)}))
  const floating=new T.InstancedMesh(petal,new T.MeshBasicMaterial({color:'#ffdfda'}),seeds.length)
  floating.instanceMatrix.setUsage(T.DynamicDrawUsage)
  floating.frustumCulled=false
  scene.add(floating)

  // 전구 테두리의 부드러운 빛을 한 번에 그린다.
  const halo=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 vUv;
      void main(){
        vUv=uv;
        vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy*instanceMatrix[0].x;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 vUv;
      void main(){
        float r=length(vUv-.5)*2.;
        gl_FragColor=vec4(1.,.51,.197,.61*pow(max(0.,1.-r),3.8));
        #include <colorspace_fragment>
      }`
  }),glows.length)
  glows.forEach(([x,y,z,s],i)=>halo.setMatrixAt(i,new T.Matrix4().makeScale(s,s,s).setPosition(x,y,z)))
  scene.add(halo)

  let last
  return (t,evening=false)=>{
    if(last!==evening){
      last=evening
      scene.fog.color.set(evening?'#fdac8a':'#f6e5db')
      mountains.material.color.set(evening?'#784974':'#62838d')
      sky.color.set(evening?'#ffe1cf':'#fff9ec')
      sky.groundColor.set(evening?'#c997ad':'#e5bec3')
      sky.intensity=evening?1.52:1.75
      sun.color.set(evening?'#ffba77':'#ffedd6')
      sun.position.set(-2.9,evening?2.35:3.6,-3.25)
      sun.intensity=evening?3.17:2.57
      fill.color.set(evening?'#ffe1ca':'#fff3ef')
      fill.intensity=evening?1.84:1.54
      skyline.material.color.set(evening?'#9f79a2':'#fff4ed')
      windows.material.color.set(evening?'#ffffff':'#526778')
      lamps.material.color.set(evening?'#ffffff':'#f2e7d1')
      halo.visible=evening
    }
    updateWater(t,evening)
    seeds.forEach(({x,z,phase,speed},i)=>{
      const a=phase+t*speed
      transform.position.set(x+.37*sin(a*2.23)+.31*cos(a),3.76-(t*speed+phase)%3.68,z+.27*cos(a*1.6))
      transform.rotation.set(a*3.72,a*3.41,a*.67)
      transform.scale.set(.022,.011,.005)
      transform.updateMatrix()
      floating.setMatrixAt(i,transform.matrix)
    })
    floating.instanceMatrix.needsUpdate=true
  }
}
