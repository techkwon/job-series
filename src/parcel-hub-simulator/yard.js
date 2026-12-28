import * as T from './vendor/three.module.js'
import {makeCar} from './vehicles.js'

const {PI,sin,cos}=Math
const ink='#17243a',rail='#375068',steel='#738e9f',cream='#ffeacd',silver='#bccfd0'
const mint='#40c8b8',pine='#146067',gold='#ffbd50',amber='#ff8843'
function paint(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map})
}

// 별의 긴 꼬리는 센터를 오가는 화물차의 궤적이다.
function logo(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r,r)
  g.fillStyle='#6aefce'
  for(const [u,v,w] of [[-1.28,-.26,.51],[-1.68,.011,.83],[-1.42,.29,.62]]){
    g.beginPath()
    g.moveTo(u,v);g.lineTo(u+w,v-.062);g.lineTo(u+w-.061,v+.066);g.fill()
  }
  g.beginPath()
  for(let i=0;i<8;i++){
    const a=PI*(i*.25-.5),scale=i%2?.423:1
    g.lineTo(scale*cos(a),scale*sin(a))
  }
  g.closePath();g.fillStyle='#ffcd65';g.fill()
  g.beginPath()
  g.moveTo(.05,-.49);g.quadraticCurveTo(.09,-.078,.41,-.04)
  g.quadraticCurveTo(.08,.033,.012,.36);g.quadraticCurveTo(-.06,.035,-.41,-.04)
  g.quadraticCurveTo(-.069,-.11,.05,-.49);g.fillStyle='#fff9df';g.fill()
  g.restore()
}
function lettering(g,w,h){
  const gradient=g.createLinearGradient(0,0,w,h)
  gradient.addColorStop(0,'#103853')
  gradient.addColorStop(.58,'#172d49')
  gradient.addColorStop(1,'#123959')
  g.fillStyle=gradient;g.fillRect(0,0,w,h)
  g.lineWidth=5;g.strokeStyle='#4c7e8d';g.strokeRect(13,13,w-26,h-26)
  g.shadowBlur=18;g.shadowColor='#ffd36d8a'
  logo(g,w*.148,h*.53,h*.345)
  g.font='925 '+h*.637+'px P, "Apple SD Gothic Neo", sans-serif'
  g.textBaseline='middle'
  g.textAlign='center'
  g.fillStyle='#ffd16f';g.fillText('별빛',w*.364,h*.515,w*.234)
  g.fillStyle='#fff3d9';g.fillText('물류센터',w*.724,h*.515,w*.44)
}

