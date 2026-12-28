import * as T from './vendor/three.module.js'
import {makeServer,makeSenior,makeCook,makeLead} from './cast.js'
import {makeGuest,makeBarista} from './barista.js'
import {makeFather} from './father.js'
import {sculpt} from './minjae.js'
import {at,mesh,group,box,plane,decal,words,view,ease} from './kit.js'

export {makeServer,makeSenior}
const {PI,sin,cos}=Math,tau=2*PI
const vec=(...p)=>new T.Vector3(...p)
const cream='#fff0ce',dark='#253541',teal='#12615b',wood='#985332',oak='#c78750'
const red='#bd5032',saffron='#f7b147',pale='#f1c485',silver='#b9cccb'
const top=.749

// 창밖·가구·도구는 크기와 색을 인스턴스에 기록하고 움직이는 소품만 따로 둔다.
const shape=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,14),
  new T.SphereGeometry(1,11,7),new T.IcosahedronGeometry(1)]
const solid=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
function stage(parent){
  const rows=new Map(),base=new T.Matrix4(),angle=new T.Euler(),scale=vec()
  function place(x=0,y=0,z=0,yaw=0){base.makeRotationY(yaw).setPosition(x,y,z)}
  function add(id,color,x,y,z,w,h,l,rx=0,ry=0,rz=0){
    if(!rows.has(id))rows.set(id,[])
    const transform=new T.Matrix4().makeRotationFromEuler(angle.set(rx,ry,rz))
    transform.scale(scale.set(w,h,l)).setPosition(x,y,z)
    rows.get(id).push([transform.premultiply(base),color])
  }
  function flush(){
    const color=new T.Color()
    for(const [id,list] of rows){
      const mesh=new T.InstancedMesh(shape[id%4],id>3?lit:solid,list.length)
      list.forEach(([m,c],i)=>{
        mesh.setMatrixAt(i,m)
        mesh.setColorAt(i,color.set(c))
      })
      mesh.receiveShadow=id<4
      parent.add(mesh)
    }
    rows.clear()
  }
  return {place,flush,block:(...v)=>add(0,...v),light:(...v)=>add(4,...v),
    tube:(c,x,y,z,r,h,rx=0,rz=0)=>add(1,c,x,y,z,r,h,r,rx,0,rz),
    ball:(...v)=>add(2,...v),shine:(...v)=>add(6,...v),hill:(...v)=>add(3,...v)}
}

function sign(parent,text,c,x,y,z,w,h,fg=cream){
  const m=decal((g,width,height)=>{
    g.fillStyle=c;g.fillRect(0,0,width,height)
    g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(9,9,width-18,height-18)
    words(g,text,width*.5,height*.52,height*.607,fg,width*.863)
  },768,Math.round(768*h/w))
  return plane(parent,m,x,y,z,w,h)
}
function planter(s,x,y,z,scale=1){
  const {tube,ball}=s
  tube('#a65237',x,y+.126*scale,z,.179*scale,.252*scale)
  tube('#d4784f',x,y+.237*scale,z,.199*scale,.056*scale)
  tube('#623630',x,y+.263*scale,z,.173*scale,.017*scale)
  for(let i=0;i<14;i++){
    const a=i*2.4,h=.513+.092*sin(i*3.722)
    const X=x+.119*sin(a)*scale,Z=z+.105*cos(a)*scale
    ball(i%3?'#487a4d':'#8fa743',X,y+.343*scale,Z,.055*scale,.171*scale,.047*scale,.27*cos(a),a,-.526*sin(a))
    if(i%2){
      ball(i%3?'#ffaf44':'#f6e6b3',X,y+h*scale,Z,.055*scale,.053*scale,.057*scale)
      ball('#d36538',X,y+(h+.013)*scale,Z+.043*scale,.026*scale,.024*scale,.026*scale)
    }
  }
}
function pendant(s,x,z){
  const {tube,shine}=s
  tube(dark,x,2.703,z,.009,1.11)
  tube(wood,x,2.238,z,.055,.158)
  tube(red,x,2.146,z,.164,.106)
  tube('#d56c36',x,2.096,z,.205,.061)
  tube('#f6b760',x,2.063,z,.212,.017)
  shine('#fff7bc',x,2.052,z,.155,.048,.155)
}

function skies(scene){
  const day={value:0},time={value:0}
  const dome=mesh(scene,new T.SphereGeometry(74,32,24),new T.ShaderMaterial({
    uniforms:{day,time},depthWrite:false,side:T.BackSide,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform float day,time;
      void main(){
        vec3 d=normalize(ray);
        vec3 sky=mix(vec3(1.,.724,.38),vec3(.945,.313,.285),smoothstep(-.12,.2,d.y));
        sky=mix(sky,vec3(.165,.222,.506),smoothstep(.137,.54,d.y));
        vec3 morning=mix(vec3(.965,.889,.749),vec3(.228,.546,.951),smoothstep(-.09,.412,d.y));
        sky=mix(sky,morning,day);
        float r=length(d-normalize(vec3(.141,.135,-1.)));
        sky+=vec3(1.,.76,.37)*(.65*exp(-11.*r)+2.*(1.-smoothstep(.043,.045,r)));
        vec2 q=d.xy*vec2(5.,16.)+vec2(time*.003,0.);
        float cloud=sin(q.x+cos(q.y*3.1))+.42*sin(q.y*2.6+.76*q.x)+.19*cos(7.*q.x-q.y);
        sky=mix(sky,vec3(1.,.914,.771),.49*smoothstep(1.07,1.251,cloud)*smoothstep(.055,.214,d.y));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }),0,0,0)
  dome.frustumCulled=false;dome.renderOrder=-4
  const s=stage(scene)
  for(let j=-17;j<18;j++){
    const h=1.19+.961*sin(3.92*j)+.62*cos(j*1.78),x=1.581*j
    s.block(j%2?'#a47578':'#60628c',x,h*.5-1.2,-18,1.518,h+2.42,1.29)
    s.block('#665476',x+.211,h+.19,-18,.69,.367,.74)
    for(let i=0;i<3;i++)s.light('#ffda91',x-.47+i*.464,h-.257,-17.338,.213,.219,.044)
    s.hill('#90618b',x*1.77,-4.37,-25,6.17,6.84+1.39*cos(j*1.09),5.778)
  }
  s.block('#6cabb9',0,-.341,-10,60,.126,14)
  for(let j=0;j<97;j++){
    const x=(j*7.117)%38-19,z=-5-(j*3.719)%11
    s.light(j%2?'#ffd5a0':'#a5ebd8',x,-.269,z,.204+.176*sin(j*1.32),.01,.067)
  }
  for(let i=-2;i<=2;i++){
    const x=i*9.21-2.41
    s.block('#834c54',x,.43,-11.26,.213,3.832,.456)
    for(let j=1;j<=11;j++){
      const a=PI*j/12
      s.block('#f0bb77',x+j*.767,.911-.54*sin(a),-11.262,.037,1.12-1.03*sin(a),.038)
    }
  }
  s.block('#974d4b',0,.354,-11.26,53,.179,.715)
  s.flush()
  scene.fog=new T.Fog('#ffcd93',8.4,35)
  const hemi=new T.HemisphereLight('#fff0ce','#e4bfa7',1.654)
  const key=at(scene,new T.DirectionalLight('#fff1d4',1.82),-3.257,3.95,3.462)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:17})
  key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0003;key.shadow.normalBias=.006
  const rim=at(scene,new T.DirectionalLight('#ffd999',1.991),2,3,-4.2)
  at(scene,new T.DirectionalLight('#ffdcd4',.63),3.404,1.142,2.16)
  scene.add(hemi)
  return (t,beat)=>{
    const morning=beat!==0&&beat<4
    day.value=morning?1:0
    time.value=t
    scene.fog.color.set(morning?'#c0d9e3':'#ffd2a4')
    key.color.set(morning?'#ffecd0':'#ffdfbb')
    hemi.intensity=morning?1.771:1.531
    rim.color.set(morning?'#bde0ff':'#ffba76')
  }
}

