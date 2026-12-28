import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'
import {makeFather} from './father.js'
import {at,box,group,plane,decal,words,star,ease,mix,view} from './kit.js'

const {sin,cos,PI}=Math,tau=PI*2
const vec=(...p)=>new T.Vector3(...p)
const oak='#a76948',nut='#6d4438',ink='#33303a',cream='#fff0d2',teal='#256c69',gold='#ffc060'

// 두 장의 사진은 같은 인물화 방식으로, 한 장은 색이 바랜 야간조 인화지로 남긴다.
function portrait(g,x,y,s,style,hair,shirt,hat){
  g.save();g.translate(x,y);g.scale(s,s);g.rotate((style%3-1)*.08)
  const skin=['#f8c18d','#f2b582','#f5c49a','#d99368'][style%4]
  const oval=(u,v,w,h,c,a=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(u,v,w,h,a,0,tau);g.fill()
  }
  const stroke=(c,width,...points)=>{
    g.strokeStyle=c;g.lineWidth=width;g.lineCap='round'
    g.beginPath();points.forEach(([u,v])=>g.lineTo(u,v));g.stroke()
  }
  const long=style===1||style===7
  if(long)oval(0,19,96,134,hair)
  g.fillStyle=shirt;g.beginPath();g.roundRect(-105,62,210,253,54);g.fill()
  oval(0,66,36,30,skin)
  stroke('#f9e2b6',9,[-45,69],[-7,111],[43,67])
  if(hat){
    for(const a of [-1,1])stroke('#f6cf61',22,[a*62,68],[a*54,126],[a*54,218])
    stroke('#e9dfc5',14,[-104,163],[104,163])
    g.fillStyle='#f3dfaf';g.fillRect(7,118,40,22)
    g.fillStyle='#6d5847';g.fillRect(9,121,36,5)
  }
  oval(0,-16,89,94,hair)
  for(const a of [-1,1])oval(76*a,10,13,20,skin)
  oval(0,1,77,77,skin)
  oval(-28,-54,61,25,hair,-.42)
  oval(47,-47,39,21,hair,.56)
  if(style%3===0)oval(13,-57,51,24,hair,-.27)
  for(const a of [-1,1]){
    oval(32*a,-7,13,4,hair,.11*a)
    if(style%2){
      g.lineWidth=6;g.strokeStyle=ink;g.beginPath();g.arc(30*a,15,11,PI+.09,tau-.09);g.stroke()
    }else{
      oval(30*a,10,6,10,ink)
      oval(30*a-1,6,2,3,cream)
    }
    oval(48*a,27,14,7,'#e8866c8e')
  }
  if(style===2){
    for(const a of [-1,1]){
      g.strokeStyle='#3a3943';g.lineWidth=4
      g.beginPath();g.arc(31*a,11,21,0,tau);g.stroke()
    }
    stroke('#3a3943',4,[-9,9],[9,9])
  }
  g.lineWidth=5;g.strokeStyle='#8d4739';g.beginPath();g.arc(0,28,16,.25,PI-.25);g.stroke()
  if(style===4){
    stroke('#ae6742',4,[-54,15],[-64,19])
    stroke('#ae6742',4,[54,15],[64,19])
  }
  if(hat){
    oval(0,-61,93,59,hat)
    oval(0,-35,106,12,hat)
    oval(0,-74,24,24,teal);star(g,0,-74,17,'#ffe4a2')
    stroke('#ffffff77',7,[-51,-90],[-35,-100])
  }else if(long){
    for(let i=0;i<5;i++)oval(-66+12*cos(i*tau/5),-33+12*sin(i*tau/5),8,8,cream)
    oval(-66,-33,8,8,gold)
  }
  g.restore()
}
export function oldPicture(){
  const canvas=document.createElement('canvas')
  canvas.width=1200;canvas.height=800
  const g=canvas.getContext('2d')
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#f6e3bb';g.fillRect(0,0,1200,800)
  g.save();g.beginPath();g.rect(38,37,1124,624);g.clip()
  const sky=g.createLinearGradient(0,0,0,600)
  sky.addColorStop(0,'#293858');sky.addColorStop(1,'#aba6b1')
  g.fillStyle=sky;g.fillRect(0,0,1200,680)
  for(let i=0;i<57;i++)star(g,53+i*137%1110,46+i*61%137,i%6?2:5,'#ffdc99')
  g.fillStyle='#657486';g.fillRect(0,203,1200,346)
  for(let i=0;i<46;i++){
    g.fillStyle='#45566d';g.fillRect(i*27,207,4,334)
  }
  g.fillStyle='#233c4e';g.fillRect(0,202,1200,24);g.fillRect(298,81,604,129)
  g.strokeStyle='#7fc7ba';g.lineWidth=6;g.strokeRect(310,93,580,105)
  star(g,392,146,39,gold)
  words(g,'별빛 물류센터',640,149,66,'#fff0bf',412)
  for(let j=0;j<4;j++){
    const x=j*308+23
    g.fillStyle='#20354a';g.fillRect(x,276,231,286)
    g.fillStyle='#ffd088';g.fillRect(x+11,289,208,240)
    g.fillStyle='#fff4ae';g.fillRect(x+17,237,199,13)
    for(let i=0;i<6;i++){
      g.fillStyle=i%2?'#ad693a':'#c48348';g.fillRect(x+16+64*(i%3),377+70*(i%2),61,85)
    }
  }
  g.fillStyle='#403c4a';g.fillRect(0,545,1200,180)
  const jackets=['#245d6e','#ac4a38','#477f78','#325172','#a15c3d']
  const hats=['#eeb347','#eddca8','#e7a644','#58b9ae','#e9c476']
  for(let i=0;i<5;i++){
    portrait(g,177+i*211,[421,453,394,422,448][i],1.09,i,['#47302b','#362a2d','#59453a','#342d30','#61382f'][i],jackets[i],hats[i])
  }
  // 가운데 동료가 든 작은 상자와 셔터를 향해 흔드는 손.
  g.fillStyle='#bd7b43';g.fillRect(476,528,245,142)
  g.fillStyle='#ebbc75';g.fillRect(572,528,52,142)
  g.fillStyle='#f5e6c7';g.fillRect(632,551,66,41)
  for(const a of [-1,1]){
    g.fillStyle='#392f34';g.beginPath();g.ellipse(599+119*a,601,33,22,a*.32,0,tau);g.fill()
  }
  g.strokeStyle='#ad5e37';g.lineWidth=38;g.lineCap='round'
  g.beginPath();g.moveTo(1080,544);g.lineTo(1102,458);g.stroke()
  g.fillStyle='#283a40';g.beginPath();g.ellipse(1109,433,29,38,.2,0,tau);g.fill()
  for(let i=0;i<4;i++){
    g.strokeStyle='#283a40';g.lineWidth=12;g.beginPath();g.moveTo(1092+i*13,421)
    g.lineTo(1087+i*16,390+7*Math.abs(i-2));g.stroke()
  }
  const glow=g.createLinearGradient(0,0,1200,600)
  glow.addColorStop(0,'#fca74d5a');glow.addColorStop(.57,'#ffdda22f');glow.addColorStop(1,'#8235154a')
  g.fillStyle=glow;g.fillRect(0,0,1200,680)
  g.restore()
  g.save();g.translate(602,726);g.rotate(-.018)
  words(g,'우리 야간조',0,0,58,'#674b43',506)
  for(const a of [-1,1])star(g,216*a,0,15,'#b17c4b')
  g.restore()
  let seed=713
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<17500;i++){
    g.fillStyle=i%2?'#ffeebc2a':'#35222215'
    g.fillRect(random()*1200,random()*800,random()*3,random()*3)
  }
  for(const [x,y,u,v] of [[0,596,135,799],[402,0,600,46],[1137,53,1200,118],[1037,800,1200,618]]){
    g.strokeStyle='#fff4cf80';g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  return canvas
}
function blossomPhoto(g,w,h){
  const sky=g.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#90cbec');sky.addColorStop(1,'#fff6d0')
  g.fillStyle=sky;g.fillRect(0,0,w,h)
  g.fillStyle='#6eb2c0';g.fillRect(0,h*.58,w,h*.42)
  for(let i=0;i<14;i++){
    g.fillStyle=i%2?'#b0a1bb':'#837ca0'
    g.fillRect(48*i,180+i*39%80,44,132)
  }
  g.fillStyle='#9a6062';g.fillRect(0,h*.73,w,18)
  for(let i=0;i<52;i++){
    g.fillStyle=['#f69ca2','#ffc2c0','#ffdae0'][i%3]
    g.beginPath();g.arc(i*119%w,(i*29%92)-12,35+i*5%49,0,tau);g.fill()
  }
  portrait(g,w*.33,249,1.11,6,'#372a32','#28577d')
  portrait(g,w*.673,258,1.095,7,'#744335','#d9785a')
  for(let i=0;i<27;i++){
    g.fillStyle='#ffdecb';g.beginPath();g.ellipse(i*251%w,i*79%h,8,4,i*.86,0,tau);g.fill()
  }
}