function skies(scene,rand){
  const uniforms={time:{value:0},dawn:{value:0},dusk:{value:0}}
  const dome=new T.Mesh(new T.SphereGeometry(87,32,16),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      uniform float time,dawn,dusk;
      varying vec3 ray;
      float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
      float noise(vec2 p){
        vec2 b=floor(p),u=fract(p);
        u=u*u*(3.-2.*u);
        return mix(mix(hash(b),hash(b+vec2(1.,0.)),u.x),
                   mix(hash(b+vec2(0.,1.)),hash(b+1.),u.x),u.y);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=max(0.,d.y);
        vec3 low=mix(vec3(.129,.174,.322),vec3(1.,.641,.324),dawn);
        vec3 mid=mix(vec3(.018,.037,.148),vec3(.989,.377,.294),dawn);
        vec3 high=mix(vec3(.002,.003,.033),vec3(.133,.307,.593),dawn);
        low=mix(low,vec3(1.,.464,.203),dusk);
        mid=mix(mid,vec3(.542,.167,.297),dusk);
        high=mix(high,vec3(.068,.052,.18),dusk);
        vec3 sky=mix(low,mid,smoothstep(-.04,.194,h));
        sky=mix(sky,high,smoothstep(.117,.48,h));
        vec2 p=d.xy*vec2(4.1,23.)+vec2(time*.006,.11);
        float density=noise(p)+.28*noise(3.1*p)+.12*noise(p*8.);
        vec3 cloud=mix(vec3(.056,.084,.18),vec3(1.,.577,.351),dawn+dusk);
        sky=mix(sky,cloud,smoothstep(.815,.868,density)*.57);
        float a=distance(d,normalize(vec3(-.033,.265,-1.)));
        float b=distance(d,normalize(vec3(-.019,.274,-1.)));
        float crescent=(1.-smoothstep(.028,.029,a))*smoothstep(.022,.023,b);
        sky+=vec3(.852,.841,.74)*(crescent+.17*exp(-a*31.))*(1.-dawn);
        float r=distance(d,normalize(vec3(-.249,.198,-1.)));
        sky+=vec3(1.,.697,.32)*(.85*exp(-r*12.)+.09*exp(-r*3.))*(dawn+dusk);
        sky+=vec3(1.,.973,.745)*dawn*(1.-smoothstep(.031,.032,r));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }))
  dome.frustumCulled=false
  dome.renderOrder=-7
  scene.add(dome)
  const points=[],seeds=[]
  for(let i=0;i<1792;i++){
    const a=rand()*2*PI,y=.042+rand()*.628
    points.push(sin(a)*46,y*46,cos(a)*46)
    seeds.push(rand())
  }
  const stars=new T.BufferGeometry()
  stars.setAttribute('position',new T.Float32BufferAttribute(points,3))
  stars.setAttribute('phase',new T.Float32BufferAttribute(seeds,1))
  const sparks=new T.Points(stars,new T.ShaderMaterial({
    uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float phase;
      varying float opacity;
      uniform float time,dusk;
      void main(){
        float a=.69+.31*sin(phase*213.+time*(.83+phase));
        opacity=a*(1.-dusk*.69);
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
        gl_PointSize=1.61+4.74*a*pow(phase,3.);
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float light=1.-smoothstep(.055,.47,length(p));
        gl_FragColor=vec4(1.,.876,.764,opacity*light);
      }`
  }))
  sparks.frustumCulled=false
  scene.add(sparks)
  return (t,period)=>{
    uniforms.time.value=t
    uniforms.dawn.value=Number(period==='dawn')
    uniforms.dusk.value=Number(period==='dusk')
    sparks.visible=period!=='dawn'
  }
}

// 인스턴스는 단단한 물체, 자체 발광 표면, 먼 배경으로 나눈다.
function setBuilder(parent){
  const boxes=[],round=[],lights=[],far=[],bulbs=[],glows=[],shades=[]
  const item=new T.Object3D(),base=new T.Matrix4()
  const origin=(x=0,z=0,a=0)=>base.makeRotationY(a).setPosition(x,0,z)
  function emit(rows,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    item.position.set(x,y,z);item.rotation.set(rx,ry,rz)
    item.scale.set(w,h,d);item.updateMatrix()
    rows.push([base.clone().multiply(item.matrix),c])
  }
  const box=(...a)=>emit(boxes,...a)
  const rod=(...a)=>emit(round,...a)
  const lit=(...a)=>emit(lights,...a)
  const city=(...a)=>emit(far,...a)
  const bulb=(...a)=>emit(bulbs,...a)
  const glow=(c,x,y,z,w,h=w)=>emit(glows,c,x,y,z,w,h,1)
  const patch=(c,x,z,w,d)=>emit(shades,c,x,.013,z,w,d,1,-PI/2)
  function plate(mat,x,y,z,w,h,ry=0){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat)
    mesh.position.set(x,y,z);mesh.rotation.y=ry
    mesh.applyMatrix4(base)
    parent.add(mesh)
    return mesh
  }
  function batch(rows,geometry,material,cast=false){
    const mesh=new T.InstancedMesh(geometry,material,rows.length),tint=new T.Color()
    rows.forEach(([m,c],i)=>{
      mesh.setMatrixAt(i,m)
      mesh.setColorAt(i,tint.set(c))
    })
    mesh.receiveShadow=cast
    parent.add(mesh)
    return mesh
  }
  function finish(){
    const cube=new T.BoxGeometry(),solid=new T.MeshLambertMaterial()
    const lamp=new T.MeshBasicMaterial(),skyline=new T.MeshBasicMaterial()
    if(boxes.length)batch(boxes,cube,solid,true)
    if(round.length)batch(round,new T.CylinderGeometry(1,1,1,10),solid,true)
    if(lights.length)batch(lights,cube,lamp)
    if(bulbs.length)batch(bulbs,new T.SphereGeometry(1,8,5),lamp)
    if(far.length)batch(far,cube,skyline)
    const strength={value:1}
    for(const list of [glows,shades]){
      if(!list.length)continue
      const halo=list===glows
      const mat=new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        uniforms:{strength},
        vertexShader:`
          varying vec2 p;
          varying vec3 tint;
          void main(){
            p=uv*2.-1.;
            tint=instanceColor;
            vec4 eye=modelViewMatrix*instanceMatrix*vec4(${halo?'0.,0.,0.':'position'},1.);
            ${halo?'eye.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));':''}
            gl_Position=projectionMatrix*eye;
          }`,
        fragmentShader:`
          varying vec2 p;
          varying vec3 tint;
          uniform float strength;
          void main(){
            float light=pow(max(0.,1.-length(p)),${halo?'3.3':'1.8'});
            gl_FragColor=vec4(tint,light*strength*${halo?'.67':'.33'});
            #include <colorspace_fragment>
          }`
      })
      batch(list,new T.PlaneGeometry(),mat).renderOrder=halo?2:1
    }
    return night=>{
      strength.value=night?1:.57
      lamp.color.setScalar(night?1:.91)
      skyline.color.set(night?'#635691':'#b2a7c5')
    }
  }
  return {box,rod,lit,city,bulb,glow,patch,plate,origin,finish}
}

function warehouse(builder){
  const {box,rod,lit,bulb,glow,patch,plate,origin}=builder
  origin(.12,-8.52,.081)
  const face='#687d98',white='#b1c1ca'
  // 높게 세운 금속 패널과 차양 아래의 앵글 프레임
  box(face,8.37,2.065,-6.1,22.85,4.13,12.22)
  box(ink,8.37,.297,.071,22.85,.594,.16)
  box(rail,8.37,4.07,-6.046,23.02,.213,12.72)
  box(mint,8.37,4.147,.321,23.05,.113,.102)
  for(let i=0;i<143;i++)box('#4e6383',i*.16-2.971,2.27,.038,.023,3.47,.038)
  for(let i=0;i<5;i++){
    box(rail,1.02+i*4.24,4.42,-4.6,2.15,.54,1.51)
    box(white,1.02+i*4.24,4.69,-4.6,2.26,.054,1.56)
  }
  box(ink,8.37,3.687,1.047,23.21,.17,2.313)
  box(pine,8.37,3.771,2.087,23.23,.188,.31)
  lit('#ffdb88',8.37,3.644,2.222,23.17,.026,.021)
  for(let i=0;i<12;i++){
    box(rail,i*2-2.55,3.489,1.053,.093,.161,2.223)
    box(steel,i*2-2.55,3.207,.584,.092,.086,1.261,-.468)
  }
  const caution=paint(160,512,(g,w,h)=>{
    g.fillStyle='#263147';g.fillRect(0,0,w,h)
    g.fillStyle='#ffc048'
    for(let i=0;i<7;i++){
      const y=i*103-29
      g.beginPath();g.moveTo(0,y);g.lineTo(w,y-95);g.lineTo(w,y-41);g.lineTo(0,y+54);g.fill()
    }
  })
  for(const [index,x] of [-.713,4.729,9.046,13.177,17.381].entries()){
    const open=index===0||index===3
    const num=String(index+1).padStart(2,'0')
    box('#1a273d',x,1.73,.149,3.48,3.285,.205)
    box(steel,x,.376,.411,3.441,.662,.608)
    box(ink,x,.506,.726,3.248,.324,.061)
    box(gold,x,.705,.673,3.336,.044,.185)
    if(open){
      lit('#ce783e',x,1.884,.268,2.966,2.372,.082)
      for(let j=0;j<4;j++)box('#9f5937',x-1.28+j*.838,1.872,.335,.058,2.329,.06)
      for(let j=0;j<3;j++){
        box(ink,x,1.03+j*.528,.397,2.97,.059,.24)
        for(let k=0;k<5;k++){
          const h=.254+((k*7+j*3)%4)*.069
          const u=x-1.156+.568*k,y=1.067+.53*j+h/2
          const shade=['#e5aa64','#bb855b','#c68844','#e8b46e'][(k+2*j)%4]
          box(shade,u,y,.435,.521,h,.396)
          box('#f5ce92',u,y+h*.31,.637,.065,h*.35,.008)
          box(cream,u+.122,y,.642,.134,.077,.012)
          for(const off of [-.166,-.116])box('#794b36',u+off,y-.042,.648,.017,.058,.006)
        }
      }
      lit('#ffdc8f',x,2.68,.369,2.805,.119,.091)
      glow(amber,x,2.57,.712,3.74,1.57)
    }else{
      box('#748493',x,1.808,.315,3.12,2.364,.141)
      for(let j=0;j<16;j++)box('#40546a',x,.846+j*.142,.401,3.04,.023,.021)
    }
    for(const s of [-1,1]){
      box('#232e47',x+1.526*s,1.859,.493,.193,2.672,.386)
      box(ink,x+1.521*s,.821,.792,.278,1.186,.322)
      plate(caution,x+1.521*s,.83,.962,.241,1.071)
      rod(gold,x+1.823*s,.494,1.301,.064,.956,.064)
      rod(ink,x+1.823*s,.163,1.301,.115,.32,.115)
      for(const h of [.586,.823])rod(ink,x+1.823*s,h,1.301,.066,.076,.066)
      bulb(open?'#65ffe4':'#ffa157',x+1.538*s,2.664,.739,.054,.067,.044)
      glow(open?mint:amber,x+1.538*s,2.664,.785,.53)
    }
    box(ink,x,3.104,.476,3.245,.341,.374)
    const number=paint(256,112,(g,w,h)=>{
      g.fillStyle='#1f3b54';g.fillRect(0,0,w,h)
      g.fillStyle=cream;g.textAlign='center';g.textBaseline='middle'
      g.font='900 97px P,sans-serif';g.fillText(num,w/2,h*.505)
    })
    box(ink,x,3.694,2.241,.846,.406,.093)
    plate(number,x,3.694,2.292,.8,.362)
    lit('#fff2be',x,3.511,1.897,2.01,.051,.246)
    glow('#ffc16e',x,3.452,1.967,3.19,.909)
    patch('#ffa65f',x,2.064,5.2,5.91)
  }
  // 보행자 출입문과 도크 사이의 낮은 분리 난간
  box(pine,2.054,1.331,.242,1.438,2.662,.41)
  lit('#ffc478',2.054,1.341,.471,1.268,2.463,.052)
  for(const x of [1.431,2.056,2.667])box(ink,x,1.322,.52,.056,2.645,.076)
  box(ink,2.054,2.187,.519,1.291,.068,.078)
  box(white,2.049,1.053,.593,.196,.045,.087)
  const entry=paint(342,104,(g,w,h)=>{
    g.fillStyle='#157160';g.fillRect(0,0,w,h)
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6d6'
    g.font='860 69px P,sans-serif';g.fillText('출입구',w/2,h*.54)
  })
  plate(entry,2.054,2.561,.593,1.312,.399)
  glow('#ffbb6b',2.054,1.63,.688,1.811,3.19)
  // 지붕 돌출 간판
  for(const x of [.917,3.88,6.903])box(ink,x,4.566,-.071,.114,.924,.18)
  box(ink,3.891,4.963,-.036,7.451,1.376,.33)
  box(pine,3.891,4.963,.136,7.474,1.348,.104)
  for(const y of [4.305,5.627])lit('#64e1d5',3.891,y,.201,7.453,.032,.054)
  for(const x of [.19,7.586])lit('#64e1d5',x,4.969,.201,.039,1.338,.048)
  plate(paint(2048,349,lettering),3.891,4.963,.207,7.345,1.253)
  glow('#ffb749',1.326,4.984,.245,1.579)
  for(const x of [-2.12,9.65,18.65]){
    rod(ink,x,4.614,-.643,.034,1.26,.034)
    bulb('#ff6555',x,5.257,-.643,.063,.086,.063)
    glow('#ff5544',x,5.25,-.556,.689)
  }
}

function grounds(builder,rand){
  const {origin,box,lit,rod,city,glow,patch,plate}=builder
  origin()
  box('#3b465b',0,-.133,0,100,.262,100)
  for(let i=-10;i<=10;i++){
    box('#303c52',i*2.45,.0003,0,.016,.002,53)
    box('#303c52',0,.0003,i*2.45,53,.002,.016)
  }
  // 민재 앞쪽의 전용 보행로. 차량이 지나는 바깥쪽은 황색 복선으로 구분한다.
  box('#236363',1.148,.003,1.686,1.772,.004,19.495)
  for(const s of [-1,1]){
    box('#e3e5cc',1.148+.911*s,.005,1.686,.069,.004,19.495)
    box('#eda855',1.148+1.147*s,.005,1.686,.071,.004,19.495)
  }
  for(let i=-2;i<3;i++)for(const s of [-1,1]){
    box('#9fc2b2',1.148+.129*s,.007,2.95*i,.329,.003,.094,0,-s*.673)
  }
  for(const x of [-11.81,-7.91,-4.436,-2.61,2.884,6.561,10.72,14.95]){
    box('#efb55e',x,.006,-2.731,.094,.006,9.3)
    for(let j=0;j<11;j++)box('#d19a4d',x+.168,.005,-6.723+j*.794,.058,.004,.444,0,-.659)
  }
  for(const s of [-1,1]){
    const x=1.145+s*1.413
    for(let i=0;i<5;i++){
      const z=-5.782+i*1.175
      rod(gold,x,.447,z,.043,.874,.043)
      rod(ink,x,.057,z,.107,.112,.107)
      rod(ink,x,.633,z,.044,.121,.044)
    }
    for(const h of [.4,.836])box(gold,x,h,-3.412,.052,.062,4.86)
  }
  // 경비실, 차단봉, 컨테이너
  origin(-4.538,-4.227,.098)
  box(ink,0,.105,0,2.51,.212,2.137)
  box(steel,0,.636,0,2.316,.886,2.023)
  lit('#ffcd82',0,1.532,0,2.233,1.179,2.003)
  for(const s of [-1,1]){
    box(ink,s*1.117,1.499,0,.094,1.27,2.09)
    box(ink,0,1.505,s*1.016,.084,1.289,.047)
    box(pine,0,1.063,s*1.03,2.351,.095,.082)
  }
  box(ink,0,2.226,0,2.719,.229,2.38)
  box(mint,0,2.332,0,2.778,.077,2.405)
  const guard=paint(384,116,(g,w,h)=>{
    g.fillStyle='#274a5b';g.fillRect(0,0,w,h)
    g.fillStyle=cream;g.textAlign='center';g.textBaseline='middle'
    g.font='850 78px P,sans-serif';g.fillText('경비실',w/2,h*.53)
  })
  plate(guard,0,2.245,1.224,1.182,.357)
  for(let j=0;j<5;j++){
    box('#a77954',0,2.077-j*.068,1.051,2.186,.032,.044,-.21)
  }
  box('#ac7446',0,1.047,1.124,2.366,.068,.258)
  box('#423a44',-.521,1.281,1.066,.527,.324,.069)
  box(steel,-.521,1.262,1.133,.054,.371,.07)
  box(cream,.384,1.335,1.069,.349,.476,.019)
  box(amber,.384,1.514,1.091,.273,.064,.025)
  for(let j=0;j<4;j++)box('#7f6171',.365,1.411-j*.059,1.092,.213,.021,.017)
  rod(pine,.774,1.162,1.187,.058,.167,.058)
  rod(cream,.774,1.252,1.187,.064,.043,.064)
  for(const s of [-1,1]){
    box(rail,s*.87,.521,1.015,.25,.344,.054)
    for(let j=0;j<4;j++)box(ink,s*.87,.64-j*.075,1.056,.226,.029,.04)
  }
  glow('#ffa357',.267,1.601,1.107,2.94,2.173)
  patch('#ffc47e',0,2.25,4.81,4.2)
  box(amber,1.339,.49,1.33,.264,.988,.314)
  for(let i=0;i<10;i++)box(i%2?'#e04e37':cream,1.339+i*.034,1.065+i*.242,1.33,.114,.252,.132,0,0,-.142)
  for(let i=0;i<4;i++){
    const x=-12.6-(i%2)*6.176
    origin(x,-8.747,.152)
    const y=1.217+2.498*Math.floor(i/2)
    box([pine,'#882e39','#ad4c32',steel][i],0,y,0,6.11,2.427,2.53)
    for(let j=0;j<22;j++)box(rail,j*.27-2.82,y,1.28,.077,2.344,.063)
    for(const s of [-1,1])box(ink,0,y+s*1.174,1.312,6.112,.092,.071)
  }
  origin()
  for(let i=-28;i<=28;i++){
    const x=i*1.865,z=-25-rand()*14,h=1.36+rand()*4
    city('#4d6575',x,h*.5,z,1.83,h,1.94)
    city(rail,x+.36,h+.22,z,.82,.457,.93)
    for(let j=0;j<3;j++)for(let k=0;k<5;k++){
      if(rand()>.51)lit(rand()>.4?'#ffcd79':'#ffe7b4',x-.581+.57*j,.321+k*.914*h/5,z+.974,.214,.183,.017)
    }
  }
  for(let i=-8;i<=7;i++){
    const x=i*4+.555
    rod(ink,x,.82,-15.873,.066,1.64,.066)
    for(const y of [.257,.99,1.562])box(steel,x+2,y,-15.873,4.06,.053,.047)
  }
  for(const x of [-8.694,8.58,16.377,-17.04]){
    const z=x>0?-.428:-5.686
    rod(rail,x,3.497,z,.094,6.99,.094)
    rod(ink,x,.62,z,.168,1.237,.168)
    box(ink,x,6.916,z,2.368,.095,.217)
    for(const s of [-1,1]){
      box(rail,x+s*.705,6.771,z,.657,.238,.46)
      lit(cream,x+s*.705,6.626,z,.573,.046,.377)
      glow('#ffc579',x+s*.705,6.595,z+.14,2.561,1.638)
    }
    patch('#ffce7b',x,z,8.45,8.45)
  }
}

// 부드러운 반사 띠가 창과 조명 아래로 이어지도록 노면 위에 밝기만 더한다.
function paving(scene){
  const night={value:1}
  const ground=new T.Mesh(new T.PlaneGeometry(56,48),new T.ShaderMaterial({
    uniforms:{night},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 world;
      uniform float night;
      float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
      float strip(vec2 p,vec2 scale){return exp(-dot(p/scale,p/scale));}
      void main(){
        vec2 uv=world;
        float grain=hash(floor(world*82.));
        float line=hash(floor(world*vec2(2.2,18.)));
        uv.x+=.081*line;
        float warm=strip(uv-vec2(-.49,-5.3),vec2(1.48,4.16))*.37
          +strip(uv-vec2(1.94,-5.27),vec2(.48,3.37))*.45
          +strip(uv-vec2(-4.38,-2.51),vec2(1.01,2.58))*.34;
        float cyan=strip(uv-vec2(1.39,1.52),vec2(2.07,4.19))*.13;
        vec3 glow=vec3(1.,.55,.237)*warm+vec3(.32,.824,1.)*cyan;
        glow*=.31+.26*line+.32*grain;
        gl_FragColor=vec4(glow+.014*grain,night);
      }`
  }))
  ground.rotation.x=-PI/2
  ground.position.y=.011
  scene.add(ground)
  return dark=>night.value=dark?.87:.428
}

