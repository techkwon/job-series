import * as T from './vendor/three.module.js'

// 처마 밖의 빗줄기와 눈송이, 타일에 남은 물기를 한 번씩 묶어서 그린다.
// 깊이 검사는 유지해 매대 뒤쪽이나 집 안에는 강수 입자가 보이지 않는다.
export function makePorchWeather(scene){
  const porch=new T.Group()
  porch.name='처마와 젖은 현관'
  scene.add(porch)
  const count=176
  const rain=new T.BufferGeometry(),snow=new T.BufferGeometry()
  const drops=new T.BufferAttribute(new Float32Array(count*6),3).setUsage(T.DynamicDrawUsage)
  const flakes=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  rain.setAttribute('position',drops)
  snow.setAttribute('position',flakes)
  const shower=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xb9e6fc,transparent:true,opacity:.54,depthWrite:false}))
  const spot=document.createElement('canvas')
  spot.width=spot.height=32
  const paint=spot.getContext('2d'),halo=paint.createRadialGradient(16,16,1,16,16,16)
  halo.addColorStop(0,'#fff');halo.addColorStop(.61,'#fffffff0');halo.addColorStop(1,'#ffffff00')
  paint.fillStyle=halo;paint.fillRect(0,0,32,32)
  const flurry=new T.Points(snow,new T.PointsMaterial({map:new T.CanvasTexture(spot),color:0xf1fbff,transparent:true,opacity:.91,depthWrite:false,size:.019}))
  shower.name='처마 빗방울';flurry.name='현관 앞 눈송이'
  shower.frustumCulled=flurry.frustumCulled=false
  const wet=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{clock:{value:0},night:{value:0},flakes:{value:0},counter:{value:0}},
    vertexShader:`
      varying vec2 ground;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        ground=p.xz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 ground;
      uniform float clock,night,flakes,counter;
      float grain(vec2 p){return fract(sin(dot(p,vec2(48.57,13.91)))*1427.27);}
      float noise(vec2 p){
        vec2 c=floor(p),q=fract(p);
        q=q*q*(3.-2.*q);
        return mix(mix(grain(c),grain(c+vec2(1.,0.)),q.x),
                   mix(grain(c+vec2(0.,1.)),grain(c+1.),q.x),q.y);
      }
      void main(){
        vec2 p=ground;
        float fleck=noise(p*vec2(16.,43.));
        float flow=noise(p*vec2(5.,11.))+.24*fleck;
        float bank=counter>.5?smoothstep(.31,.45,p.y):smoothstep(.24,.8,p.y+.28*flow-.14);
        float edges=smoothstep(.57,1.12,abs(p.x));
        bank=max(bank,edges*.9);
        if(counter<.5)bank*=smoothstep(.24,.66,p.y+max(0.,abs(p.x)-1.07));
        vec3 dye;
        float opacity;
        if(flakes>.5){
          float cover=smoothstep(.46,.86,bank*.69+.43*flow);
          dye=mix(vec3(.25,.38,.52),vec3(.85,.95,1.),cover);
          opacity=bank*(.15+.77*cover);
        }else{
          float shine=smoothstep(.39,.63,flow);
          float ray=exp(-10.*abs(p.x-.93+.09*(flow-.59)))+exp(-8.*abs(p.x+.9+.15*(fleck-.5)));
          vec3 sky=mix(vec3(.24,.42,.53),vec3(.045,.12,.24),night);
          vec3 glow=vec3(1.,.57,.19)*ray*(.35+night);
          dye=sky*mix(.35,1.21,shine)+glow;
          vec2 cell=p*vec2(3.9,3.1);
          float seed=grain(floor(cell));
          float t=fract(clock*1.65+seed);
          float ring=(1.-smoothstep(.003,.027,abs(length(fract(cell)-.5)-t*.31)))*(1.-t)*step(.47,seed);
          dye+=vec3(.29,.54,.64)*ring;
          opacity=bank*(.43+.34*shine);
        }
        gl_FragColor=vec4(dye,opacity);
        #include <colorspace_fragment>
      }`
  })
  const floor=new T.Mesh(new T.PlaneGeometry(5,3.4),wet)
  floor.name='문 앞 반사와 눈길'
  floor.rotation.x=-Math.PI/2
  const drifts=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshStandardMaterial({color:0xdcecf4,roughness:.83}),36)
  drifts.name='문밖에 쌓인 눈'
  const temp=new T.Object3D()
  for(let i=0;i<36;i++){
    const side=i%2?1:-1,k=Math.floor(i/2)
    temp.position.set(side*(.53+k*.09),.018+.022*Math.sin(k),.74+.085*Math.cos(i*1.41))
    temp.scale.set(.16+.04*Math.cos(i),.045+.033*Math.sin(i*2.5),.109+.051*Math.cos(k))
    temp.updateMatrix();drifts.setMatrixAt(i,temp.matrix)
  }
  porch.add(floor,drifts,shower,flurry)
  let last=''
  return (weather,period,shop,t,motion)=>{
    porch.visible=weather==='rain'||weather==='snow'
    if(!porch.visible)return
    const snowing=weather==='snow'
    const key=weather+period+shop
    if(key!==last){
      last=key
      shower.visible=!snowing
      flurry.visible=snowing
      drifts.visible=snowing&&!shop
      floor.position.set(0,shop?.8588:.002,shop?-1.238:1.69)
      wet.uniforms.counter.value=shop?1:0
      wet.uniforms.flakes.value=snowing?1:0
      wet.uniforms.night.value=period==='night'?1:period==='dusk'?.42:0
      shower.material.opacity=shop?.47:.57
      flurry.material.size=shop?.018:.034
    }
    t=motion?t:0
    wet.uniforms.clock.value=t
    const high=shop?2.4:3.5,base=shop?.53:.03
    for(let i=0;i<count;i++){
      const q=(i*.61803399)%1,r=(i*.36787944)%1
      const y=base+((3+i*1.267+.419*Math.sin(i*72.41)+(snowing?.51:3.87)*t)%high)
      const z=(shop?.69:.87)+r*(shop?.42:1.13)
      const x=(q-.5)*(shop?2.5:4.6)+.068*y
      const h=high-y+base*2
      if(snowing)flakes.setXYZ(i,x+.07*Math.sin(t*2+i),h,z)
      else{
        const length=(shop?.06:.096)*(.62+r)
        drops.setXYZ(i*2,x,h,z)
        drops.setXYZ(i*2+1,x+.18*length,h-length,z)
      }
    }
    if(snowing)flakes.needsUpdate=true
    else drops.needsUpdate=true
  }
}
