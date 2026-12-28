import * as T from './vendor/three.module.js'

const vertex=`
  varying vec3 world;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`
const shared=`
  uniform float time,night,twilight;
  uniform vec2 rider,forward;
  vec2 block(vec2 p){return mod(p+12.,24.)-12.;}
  float edge(vec2 p){return min(abs(p.x),abs(p.y));}
`
const output=`
  #include <colorspace_fragment>
`

// 노면의 흰 선과 횡단보도보다 낮은 높이에서만 효과를 그린다.
function asphalt(group,uniforms,rand){
  const values=new Uint8Array(128*128*4)
  for(let i=0;i<values.length;i++)values[i]=rand()*256
  const map=new T.DataTexture(values,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{...uniforms,pattern:{value:map}},vertexShader:vertex,
    fragmentShader:shared+`
      varying vec3 world;
      uniform sampler2D pattern;
      uniform bool snow,dry;
      void main(){
        vec2 p=world.xz,lane=block(p);
        float dist=length(cameraPosition.xz-p);
        if(edge(lane)>4.||dist>34.)discard;
        float fade=1.-smoothstep(15.,34.,dist);
        bool alongZ=abs(lane.x)<abs(lane.y);
        vec2 q=alongZ?lane:lane.yx;
        vec2 v=alongZ?p-cameraPosition.xz:p.yx-cameraPosition.zx;
        vec3 n=texture2D(pattern,p*.008).rgb;
        vec3 f=texture2D(pattern,p*.081).rgb;
        float rough=n.x+.29*f.x+.14*texture2D(pattern,p*.265).g;
        vec2 front=p-rider;
        float beam=dot(front,forward);
        float sideDist=abs(dot(front,vec2(-forward.y,forward.x)));
        float headlamp=smoothstep(.7,1.9,beam)*(1.-smoothstep(1.9,6.3,beam))*
          (1.-smoothstep(.07,.66+max(0.,beam)*.27,sideDist))*(night+.31*twilight);
        if(dry){
          float shoulder=smoothstep(2.765,3.96,abs(q.x));
          float polish=1.-smoothstep(.13,.65,abs(abs(abs(q.x)-1.63)-.54));
          vec3 pavement=mix(vec3(.148,.113,.156),vec3(.037,.061,.104),night);
          pavement*=.73+.31*rough+f.z*.19+.1*polish-.29*shoulder;
          pavement+=vec3(.53,.386,.177)*headlamp;
          gl_FragColor=vec4(pavement,fade*(.38+.22*night));
        }else if(snow){
          float side=abs(q.x);
          float shoulder=smoothstep(2.46,3.68,side+rough*.62);
          float track=abs(abs(side-1.63)-.52+.06*(n.g-.5));
          float rut=1.-smoothstep(.077,.272,track+.048*f.g);
          float junction=smoothstep(2.5,5.5,abs(q.y));
          float cover=.42+.31*rough+shoulder*.37-.36*rut*junction;
          cover*=.67+.33*junction;
          // 횡단보도는 눈이 덜 쌓여 줄무늬가 드러난다.
          cover*=.51+.49*smoothstep(4.72,6.3,max(abs(p.x),abs(p.y)));
          vec3 ice=mix(vec3(.69,.833,.948),vec3(.95,.982,1.),n.g);
          ice=mix(ice,vec3(.246,.372,.556),night*.83);
          ice=mix(ice,vec3(.867,.717,.755),twilight*.65);
          gl_FragColor=vec4(ice+vec3(.37,.285,.17)*headlamp,fade*min(.95,cover));
        }else{
          float pool=smoothstep(.685,.817,rough);
          float fresnel=smoothstep(.32,12.,dist);
          vec3 blue=mix(vec3(.066,.125,.201),vec3(.016,.031,.082),night);
          vec3 sky=mix(vec3(.29,.48,.64),vec3(.578,.264,.245),twilight);
          sky=mix(sky,vec3(.035,.084,.186),night);
          vec3 road=mix(blue,sky,(.35+.47*pool)*fresnel);
          // 도로 양쪽 상점 창과 가로등의 반사점을 시선에서 역산한다.
          vec2 ripple=texture2D(pattern,q*vec2(.052,.27)+vec2(time*.009,-time*.064)).rg-.5;
          float s=sign(v.x);
          float k=(5.17-s*q.x)/max(abs(v.x),.001);
          float reflected=q.y+v.y*k+ripple.y*.54;
          float glassY=cameraPosition.y*k+ripple.x*.37;
          float strip=1.-smoothstep(.69,.965,abs(glassY-1.515));
          float window=1.-smoothstep(2.3,2.78,abs(mod(reflected-4.96,7.5)-3.75));
          float mullion=smoothstep(.026,.162,abs(fract(reflected*.93)-.5));
          float imprint=strip*window*(.39+.61*mullion)*smoothstep(2.62,4.,abs(q.y));
          float direction=max(.0001,abs(v.x));
          float lampK=(3.39-s*q.x)/direction;
          vec2 delta=vec2(abs(q.y+v.y*lampK)-12.,cameraPosition.y*lampK-4.44)+ripple*.53;
          float lamp=exp(-2.1*dot(delta*vec2(.55,1.),delta*vec2(.55,1.)));
          vec3 warm=mix(vec3(.71,.466,.235),vec3(1.,.445,.108),night);
          road+=warm*(.28+.43*night+.27*twilight)*(.33+.64*pool)*(imprint+.94*lamp);
          float sheen=.08+.12*f.x+.51*pool;
          road+=.022*f.b+vec3(.22,.176,.103)*headlamp;
          gl_FragColor=vec4(road,fade*(.47+.64*sheen));
        }
        ${output}
      }
    `
  })
  const road=new T.Mesh(new T.PlaneGeometry(68,68),material)
  road.rotation.x=-Math.PI/2
  road.position.y=.0033
  road.name='젖은 아스팔트와 눌린 눈길'
  road.renderOrder=1
  group.add(road)
}