function cab(truck){
  // 운전석과 앞유리의 반사 띠는 유리 사다리꼴 안쪽에 맞춰 그린다.
  const glass=paint(512,288,g=>{
    const wash=g.createLinearGradient(0,0,0,288)
    wash.addColorStop(0,'#718591')
    wash.addColorStop(.39,'#46596a')
    wash.addColorStop(1,'#26354c')
    g.fillStyle=wash;g.fillRect(0,0,512,288)
    g.fillStyle='#2c3e52'
    for(const x of [58,316]){
      g.fillRect(x,89,121,173)
      g.fillRect(x+41,51,44,78)
    }
    g.fillStyle='#213347'
    g.beginPath();g.ellipse(374,112,42,48,0,0,2*PI);g.fill()
    g.beginPath();g.ellipse(378,233,82,86,0,0,2*PI);g.fill()
    g.fillStyle='#496268'
    g.beginPath();g.ellipse(374,122,35,36,0,0,2*PI);g.fill()
    g.fillStyle='#243749'
    g.beginPath();g.ellipse(372,94,49,18,-.079,0,2*PI);g.fill()
    g.lineWidth=15;g.strokeStyle='#577278'
    g.beginPath();g.moveTo(447,131);g.lineTo(342,244);g.stroke()
    g.strokeStyle='#1d2a3b'
    g.beginPath();g.arc(372,238,58,0,2*PI);g.stroke()
    g.fillStyle='#17283d';g.fillRect(0,218,512,69)
    g.fillRect(199,0,8,50);g.fillRect(145,37,124,28)
    g.fillStyle='#8fc4ce35'
    g.beginPath();g.moveTo(0,0);g.lineTo(460,0);g.lineTo(118,211);g.lineTo(0,220);g.fill()
    g.fillStyle='#fff0db1f';g.fillRect(0,0,512,34)
  })
  const pane=new T.PlaneGeometry(1,1)
  const corners=pane.attributes.position
  for(let i=0;i<4;i++){
    const u=i<2?.838:.083
    corners.setXYZ(i,(1-2*(i%2))*(.582-.085*u),.906+.796*u,-1.62+.362*u)
  }
  const window=new T.Mesh(pane,glass)
  window.name='새벽 운전석'
  const signal=new T.Mesh(new T.BoxGeometry(.085,.062,.037),new T.MeshBasicMaterial({color:'#ffb33e'}))
  signal.position.set(-.627,.549,-1.728)
  truck.add(window,signal)
  return (t,moving)=>{
    window.visible=moving
    signal.visible=moving&&t<6.5&&t%1.04<.52
  }
}

