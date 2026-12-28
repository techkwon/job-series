import * as T from './vendor/three.module.js'
import {group,box,mesh,plane,decal,words,ease} from './kit.js'
import {pickup,floorOptions} from './orders.js'
import {sculpt} from './minjae.js'

// 우유빛 타일의 색을 투과시키고, 얕은 물 가장자리와 천장 조명의 반사를 따로 그린다.
function pool(parent,x,z,width,depth,seed){
  const root=group(parent,x,.013,z)
  const uniforms={time:{value:0},cleared:{value:0},seed:{value:seed},pull:{value:Math.abs(x)<.1?1:0}}
  const film=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
    vertexShader:`varying vec2 pt;varying vec3 surface;
      void main(){
        pt=uv*2.-1.;surface=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
      }`,
    fragmentShader:`varying vec2 pt;varying vec3 surface;uniform float time,cleared,seed,pull;
      void main(){
        float angle=atan(pt.y,pt.x);
        float edge=.765+.082*cos(angle*3.+seed)+.085*sin(angle*5.-seed)+.038*sin(angle*8.);
        float d=edge-length(pt);
        float swept=1.-smoothstep(1.8-2.9*cleared,1.93-2.9*cleared,mix(-pt.x,pt.y,pull));
        if(d<0.||swept<.01)discard;
        float wave=sin(pt.y*13.+pt.x*6.+time*1.52+seed+sin(pt.y*4.+time)*.4);
        float ripples=sin(length(pt+vec2(.27,.15))*21.-time*2.7);
        float glint=smoothstep(.915,1.,wave)*smoothstep(-.12,.947,pt.y-.3*pt.x)*.69;
        glint+=.18*smoothstep(.89,1.,ripples)*max(.0,1.-length(pt));
        // 바닥 줄눈은 물 아래에 남고, 반사된 채광창과 빛은 시선·물결을 따라 움직인다.
        float rim=1.-smoothstep(.003,.023,d);
        vec3 n=normalize(vec3(.004*wave,1.,.003*ripples));
        vec3 viewDir=normalize(cameraPosition-surface);
        vec3 ray=reflect(-viewDir,n);
        vec2 skylight=surface.xz+ray.xz*(3.75-surface.y)/max(.133,ray.y);
        float panel=(1.-smoothstep(.39,.478,abs(fract(skylight.x*.683)-.5)))*
                    (1.-smoothstep(.423,.485,abs(fract(skylight.y*.62)-.5)));
        float sheen=smoothstep(.55,1.,1.-abs(fract(dot(skylight,vec2(.08,.22)))-.53));
        float fresnel=pow(1.-clamp(dot(n,viewDir),0.,1.),3.);
        vec2 lamp=surface.xz+ray.xz*(2.93-surface.y)/max(.133,ray.y)-vec2(-.075,-.572);
        float poolLight=1.-smoothstep(.07,.218,length(lamp));
        float glass=.85*smoothstep(.326,.405,abs(fract(skylight.x*.588+skylight.y*.092)-.5));
        float reflection=.5*panel*(.43+.57*sheen)+.034*wave+.18*fresnel;
        vec3 blue=mix(vec3(.002,.158,.32),vec3(.08,.622,.835),.14+reflection);
        vec3 col=mix(blue,vec3(.892,.99,1.),clamp(.73*rim+glint+glass*panel*.81,0.,1.));
        col=mix(col,vec3(1.,.912,.623),poolLight);
        float alpha=.412+.063*panel+.34*rim+.21*glint+.17*fresnel+.285*poolLight;
        gl_FragColor=vec4(col,clamp(alpha,0.,.9)*swept);
        #include <colorspace_fragment>
      }`})
  const patch=plane(root,film,0,.001,0,width,depth)
  patch.rotation.x=-Math.PI/2
  const beads=new T.InstancedMesh(new T.SphereGeometry(.016,9,6),new T.MeshPhongMaterial({color:'#93d2dd',transparent:true,depthWrite:false,opacity:.65,shininess:114,specular:'#fffdf0'}),9)
  const jig=new T.Object3D()
  for(let i=0;i<9;i++){
    const a=i*2.43+seed
    jig.position.set(.48*width*Math.cos(a),.006,.51*depth*Math.sin(a))
    jig.scale.set(.55+.43*(i%3),.38,.81+.245*(i%3))
    jig.updateMatrix();beads.setMatrixAt(i,jig.matrix)
  }
  root.add(beads)
  return {root,update(t,p){
    root.visible=p<1;beads.visible=p<.45
    uniforms.time.value=t;uniforms.cleared.value=p
  }}
}
function warningSign(parent){
  const sign=group(parent,.56,.012,1.035)
  const ink='#302c29'
  const graphic=decal((g,w,h)=>{
    g.fillStyle='#ffca2c';g.fillRect(0,0,w,h)
    g.strokeStyle=ink;g.lineWidth=13;g.lineJoin='round'
    g.beginPath();g.moveTo(165,24);g.lineTo(32,223);g.lineTo(298,223);g.closePath();g.stroke()
    words(g,'!',165,153,132,ink)
    words(g,'미끄럼',165,306,76,ink)
    words(g,'주의',165,401,86,ink)
  },330,463)
  for(const s of [-1,1]){
    const panel=group(sign,0,.276,.061*s)
    panel.rotation.x=-s*.235
    box(panel,'#efac23',0,0,0,.356,.529,.031)
    box(panel,'#353f3e',0,-.258,0,.369,.034,.051)
    if(s===1)plane(panel,graphic,0,0,.017,.338,.482)
  }
  box(sign,'#384647',0,.542,0,.353,.032,.045)
  // 바닥과 만나는 선은 짙게, 멀어질수록 퍼지게 만든 낮은 조명의 그림자다.
  sign.traverse(part=>{part.castShadow=false})
  const tint=decal((g,w,h)=>{
    g.filter='blur(11px)'
    const color=g.createLinearGradient(0,20,0,h-20)
    color.addColorStop(0,'#64371263');color.addColorStop(1,'#67331716')
    g.fillStyle=color;g.beginPath();g.moveTo(101,29);g.lineTo(w-31,29);g.lineTo(w-66,h-34);g.lineTo(26,h-34);g.fill()
    g.filter='blur(6px)';g.fillStyle='#562a1970'
    g.fillRect(108,34,w-152,12)
  },384,436)
  tint.alphaTest=0;tint.depthWrite=false
  const shadow=plane(sign,tint,-.042,-.001,.28,.576,.808)
  shadow.rotation.x=-Math.PI/2
  return sign
}
// 얇은 물막과 물방울의 반사는 마지막 한 번의 밀대질이 끝날 때 함께 사라진다.
function lastFilm(parent){
  const mat=decal((g,_w,h)=>{
    const tint=g.createLinearGradient(0,0,0,h)
    tint.addColorStop(0,'#8ecfd3bf');tint.addColorStop(.46,'#aadce0a8');tint.addColorStop(1,'#279bbea0')
    g.fillStyle=tint;g.strokeStyle='#eaffff';g.lineWidth=4
    g.beginPath();g.moveTo(36,88);g.bezierCurveTo(24,64,161,56,189,46)
    g.bezierCurveTo(248,18,260,62,360,60);g.bezierCurveTo(427,61,498,95,383,109)
    g.bezierCurveTo(307,121,258,98,197,120);g.bezierCurveTo(81,154,159,106,36,88);g.fill();g.stroke()
    for(const [x,y,k] of [[83,42,10],[67,141,17],[178,162,8],[341,35,7],[405,148,16],[455,123,9],[421,26,8]]){
      g.beginPath();g.ellipse(x,y,k,k*.78,0,0,Math.PI*2);g.fill();g.stroke()
    }
    g.lineCap='round';g.strokeStyle='#ffffff';g.lineWidth=5
    for(const [x,y,k] of [[215,63,38],[354,89,62],[124,80,52]]){
      g.beginPath();g.moveTo(x,y);g.lineTo(x+k,y-5);g.stroke()
    }
  },500,190)
  mat.alphaTest=.03;mat.depthWrite=false
  const width=.503,depth=.196,rayWidth=.074,rayHeight=.105
  const patch=plane(parent,mat,0,.015,0,width,depth)
  patch.rotation.x=-Math.PI/2
  const blink=decal((g,w,h)=>{
    g.fillStyle='#ffffee';g.translate(w/2,h/2)
    g.beginPath();g.moveTo(0,-55)
    for(let i=0;i<4;i++){g.quadraticCurveTo(5,-4,55,0);g.rotate(Math.PI/2)}
    g.fill()
  },112,112)
  const gleam=plane(parent,blink,0,.017,0,rayWidth,rayHeight)
  gleam.rotation.x=-Math.PI/2
  const edges=[new T.Vector3(-.39,.014,1.604),new T.Vector3(.39,.014,1.604)]
  return {edges,update(j,t,show,sweep,slow){
    patch.visible=gleam.visible=show&&sweep<.99
    if(!show)return null
    const pt=edges[Number(floorOptions(j).side==='오른쪽')]
    patch.position.copy(pt);patch.position.x+=width*.5*sweep
    patch.scale.x=width*(1-sweep)
    gleam.position.set(patch.position.x+.091*(1-sweep),.017,pt.z-.011)
    const k=(slow?.88:.83+.22*Math.sin(t*5.3))*(1-sweep)
    gleam.scale.set(rayWidth*k,rayHeight*k,1)
    return pt
  }}
}
// 카운터용 행주와 장갑은 바닥 청소 도구와 색을 달리한다. 손목에서 소매까지 한 자세로 움직인다.
export function counterCloth(scene){
  const root=group(scene)
  root.name='카운터 전용 행주'
  const pad=sculpt('접은 행주',({grid,sweep,oval})=>{
    for(let i=0;i<2;i++){
      const top=.019+.012*i
      const edge=t=>Math.sign(t)*Math.pow(Math.abs(t),.34)
      grid(40,10,(u,v)=>{
        const a=2*Math.PI*u,h=Math.PI*(v-.5),r=edge(Math.cos(h))
        const x=.169*r*edge(Math.sin(a)),z=.124*r*edge(Math.cos(a))
        const y=top+.012*edge(Math.sin(h))+.002*Math.sin(31*x+17*z)
        const seam=Math.abs(z)>.102&&Math.abs(z)<.117
        return [new T.Vector3(x,y,z),seam?'#fff4d4':i?'#48ab9e':'#18796e']
      })
    }
    const honey='#f4ad4e',sun='#ffcf76'
    oval(honey,.004,.075,.024,.079,.035,.087,-.12,24,14)
    for(let i=0;i<4;i++){
      const x=.046-.031*i,z=[-.069,-.086,-.08,-.055][i]
      sweep(sun,[[x,.074,.019],[x,.071,-.019],[x*1.08,.059,z]],.017,.016,[1,0,0],t=>1-.136*t,11,12)
      oval(sun,x*1.08,.059,z,.014,.015,.016)
    }
    sweep(honey,[[-.045,.075,.044],[-.08,.067,.025],[-.104,.059,-.015]],.021,.018,[1,0,0])
    oval(honey,-.104,.059,-.015,.018,.016,.016)
    sweep(honey,[[.002,.071,.042],[.016,.08,.091],[.033,.109,.164]],.057,.045,[0,1,0],t=>1-.2*Math.sin(t*Math.PI))
    sweep('#e59833',[[.022,.09,.126],[.035,.109,.169]],.059,.047,[0,1,0],false,8,18)
    sweep('#fff2d6',[[.024,.102,.146],[.048,.123,.22],[.102,.19,.4],[.209,.258,.829],[.3,.31,1.6]],.057,.056,[0,1,0],t=>.876+.86*t+.035*Math.sin(39*t),26,18)
  })
  root.add(pad)
  let last=-1,mark=0,began=-1
  return (active,j,t,marks,slow)=>{
    root.visible=false
    if(!active||slow){last=-1;began=-1;return}
    if(last>=0&&last!==j.clean){
      const bit=j.clean&~last
      if(bit){mark=31-Math.clz32(bit);began=t}
    }
    last=j.clean
    if(began<0||t-began>.46)return
    const progress=ease(t-began,0,.41)
    const spot=marks[mark],side=mark===0?-1:1
    const remaining=1-ease(progress,.26,.71)
    spot.visible=remaining>0
    spot.scale.setScalar(remaining)
    root.visible=true
    root.scale.x=side
    root.position.copy(spot.position)
    root.position.x+=side*.337*(progress-.5)
    root.position.z+=.077*Math.sin(progress*Math.PI)
    root.rotation.y=side*(.152-.34*progress)
  }
}