function street(scene){
  const root=group(scene),s=stage(root)
  const {block,light,ball,tube}=s
  block('#947e8a',0,-.107,0,36,.174,7)
  for(let i=-24;i<=23;i++){
    block('#dd9866',i*.49,-.038,.055,.486,.074,2.622)
    block('#c7895d',i*.49,-.038,2.216,.483,.074,1.66)
    block('#e3d6c2',i*.49,-.021,-1.311,.488,.16,.153)
  }
  for(let i=-13;i<20;i++){
    block('#855050',i*.993,.402,-4.061,.069,.914,.069)
  }
  for(const y of [.28,.709])block('#a95f4d',0,y,-4.061,30,.075,.069)
  // 4탄의 첫차 정류장과 녹색 버스.
  block('#195450',-2.572,1.043,-2.353,3.716,2.143,1.774)
  block('#fcdf99',-2.562,1.296,-1.444,3.748,1.328,.084)
  for(let i=0;i<4;i++){
    block('#374557',-1.145-i*.916,1.414,-1.383,.826,.893,.083)
    block('#617780',-1.145-i*.916,1.733,-1.337,.783,.089,.025)
  }
  block('#104745',-2.572,2.139,-2.349,3.766,.218,1.823)
  block('#0f3740',-2.572,.417,-1.374,3.762,.318,.081)
  for(const x of [-1.468,-3.86]){
    tube('#2a2636',x,.263,-1.341,.362,.177,PI/2)
    tube(silver,x,.263,-1.233,.215,.063,PI/2)
  }
  sign(root,'06   강변 산책로','#133942',-1.586,1.89,-1.311,1.42,.24)
  tube(dark,.942,1.017,-.899,.038,2.063)
  block(teal,.942,1.453,-.877,.539,.757,.094)
  sign(root,'강변 산책로',teal,.942,1.688,-.814,.505,.207)
  sign(root,'첫차 05:40',cream,.942,1.456,-.811,.497,.182,teal)
  for(let i=0;i<3;i++)block(i%2?saffron:cream,.942,1.282-i*.063,-.815,.361,.028,.011)
  block(saffron,.942,1.948,-.877,.693,.081,.239)
  for(const x of [1.353,-1.117])planter(s,x,.03,-.721,.886)
  block('#95533c',.564,.386,-.596,1.076,.082,.484)
  for(const x of [.186,.917])block(dark,x,.198,-.58,.061,.382,.38)
  // 국숫집의 전면과 걸개 메뉴
  const cx=4.706
  block('#e8a466',cx,2.627,-2.844,5.466,5.333,2.846)
  block(wood,cx,3.452,-1.276,5.68,.148,.456)
  block(teal,cx,5.27,-1.276,5.72,.197,.573)
  for(let k=-1;k<=1;k++){
    const x=cx+1.73*k
    block(wood,x,4.364,-1.391,1.323,1.251,.187)
    light('#d0e2db',x,4.399,-1.279,1.174,1.084,.072)
    block(oak,x,4.43,-1.221,.052,1.128,.071)
    for(const j of [-1,1])block(cream,x+.493*j,4.387,-1.236,.143,1.081,.043)
    block(wood,x,3.852,-1.192,1.444,.089,.343)
    for(let j=-4;j<5;j++)ball(j%2?'#709341':'#4a7948',x+.078*j,3.964,-1.088,.075,.162,.052,0,0,.34*sin(j))
    block(red,x,3.887,-1.083,.824,.145,.199)
  }
  for(const u of [-1.758,1.758]){
    block(wood,cx+u,1.268,-1.401,1.672,2.358,.123)
    light('#ffcf8e',cx+u,1.456,-1.311,1.515,1.656,.068)
    for(let j=-4;j<=4;j++)block(oak,cx+u+.174*j,.332,-1.337,.153,.557,.031)
    block(wood,cx+u,1.432,-1.258,.052,1.774,.065)
    for(const h of [1.286,1.981])block(wood,cx+u,h,-1.258,1.539,.036,.055)
    for(let j=-1;j<=1;j++){
      const menu=['잔치국수','비빔국수','손만두'][j+1]
      const x=cx+u+.383*j
      tube(wood,x,2.061,-1.157,.011,.532)
      const flag=plane(root,decal((g,w,h)=>{
        g.fillStyle=cream;g.fillRect(0,0,w,h)
        g.fillStyle=red;g.fillRect(0,0,w,19);g.fillRect(0,h-21,w,21)
        Array.from(menu).forEach((c,i)=>words(g,c,w/2,h*(i+1)/(menu.length+1),97,wood))
      },168,563),x,1.762,-1.127,.181,.568)
      flag.rotation.z=.041*sin(x*2)
    }
    block(wood,cx+u,.65,-1.219,1.716,.074,.232)
    for(let j=-2;j<=2;j++){
      tube(j%2?teal:red,cx+u+j*.254,.821,-1.18,.087,.264)
      tube(cream,cx+u+j*.254,.971,-1.18,.097,.066)
    }
    planter(s,cx+u,0,-.868)
  }
  block(wood,cx,1.307,-1.358,1.712,2.648,.188)
  block('#527680',cx,1.274,-1.249,1.507,2.321,.069)
  for(let j=-4;j<=4;j++)block(oak,cx+j*.166,.319,-1.203,.154,.438,.073)
  for(let j=-1;j<=1;j++)block(wood,cx+j*.478,.747,-1.204,.024,.492,.032)
  for(const y of [.536,.975,2.153])block(wood,cx,y,-1.194,1.521,.035,.042)
  for(const x of [-.608,.608])block(wood,cx+x,1.613,-1.208,.036,1.789,.021)
  for(const y of [.832,1.367])block(wood,cx+.639,y,-1.145,.093,.069,.178)
  block(pale,cx+.639,1.094,-1.054,.067,.619,.083)
  block(teal,cx,2.939,-1.307,4.559,.752,.281)
  sign(root,'한 상의 온도',teal,cx,2.939,-1.157,4.177,.654)
  for(let j=-7;j<=7;j++){
    const c=j%2?red:cream
    block(c,cx+.344*j,2.579,-1.107,.343,.062,.764,.231)
    block(c,cx+.344*j,2.376,-.727,.344,.237,.061)
    ball(c,cx+.344*j,2.249,-.727,.172,.081,.033)
  }
  const notice=group(root,cx,1.561,-1.199)
  notice.rotation.z=.042
  box(notice,'#f6dbab',0,0,0,.661,.756,.009)
  plane(notice,decal((g,w,h)=>{
    g.fillStyle='#fff5d8';g.fillRect(0,0,w,h)
    g.lineWidth=8;g.strokeStyle='#d6774d';g.setLineDash([21,12]);g.strokeRect(22,22,w-44,h-44)
    words(g,'한 상의 온도',w/2,127,54,teal)
    words(g,'점심 홀 보조',w/2,304,96,'#59392f',551)
    words(g,'구함',w/2,465,142,red)
    g.fillStyle='#ffb65e';g.fillRect(177,563,305,9)
    words(g,'안에서 만나요',w/2,656,45,teal)
  },664,756),0,0,.007,.66,.753)
  for(const x of [-.242,.244])box(notice,'#f5c174',x,.362,.012,.159,.061,.004).rotation.z=x*.441
  s.flush()
  return root
}