function poster(canvas){
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
function round(parent,c,x,y,z,w,h,d,r){
  // 방석의 모서리를 둥글게 말고 윗면과 옆면을 같은 곡면으로 잇는다.
  const mesh=sculpt('천을 씌운 방석',({grid})=>{
    const bend=v=>Math.sign(v)*Math.pow(Math.abs(v),r)
    grid(36,20,(u,v)=>{
      const a=tau*u,b=PI*(v-.5),s=bend(cos(b))
      return [vec(w*.5*bend(sin(a))*s,h*.5*bend(sin(b)),d*.5*bend(cos(a))*s),c]
    })
  })
  return at(parent,mesh,x,y,z)
}
function album(scene){
  const root=group(scene,-.201,.497,.859)
  root.rotation.set(-PI/2,0,PI-.085)
  for(const side of [-1,1]){
    box(root,'#1b6560',side*.157,0,0,.322,.357,.016)
    box(root,'#ead5ad',side*.156,0,.022,.296,.33,.026)
    for(let i=0;i<3;i++)box(root,cream,side*.156,0,.014+i*.009,.298,.332,.003)
    box(root,'#fff7dc',side*.156,0,.036,.298,.331,.003)
  }
  box(root,'#175c59',0,0,.019,.018,.359,.026)
  const page=decal((g,w,h)=>{
    g.fillStyle='#fff5db';g.fillRect(0,0,w,h)
    words(g,'우리의 봄',w/2,72,58,'#915344')
    g.save();g.translate(347,378);g.rotate(-.061)
    g.fillStyle='#bba581';g.fillRect(-286,-225,579,476)
    g.fillStyle='#fffdf2';g.fillRect(-290,-235,578,477)
    g.save();g.translate(-268,-216);g.scale(.89,.892)
    g.beginPath();g.rect(0,0,600,487);g.clip()
    blossomPhoto(g,600,487)
    g.restore()
    g.fillStyle='#e98e6ec7';g.fillRect(-68,-266,149,62)
    g.restore()
    for(let j=-2;j<=2;j++){
      g.fillStyle='#bf5c50';g.beginPath();g.arc(w/2+j*46,681,10,0,tau);g.fill()
    }
    words(g,'벚꽃이 내리던 날',w/2,742,37,'#8e5144')
  },704,792)
  plane(root,page,-.156,0,.038,.289,.326)
  const page2=decal((g,w,h)=>{
    g.fillStyle='#fff6df';g.fillRect(0,0,w,h)
    words(g,'아빠의 일터',w/2,74,54,'#915344')
    g.lineWidth=6;g.strokeStyle='#e2c5a2';g.setLineDash([22,8])
    g.strokeRect(72,136,560,484)
    for(let i=0;i<5;i++){
      const a=i*tau/5
      g.fillStyle='#f4b4a2'
      g.beginPath();g.ellipse(w/2+48*sin(a),373+48*cos(a),38,54,-a,0,tau);g.fill()
    }
    g.fillStyle=gold;g.beginPath();g.arc(w/2,373,32,0,tau);g.fill()
    words(g,'별빛 물류센터',w/2,742,37,'#8e5144')
  },704,792)
  plane(root,page2,.156,0,.038,.289,.326)
  return root
}

function schedule(scene){
  const root=group(scene,.344,.487,.87)
  root.rotation.y=PI+.083
  box(root,teal,0,.016,0,.331,.032,.182)
  const cover=group(root,0,.139,.033)
  cover.rotation.x=-.321
  box(cover,'#185851',0,0,0,.322,.237,.014)
  box(root,teal,0,.134,-.04,.316,.238,.014).rotation.x=.326
  const pages=decal((g,w,h)=>{
    g.fillStyle='#fff4dc';g.fillRect(0,0,w,h)
    g.fillStyle='#266663';g.fillRect(0,0,w,176)
    words(g,'아빠의 근무 달력',w/2,114,71,'#fff1d6')
    words(g,'25년, 마지막 5일',w/2,294,78,'#683d39')
    for(let j=0;j<5;j++){
      const x=54+j*174
      g.fillStyle=j===4?'#fbc8a8':'#efdfc0';g.fillRect(x,384,148,156)
      words(g,String(j+1),x+74,465,89,j===4?'#9c3833':'#664d40')
    }
    g.strokeStyle='#c84439';g.lineWidth=11
    g.beginPath();g.ellipse(822,468,83,96,.46,.11,2.1*PI);g.stroke()
    star(g,751,376,26,'#d74c3c')
  },952,644)
  plane(cover,pages,0,0,.009,.314,.216)
  root.add(sculpt('탁상 달력 고리',({sweep})=>{
    for(let j=-4;j<=4;j++){
      const points=[]
      for(let i=0;i<=12;i++)points.push([.033*j,.246+.016*sin(tau*i/12),.018*cos(tau*i/12)])
      sweep('#5e4d46',points,.002,.002,[1,0,0],false,16,6)
    }
  }))
  return root
}

function brace(){
  const root=new T.Group()
  root.name='성호가 오래 써 온 손목 보호대'
  const edge='#18383a',fabric='#326161',worn='#668781',stitch='#b8afa0'
  root.add(sculpt('헤진 직물과 덧댄 띠',({shell,oval,sweep,panel})=>{
    const rings=[
      [-.083,.061,.039],[-.08,.065,.042],[-.058,.067,.043],[-.038,.063,.04],[.025,.059,.037],
      [.064,.064,.042],[.079,.067,.044],[.083,.064,.04],[.081,.055,.034],[.041,.052,.03],
      [-.039,.052,.031],[-.079,.055,.033],[-.083,.061,.039]
    ]
    shell((j,a)=>new T.Color(j<8?fabric:edge).lerp(new T.Color(worn),j<8?.12+.09*sin(48*a):0),rings,128)
    for(const s of [-1,1]){
      const h=s*.072
      shell(edge,[[h-.008,.068,.044],[h+.008,.068,.044]],48)
      for(let i=0;i<27;i++){
        const a=tau*i/27
        sweep(stitch,[[.069*sin(a),h,.0445*cos(a)],[.069*sin(a+.094),h,.0445*cos(a+.094)]],.00074,.00074,[0,1,0],false,2,5)
      }
    }
    shell('#253e42',[[-.032,.066,.043],[-.028,.068,.045],[.029,.067,.044],[.034,.065,.044]],48)
    panel(worn,[[-.039,-.024,.046],[.039,-.024,.046],[.039,.025,.046],[-.039,.025,.046]])
    for(const y of [-.018,.018])sweep(stitch,[[-.036,y,.047],[.036,y,.047]],.001)
    for(let i=0;i<3;i++)oval(worn,-.025+i*.008,.054+.004*i,.041,.0014,.008,.001,.63,7,4)
    sweep('#e8a960',[[.047,-.066,.032],[.051,-.056,.031],[.049,-.046,.031]],.0018)
  }))
  plane(root,decal((g,w,h)=>{
    g.fillStyle='#e8d8aa';g.fillRect(0,0,w,h)
    words(g,'성호',w/2,h*.52,93,'#22484a')
  },254,121),0,0,.048,.058,.027)
  return root
}

function snapshot(){
  const root=new T.Group()
  root.name='사진첩 사이에 끼워 둔 빛바랜 단체 사진'
  const canvas=oldPicture()
  const paper=plane(root,poster(canvas),0,0,.0012,.288,.192)
  box(root,'#dbbc8b',0,0,-.0007,.289,.193,.003)
  const back=plane(root,decal((g,w,h)=>{
    g.fillStyle='#ecdab8';g.fillRect(0,0,w,h)
    g.strokeStyle='#b08d5f';g.lineWidth=2;g.strokeRect(18,18,w-36,h-36)
    words(g,'우리 야간조',w/2,174,61,'#80513d')
    star(g,w/2,97,32,'#bc7349')
    g.fillStyle='#cfae82';g.fillRect(460,268,84,22)
  },576,384),0,0,-.0025,.287,.191)
  back.rotation.y=PI
  paper.renderOrder=1
  return root
}

function livingRoom(scene){
  const joints=[],lit=[],deskY=.452,mat=new T.Object3D()
  function block(c,x,y,z,w,h,d,angle=0,light=false){
    mat.position.set(x,y,z);mat.scale.set(w,h,d);mat.rotation.set(0,0,angle)
    mat.updateMatrix()
    ;(light?lit:joints).push([mat.matrix.clone(),c])
  }
  let seed=7193
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const wood=['#ac694c','#9c6248','#b37352','#945b45']
  for(let i=0;i<33;i++)block(wood[i%4],0,-.038,-2.52+i*.183,8,.075,.181)
  for(const s of [-1,1]){
    block('#eac49b',s*2.64,1.533,-1.437,2.393,3.069,.126)
    block('#52736d',s*2.641,.392,-1.369,2.43,.785,.074)
    block(oak,s*2.641,.799,-1.32,2.441,.066,.111)
    block(nut,s*1.435,1.64,-1.312,.094,1.821,.137)
    block('#dbb590',s*3.12,1.531,.952,.161,3.062,4.715)
  }
  block('#55756c',0,.438,-1.454,3.09,.876,.117)
  block('#efd1a5',0,2.83,-1.454,3.09,.631,.117)
  for(const y of [.876,2.539])block(nut,0,y,-1.314,2.942,.09,.149)
  block('#c18b64',0,.845,-1.236,3.116,.091,.373)
  block(nut,.101,1.693,-1.294,.051,1.582,.092)
  block('#9f7656',.157,1.693,-1.242,.032,1.585,.092)
  for(const s of [-1,1])block(nut,s*.691,1.687,-1.354,.024,1.551,.053)

  // 찻상에서 방 반대편을 향해 찍는 컷도 거실 안에 머문다.
  block('#cf9164',0,1.584,3.427,6.26,3.2,.099)
  block(nut,0,.116,3.326,6.164,.212,.144)
  block('#956049',0,.281,3.083,2.654,.541,.512)
  block(oak,0,.56,3.084,2.72,.047,.525)
  for(let j=-1;j<=1;j++){
    block('#754332',j*.864,.312,2.818,.798,.347,.019)
    block('#c38859',j*.864,.359,2.801,.162,.041,.012)
  }
  // 도시의 켜진 창과 가로등은 거실과 거리를 두어 카메라가 움직일 때 시차를 준다.
  for(let j=-13;j<=13;j++){
    const u=j*1.117,z=-10-rand()*5,h=.93+rand()*1.93
    block(j%2?'#36506b':'#273951',u,h/2-1.005,z,1.062,h+2.01,1.04)
    block('#28364a',u-.17,h+.115,z,.507,.273,.624)
    for(let k=0;k<9;k++)for(let p=-1;p<=1;p++){
      if(rand()>.58)continue
      block(rand()<.86?'#ffca70':'#91d5e8',u+p*.29,h-.18-.346*k,z+.531,.134,.184,.021,0,true)
    }
  }
  block('#383b59',-1.027,2.279,-11.71,.099,5.1,.106)
  block('#485369',-1.027,3.85,-11.71,.673,.299,.613)
  block('#ffd090',-1.027,3.78,-11.39,.682,.079,.061,0,true)
  const dawn={value:0}
  const sky=new T.Mesh(new T.SphereGeometry(40,24,12),new T.ShaderMaterial({
    uniforms:{dawn},depthWrite:false,side:T.BackSide,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      uniform float dawn;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec3 horizon=mix(vec3(.095,.119,.291),vec3(1.,.636,.325),dawn);
        vec3 mid=mix(vec3(.016,.042,.153),vec3(.88,.348,.331),dawn);
        vec3 high=mix(vec3(.005,.009,.058),vec3(.153,.211,.461),dawn);
        vec3 col=mix(horizon,mid,smoothstep(-.13,.217,d.y));
        col=mix(col,high,smoothstep(.19,.57,d.y));
        float radius=distance(d,normalize(vec3(.224,.203,-1.)));
        float hole=distance(d,normalize(vec3(.237,.214,-1.)));
        float disk=(1.-smoothstep(.028,.029,radius))*mix(smoothstep(.023,.025,hole),1.,dawn);
        col+=vec3(.97,.824,.598)*(disk+.18*exp(-24.*radius));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.frustumCulled=false;sky.renderOrder=-3
  scene.add(sky)
  const stars=[]
  for(let k=0;k<269;k++)stars.push(rand()*35-17,rand()*11+1,-19)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
  const dots=new T.Points(geo,new T.PointsMaterial({size:.038,color:'#ffe594',transparent:true,opacity:.79}))
  scene.add(dots)

  // 창에 남는 실내 불빛과 흐린 새벽의 세로 반사.
  const glass=decal((g,w,h)=>{
    const reflection=g.createLinearGradient(0,0,0,h)
    reflection.addColorStop(0,'#2845675c')
    reflection.addColorStop(.35,'#517ca218')
    reflection.addColorStop(.81,'#efd49a09')
    reflection.addColorStop(1,'#ffdaad3d')
    g.fillStyle=reflection;g.fillRect(0,0,w,h)
    for(let i=0;i<3;i++){
      const x=[85,211,986][i],r=[146,112,46][i]
      const halo=g.createRadialGradient(x,250,r*.055,x,250,r)
      halo.addColorStop(0,'#ffe5a06d');halo.addColorStop(1,'#ffdaa500')
      g.fillStyle=halo;g.fillRect(x-r,250-r,2*r,2*r)
    }
  },1024,552)
  glass.alphaTest=.001;glass.depthWrite=false
  plane(scene,glass,0,1.702,-1.387,2.859,1.628)

  // 나무 프레임 소파, 주름진 커튼, 팔걸이에 걸친 담요
  for(const s of [-1,1]){
    for(const z of [-.283,.245])block(nut,s*.972,.11,z,.107,.22,.109)
    round(scene,'#326868',s*1.078,.518,0,.222,.48,.806,.37)
    round(scene,'#558279',s*.504,.75,-.264,.999,.69,.251,.287).rotation.x=-.134
    round(scene,'#6e9787',s*.498,.367,.034,.989,.168,.685,.249)
    round(scene,s<0?'#db8866':'#efb963',s*.855,.669,-.042,.337,.371,.161,.541).rotation.z=s*.19
    const cloth=sculpt('커튼과 띠',({grid,sweep})=>{
      grid(62,14,(u,v)=>{
        const gather=Math.pow(Math.abs(v-.328),.72)
        const x=s*(1.63-u*(.341+.616*gather)),z=-1.105+.044*cos(42*u)+.05*gather
        const c=new T.Color('#c36947').lerp(new T.Color('#e99568'),.51+.28*sin(u*42))
        return [vec(x,.639+2.011*v+.023*cos(u*42),z),c]
      })
      sweep('#dda460',[[1.647*s,1.333,-1.048],[1.49*s,1.286,-.985],[1.261*s,1.33,-1.066]],.036,.018)
    })
    scene.add(cloth)
  }
  block('#704138',0,.23,0,2.36,.182,.801)
  block(oak,0,.288,.391,2.192,.046,.04)
  const quilt=round(scene,'#cb7553',1.083,.718,.035,.202,.127,.661,.26)
  quilt.rotation.z=.126
  for(let i=0;i<5;i++)block(i%2?'#e8ae7a':'#a15044',1.185,.609,.263-.113*i,.048,.369,.099,-.063)
  // 나무 찻상과 작은 책장
  block('#e0aa79',0,.008,.834,2.65,.013,1.575)
  block('#d19368',0,.015,.834,2.55,.004,1.47)
  block('#b5704f',0,deskY,.89,1.814,.074,.624)
  for(let j=0;j<4;j++)block(j%2?'#b97c54':'#c2855e',0,.49,.668+j*.149,1.792,.009,.148)
  for(const s of [-1,1]){
    for(const z of [.672,1.146])block(nut,s*.784,.221,z,.069,.442,.064)
    block(oak,s*2.111,.423,-.922,1.16,.797,.61)
    block(nut,s*2.111,.827,-.922,1.24,.073,.64)
    for(let j=0;j<2;j++){
      block('#96563b',s*2.111,.295+.309*j,-.6,1.09,.27,.039)
      block('#c69062',s*2.111,.302+.309*j,-.569,.23,.036,.028)
    }
  }
  for(let i=0;i<4;i++)block(['#7a343e','#c4b386','#3c6e68','#9f5a49'][i],-1.829,.884+i*.043,-.782,.309,.04,.212)
  for(let i=0;i<7;i++)block(['#ae513f','#855a43','#eeb676','#738990'][i%4],2.071+i*.068,1.042,-.786,.061,.387+.069*cos(i*5),.232)
  const lamp=group(scene,-1.49,0,-.348)
  lamp.add(sculpt('거실 조명',({shell,oval})=>{
    shell(nut,[[0,.237,.237],[.021,.239,.239],[.054,.151,.151],[.077,.063,.063]])
    shell('#c78841',[[.063,.026,.026],[1.48,.026,.026]])
    oval('#f8bc74',0,1.359,0,.078,.078,.078)
  }))
  at(lamp,new T.Mesh(new T.CylinderGeometry(.159,.274,.35,32),new T.MeshBasicMaterial({color:'#ffe4af'})),0,1.526,0)
  for(const y of [1.354,1.7])at(lamp,new T.Mesh(new T.TorusGeometry(y>1.6?.159:.274,.009,6,32),new T.MeshBasicMaterial({color:'#e8b15d'})),0,y,0).rotation.x=PI/2
  const leaves=group(scene,1.724,.857,-.83)
  leaves.add(sculpt('창가 화분',({oval,shell,sweep})=>{
    shell('#e9b791',[[0,.122,.122],[.223,.163,.163],[.237,.17,.17],[.267,.171,.171],[.269,.151,.151]])
    oval(nut,0,.255,0,.15,.02,.15)
    for(let i=0;i<15;i++){
      const a=i*2.4,h=.514+.234*cos(a*1.08)
      const x=.218*cos(a),z=.175*sin(a)
      sweep('#53835a',[[0,.252,0],[x*.42,.424,z*.421],[x,h,z]],.006)
      oval(i%2?'#488565':'#698d50',x,h,z,.062,.129,.045,-.84*cos(a))
    }
  }))
  const clock=group(scene,2.046,1.876,-1.277)
  const face=decal((g,w,h)=>{
    g.fillStyle='#674539';g.beginPath();g.arc(w/2,h/2,241,0,tau);g.fill()
    g.fillStyle='#f6eaca';g.beginPath();g.arc(256,256,218,0,tau);g.fill()
    for(let i=0;i<12;i++)words(g,String(i||12),256+sin(i*PI/6)*175,256-cos(i*PI/6)*175,41,ink)
  },512,512)
  plane(clock,face,0,0,0,.56,.56)
  const hour=group(clock,0,0,.006),minute=group(clock,0,0,.013)
  box(hour,ink,0,.037,0,.014,.109,.009)
  box(minute,ink,0,.068,0,.011,.16,.006)
  const unit=new T.BoxGeometry(),color=new T.Color()
  for(const list of [joints,lit]){
    const wall=new T.InstancedMesh(unit,list===joints?new T.MeshLambertMaterial():new T.MeshBasicMaterial(),list.length)
    list.forEach(([m,c],i)=>{
      wall.setMatrixAt(i,m);wall.setColorAt(i,color.set(c))
    })
    wall.receiveShadow=list===joints
    scene.add(wall)
  }
  const table=group(scene,.689,.495,.872)
  table.add(sculpt('김이 오르는 찻잔',({shell,sweep,oval})=>{
    shell('#c38256',[[0,.089,.089],[.011,.089,.089],[.013,.08,.08]],28)
    shell(teal,[[.014,.045,.045],[.026,.053,.053],[.118,.071,.071],[.124,.066,.066],[.12,.059,.059]],28)
    oval('#68382b',0,.114,0,.061,.004,.061)
    sweep(teal,[[.057,.101,0],[.108,.099,0],[.107,.043,0],[.05,.038,0]],.009)
  }))
  const vapor=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({
    color:'#fff3da',transparent:true,depthWrite:false,opacity:.083
  }),12)
  vapor.frustumCulled=false;table.add(vapor)
  scene.fog=new T.Fog('#394075',4.68,25)
  scene.add(new T.HemisphereLight('#fff1e0','#c78e83',1.16))
  const front=at(scene,new T.DirectionalLight('#ffe3bc',1.65),-2.85,3.7,3.9)
  front.castShadow=true
  Object.assign(front.shadow.camera,{left:-2.2,right:2.2,top:2.2,bottom:-2.2,near:.1,far:13})
  front.shadow.bias=-.00024;front.shadow.normalBias=.005
  front.shadow.mapSize.set(1024,1024)
  const light=at(scene,new T.PointLight('#ffbc72',3.32,4.12,1.67),-1.273,1.519,.398)
  const windowLight=at(scene,new T.DirectionalLight('#98bcff',1.58),1.32,2.64,-3.98)
  at(scene,new T.DirectionalLight('#fff0e7',.64),3.24,2.13,1.41)
  const bloom=decal((g,w,h)=>{
    const c=g.createRadialGradient(w/2,h/2,5,w/2,h/2,w*.49)
    c.addColorStop(0,'#ffde8479');c.addColorStop(.59,'#ffad5a23');c.addColorStop(1,'#ff964900')
    g.fillStyle=c;g.fillRect(0,0,w,h)
  },192,192)
  bloom.alphaTest=.001;bloom.depthWrite=false;bloom.blending=T.AdditiveBlending
  plane(lamp,bloom,0,1.526,.267,1.19,1.19)
  let morning
  return (t,after)=>{
    if(morning!==after){
      morning=after
      dawn.value=Number(after)
      scene.fog.color.set(after?'#febc8e':'#373f75')
      windowLight.color.set(after?'#ffd487':'#98bcff');windowLight.intensity=after?2.34:1.46
      dots.visible=!after
      glass.opacity=after?.63:.881
      hour.rotation.z=after?-5.5*PI/6:-9.25*PI/6
      minute.rotation.z=after?-PI:-PI/2
      light.intensity=after?1.17:2.26
      bloom.opacity=after?.25:.681
    }
    for(let i=0;i<vapor.count;i++){
      const f=(t*.38+i*.0833)%1
      mat.position.set(.018*sin(i*1.5+t),.133+.216*f,.015*cos(t*.61+i))
      mat.rotation.set(0,0,.27*sin(i+t))
      mat.scale.setScalar(.014+.022*f)
      mat.scale.y*=1.58
      mat.updateMatrix();vapor.setMatrixAt(i,mat.matrix)
    }
    vapor.instanceMatrix.needsUpdate=true
  }
}

function application(){
  const phone=new T.Group()
  phone.name='민재의 첫 야간조 지원'
  round(phone,'#182237',0,0,0,.103,.196,.013,.172)
  const screen=decal((g,w,h)=>{
    const light=g.createLinearGradient(0,0,0,h)
    light.addColorStop(0,'#f3fff8');light.addColorStop(1,'#fff5d9')
    g.fillStyle=light;g.beginPath();g.roundRect(0,0,w,h,57);g.fill()
    g.fillStyle='#184850';g.beginPath();g.roundRect(0,0,w,231,[57,57,0,0]);g.fill()
    star(g,w/2,84,48,gold)
    words(g,'별빛 물류센터',w/2,174,57,'#fffbdd',w-38)
    words(g,'야간 단기 근무',w/2,343,47,'#385359')
    g.fillStyle='#148473';g.beginPath();g.arc(w/2,482,85,0,tau);g.fill()
    g.lineWidth=17;g.strokeStyle='#fff2ca';g.lineCap='round';g.lineJoin='round'
    g.beginPath();g.moveTo(181,482);g.lineTo(218,521);g.lineTo(292,445);g.stroke()
    words(g,'지원 완료',w/2,665,77,'#183b42',411)
    words(g,'민재 님',w/2,762,41,'#586458')
    g.fillStyle='#34474b';g.fillRect(145,875,190,10)
  },480,916)
  plane(phone,screen,0,0,.0072,.093,.180)
  box(phone,'#263952',0,0,-.008,.092,.184,.002)
  phone.add(sculpt('카메라 렌즈',({oval})=>{
    for(const y of [.052,.071]){
      oval('#728b94',.022,y,-.01,.009,.009,.003)
      oval('#121a2d',.022,y,-.012,.0066,.0066,.002)
    }
  }))
  // 휴대폰을 내려다볼 때 엄지와 화면이 겹치지 않도록 손끝을 베젤에 얹는다.
  const grip=sculpt('휴대폰을 받친 손가락',({oval,sweep})=>{
    const skin='#fbc79f'
    for(const s of [-1,1]){
      oval(skin,s*.068,-.064,-.017,.032,.046,.037,-s*.37,20,12)
      for(let j=0;j<4;j++){
        const y=-.013-.018*j
        sweep(skin,[[s*.073,y-.018,-.026],[s*.053,y-.007,-.027],[s*.027,y,-.023]],.009)
      }
      sweep(skin,[[s*.086,-.072,.001],[s*.074,-.049,.017],[s*.059,-.027,.023],
        [s*.048,-.017,.019]],.014,.013,[0,0,1],u=>1.19-.42*u)
      oval(skin,s*.048,-.017,.019,.01,.012,.012,-s*.49)
      oval('#ffdfbc',s*.05,-.019,.03,.0071,.0091,.002,-s*.49)
    }
  })
  phone.add(grip)
  return {phone,grip}
}

function look(actor,x,y){
  const iris=actor.head.getObjectByName('iris')
  const w=iris.morphTargetInfluences,open=1-w[0]
  w[1]=open*(1-x)*(1-y)
  w[2]=open*(1-x)*y
  w[3]=open*x*(1-y)
  w[4]=open*x*y
}
function local(actor,object,x,y,z){
  return actor.root.worldToLocal(object.localToWorld(vec(x,y,z))).toArray()
}
function interpolate(a,b,t){
  return a.map((v,i)=>mix(v,b[i],t))
}

export function makeHome(scene){
  const room=livingRoom(scene)
  const son=makeMinjae(),dad=makeFather(),photo=snapshot(),wrap=brace()
  const {phone,grip:thumbs}=application()
  const book=album(scene),planner=schedule(scene)
  scene.add(son.root,dad.root,photo,wrap,phone)
  // 집에서는 손과 얼굴의 리그를 그대로 쓰고 운동화만 실내화로 바꾼다.
  const slipper=sculpt('민재 실내화',({shell})=>{
    shell('#6a493a',[[.002,.055,.111,.037],[.015,.071,.136,.042],[.03,.072,.136,.04]])
    shell('#638481',[[.028,.072,.136,.04],[.068,.073,.131,.045],[.101,.052,.111,.027],[.122,.044,.048]])
    shell(cream,[[.081,.053,.052],[.168,.049,.054]])
  })
  for(const part of son.root.children)if(part.name==='sneaker'&&part instanceof T.Mesh)part.geometry=slipper.geometry
  const restL=[-.176,.627,.315],restR=[.178,.626,.329]

  function firstNight(beat,t,camera,aspect,step){
    const wide=beat===0,ask=beat===1,answer=beat===2
    const first=wide?ease(t,.34,2.948):1
    const lookUp=wide?0:ask?ease(t,.284,1.59):1
    const phoneCut=step===4
    const nudge=ease(t,0,3.421)
    const over=wide&&t>=.874
    const calendar=beat===3&&(step===3||step===undefined&&t<1.516)
    const age=beat*3.5+t
    const flutter=wide?1-ease(t,.018,.351):0
    photo.position.set(-.412+.068*first+.025*lookUp,.666+.109*first+.151*lookUp+.003*cos(age*2.37)+flutter*.071,.461-.009*first+.006*flutter)
    photo.rotation.set(-.982+.321*first+.488*lookUp-.116*flutter,PI+.087*first-.221*lookUp,.097-.138*first+.035*sin(age*.78)+.18*flutter,'YXZ')
    phone.visible=phoneCut
    if(phoneCut){
      photo.position.set(-.358,.541,.858)
      photo.rotation.set(-PI/2,PI+.043,-.035,'YXZ')
      phone.position.set(-.274,.894+.007*sin(age*2.14),.447)
      phone.rotation.set(-.851+.339*nudge,PI-.019,.056,'YXZ')
    }
    const resolve=beat===3&&!calendar?ease(t,1.21,3.362):0
    thumbs.visible=phoneCut&&t<1.361
    son.handL.visible=son.handR.visible=!thumbs.visible
    son.head.visible=!over&&!thumbs.visible
    const hands=phoneCut?{
      left:local(son,phone,.063,-.051,-.014),
      right:local(son,phone,-.063,-.051,-.014)
    }:{
      left:local(son,photo,.164,-.072,-.004),right:local(son,photo,-.164,-.072,-.004)
    }
    son.animate(age,{sit:true,pitch:phoneCut?.376-.422*resolve:.529-.527*lookUp,
      yaw:phoneCut?.024+.359*resolve:.05+.622*lookUp-.556*resolve,
      smile:.277+.21*first-.315*lookUp+.531*resolve,
      talk:ask?.89*(1-ease(t,1.531,2.6)):0,...hands})
    const react=answer?ease(t,.154,1.63):beat===3?1:0
    dad.animate(age+.813,{sit:true,pitch:.149+.08*first-.216*react+.076*sin(react*PI),
      yaw:-.219-.369*lookUp,smile:.247+.642*react,
      talk:answer?.773*(1-ease(t,2.3,2.941)):0,
      left:restL,right:interpolate(restR,[.065,.958,.18],sin(react*PI))})
    look(son,phoneCut?.47+.34*resolve:.41+.459*lookUp,.132+.437*(phoneCut?resolve:lookUp))
    look(dad,.107,.209+.418*react)
    dad.head.rotation.z+=.064*react
    const mobile=aspect<.91
    if(over){
      const move=ease(t,.874,3.4)
      view(camera,aspect,[-.188-.113*move,1.315-.108*move,.285-.06*move],
        [-.274-.054*move,.642+.11*move,.583-.076*move],mobile?53:50,.758-.221*move,.119)
    }else if(calendar){
      view(camera,aspect,[.251+.099*nudge,1.042-.04*nudge,.28],[.349,.644,.867],38,.472,.092)
    }else if(phoneCut&&t<1.361){
      view(camera,aspect,[-.237-.012*nudge,1.236,.216],[-.274,.891,.444],45,.293,.072)
    }else if(wide){
      view(camera,aspect,[-.16+.11*nudge,1.438,3.164-.463*nudge],[0,.927,.185],37,1.81,.082)
    }else if(ask){
      view(camera,aspect,[.204-.092*nudge,1.271,1.528-.117*nudge],[-.363,1.126,.112],39,.971,.057)
    }else if(answer){
      view(camera,aspect,[-.289+.136*nudge,1.293,1.424-.077*nudge],[.374,1.124,.05],36,.86,.064)
    }else{
      const decide=ease(t,1.358,3.451)
      view(camera,aspect,[.083+.117*decide,1.276,1.924-.281*decide],[-.366,1.129,.087],36,.884,.067)
    }
  }

  function homecoming(beat,t,camera,aspect,step){
    const ache=beat===4,pass=beat===5
    const u=ache?0:pass?t:3.5
    const present=ease(u,.089,1.651)
    const receive=ease(u,.737,1.744)
    const release=ease(u,1.993,2.738)
    const pull=ease(u,2.16,3.432)
    const recall=step===8,confide=step===9
    const comfort=step===7?0:confide?1:beat===6?ease(t,.447,2.347):0
    const age=((step??beat)-4)*3.5+t
    const motion=ache?1-ease(t,2.73,3.49):1-ease(u,0,.61)
    const rub=motion*sin(3.82*age)
    wrap.position.set(.301-.268*present-.317*pull,.696+.212*present-.042*pull+.003*cos(age*2.1),
      .337+.023*present-.054*pull)
    wrap.rotation.set(-.214-.106*pull,-.41+.41*present+.306*pull,-.34+.311*present+.224*pull)
    const rightHand=[-.073,.894,.386]
    const soothe=[-.022+.018*rub,.833+.026*rub,.358+.012*motion*cos(3.82*age)]
    const handR=interpolate(rightHand,local(son,wrap,-.074+.148*pull,-.014-.061*pull-.052*sin(pull*PI),.009),receive)
    const handL=interpolate(soothe,[-.19,.662,.293],receive)
    const rise=recall||confide?1:beat===6?ease(t,.16,2.051):0
    son.animate(age+.408,{sit:true,yaw:.047+.324*present+.267*rise,
      pitch:.401+.067*rub-.136*present+.094*pull-.383*rise+.063*(confide?sin(PI*ease(t,.163,2.367)):0),
      smile:.043+.14*present+.308*rise+.237*comfort,
      talk:beat===6&&!recall?.59*(1-ease(t,2.04,3.029)):0,
      left:interpolate(handL,local(son,wrap,-.079,-.063,.008),pull),right:handR})
    son.handL.children[0].rotateY((1-receive)*1.09)
    son.head.rotation.z-=.059*rise
    const grip=local(dad,wrap,.067,-.018,.013)
    const lower=interpolate(grip,restL,release)
    const shoulder=local(dad,son.root,.212,.997,.062)
    dad.animate(age+.974,{sit:true,smile:.19+.201*present+.421*comfort,
      pitch:.252-.211*present+.152*sin(PI*pull)-.038*comfort,yaw:-.382-.179*present-.077*comfort,
      talk:pass||recall?.711*(1-ease(t,2.517,3.257)):0,
      left:interpolate(lower,shoulder,comfort),
      right:interpolate(local(dad,wrap,.009,-.071,-.012),restR,ease(u,.245,1.183))})
    dad.head.rotation.z+=.075*comfort
    look(son,.433+.424*rise,.078+.533*rise)
    look(dad,.132,.158+.36*present+.057*comfort)
    const push=ease(t,0,3.481)
    if(ache){
      view(camera,aspect,[.099-.123*push,1.218,1.693-.132*push],[-.302,1.084,.189],39,.889,.067)
    }else if(pass){
      view(camera,aspect,[-.143+.201*push,1.245,2.218-.191*push],[.064-.087*push,1.036,.143],36,1.493,.075)
    }else if(step===7){
      view(camera,aspect,[.29-.18*push,1.294,1.572+.105*push],[-.315,1.069,.145],36,.884,.067)
    }else if(recall){
      view(camera,aspect,[-.208+.071*push,1.284,1.974-.168*push],[.164,1.093,.097],37,1.095,.063)
    }else{
      view(camera,aspect,[-.235+.179*push,1.249,2.69-.424*push],[0,1.021,.083],36,1.547,.092)
    }
  }

  return ({t,aspect,camera,beat,step})=>{
    const morning=beat>=4
    son.head.visible=son.handL.visible=son.handR.visible=true
    photo.visible=!morning
    wrap.visible=morning
    planner.visible=book.visible=!morning
    phone.visible=false
    son.root.position.set(-.434,0,0)
    dad.root.position.set(.434,0,.021)
    son.root.rotation.y=.416
    dad.root.rotation.y=-.512
    room(t,morning)
    if(morning)homecoming(beat,t,camera,aspect,step)
    else firstNight(beat,t,camera,aspect,step)
  }
}