// 좌표를 카메라 둘레에서 재사용한다. 이동해도 이미 떨어지던 입자는 원래 궤도를 따른다.
function particles(group,uniforms,rand,name,count,geometry,vs,fs,settings={}){
  const geo=new T.InstancedBufferGeometry()
  geo.index=geometry.index
  for(const key of Object.keys(geometry.attributes))geo.setAttribute(key,geometry.attributes[key])
  const seeds=new Float32Array(count*4)
  for(let i=0;i<seeds.length;i++)seeds[i]=rand()
  geo.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
  geo.instanceCount=count
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:shared+`
      attribute vec4 seed;
      varying vec2 point;
      varying float alpha;
      void main(){
        point=uv*2.-1.;
        ${vs}
      }`,
    fragmentShader:`
      varying vec2 point;
      varying float alpha;
      void main(){
        ${fs}
        ${output}
      }`,
    ...settings
  }))
  mesh.frustumCulled=false
  mesh.name=name
  mesh.renderOrder=4
  group.add(mesh)
  return mesh
}

function downpour(group,uniforms,rand){
  particles(group,uniforms,rand,'바람에 기우는 비',2460,new T.PlaneGeometry(),`
    float speed=mix(8.,12.5,seed.w);
    float y=mod(seed.y*10.-time*speed,10.);
    vec2 wind=vec2(1.46,.41)+.29*sin(time*.71);
    vec2 drift=vec2(1.46,.41)*time-.409*cos(time*.71);
    vec2 xz=mod(26.*seed.xz+drift-cameraPosition.xz-forward*4.,26.)-13.+forward*4.;
    vec3 p=vec3(xz.x+cameraPosition.x,y,xz.y+cameraPosition.z);
    float d=length(cameraPosition-p);
    alpha=smoothstep(.74,2.4,d)*(1.-smoothstep(8.,13.,length(xz-4.*forward)))*(.26+.46*seed.w);
    p+=vec3(-wind.x,speed,-wind.y)*position.y*.024;
    vec4 eye=viewMatrix*vec4(p,1.);
    eye.x+=position.x*(.009+.0008*d);
    gl_Position=projectionMatrix*eye;
  `,`
    float a=alpha*(1.-abs(point.x))*(1.-point.y*.74);
    gl_FragColor=vec4(.65,.83,1.,a);
  `)
  particles(group,uniforms,rand,'노면에 번지는 빗방울',650,new T.PlaneGeometry(),`
    float age=fract(time*(1.24+seed.w)+seed.y);
    vec2 rel=mod(seed.xz*23.-cameraPosition.xz,23.)-11.5;
    vec2 xz=rel+cameraPosition.xz;
    float d=length(rel);
    alpha=(1.-age)*(.31+.39*seed.w)*(1.-smoothstep(5.,11.5,d));
    if(edge(block(xz))>3.83)alpha=0.;
    xz+=position.xy*(.063+.31*age);
    gl_Position=projectionMatrix*viewMatrix*vec4(xz.x,.006,xz.y,1.);
  `,`
    float r=length(point);
    float ring=1.-smoothstep(.019,.121,abs(r-.82));
    gl_FragColor=vec4(.64,.88,1.,alpha*ring);
  `,{side:T.DoubleSide})
}