function staffPrint(g,w,h,current=false){
  const paper=current?'#fff5d9':'#edd1a1',brown='#50362d'
  const disc=(x,y,r,c,ry=r)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.fill()
  }
  const rect=(x,y,w,h,c,r=0)=>{
    g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  const arc=(x,y,r,a,b,c,line=5)=>{
    g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=line;g.stroke()
  }
  g.lineCap='round'
  rect(0,0,w,h,paper)
  rect(23,22,w-46,h-106,'#8d4e37')
  for(let j=0;j<6;j++){
    rect(36+j*119,95,109,277,'#f7bc77')
    rect(36+j*119,234,109,8,'#c2794d')
  }
  for(let j=0;j<12;j++){
    const c=j%2?cream:'#c5623d'
    rect(24+j*60,24,60,87,c)
    disc(54+j*60,104,30,c,18)
  }
  rect(156,33,w-312,73,'#b88247',5)
  rect(161,38,w-322,63,'#42645c',5)
  words(g,'한 상의 온도',w/2,72,47,cream)
  for(const x of [76,691]){
    rect(x-31,317,62,76,'#ae4934',6)
    for(let i=0;i<8;i++)disc(x+28*cos(i*2.4),288+34*sin(i*2.4),14,i%3?'#598247':'#8ea24f',31)
    for(let i=0;i<5;i++)disc(x+23*cos(i*2.4),271+24*sin(i*2.4),13,i%2?'#ec8d38':'#fff0b1')
  }
  g.save()
  g.beginPath();g.rect(23,22,w-46,h-106);g.clip()
  for(let j=0;j<3;j++){
    const chef=j===(current?2:1),hero=current&&j===1
    const shirt=hero?red:chef?'#477367':j===0?'#394761':'#a4473f'
    const hair=hero?'#3f2523':chef?'#443831':j===0?'#7c4431':'#402f2b'
    const skin=chef?'#d99967':'#eda876'
    g.save();g.translate(188+j*196,247+j%2*11)
    g.rotate((j-1)*.064)
    if(!chef)disc(20,-64,32,hair)
    rect(-89,59,178,142,cream,43)
    rect(-62,88,124,102,shirt,8)
    for(const k of [-1,1])rect(k*42-8,60,16,68,shirt)
    rect(-24,44,48,41,skin,13)
    if(hero)rect(-40,66,80,20,red,13)
    disc(0,-2,73,hair)
    for(const k of [-1,1])disc(k*61,15,12,skin,16)
    disc(0,9,62,skin,61)
    disc(0,5,60,'#f2b887',58)
    for(let i=0;i<6;i++)disc(-49+i*20,-28+6*sin(5*i),16,hair,23)
    if(chef){
      rect(-68,-95,136,54,cream,11)
      rect(-66,-56,132,11,teal)
    }else{
      arc(0,2,68,3.77,5.74,j===0?'#f4a43b':red,11)
      disc(53,-41,13,j===0?'#ed9130':red)
    }
    for(const k of [-1,1]){
      disc(39*k,29,12,'#ea8668',6)
      arc(22*k,13,11,4.05,5.43,hair,3)
      if(j===0)arc(22*k,24,8,3.55,5.92,brown,5)
      else{disc(22*k,20,5,brown,7);disc(22*k+2,18,1.8,cream)}
    }
    arc(0,32,17,.23,PI-.21,'#8a483a',4)
    rect(10,98,39,17,paper,3)
    disc(23,106,4,shirt)
    disc(0,139,27,cream,11)
    rect(-19,141,38,7,cream)
    for(let i=-1;i<=1;i++)rect(8*i,119,3,11,paper,2)
    if(j===0){
      disc(-85,87,22,skin)
      for(let i=-1;i<=1;i++)rect(-94+11*i,51+6*i*i,9,38,skin,5)
    }else for(const k of [-1,1])disc(k*62,152,22,skin,13)
    g.restore()
  }
  g.restore()
  if(!current){
    rect(23,22,w-46,h-106,'#fff2b024')
    for(let i=0;i<4351;i++){
      const x=(i*191.39)%w,y=(i*57.41+i*i*.013)%h
      rect(x,y,.9+1.2*sin(i)**2,1.2,i%3?'#fff6d02a':'#562b1e1e')
    }
    g.strokeStyle='#fff7cb81';g.lineWidth=4
    g.beginPath();g.moveTo(32,381);g.lineTo(117,511);g.moveTo(615,29);g.lineTo(737,123);g.stroke()
  }
  words(g,current?'함께 앉은 날':'문을 처음 연 날',w/2,h-43,43,'#744632')
}
function placeSetting(s,x,z,pair,cleared){
  const {tube,ball,block}=s,side=pair&&x<0?-1:1
  const cupX=x+(pair?side*.193:-.211),cupZ=z+(pair?.147:-.133)
  const u=x+(pair?side*.298:.213)
  s.place(u,0,z,cleared?.19*sin(5*x+1):0)
  block(teal,side*.016,.009,.06,.083,.017,.027)
  for(let j=0;j<2;j++){
    const a=side*.016*j
    tube('#925535',a,.022,0,.0054,.264,PI/2)
    tube('#e9b058',a,.022,-.091,.0059,.012,PI/2)
  }
  tube(silver,side*.045,.022,-.034,.007,.198,PI/2)
  ball(silver,side*.045,.02,.095,.023,.008,.049)
  s.place()
  tube('#b5c7cc',cupX,.053,cupZ,.039,.103)
  tube('#eff1e1',cupX,.11,cupZ,.04,.012)
  tube('#6f899b',cupX,.118,cupZ,.033,.004)
}
function hall(scene){
  const root=group(scene),s=stage(root)
  const {block,light,tube,ball}=s
  const paint='#f3c58a'
  for(let i=0;i<28;i++)block(i%2?'#cb8c59':'#ca8659',0,-.024,-1.73+.269*i,12,.045,.265)
  block(wood,0,.379,-1.846,9.72,.767,.21)
  block(pale,0,.793,-1.757,9.704,.067,.301)
  block(paint,2.741,1.997,-1.862,5.45,2.452,.155)
  block(paint,-3.916,2.006,-1.862,1.87,2.452,.155)
  for(let x=.147;x<4.98;x+=.312)block('#e9b57d',x,1.936,-1.772,.011,2.282,.027)
  for(const y of [.929,2.384,2.938])block(wood,0,y,-1.726,9.85,.047,.116)
  for(const side of [-1,1]){
    block(paint,side*3.98,1.54,.36,.138,3.13,4.56)
    block(wood,side*3.89,.431,.36,.08,.857,4.56)
    for(let j=0;j<5;j++)block(wood,side*3.54,1.822,j*.72-1.53,.107,3.76,.125)
    block('#dea066',side*2.179,.394,-1.214,1.85,.701,.776)
    block('#8b4c2c',side*2.179,.77,-1.214,2,.104,.821)
    planter(s,side*1.552,.842,-1.27,1.11)
    pendant(s,side*1.631,-.904)
  }
  for(const x of [-2.866,-1.248,-.074]){
    block(wood,x,1.648,-1.729,.065,1.638,.098)
    block(oak,x,1.648,-1.665,.032,1.636,.024)
  }
  block(paint,-1.466,2.831,-1.817,3.233,.631,.116)
  block(wood,-1.418,2.836,-1.664,3.093,.083,.115)
  block('#205048',-1.466,2.506,-1.51,2.914,.253,.248)
  for(let j=0;j<9;j++){
    const x=-2.754+j*.319
    block(j%2?red:'#cc6040',x,2.256,-1.451,.312,.404,.057)
    block(cream,x,2.071,-1.421,.296,.011,.007)
  }
  block(oak,-.643,.926,-1.576,.54,.204,.31)
  for(let j=0;j<9;j++)ball(j%2?'#799d49':'#46904d',-.84+.051*j,1.058,-1.585,.038,.086,.042,0,0,.37*sin(j))
  block(wood,.647,1.545,-1.701,1.043,.787,.12)
  block('#e9ba75',.647,1.545,-1.636,.967,.711,.022)
  const memory=plane(root,decal(staffPrint,768,528),.647,1.545,-1.62,.901,.637)
  const artwork=plane(root,decal((g,w,h)=>{
    g.fillStyle='#224e4a';g.fillRect(0,0,w,h)
    g.strokeStyle='#eab465';g.lineWidth=7;g.strokeRect(19,18,w-38,h-36)
    words(g,'한 상의 온도',w/2,135,96,cream)
    g.fillStyle='#ffcc75'
    g.beginPath();g.arc(w/2,291,135,0,PI);g.fill();g.fillRect(312,424,145,18)
    g.strokeStyle=cream;g.lineWidth=12
    for(let x=336;x<=432;x+=48){
      g.beginPath();g.moveTo(x,258);g.bezierCurveTo(x-21,231,x+14,216,x,185);g.stroke()
    }
  },768,528),.647,1.545,-1.619,.901,.637)
  for(let j=0;j<3;j++){
    const x=1.61+j*.423
    block(wood,x,1.766,-1.675,.392,1.062,.107)
    sign(root,['국수','만두','비빔'][j],teal,x,1.76,-1.612,.361,.202)
    for(let k=0;k<5;k++){
      tube(k%2?cream:'#faf3dc',x,.858+k*.036,-1.12,.153,.028)
      tube(teal,x,.872+k*.036,-1.12,.126,.019)
    }
  }
  for(let j=0;j<5;j++){
    const x=-2.43+.145*j
    tube(j%2?teal:red,x,.967,-1.182,.061,.234)
    tube(cream,x,1.091,-1.182,.064,.024)
  }
  for(let j=0;j<9;j++)block('#945f47',j*.831-3.32,2.962,.242,.135,.164,4.186)
  block(cream,0,3.124,.486,8.3,.119,5)
  light('#ffdec8',0,2.868,-1.682,6.908,.065,.133)
  s.flush()

  const table=group(root,0,0,.667),base=stage(table)
  base.block('#905139',0,top-.081,0,1.955,.143,.755)
  for(let j=0;j<5;j++)base.block(j%2?'#d39459':'#dfa568',0,top-.011,.154*j-.308,1.987,.021,.153)
  for(const a of [-1,1])for(const b of [-1,1])base.block(wood,.88*a,.342,.3*b,.082,.684,.082)
  base.flush()
  // 해 질 무렵 창틀이 비치는 빈 식탁.
  const reflection=decal((g,w,h)=>{
    const bright=g.createLinearGradient(0,0,w,h)
    bright.addColorStop(0,'#fff7da');bright.addColorStop(1,'#ffb65566')
    g.fillStyle=bright
    for(let j=-2;j<5;j++){
      const dx=j*.258*w
      g.beginPath()
      g.moveTo(dx,0);g.lineTo(dx+.228*w,0);g.lineTo(dx-.011*w,h);g.lineTo(dx-.239*w,h)
      g.fill()
    }
    g.clearRect(0,h*.196,w,h*.048)
  },1024,384)
  reflection.depthWrite=false;reflection.opacity=.29;reflection.alphaTest=.005
  plane(table,reflection,0,top+.0004,0,1.983,.747).rotation.x=-PI/2
  const single=group(root,0,top,0),shared=group(root,0,top,0),cleared=group(root,0,top,0)
  for(const set of [single,shared,cleared]){
    const inventory=stage(set),pair=set===single
    for(const x of pair?[-.356,.356]:[-.589,0,.589])placeSetting(inventory,x,.615,pair,set===cleared)
    inventory.flush()
  }
  const seats=Array.from({length:3},()=>{
    const chair=group(root)
    const legs=stage(chair)
    legs.block(wood,0,.401,0,.48,.075,.484)
    legs.block('#275854',0,.449,0,.453,.049,.47)
    for(const a of [-1,1]){
      legs.block(wood,a*.197,.493,-.217,.046,.975,.051)
      legs.block(wood,a*.194,.219,.199,.047,.411,.06)
    }
    for(let j=0;j<3;j++)legs.block(oak,0,.731+j*.084,-.222,.482,.07,.052)
    legs.flush()
    return chair
  })
  return {root,seats,update(beat){
    const trio=beat===6||beat===7
    reflection.opacity=beat===7?.271:beat>=4?.135:.046
    memory.visible=beat===2
    artwork.visible=!memory.visible
    table.visible=beat>=3&&beat!==8
    single.visible=table.visible&&!trio
    shared.visible=beat===6
    cleared.visible=beat===7
    for(let j=0;j<3;j++){
      const seat=seats[j]
      seat.visible=table.visible&&(trio||j!==2)
      seat.position.set(trio?(j-1)*.573:(j?1:-1)*.392,0,0)
    }
  }}
}
function servings(scene){
  const root=group(scene)
  const noodle=sculpt('멸치 육수에 담긴 잔치국수',({shell,sweep,oval})=>{
    shell('#185f5b',[[.001,.062,.062],[.012,.069,.069],[.017,.075,.075],[.048,.111,.111],[.109,.142,.142],[.124,.148,.148]],38)
    shell(cream,[[.119,.148,.148],[.131,.148,.148],[.133,.139,.139],[.11,.133,.133]],38)
    shell('#ffd08c',[[.111,.133,.133],[.114,.135,.135],[.114,.001,.001]],40)
    for(let n=0;n<11;n++){
      const path=[]
      for(let j=0;j<14;j++){
        const a=tau*j/13+.42*n
        const r=.048+.0046*n+.019*sin(3*a+n)
        path.push([r*sin(a),.116+.003*n/11+.003*sin(a*4+n),r*cos(a)])
      }
      sweep(n%2?'#fff1ba':'#ffe2a1',path,.0032,.0027,[0,1,0],false,24,5)
    }
    oval('#fff8d9',.058,.126,-.031,.044,.018,.032,.092)
    oval('#ffa829',.058,.14,-.028,.024,.011,.021)
    for(let j=0;j<19;j++){
      const a=j*2.38
      oval([teal,'#77a647','#21332f','#f29c39'][j%4],-.033+.047*cos(a),.124+.003*(j%3),.012+.046*sin(a),.022,.005,.004,a*.154,8,4)
    }
  })
  const empty=sculpt('남겨 둔 국수 그릇',({shell,oval})=>{
    shell(teal,[[.001,.062,.062],[.012,.069,.069],[.02,.075,.075],[.048,.111,.111],[.109,.142,.142],[.124,.148,.148]],38)
    shell(cream,[[.119,.148,.148],[.131,.148,.148],[.133,.139,.139],[.107,.13,.13],[.047,.098,.098],[.022,.051,.051],[.019,0,0]],38)
    oval('#e9a964',0,.028,0,.055,.003,.055)
    for(let i=0;i<5;i++)oval('#63914c',.043*sin(i*1.51),.033,.04*cos(i*1.51),.008,.002,.003,0,7,4)
  })
  const shadow=decal((g,w,h)=>{
    const glow=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
    glow.addColorStop(0,'#552317bc');glow.addColorStop(.42,'#72321b85');glow.addColorStop(1,'#833c1e00')
    g.fillStyle=glow;g.fillRect(0,0,w,h)
  },128,128)
  shadow.alphaTest=.004;shadow.depthWrite=false
  const bowls=Array.from({length:3},()=>{
    const bowl=group(root)
    bowl.add(noodle.clone(),empty.clone())
    plane(bowl,shadow,.02,0,-.012,.396,.311).rotation.x=-PI/2
    return bowl
  })
  const sauce=group(root)
  sauce.name='민재 몫 양념장'
  plane(sauce,shadow,.01,0,-.003,.207,.144).rotation.x=-PI/2
  sauce.add(sculpt('빨간 양념장 한 종지',({shell,oval})=>{
    shell(cream,[[.001,.034,.034],[.011,.052,.052],[.042,.073,.073],[.047,.065,.065],[.038,.06,.06],[.035,0,0]])
    oval('#9f2d20',0,.041,0,.059,.006,.057)
    for(let j=0;j<15;j++)oval(j%3?'#ffd781':'#4d8b54',.046*cos(2.9*j)*sin(5*j),.047,.04*sin(2.9*j),.003,.001,.002,0,6,4)
  }))
  const small=group(root,0,top,.894)
  for(const n of [9,2])small.add(sculpt('반찬 두 접시',({shell,oval})=>{
    for(const s of [-1,1]){
      shell(cream,[[.001,.076,.076,0,.132*s],[.038,.106,.106,0,.132*s],[.041,.09,.09,0,.132*s],[.023,0,0,0,.132*s]])
      if(n===2)oval(s<0?'#ea8952':'#ffdb5d',.132*s,.028,0,.062,.004,.062)
      for(let j=0;j<n;j++){
        const a=j*2.4
        oval(s<0?'#d04b2e':'#f8cf45',.132*s+.039*sin(a),.038+.009*sin(a*2),.027*cos(a),.035,.009,.022,.14*sin(a),9,5)
      }
    }
  }))
  const finishedSet=group(root,0,top,0)
  const extras=stage(finishedSet)
  for(const [i,x] of [-.614,0,.573].entries()){
    const z=[.578,.634,.619][i],r=[.041,.081,.061][i]
    extras.ball('#e9b36c',x,.037,z,r,.004,r)
    for(let j=0;j<3+i;j++){
      const a=j*2.44+i
      extras.ball(j%2?'#d46937':'#407841',x+r*.7*cos(a),.041,z+r*.7*sin(a),.015,.002,.006,0,a)
    }
    for(let j=0;j<2;j++)extras.ball('#e3ab67',x-.111+.013*j,.071,z-.032*j,.009,.015,.011)
  }
  extras.place(-.7,0,.895,-.218)
  extras.block('#fff3d4',0,.004,0,.19,.007,.11)
  for(let j=0;j<4;j++)extras.block(j%2?'#f8e1ad':'#fff4cd',-.074+.036*j,.018,.005,.06,.009,.123,0,0,j%2?-.517:.538)
  extras.place(.749,0,.914,.153)
  extras.tube(teal,0,.064,0,.055,.128)
  extras.tube('#215857',0,.141,0,.033,.04)
  extras.tube(pale,0,.162,0,.036,.012)
  for(let j=-1;j<=1;j++){
    const x=j*.071,y=.378-.052*Math.abs(j)
    extras.tube('#488258',x*.51,.248,0,.004,.231-.041*Math.abs(j),0,-j*.363)
    extras.ball('#78944c',x*.9,.253,0,.049,.012,.011,0,0,j*.632)
    for(let k=0;k<7;k++){
      const a=tau*k/7
      extras.ball(j?'#fff4d0':'#ffa72f',x+.023*cos(a),y+.02*sin(a),.01*sin(a),.015,.018,.014,0,0,a)
    }
    extras.ball('#c85a29',x,y,.017,.016,.016,.016)
  }
  extras.flush()
  for(const x of [-.132,.132])plane(root,shadow,x+.012,top+.002,.886,.273,.215).rotation.x=-PI/2
  const napkin=box(root,cream,.634,top+.003,.914,.18,.004,.121)
  napkin.rotation.y=-.157
  const steam=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({
    color:'#fff8db',transparent:true,depthWrite:false,opacity:.101
  }),24)
  steam.frustumCulled=false;root.add(steam)
  const model=new T.Matrix4(),size=vec()
  return {root,bowls,sauce,update(beat,t){
    const trio=beat===6||beat===7,finished=beat===7
    root.visible=beat>=3&&beat<=7
    small.children[0].visible=napkin.visible=!finished
    small.children[1].visible=finishedSet.visible=finished
    for(const [j,bowl] of bowls.entries()){
      bowl.visible=trio||j<2
      bowl.children[0].visible=!finished
      bowl.children[1].visible=finished
      bowl.position.set(trio?(j-1)*.573:(j?1:-1)*.368,top+.002,.578)
    }
    if(beat===4){
      const p=ease(t,.293,2.218)
      bowls[0].position.set(.031-.337*p,top+.003,.449+.019*p)
      bowls[1].position.x=.447
    }
    sauce.visible=beat===3||trio
    sauce.position.set(beat===3?-.093:-.354,top+.002,beat===3?.487:.872)
    if(beat===7)seatsRemain()
    steam.visible=!finished
    if(finished||!root.visible)return
    for(let i=0;i<steam.count;i++){
      const j=trio?i%3:i%2,p=bowls[j].position
      const f=(i*.219+t*.52)%1
      model.makeRotationZ(.261*sin(i+t)).scale(size.set(.017+.016*f,.033+.009*sin(i+t),.018+.014*f))
      model.setPosition(p.x+.033*sin(i*3.65+t*2.41),p.y+.147+.192*f,p.z+.032*cos(i))
      steam.setMatrixAt(i,model)
    }
    steam.instanceMatrix.needsUpdate=true
  }}
  function seatsRemain(){
    bowls[0].position.x-=.041;bowls[1].position.z+=.056;bowls[2].position.z+=.041
  }
}