// 밀대와 장갑의 접점을 같은 자루에 고정한다. 고무 날은 바닥을 따라 움직인다.
function floorMop(root){
  const mop=group(root)
  mop.name='통로 밀대'
  const joint=group(mop,0,.064,0)
  const lead=new T.Vector3(),up=new T.Vector3(0,1,0),wrist=new T.Quaternion()
  box(mop,'#dbf5ec',0,.014,0,.329,.026,.158)
  box(mop,'#1c6662',0,.034,0,.318,.022,.146)
  box(mop,'#5bada2',0,.047,0,.272,.015,.105)
  const pin=mesh(mop,new T.CylinderGeometry(.023,.023,.078,12),'#cdd3b9',0,.064,0)
  pin.rotation.z=Math.PI/2
  const grip=sculpt('청소용 장갑과 밀대 손잡이',({shell,sweep,oval})=>{
    shell('#bedbd8',[[0,.016,.016],[.04,.017,.017],[.315,.014,.014],[1.09,.013,.013]],18)
    const rubber='#268e84',light='#5ebbb0',palm='#3ba99c'
    for(const offset of [.058,.281,.502]){
      shell('#12615b',[[offset,.02,.02],[offset+.028,.02,.02]],18)
      shell('#f8d084',[[offset+.014,.021,.021],[offset+.019,.021,.021]],18)
    }
    shell('#18575b',[[.307,.021,.021],[.47,.022,.022]],18)
    oval(palm,.046,.396,-.004,.042,.066,.051,.11,24,14)
    // 네 손가락은 원통을 감고 엄지는 검지 위를 눌러 잡는다.
    for(let i=0;i<4;i++){
      const y=.435-.026*i,r=.0152-i*.00086
      const pts=[[.056,y,-.025],[.014,y+.005,-.039],[-.024,y+.005,-.029],[-.036,y,0],[-.024,y-.004,.025],[.001,y-.005,.034]]
      sweep((_t,a)=>Math.sin(a)>.425?light:palm,pts,r,r,[0,1,0],t=>1.01-.19*t,16,12)
      oval(light,...pts[5],r*.83,r*.81,r*.75)
      oval(palm,...pts[1],r*1.13,r*.98,r*1.21)
    }
    sweep(light,[[.063,.436,.01],[.043,.447,.04],[.014,.433,.05],[-.006,.413,.045]],.018,.019,[0,0,1],t=>1-.166*t,14,14)
    oval(light,-.006,.413,.045,.015,.016,.017)
    sweep(rubber,[[.055,.393,0],[.092,.393,.001],[.143,.393,.006],[.195,.406,.014]],.043,.052,[0,1,0],t=>.78+.33*t+.072*Math.sin(18*t),19,18)
    sweep('#136e68',[[.174,.402,.013],[.207,.406,.017]],.056,.064,[0,1,0],false,4,18)
    oval('#136e68',.201,.405,.016,.017,.057,.064,0,18,12)
  })
  joint.add(grip)
  // 자루가 기울어져도 팔꿈치는 서윤 쪽을 향한다. 소매가 바닥을 뚫지 않는다.
  const sleeve=sculpt('청소 소매',({sweep,oval})=>{
    const curve=[[0,0,0],[.086,.014,.091],[.154,.063,.216],[.247,.112,.366],[.383,.178,.613],[.631,.248,.934],[.949,.317,1.32]]
    sweep((t,a)=>Math.cos(a*3+4*t)>.67?'#f0d8b7':'#fff1d6',curve,.063,.069,[0,1,0],t=>.842+.608*t+.052*Math.sin(t*27),30,19)
    oval('#f4e2c4',.01,.005,.005,.051,.049,.051)
  })
  mop.add(sleeve)
  return {
    hide(){mop.visible=false},
    scrub(x,z,k,side=Math.sign(x)){
      mop.visible=true
      mop.position.set(x,.009,z)
      mop.rotation.y=side?.065-.126*k:.037-.084*k
      // 양쪽 물기는 근처의 손으로 닦고, 가운데는 남은 표식 사이로 자루를 당긴다.
      const hand=side||1
      lead.set(side?.092*side:-x*.69,.337+.03*Math.sin(k*Math.PI),.547).normalize()
      joint.scale.x=sleeve.scale.x=hand
      wrist.setFromAxisAngle(up,side?.17*hand:-1.526)
      joint.quaternion.setFromUnitVectors(up,lead).multiply(wrist)
      sleeve.rotation.y=side?0:-.56
      sleeve.position.set(.185*hand,.403,.015).applyQuaternion(joint.quaternion).add(joint.position)
    }
  }
}
export function spillScene(scene,cups){
  const root=group(scene),sign=warningSign(root),glass=cups.glass.clone()
  root.add(glass)
  glass.position.set(-.422,.091,1.09);glass.scale.setScalar(.46)
  glass.rotation.set(-.14,-.33,-Math.PI/2)
  const pools=[pool(root,-.388,1.502,.741,.586,.83),pool(root,-.018,1.274,.668,.517,4.28),
    pool(root,.372,1.565,.718,.598,2.178)]
  const mop=floorMop(root),trace=lastFilm(root)
  const began=[-1,-1,-1]
  let previous=-1,recent=-1
  const update=(active,j,t,age,slow)=>{
    root.visible=active
    if(!active){previous=-1;recent=-1;began.fill(-1);return}
    const sweep=j.floorChecked?slow?1:ease(age,.01,.5):0
    const edge=trace.update(j,t,j.caseReady&&j.clean===7,sweep,slow)
    sign.visible=j.caseReady&&(!j.floorChecked||!slow&&age<.91)
    sign.rotation.y=-.394
    sign.position.x=.552+(slow?0:j.floorChecked?.94*ease(age,.51,.902):.59*(1-ease(age,0,.47)))
    glass.visible=!j.caseReady
    glass.rotation.y=-.33+(slow?0:.079)*Math.sin(age*13)*Math.max(0,1-age*1.74)
    const appeared=slow||j.caseReady?1:ease(age,0,.484)
    pools.forEach((spot,i)=>{
      if((j.clean&1<<i)&&!(previous&1<<i)){began[i]=t;recent=i}
      const erased=!(j.clean&1<<i)?0:slow||j.answered||began[i]<0?1:ease(t-began[i],0,.42)
      spot.update(t,erased)
      spot.root.scale.setScalar(.726+.274*appeared)
    })
    previous=j.clean
    if(edge&&j.floorChecked&&sweep<1){
      mop.scrub(edge.x-.233+.486*sweep,edge.z+.007,sweep)
    }else if(j.caseReady&&!j.answered&&recent>=0&&!slow&&t-began[recent]<.5){
      const p=pools[recent].root.position,part=ease(t-began[recent],0,.44)
      mop.scrub(p.x+(part-.5)*(recent===1?.106:.339),p.z+(recent===1?.319*(part-.58):.034*Math.sin(part*Math.PI)),part,recent-1)
    }else mop.hide()
  }
  return {update,edges:trace.edges,marks:pools.map(p=>p.root)}
}