function freight(scene,x,z,yaw,color,size,badge,leaving=false){
  const truck=makeCar('truck',color)
  truck.position.set(x,0,z)
  truck.rotation.y=yaw
  truck.scale.setScalar(size)
  scene.add(truck)
  const {box,rod,lit,glow,patch,plate,finish}=setBuilder(truck)
  const driver=leaving?cab(truck):null
  for(const s of [-1,1]){
    for(let j=0;j<13;j++)box('#c4cbd1',s*.753,1.351,-.251+.156*j,.023,1.394,.033)
    box(silver,s*.756,2.083,.68,.048,.083,2.11)
    box(silver,s*.756,.548,.68,.048,.08,2.11)
    plate(badge,s*.773,1.307,.59,.798,.798,s*PI/2)
    for(let j=0;j<4;j++)lit('#ffd577',s*.768,.62,-.172+j*.527,.034,.052,.115)
    lit('#ffd574',s*.648,2.024,-.364,.127,.051,.034)
    glow('#ffbe77',s*.49,.551,-1.823,1.019,.758)
    patch('#ffd08e',s*.54,-2.54,1.527,2.632)
    rod(rail,.69*s,1.067,-1.368,.019,.592,.019)
    box(ink,.804*s,1.225,-1.443,.082,.249,.102)
  }
  box(ink,0,1.713,-1.358,1.293,.063,.231)
  box('#93a9af',0,.278,-1.722,1.336,.079,.081)
  const beamMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      void main(){
        float x=abs(p.x-.5);
        float a=abs(x-.183);
        float edge=1.-smoothstep(.019,.051+.27*p.y,a);
        float light=.24*edge*(1.-smoothstep(.122,1.,p.y))*smoothstep(.01,.17,p.y);
        gl_FragColor=vec4(1.,.784,.382,light);
      }`
  })
  const beam=new T.Mesh(new T.PlaneGeometry(2.87,3.731),beamMaterial)
  beam.position.set(0,.019,-3.373)
  beam.rotation.x=-PI/2
  truck.add(beam)
  const lighting=finish()
  return (t,period)=>{
    const move=leaving&&period==='dawn'
    driver?.(t,move)
    const age=move?Math.max(0,t-.68):0
    const d=Math.min(31,age<2.76?.569*age*age:3.14*(age-1.38))
    const curve=Math.min(1.15,d/12)
    truck.rotation.y=yaw+curve
    // 선회 구간의 접선 방향과 이동한 거리로 바퀴의 회전을 맞춘다.
    const extra=Math.max(0,d-13.8)
    truck.position.x=x+12*(cos(yaw+curve)-cos(yaw))-sin(yaw+curve)*extra
    truck.position.z=z-12*(sin(yaw+curve)-sin(yaw))-cos(yaw+curve)*extra
    truck.userData.drive(d/size,!d,period,'clear',t)
    lighting(period==='night')
  }
}

export function makeYard(scene){
  let seed=63224
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const sky=skies(scene,rand),pavement=paving(scene)
  const town=setBuilder(scene)
  grounds(town,rand)
  warehouse(town)
  const building=town.finish()
  const badge=paint(512,512,(g,w,h)=>{
    g.fillStyle=pine;g.fillRect(0,0,w,h);logo(g,w*.59,h*.5,w*.34)
  })
  const van=freight(scene,4.903,-5.698,PI-.129,'#42baad',1.468,badge,true)
  const truck=freight(scene,9.119,-6.012,PI-.057,'#f18e4b',1.475,badge)
  const small=freight(scene,-6.35,-.53,PI+.667,'#8aacc7',1.151,badge)
  const hillGeo=new T.SphereGeometry(1,12,7)
  const hills=new T.InstancedMesh(hillGeo,new T.MeshBasicMaterial({color:'#514779'}),32)
  const m=new T.Matrix4()
  for(let i=0;i<32;i++){
    const a=2*PI*i/32
    m.makeScale(10+rand()*7,7+rand()*4,12)
    m.setPosition(cos(a)*52,-4,sin(a)*52)
    hills.setMatrixAt(i,m)
  }
  scene.add(hills)
  const ambient=new T.HemisphereLight('#c4d6ff','#be839c',1.39)
  const fill=new T.DirectionalLight('#ffdfa8',1.73)
  fill.position.set(-3.2,4.6,4.69)
  fill.castShadow=true
  fill.shadow.mapSize.set(1024,1024)
  Object.assign(fill.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.15,far:23})
  fill.shadow.normalBias=.012;fill.shadow.bias=-.00021
  const rim=new T.DirectionalLight('#8fd9ff',1.68)
  rim.position.set(3.61,4.89,-5.66)
  const workLight=new T.PointLight('#ffb26b',8.54,6.42,1.63)
  workLight.position.set(.417,3.342,-6.39)
  const doorLight=new T.PointLight('#ffdfb5',5.87,4.82,1.83)
  doorLight.position.set(.4,2.48,3.54)
  const apronLight=new T.PointLight('#ffdfa9',3.25,3.32,1.58)
  apronLight.position.set(-.82,1.98,5.46)
  scene.add(ambient,fill,rim,workLight,doorLight,apronLight)
  scene.fog=new T.FogExp2('#4c537c',.022)
  let last
  return (t,period='night')=>{
    const dawn=period==='dawn',night=period==='night'
    if(period!==last){
      last=period
      scene.fog.color.set(night?'#4c537c':dawn?'#ffe0bc':'#ec998d')
      ambient.color.set(night?'#c4d6ff':dawn?'#fff1d4':'#ffcab6')
      ambient.intensity=night?1.33:1.72
      fill.color.set(night?'#ffe1bc':'#ffdfbd')
      fill.intensity=night?1.47:1.78
      rim.color.set(night?'#8fd9ff':dawn?'#ffcd79':'#ffa261')
      rim.intensity=night?1.4:2.2
      hills.material.color.set(night?'#283353':'#846482')
      building(night)
      pavement(night)
    }
    sky(t,period)
    van(t,period)
    truck(t,period)
    small(t,period)
  }
}