function printMaterial(people){
  if(people)return decal((g,w,h)=>staffPrint(g,w,h,true),768,528)
  return decal((g,w,h)=>{
    const bg=g.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,'#ffd789');bg.addColorStop(1,'#a65035')
    g.fillStyle=bg;g.fillRect(0,0,w,h)
    for(let i=0;i<5;i++){
      g.strokeStyle='#e2a96a';g.lineWidth=6;g.beginPath();g.moveTo(0,93*i);g.lineTo(w,93*i);g.stroke()
    }
    for(let i=0;i<3;i++){
      const x=135+i*237,y=i===1?157:217
      for(const [j,r] of [89,78,57].entries()){
        g.fillStyle=[teal,cream,'#efc388'][j]
        g.beginPath();g.ellipse(x,y,r,r*.77,0,0,tau);g.fill()
      }
      for(const u of [0,10]){
        g.beginPath();g.moveTo(x+86+u,y-38);g.lineTo(x+107+u,y+108);g.strokeStyle='#58372f';g.lineWidth=7;g.stroke()
      }
    }
    g.fillStyle=cream;g.fillRect(0,408,w,120)
    words(g,'수저가 놓인 자리',384,468,52,teal)
  },768,528)
}
function prints(scene){
  const bus=new T.TextureLoader().load('art/bus.jpg')
  bus.colorSpace=T.SRGBColorSpace;bus.anisotropy=4
  const portrait=group(scene)
  box(portrait,cream,0,0,0,.315,.277,.003)
  plane(portrait,new T.MeshBasicMaterial({map:bus}),0,0,.002,.314,.276)
  const paper=group(scene)
  box(paper,cream,0,0,0,.382,.294,.004)
  const options=[printMaterial(false),printMaterial(true)],actual=new T.MeshBasicMaterial()
  const surface=plane(paper,options[1],0,.016,.003,.353,.232)
  const caption=plane(paper,decal((g,w,h)=>{
    g.fillStyle='#fff0d0';g.fillRect(0,0,w,h)
    words(g,'한 상의 온도',w/2,h*.5,41,teal)
  },512,68),0,-.121,.003,.278,.036)
  caption.name='인화지 아래 작은 서명'
  const card=group(scene)
  card.name='온빛 연회장 안내 카드'
  box(card,oak,0,0,0,.304,.19,.013)
  plane(card,decal((g,w,h)=>{
    g.fillStyle='#fff5de';g.fillRect(0,0,w,h)
    g.fillStyle='#6c3044';g.fillRect(0,0,w,120)
    words(g,'주말 연회부 모집',w/2,64,61,cream,w*.9)
    words(g,'홀 정리와 안내',w/2,222,55,'#205c59',w*.87)
    for(const [i,c] of [teal,'#bb5c66','#ceb16c'].entries()){
      g.fillStyle=c;g.fillRect(w*.22+i*136,286,106,16)
    }
  },666,382),0,0,.009,.286,.171)
  let previous=null,previousPeople=true
  return {portrait,paper,card,show(picture,people){
    if(picture){
      if(!actual.map){
        actual.map=new T.CanvasTexture(picture)
        actual.map.colorSpace=T.SRGBColorSpace
        actual.map.anisotropy=4
      }
      if(previous!==picture||previousPeople!==people){
        actual.map.image=picture
        actual.map.needsUpdate=true
        previous=picture;previousPeople=people
      }
      surface.material=actual
    }else surface.material=options[Number(people)]
  }}
}
function filmCamera(scene){
  const root=group(scene)
  root.add(sculpt('서윤의 필름 카메라',({oval,panel,shell})=>{
    for(const [color,r,z] of [[dark,.079,.039],['#916441',.065,.058],['#154456',.059,.066],['#10293e',.042,.075]]){
      oval(color,-.013,0,z,r,r,.017,0,32,10)
    }
    oval('#96e3e8',-.031,.028,.089,.012,.012,.004)
    panel('#913c31',[[.081,.039,.042],[.121,.039,.042],[.121,.057,.042],[.081,.057,.042]])
    shell('#465463',[[.072,.024,.018,0,.094],[.091,.024,.018,0,.094],[.092,0,0,0,.094]])
  }))
  box(root,teal,0,0,0,.279,.149,.081)
  for(const y of [-.065,.066])box(root,silver,0,y,0,.283,.019,.084)
  box(root,dark,-.084,.092,0,.078,.036,.061)
  box(root,cream,-.084,.092,.032,.057,.021,.003)
  return root
}
function grip(actor,object,x,y,z,weight=1,rest=[.16,.657,.331]){
  return actor.root.worldToLocal(object.localToWorld(vec(x,y,z))).lerp(vec(...rest),1-weight).toArray()
}