// 견본은 이번에 만든 음료의 지오메트리, 수면과 얼음 버퍼를 공유한다.
// 번호표만 이동하며 잔에 붙은 재료 표시는 원래 위치에 남는다.
function duplicate(source){
  const copy=source.clone()
  const originals=[],replicas=[]
  source.traverse(m=>originals.push(m));copy.traverse(m=>replicas.push(m))
  for(const [i,o] of originals.entries())if(o.isInstancedMesh){
    replicas[i].instanceMatrix=o.instanceMatrix;replicas[i].instanceColor=o.instanceColor
  }
  return {copy,sync(){
    for(const [i,o] of originals.entries()){
      const m=replicas[i]
      m.visible=o.visible;m.position.copy(o.position);m.rotation.copy(o.rotation);m.scale.copy(o.scale)
      if(o.isInstancedMesh)m.count=o.count
    }
  }}
}
function placard(parent,materialWidth,materialHeight,ticket){
  let pen
  const material=decal(g=>{pen=g},420,160)
  const root=group(parent)
  const face=plane(root,material,0,0,0,materialWidth,materialHeight)
  face.renderOrder=20;face.rotation.x=ticket?-.7:-.222
  let previous=''
  return {root,write(text){
    if(previous===text)return
    previous=text
    pen.clearRect(0,0,420,160)
    pen.fillStyle=ticket?'#fff8dc':'#11534e'
    pen.beginPath();pen.roundRect(0,0,420,160,ticket?8:35);pen.fill()
    pen.lineWidth=5;pen.strokeStyle=ticket?'#be834b':'#ffcf75'
    pen.beginPath();pen.roundRect(8,8,404,144,ticket?5:29);pen.stroke()
    words(pen,text,210,84,ticket?108:96,ticket?'#223532':'#fffae3',371)
    material.map.needsUpdate=true
  }}
}
export function pickupScene(scene,setup,viewport){
  const root=group(scene),other=group(root)
  const {copy,sync}=duplicate(setup)
  other.add(copy)
  const sides=[0,1].map(()=>({tag:placard(root,.159,.06,false),number:placard(root,.208,.08,true)}))
  const targets=[...viewport.querySelectorAll('[data-pickup]')]
  const pt=new T.Vector3()
  let identity='',plan,started=0,flip=false
  return (active,j,cup,camera,t,slow)=>{
    root.visible=active
    if(!active){identity='';return}
    const key=[j.day,j.index,j.seed,j.labelsMoved].join('/')
    if(key!==identity){
      flip=!!identity&&j.labelsMoved!==plan?.changed
      started=t;identity=key
      plan=pickup(j);plan.changed=j.labelsMoved
    }
    sync()
    other.position.copy(cup.point);other.position.x=-cup.point.x
    other.scale.setScalar(cup.scale)
    const move=flip&&!slow?1-ease(t-started,0,.39):0
    pt.set(.172,1.018,.082).project(camera)
    const right=pt.x
    pt.set(-.172,1.018,.082).project(camera)
    const width=Math.min(39,(right-pt.x)*50-2)+'%'
    for(let i=0;i<2;i++){
      const {tag,number}=sides[i],card=plan.cards[i],side=i?1:-1,x=.172*side
      tag.write(card.mark);number.write(card.number+'번')
      tag.root.position.set(x,1.042,.061)
      number.root.position.set(x*(1-2*move),.985+.089*Math.sin(move*Math.PI),.187+side*.077*Math.sin(move*Math.PI))
      pt.set(x,1.018,.082).project(camera)
      targets[i].style.width=width
      targets[i].style.left=(pt.x+1)*50+'%'
      targets[i].style.top=(1-pt.y)*50+'%'
    }
  }
}