function flurries(group,uniforms,rand){
  particles(group,uniforms,rand,'바람을 타고 도는 눈송이',1970,new T.OctahedronGeometry(1),`
    float a=time*(.68+.82*seed.w)+seed.y*38.;
    float y=mod(seed.y*9.-time*(.63+.85*seed.w),9.);
    vec2 drift=vec2(.49*time+.45*cos(a),.136*time+.34*sin(a*.92));
    vec2 rel=mod(seed.xz*22.+drift-cameraPosition.xz-forward*4.,22.)-11.+forward*4.;
    vec3 p=vec3(rel.x+cameraPosition.x,y,rel.y+cameraPosition.z);
    float d=length(cameraPosition-p);
    alpha=(.815+.185*abs(sin(4.*a)))*smoothstep(.83,2.02,d)*(1.-smoothstep(6.,11.,length(rel-forward*4.)))*(.64+seed.w*.34);
    vec3 flake=position*vec3(.99,.88,.61)*(.018+.022*seed.w*seed.w);
    flake.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*flake.xy;
    flake.yz=mat2(cos(a*3.),sin(a*3.),-sin(a*3.),cos(a*3.))*flake.yz;
    gl_Position=projectionMatrix*viewMatrix*vec4(p+flake,1.);
  `,`
    gl_FragColor=vec4(.86,.945,1.,alpha);
  `)
}

// town에서 생성된 지붕, 천막, 가로등의 실제 변환을 복사해 적설층의 경사를 맞춘다.
function blanket(scene,group,rand){
  const slabs=[],drifts=[]
  const m=new T.Matrix4(),offset=new T.Matrix4(),size=new T.Vector3()
  const near=(a,b)=>Math.abs(a-b)<.003
  for(const batch of scene.children){
    if(!batch.isInstancedMesh||!batch.castShadow)continue
    for(let i=0;i<batch.count;i++){
      batch.getMatrixAt(i,m)
      size.setFromMatrixScale(m)
      const {x:w,y:h,z:d}=size
      let pad=0
      if(near(w,6.44)&&near(d,6.44)||near(w,2.75)&&near(d,2.87))pad=.156
      else if(near(w,.45)&&near(d,1.18)||near(w,.56)&&near(d,4.3)||near(w,.55)&&near(d,.72))pad=.072
      else if(near(w,16)&&near(d,16))pad=.019
      if(pad){
        offset.makeScale(1.003,pad/h,1.004).setPosition(0,.5+.47*pad/h,0)
        slabs.push(m.clone().multiply(offset))
      }else if(near(w,.84)&&near(h,.76)||near(w,.36)&&near(h,.49)){
        offset.makeScale(.914,.359,.998).setPosition(0,.645,0)
        drifts.push(m.clone().multiply(offset))
      }
    }
  }
  // 횡단보도 턱과 도로를 비워 두고 보도 쪽에 불규칙하게 쌓는다.
  for(const axis of [0,1])for(const lane of [-24,0,24])for(const block of [-12,12]){
    for(const side of [-1,1])for(let i=0;i<19;i++){
      const cross=lane+side*(3.985+rand()*.043),along=block-7.23+i*.812
      const w=.105+.065*rand(),d=.51+.32*rand()
      m.makeScale(axis?d:w,.097+.084*rand(),axis?w:d)
      m.setPosition(axis?along:cross,.081,axis?cross:along)
      drifts.push(m.clone())
    }
  }
  const material=new T.MeshLambertMaterial({color:'#e8f5ff',emissive:'#182739'})
  /** @type {[T.Matrix4[],T.BufferGeometry][]} */
  const layers=[[slabs,new T.BoxGeometry()],[drifts,new T.SphereGeometry(1,5,2,0,Math.PI*2,0,Math.PI*.642)]]
  for(const [list,geometry] of layers){
    if(!list.length)continue
    const mesh=new T.InstancedMesh(geometry,material,list.length)
    list.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
    mesh.name='지붕과 길가에 쌓인 눈'
    mesh.receiveShadow=true
    group.add(mesh)
  }
  return material
}