export function makeFilm(scene){
  const sunlight=skies(scene),front=street(scene),room=hall(scene),food=servings(scene)
  const album=prints(scene),lens=filmCamera(scene)
  const team=new Map()
  const actors={
    server:makeServer,senior:makeSenior,cook:makeCook,son:()=>makeGuest(2),father:makeFather,
    driver:()=>makeGuest(0),off:()=>makeBarista('street'),studio:()=>makeGuest(3),
    lead:makeLead
  }
  function actor(id,x,z,yaw){
    if(!team.has(id)){
      const a=actors[id]()
      scene.add(a.root);team.set(id,a)
    }
    const person=team.get(id)
    person.root.visible=true
    person.root.position.set(x,0,z);person.root.rotation.y=yaw
    return person
  }
  function offerPhoto(t,camera,aspect,first){
    const left=actor(first?'driver':'server',-.429,0,.748)
    const right=actor(first?'off':'lead',.429,.018,-.791)
    const sheet=first?album.portrait:album.paper
    const pass=ease(t,.158,1.498),take=ease(t,2.208,3.556)
    const reach=ease(t,.611,1.561),release=ease(t,2.16,first?3.283:2.66)
    const dip=sin(PI*ease(t,2.733,3.926))
    sheet.position.set(.243*(1-pass)-.239*take,1.084+.114*pass-.058*take+.037*sin(PI*pass),.31+.026*pass+.008*sin(t*1.52))
    sheet.rotation.set(-.094,-.26+.268*pass+.26*take,.062-.054*pass-.066*take)
    const w=first?.161:.194,offer=1-pass
    const invite=first?0:ease(t,2.66,3.53),card=album.card
    card.visible=invite>0
    card.position.set(.427-.144*invite,.803+.333*invite,.362)
    card.rotation.set(-.084,-.146*invite,.113-.192*invite)
    left.animate(t+.183,{smile:.39+.546*pass,yaw:.179+.171*take,
      pitch:.098+.247*sin(pass*PI)+.051*take+(first?0:.213*dip),
      talk:first?ease(t,2.16,2.7)*(1-ease(t,3.514,4.1)):.62*dip,
      left:grip(left,sheet,-w+.011,-.041,.019,take,[-.234,.856,.159]),
      right:grip(left,sheet,-w+.009+(w+.054)*take,-.037-.093*take-.067*sin(PI*take),.014,reach,[.205,.824,.183])})
    right.animate(t+.512,{smile:.653+.34*pass,pitch:.096+(first?.075*pass+.242*dip:.039*take),yaw:-.192-.129*invite,
      talk:first?1-ease(t,1.69,2.158):.884*(1-ease(t,3.38,3.952)),
      left:invite?grip(right,card,-.139,-.032,.016,invite,[-.241,.802,.125]):
        grip(right,sheet,w-.011-(w+.054)*offer,-.037-.093*offer-.067*sin(PI*offer),.013,1-release,[-.241,.802,.125]),
      right:invite?grip(right,card,.141,-.044,.015,invite,[.221,.773,.148]):
        grip(right,sheet,w-.012,-.043,.012,offer,[.221,.773,.148])})
    const close=t>=1.41&&t<2.66
    if(close){
      const move=ease(t,1.41,2.66)
      view(camera,aspect,[.061,1.237,1.142-.096*move],[sheet.position.x,1.184,.339],36,first?.587:.652,.082)
    }else{
      const slide=ease(t,0,4.1)
      view(camera,aspect,[-.187+.301*slide,1.481,2.591-.173*slide],[0,1.313,.152],36,1.51,.079)
    }
  }
  function notice(t,camera,aspect){
    const step=ease(t,.03,1.75),close=ease(t,1.672,3.684)
    const hero=actor('off',3.518+.416*step,.689-.981*step,2.681-.312*step)
    hero.animate(t,{walk:.739*sin(PI*step),yaw:-.15-.157*close,pitch:.09+.034*sin(t*2.5),smile:.313+.406*step,
      right:[.208,.791+.326*step,.07+.196*step]})
    if(t<1.741){
      view(camera,aspect,[3.511+.177*step,1.642,4.018-.391*step],[4.551,1.716,-.673],46,3.691,.047)
    }else{
      view(camera,aspect,[4.376+.269*close,1.688,.723-.271*close],[4.674,1.564,-1.192],42,1.108,.088)
    }
  }
  function firstShift(t,camera,aspect){
    const hero=actor('server',-.461,.03,.657)
    const senior=actor('senior',.412,-.167,-.899)
    const point=ease(t,.05,1.66)-ease(t,2.306,3.664)
    hero.animate(t+.227,{smile:.596+.249*ease(t,2.139,3.64),yaw:.248+.421*point,pitch:.12-.176*point,
      left:[-.16,.978,.17],right:[.109,.999,.177]})
    senior.animate(t+.56,{smile:.73,talk:1-ease(t,2.78,3.83),yaw:-.32+.465*point,
      right:[.209+.174*point,.827+.647*point,.063-.336*point]})
    hero.root.visible=senior.root.visible=t>=1.56
    if(t<1.56){
      view(camera,aspect,[.525+.103*t,1.48,-.229],[.648,1.544,-1.622],43,1.294,.075)
    }else view(camera,aspect,[.369-.316*ease(t,1.56,3.9),1.516,2.335],[0,1.38,.042],38,1.472,.077)
  }
  function lunch(t,camera,aspect){
    const father=actor('father',.386,0,-.324),son=actor('son',-.386,0,.359)
    const send=ease(t,.497,2.138),reach=ease(t,.02,.791)-ease(t,2.398,3.298)
    food.sauce.position.set(.088-.242*send,top+.005,.414+.027*sin(PI*send))
    father.animate(t+.152,{sit:true,smile:.433+.469*send,talk:.79*(1-ease(t,3.289,3.973)),
      yaw:-.259-.296*send,pitch:.439-.403*send,
      left:grip(father,food.sauce,.076,.035,-.018,reach,[-.16,.827,.316]),right:[.142,.843,.362]})
    son.animate(t+.916,{sit:true,smile:.236+.644*send,pitch:.142+.311*reach,yaw:.421,
      left:[-.178,.679,.29],right:[.132,.849,.361]})
    if(t<.912||t>2.376)view(camera,aspect,[-.216+.263*send,1.417,2.329],[0,1.052,.196],39,1.401,.073)
    else view(camera,aspect,[-.006,1.743,1.448],[.034-.073*send,.829,.478],37,1.113,.083)
  }
  function soup(t,camera,aspect){
    const push=ease(t,.293,2.218),release=ease(t,2.269,3.355),receive=ease(t,1.358,2.353)
    const lean=push*(1-release)
    const senior=actor('senior',.392-.069*lean,.006+.046*lean,-.557),hero=actor('server',-.392,0,.354)
    const bowl=food.bowls[0]
    senior.animate(t+.309,{sit:true,talk:.694*(1-ease(t,2.65,3.7)),smile:.872,pitch:.22-.14*push,yaw:-.171-.355*push,
      left:grip(senior,bowl,.153,.078,-.055,1-release,[-.164,.849,.32]),
      right:[.21,.833,.375]})
    hero.animate(t+.722,{sit:true,talk:.41*sin(PI*release),smile:.297+.652*receive,yaw:.447-.39*push+.453*release,
      pitch:.119+.203*push+.08*sin(PI*release)-.267*release,
      left:grip(hero,bowl,-.159,.063,-.015,receive,[-.186,.731,.285]),
      right:grip(hero,bowl,.027,.06,-.134,receive,[.123,.819,.28])})
    if(t<1.66){
      view(camera,aspect,[-.347-.195*push,1.416,1.46],[bowl.position.x,.864,.43],37,1.13,.084)
    }else view(camera,aspect,[.268-.147*release,1.37,2.61-.314*release],[-.089,1.074,.146],38,1.458,.07)
  }
  function chair(t,camera,aspect){
    const pull=ease(t,.093,1.33),sit=t>=1.313
    const hero=actor('server',-.404,sit?-.078:-.524-.099*pull,.264)
    const artisan=actor('studio',.392,0,-.432)
    const seat=room.seats[0]
    seat.position.z=sit?-.078:.098-.267*pull
    if(!sit)hero.animate(t,{pitch:.359,smile:.544,
      left:grip(hero,seat,-.141,.946,-.227),right:grip(hero,seat,.139,.946,-.227)})
    else hero.animate(t+.212,{sit:true,smile:.492+.277*ease(t,2.19,3.72),yaw:.632,pitch:.088,left:[-.129,.652,.21],right:[.133,.814,.388]})
    const lift=ease(t,1.477,2.668)
    lens.position.set(.296,.86+.086*lift,.332)
    lens.rotation.set(.163,-.231,-.073)
    artisan.animate(t+.96,{sit:true,talk:.84*lift*(1-ease(t,3.5,4.1)),smile:.823,yaw:-.43,pitch:.204-.174*lift,
      left:grip(artisan,lens,-.127,-.017,.016),right:grip(artisan,lens,.127,.018,.017)})
    if(!sit)view(camera,aspect,[-1.647,1.354,.353],[-.441,aspect<.77?1.02:.906,-.286],38,1.24,.082)
    else view(camera,aspect,[-.235+.136*lift,1.36,2.276],[.019,1.07,.07],38,1.41,.089)
  }
  function portrait(t,camera,aspect,people){
    const settle=ease(t,.06,1.443)
    if(people){
      const cook=actor('cook',.574,0,-.193)
      const hero=actor('server',0,0,.029)
      const senior=actor('senior',-.574,0,.222)
      cook.animate(t+.418,{sit:true,smile:.434+.566*settle,yaw:.036,pitch:-.034,left:[-.123,.829,.313],right:[.126,.819,.337]})
      hero.animate(t+.13,{sit:true,smile:.39+.61*settle,pitch:.139-.173*settle,yaw:.342*(1-settle)-.032,
        left:[-.147,.824,.322],right:[.153,.814,.324]})
      senior.animate(t+.663,{sit:true,smile:.927,pitch:-.054,yaw:.177,wave:settle,
        left:[-.207-.041*settle,.803+.457*settle,.128+.087*settle],right:[.151,.813,.327]})
      hero.head.rotation.z+=.051*settle
      view(camera,aspect,[.128-.128*settle,1.448,2.557-.219*settle],[0,1.044,.16],37,2.242,.072)
    }else{
      view(camera,aspect,[-.717+.266*settle,2.309,2.482-.182*settle],[0,.841,.631],41,2.356,.034)
    }
  }

  return ({t,beat,camera,aspect,people=true,picture=null})=>{
    // 인화용 두 장은 셔터 시점에 고정하고 대사 대기 중에는 호흡과 수증기만 천천히 이어 간다.
    const shot=beat===6||beat===7
    const time=shot?Math.min(Math.max(t,0),2):Math.max(t,0)-.46*Math.max(t-4.1,0)
    for(const actor of team.values())actor.root.visible=false
    sunlight(time,beat)
    front.visible=beat<2
    room.root.visible=beat>=2
    lens.visible=beat===5
    album.portrait.visible=beat===0
    album.paper.visible=beat===8
    album.card.visible=false
    room.update(beat)
    food.update(beat,time)
    if(beat===0)offerPhoto(time,camera,aspect,true)
    else if(beat===1)notice(time,camera,aspect)
    else if(beat===2)firstShift(time,camera,aspect)
    else if(beat===3)lunch(time,camera,aspect)
    else if(beat===4)soup(time,camera,aspect)
    else if(beat===5)chair(time,camera,aspect)
    else if(shot)portrait(time,camera,aspect,beat===6)
    else{
      album.show(picture,people)
      offerPhoto(time,camera,aspect,false)
    }
  }
}