function tire(group,uniforms,rand){
  const spray=particles(group,uniforms,rand,'뒷바퀴에 튀는 물방울',56,new T.OctahedronGeometry(1),`
    float age=fract(time*(2.31+seed.x)+seed.z);
    float side=step(.5,seed.y)*2.-1.;
    vec2 p=rider-forward*(.64+age*(.34+seed.w*1.18));
    p+=vec2(-forward.y,forward.x)*side*(.022+age*(abs(seed.y-.5)*.77+.206));
    float h=.028+age*(1.-age)*(.21+seed.z*.87);
    float r=.007+.013*seed.x;
    gl_Position=projectionMatrix*viewMatrix*vec4(vec3(p.x,h,p.y)+position*r,1.);
    alpha=.79*(1.-age);
  `,`gl_FragColor=vec4(.72,.888,1.,alpha);`)

  const length=60,positions=new Float32Array(length*6)
  const strip=new T.BufferGeometry()
  const pos=new T.BufferAttribute(positions,3)
  pos.setUsage(T.DynamicDrawUsage)
  strip.setAttribute('position',pos)
  const triangles=[],uv=[]
  for(let i=0;i<length;i++)uv.push(0,i/length,1,i/length)
  strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  for(let i=0;i<length-1;i++){
    const a=i*2
    triangles.push(a,a+1,a+2,a+2,a+1,a+3)
  }
  strip.setIndex(triangles)
  const path=new T.Mesh(strip,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 at;
      void main(){
        at=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 at;
      void main(){
        float edge=1.-smoothstep(.22,.5,abs(at.x-.5));
        float imprint=.71+.18*cos(473.*at.y+2.*abs(at.x-.5));
        gl_FragColor=vec4(.036,.078,.134,.43*edge*imprint*(1.-smoothstep(.44,1.,at.y)));
        ${output}
      }`
  }))
  path.name='방금 지나온 바퀴 자국'
  path.frustumCulled=false
  path.renderOrder=2
  group.add(path)
  const previous=new T.Vector2(),center=new T.Vector2()
  let count=0
  return (moving,snow,reset)=>{
    spray.visible=moving
    const f=uniforms.forward.value
    center.copy(uniforms.rider.value).addScaledVector(f,-.64)
    const gap=previous.distanceTo(center)
    if(reset||gap>1.61)count=0
    if(snow&&moving&&(!count||gap>.145)){
      positions.copyWithin(6,0,positions.length-6)
      const w=.068
      pos.setXYZ(0,center.x-f.y*w,.005,center.y+f.x*w)
      pos.setXYZ(1,center.x+f.y*w,.005,center.y-f.x*w)
      pos.needsUpdate=true
      count=Math.min(length,count+1)
      previous.copy(center)
      strip.setDrawRange(0,6*(count-1))
    }
    path.visible=snow&&count>1
  }
}

// 한 번의 그리기로 전조등 빛과 젖은 노면에 비친 등화를 합친다.
// 빛이 퍼지는 방향은 차량 진행 방향, 반사광이 늘어지는 방향은 보는 사람 쪽이다.
function vehicleLights(scene,vehicleCount){
  const plane=new T.PlaneGeometry(),geometry=new T.InstancedBufferGeometry()
  geometry.index=plane.index
  for(const name of ['position','uv'])geometry.setAttribute(name,plane.getAttribute(name))
  const slots=vehicleCount*4+2+8
  const course=new T.InstancedBufferAttribute(new Float32Array(slots*4),4).setUsage(T.DynamicDrawUsage)
  const beam=new T.InstancedBufferAttribute(new Float32Array(slots*4),4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('course',course);geometry.setAttribute('beam',beam)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{rain:{value:0},moment:{value:0}},
    vertexShader:`
      attribute vec4 course,beam;
      varying vec2 point,road;
      varying vec4 source;
      void main(){
        source=beam;
        point=vec2(2.*uv.x-1.,uv.y);
        if(beam.z>3.5){
          vec4 p=viewMatrix*vec4(course.x,course.z,course.y,1.);
          p.xy+=position.xy*beam.xy;
          gl_Position=projectionMatrix*p;
          road=course.xy;
          return;
        }
        road=course.xy+course.zw*uv.y*beam.y+vec2(-course.w,course.z)*(uv.x-.5)*beam.x;
        gl_Position=projectionMatrix*viewMatrix*vec4(road.x,.028,road.y,1.);
      }`,
    fragmentShader:`
      uniform float rain,moment;
      varying vec2 point,road;
      varying vec4 source;
      void main(){
        float y=point.y;
        if(source.z>3.5){
          float d=length(vec2(point.x,2.*y-1.));
          vec3 tint=source.z>5.5?vec3(.16,1.,.5):source.z>4.5?vec3(1.,.19,.096):vec3(1.,.95,.79);
          gl_FragColor=vec4(tint,source.w*(.48*exp(-24.*d*d)+.52*exp(-4.8*d*d)));
          return;
        }
        bool spill=source.z<.5,tail=source.z>1.5;
        float wet=rain*(spill?.29:1.);
        float row=floor(road.x*38.+road.y*96.+moment*6.);
        float ripple=fract(52.982*fract(.06711*row+.00583*floor(road.y*13.)));
        float gap=source.z>2.5?0.:1./source.x;
        float d=abs(abs(point.x+wet*(ripple-.5)*(.06+.17*y))-gap);
        float spread=spill?.042+.58*y:.09+.162*y;
        float lobe=1.-smoothstep(0.,spread,d);
        float halo=1.-smoothstep(0.,.46,d);
        float strength=mix(lobe,halo,spill?.31:.42);
        strength*=smoothstep(0.,spill?.19:.075,y)*(1.-smoothstep(.08,1.,y));
        strength*=1.+wet*(ripple-.5)*1.25;
        vec3 tone=source.z>3.1?vec3(.05,1.,.36):tail?vec3(1.,.034,.007):vec3(1.,.814,.48);
        gl_FragColor=vec4(tone,clamp(source.w*strength,0.,.88));
        ${output}
      }`
  })
  const patch=new T.Mesh(geometry,material)
  patch.frustumCulled=false
  patch.renderOrder=3
  patch.name='전조등과 제동등 노면 반사'
  scene.add(patch)
  let count=0
  function light(x,z,a,b,w,d,kind,power){
    if(power<.012||count>=slots)return
    course.setXYZW(count,x,z,a,b)
    beam.setXYZW(count,w,d,kind,power)
    count++
  }
  // 카메라를 향한 신호만 그린다. 렌즈 좌표는 town.js의 신호기 배치와 같다.
  function signals(eye,view,red,rain,night){
    const smooth=T.MathUtils.smoothstep
    for(let d=0;d<4;d++){
      const a=d*Math.PI/2,s=Math.sin(a),c=Math.cos(a),u=red?1.796:2.644
      const lx=u*c+5.3*s,lz=-u*s+5.3*c
      const ex=eye.x-lx,ez=eye.z-lz,front=ex*s+ez*c
      if(front<.5||ex*view[8]+ez*view[10]<0)continue
      const range=Math.hypot(ex,ez)
      if(range>36)continue
      const fade=smooth(front/range,.25,.7)*(1-smooth(range,26,36))
      light(lx,lz,3,0,.98,.98,red?5:6,fade*(night?.82:.58))
      if(rain)light(lx+ex*.43,lz+ez*.43,ex/range,ez/range,.62,range*.3,red?3:3.25,fade*.6)
    }
  }
  const brakeBar=new T.Vector3()
  return ({t,weather,period,camera,cars,x,z,braking,onRoad,rear,red})=>{
    const rain=weather==='rain',night=period==='night'
    const glowing=period!=='day'||weather!=='clear'
    patch.visible=glowing||onRoad
    if(!patch.visible)return
    material.uniforms.rain.value=Number(rain)
    material.uniforms.moment.value=t
    const power=night?1:period==='dusk'?.64:.46
    const eye=camera.position,view=camera.matrixWorld.elements
    count=0
    if(onRoad)signals(eye,view,red,rain,night)
    if(glowing)for(const c of cars){
      const u=eye.x-c.x,v=eye.z-c.z
      if(u*view[8]+v*view[10]<-3)continue
      const range=Math.hypot(u,v)
      if(range>29||range<1)continue
      const strength=power*(1-T.MathUtils.smoothstep(range,17,29))
      light(c.x+c.dx*c.half,c.z+c.dz*c.half,c.dx,c.dz,4,5.8,0,strength*.29)
      const dot=(c.dx*u+c.dz*v)/range
      const face=dot>=0?1:-1
      const px=c.x+c.dx*c.half*face,pz=c.z+c.dz*c.half*face
      const len=Math.hypot(eye.x-px,eye.z-pz)||1
      const luminance=dot>0?.82:c.braking?.94:.57
      // 실제 차폭과 앞뒤 램프 높이를 사용한다. 측면을 보는 동안에는 빛이 줄어든다.
      for(const side of [-1,1]){
        const offset=side*(dot>0?.486:.528)
        const h=dot>0?.571:c.kind==='truck'?.445:.622
        light(px+c.dx*face*.083-c.dz*offset,pz+c.dz*face*.083+c.dx*offset,
          h,0,.89,.61,dot>0?4:5,luminance*strength*Math.abs(dot))
      }
      light(px,pz,(eye.x-px)/len,(eye.z-pz)/len,2.7,rain?Math.min(5.6,.68+.23*len):1.58,
        dot>0?1:2,luminance*(rain?1:.29)*Math.abs(dot)*strength)
    }
    if(glowing&&onRoad){
      const r=Math.hypot(x-eye.x,z-eye.z)||1,a=(eye.x-x)/r,b=(eye.z-z)/r
      rear.localToWorld(brakeBar.set(1.183,1.284,0))
      light(brakeBar.x,brakeBar.z,brakeBar.y,0,.81,.26,5,(braking?.66:.19)*power)
      light(x+.77*a,z+.77*b,a,b,1.67,rain?1.43:.97,3,
        (braking?.65:.25)*(rain?1:.65)*power)
    }
    geometry.instanceCount=count
    course.needsUpdate=beam.needsUpdate=true
  }
}

export function makeWeather(scene,vehicleCount){
  const lights=vehicleLights(scene,vehicleCount)
  let seed=2412
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const uniforms={
    time:{value:0},snow:{value:false},dry:{value:false},night:{value:0},twilight:{value:0},
    rider:{value:new T.Vector2()},forward:{value:new T.Vector2()}
  }
  const root=new T.Group(),rain=new T.Group(),snow=new T.Group()
  root.name='동네 날씨'
  root.add(rain,snow)
  const cover=blanket(scene,snow,rand)
  asphalt(root,uniforms,rand)
  downpour(rain,uniforms,rand)
  flurries(snow,uniforms,rand)
  const trace=tire(root,uniforms,rand)
  scene.add(root)
  root.visible=false
  let previous='clear'
  return env=>{
    const {t,weather,period,camera,x,z,moving}=env
    lights(env)
    const winter=weather==='snow'
    root.visible=weather!=='clear'||period!=='day'
    if(!root.visible){previous='clear';return}
    snow.visible=winter
    rain.visible=weather==='rain'
    uniforms.dry.value=weather==='clear'
    uniforms.snow.value=winter
    uniforms.night.value=Number(period==='night')
    uniforms.twilight.value=Number(period==='dusk')
    uniforms.time.value=t
    uniforms.rider.value.set(x,z)
    uniforms.forward.value.set(x-camera.position.x,z-camera.position.z).normalize()
    cover.color.set(period==='night'?'#ccdbff':period==='dusk'?'#ebdcf8':'#e0edff')
    trace(moving&&weather!=='clear',winter,previous!==weather)
    previous=weather
  }
}
