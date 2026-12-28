import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {makeBarista,makeGuest} from './barista.js'
import {at,group,box,plane,decal,words,view,ease,mix} from './kit.js'

const {PI,sin,cos}=Math,turn=PI*2
const cream='#fff2d4',gold='#ffb140',teal='#135453'
const brass='#cc874f',oak='#b66f42',chestnut='#734335',ink='#152834'
const vec=(...v)=>new T.Vector3(...v)
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,12,8)
const cloud=new T.IcosahedronGeometry(1,1),cylinder=new T.CylinderGeometry(1,1,1,14)
const light=new T.MeshBasicMaterial(),solid=new T.MeshLambertMaterial()
const up=vec(0,1,0)
function random(seed=1067){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}

// 멀리 보이는 건물, 강변 난간, 가게의 소품을 재질별로 묶어 그린다.
function scenery(parent){
  const o=new T.Object3D(),sets=new Map(),base=new T.Matrix4()
  let angle=0
  function orient(x=0,z=0,yaw=0){
    angle=yaw
    base.makeRotationY(yaw).setPosition(x,0,z)
  }
  function add(geo,col,x,y,z,w,h,d,rotation=/** @type {number|T.Quaternion} */(0),bright=false){
    o.position.set(x,y,z)
    o.scale.set(w,h,d)
    if(typeof rotation==='number')o.rotation.set(0,0,rotation)
    else o.quaternion.copy(rotation)
    o.updateMatrix()
    const id=geo.id*2+Number(bright)
    if(!sets.has(id))sets.set(id,{geo,bright,rows:[]})
    sets.get(id).rows.push([base.clone().multiply(o.matrix),new T.Color(col)])
  }
  const block=(...a)=>add(cube,...a),orb=(...a)=>add(round,...a)
  const glow=(c,x,y,z,w,h,d)=>add(cube,c,x,y,z,w,h,d,0,true)
  const puff=(...a)=>add(cloud,...a)
  const can=(c,x,y,z,r,h)=>add(cylinder,c,x,y,z,r,h,r)
  function rod(c,start,end,r,bright=false){
    const a=vec(...start),b=vec(...end),mid=a.clone().lerp(b,.5)
    const length=a.distanceTo(b),direction=b.sub(a).normalize()
    add(cylinder,c,mid.x,mid.y,mid.z,r,length,r,new T.Quaternion().setFromUnitVectors(up,direction),bright)
  }
  function stamp(material,x,y,z,w,h){
    const p=plane(parent,material,x,y,z,w,h)
    p.position.applyMatrix4(base)
    p.rotation.y=angle
    return p
  }
  function finish(){
    for(const {geo,bright,rows} of sets.values()){
      const inst=new T.InstancedMesh(geo,bright?light:solid,rows.length)
      rows.forEach(([transform,tint],i)=>{
        inst.setMatrixAt(i,transform)
        inst.setColorAt(i,tint)
      })
      parent.add(inst)
    }
    sets.clear()
  }
  return {block,glow,orb,puff,can,rod,stamp,orient,finish}
}

function sunCup(g,x,y,size){
  g.save();g.translate(x,y);g.scale(size,size)
  g.lineCap='round';g.lineWidth=.083;g.strokeStyle='#ffc767'
  for(let i=0;i<7;i++){
    const a=i*PI/6
    g.beginPath();g.moveTo(.694*cos(a),-.13-.694*sin(a))
    g.lineTo(.92*cos(a),-.13-.92*sin(a));g.stroke()
  }
  g.beginPath();g.arc(0,-.11,.571,PI,turn);g.fillStyle='#ff973d';g.fill()
  g.strokeStyle=cream
  g.beginPath();g.arc(.628,.188,.193,-PI/2,PI*.64);g.stroke()
  g.fillStyle=cream;g.beginPath();g.roundRect(-.683,0,1.356,.589,[.06,.06,.455,.455]);g.fill()
  g.fillRect(-.675,.692,1.35,.082);g.restore()
}
function lettering(text,bg=teal,fg=cream,cup=false){
  return decal((g,w,h)=>{
    g.fillStyle=bg;g.fillRect(0,0,w,h)
    g.strokeStyle='#edc48e';g.lineWidth=4;g.strokeRect(12,12,w-24,h-24)
    if(cup)sunCup(g,w*.175,h*.553,h*.391)
    words(g,text,w*(cup?.603:.5),h*.539,h*.534,fg,w*(cup?.677:.916))
  },832,214)
}
function contact(parent,x,y,z,w,d){
  const material=decal((g,width,height)=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#35182e72');grad.addColorStop(.6,'#361c3629');grad.addColorStop(1,'#341f3700')
    g.fillStyle=grad;g.fillRect(0,0,width,height)
  },128,128)
  material.depthWrite=false;material.alphaTest=0
  plane(parent,material,x,y,z,w,d).rotation.x=-PI/2
}

function dawn(parent,s,early,station){
  const {block,puff,glow,rod}=s,rand=random()
  const sky=new T.Mesh(new T.SphereGeometry(75,52,29),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{
      high:{value:new T.Color(early?'#393a83':'#4596d9')},
      mid:{value:new T.Color(early?'#da799a':'#ff9e7e')},
      low:{value:new T.Color(early?'#ffbf86':'#ffe49e')},
      sun:{value:vec(.272,early?.116:.139,-1).normalize()}
    },
    vertexShader:'varying vec3 ray;void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 ray;
      uniform vec3 high,mid,low,sun;
      void main(){
        vec3 dir=normalize(ray);
        float h=dir.y;
        vec3 col=mix(low,mid,smoothstep(.003,.207,h));
        col=mix(col,high,smoothstep(.151,.569,h));
        float d=length(dir-sun);
        col+=vec3(1.,.61,.25)*(.47*exp(-d*7.)+2.38*(1.-smoothstep(.044,.046,d)));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder=-9
  parent.add(sky)
  parent.add(new T.HemisphereLight(early?'#e6e2ff':'#fff5dc','#ecb1a7',early?1.239:1.679))
  at(parent,new T.DirectionalLight('#ffe6cf',early?1.314:1.62),-2.4,3.1,4.32)
  at(parent,new T.DirectionalLight('#ffb473',2.41),3.9,2.041,-3.6)
  at(parent,new T.DirectionalLight('#afd8ff',.585),1.48,1.03,3.64)
  // 아침 강물과 다리의 반사광.
  glow(early?'#7c83b3':'#79b7ca',0,-.594,-20.7,105,.019,35)
  for(let i=0;i<330;i++){
    const z=-3.64-rand()*27.6,x=(rand()-.47)*31.5
    const path=Math.abs(x+.353*z)<1.9
    glow(path?'#ffe8a4':i%2?'#91c5d7':'#a7bcd3',x,-.576,z,.18+1.19*rand(),.012,.049+rand()*.083)
  }
  for(let i=-16;i<=16;i++){
    puff(early?'#8976aa':'#a68dac',i*3.5,-1.061,-39,5.21,3.29+rand()*2.14,3.7,0,true)
    const x=i*1.695,z=-30.13-rand()*2.186,h=1.85+rand()*2.65
    glow(['#927e99','#8f80a4','#ac899c'][Math.abs(i)%3],x,h/2-1.414,z,1.561,h,1.699)
    for(let j=0;j<19;j++)if(rand()>.45)glow(rand()>.45?'#ffda91':'#baa8b6',
      x-.571+.37*(j%4),h-1.682-.36*Math.floor(j/4),z+.855,.165,.172,.029)
  }
  for(let j=0;j<11;j++){
    const x=(rand()-.42)*49,y=4.73+rand()*4.62
    for(let k=0;k<5;k++)puff(early?'#f7afaf':'#ffe2c3',x+k*.843,y+.23*sin(k),-28,1.827,.32+.48*rand(),.63,0,true)
  }
  glow('#785065',0,.788,-12.1,50,.127,.813)
  glow('#ec9967',0,.889,-11.76,50,.083,.159)
  for(let j=-4;j<=4;j++){
    block('#9d807a',j*5.387,.123,-12,.418,1.34,.699)
    const x=j*5.387
    if(j%2===0)continue
    for(const sign of [-1,1]){
      rod('#d07b60',[x+.296*sign,.862,-11.84],[x+.112*sign,2.933,-11.84],.071)
      for(let k=1;k<=7;k++)rod('#e7b392',[x+.12*sign,2.875-.147*k,-11.84],
        [x+sign*(.54+k*.461),.914,-11.84],.021,true)
    }
    glow('#ffbea7',x,2.751,-11.84,.322,.084,.147)
  }
  for(let k=-8;k<=9;k++){
    block(k%2?'#c08668':'#d59971',0,-.043,k*.467,24,.086,.463)
    for(let j=-3;j<4;j++)block('#9d6f56',j*2.69+(k%2?.42:0),.001,k*.467,.006,.004,.451)
  }
  const line=(x,z,endX,endZ)=>{
    const n=Math.ceil(Math.hypot(endX-x,endZ-z)/.8)
    for(let j=0;j<n;j++)block('#436368',mix(x,endX,j/n),.45,mix(z,endZ,j/n),.049,.891,.049)
    for(const h of [.146,.467,.917])
      rod(h===.917?'#875440':'#537477',[x,h,z],[endX,h,endZ],.028)
  }
  if(station){
    line(-6.38,-6.061,-1.288,-6.061)
    line(-1.288,-6.061,-1.288,-2.876)
  }
  line(station?-1.288:-10,-2.876,10,-2.876)
  // 강변의 곡선 가로등, 난간을 따라 들어오는 아침 빛.
  for(const x of [3.83,6.913]){
    rod(ink,[x,0,-2.127],[x,2.164,-2.127],.034)
    const pts=[]
    for(let j=0;j<=8;j++){
      const a=j*PI/8
      const p=[x-.188+.188*cos(a),2.165+.179*sin(a),-2.127]
      if(j)rod(ink,pts[j-1],p,.022)
      pts.push(p)
    }
    puff('#295157',x-.376,2.114,-2.127,.16,.085,.153)
    puff('#fff5b7',x-.376,2.061,-2.127,.131,.067,.123,0,true)
  }
  for(const x of station?[3.254]:[-3.445,3.254]){
    rod('#72473b',[x,.018,-2.5],[x,2.176,-2.518],.089)
    for(let i=0;i<11;i++){
      const a=i*2.41,dx=.164+.076*(i%6)
      const u=x+dx*sin(a),h=2.171+.197*(i%4),v=-2.539+.35*cos(a)
      rod('#845341',[x,1.434,-2.512],[u,h,v],.031)
      puff(['#f3a291','#ffc0a3','#facb9b','#e69882'][i%4],u,h,v,.497,.449,.475,.13*i)
    }
  }
  const glints=new T.InstancedMesh(cube,new T.MeshBasicMaterial({
    color:'#ffeeba',transparent:true,opacity:.727,depthWrite:false
  }),38)
  const waves=Array.from({length:glints.count},()=>[rand()-.5,-4.5-11.5*rand(),rand()*7])
  const dot=new T.Object3D()
  glints.frustumCulled=false
  parent.add(glints)
  return t=>{
    waves.forEach(([a,z,f],i)=>{
      const b=.5+.5*cos(t*2.62+f)
      dot.position.set(-.272*z+a*3.044+.096*sin(2*t+f),-.557,z)
      dot.scale.set(.13+.698*b,.007,.005+.057*b)
      dot.updateMatrix();glints.setMatrixAt(i,dot.matrix)
    })
    glints.instanceMatrix.needsUpdate=true
  }
}

function bouquets(s,x,y,z,scale){
  const {can,orb,rod}=s
  can('#b96243',x,y+.137*scale,z,.164*scale,.274*scale)
  can('#ed995c',x,y+.254*scale,z,.174*scale,.042*scale)
  for(let j=0;j<8;j++){
    const a=j*2.408,u=x+.143*scale*sin(a),v=z+.151*scale*cos(a),h=y+(.456+.165*(j%3)/2)*scale
    rod('#337655',[x,y+.24*scale,z],[u,h,v],.009*scale)
    orb(j%2?'#659642':'#508261',u,h-.072*scale,v,.059*scale,.123*scale,.042*scale,.762*cos(a))
    if(j%3===1)continue
    for(let i=0;i<5;i++){
      const b=i*turn/5
      orb([cream,'#f88c84','#ffcb5e'][j%3],u+.043*cos(b)*scale,h+.043*sin(b)*scale,v,
        .036*scale,.029*scale,.025*scale,b)
    }
    orb('#e78b2e',u,h,v+.019*scale,.023*scale,.023*scale,.022*scale)
  }
}

function bus(s){
  const {block,glow,stamp,orb,rod,orient}=s
  block('#5e6671',-3.851,.008,-1.193,5.007,.017,10)
  block('#f2c368',-1.536,.024,-1.193,.088,.012,10)
  for(let j=-11;j<7;j++){
    block('#dac9ac',-1.292,.038,j*.5,.166,.076,.489)
    block('#db9a45',-1.051,.012,j*.5,.198,.024,.481)
    for(let k=0;k<3;k++)block('#ffbd53',-1.115+k*.057,.03,j*.5,.026,.014,.456)
  }
  block('#bcc6ba',-3.824,.042,-6.055,5.103,.071,.183)
  orient(-2.737,-1.394,.311)
  block('#257b88',0,1.206,-2.279,2.31,2.287,4.347)
  block(cream,0,1.349,-2.269,2.331,1.352,4.378)
  block(ink,0,1.62,-.061,2.23,1.336,.128)
  block('#355269',0,1.437,.011,2.084,.861,.041)
  block('#55758a',0,1.641,.033,2.084,.408,.011)
  block(ink,0,1.436,.046,.036,.896,.029)
  block('#115e69',0,.641,-.027,2.283,.687,.226)
  block(cream,0,.834,.099,2.306,.064,.038)
  block(ink,0,.296,.081,2.266,.117,.14)
  block('#804631',0,.447,.102,.964,.22,.025)
  for(let j=0;j<3;j++)block(ink,0,.427+j*.061,.12,.943,.033,.011)
  for(const side of [-1,1]){
    glow('#fffbd4',side*.869,.603,.092,.342,.13,.069)
    glow('#ffad58',side*1.065,.599,.092,.061,.12,.076)
    rod(ink,[side*.082,1.014,.091],[side*.736,1.196,.091],.015)
    rod(ink,[side*1.083,1.938,0],[side*1.288,1.813,.106],.028)
    block(ink,side*1.284,1.733,.109,.116,.312,.101)
    for(let j=0;j<4;j++)block('#294358',side*1.179,1.446,-.693-j*.981,.046,.927,.91)
    orb('#26333f',side*1.073,.342,-.952,.207,.381,.381)
  }
  stamp(lettering('한강길  06',ink,'#ffcf71'),0,2.079,.02,1.564,.307)
  orient()
}
function stop(s){
  const {block,glow,stamp,can,rod}=s
  const x=1.301
  can(ink,x,.988,-1.268,.045,1.996)
  can('#627b80',x,.083,-1.268,.121,.166)
  block('#f3e4bf',x,1.482,-1.269,.597,.776,.068)
  stamp(decal((g,w,h)=>{
    g.fillStyle=teal;g.fillRect(0,0,w,h)
    words(g,'강변 산책로',w/2,73,65,cream,w*.912)
    g.fillStyle=cream;g.fillRect(16,131,w-32,h-147)
    words(g,'첫차  05:40',w/2,195,51,teal,w-47)
    for(let i=0;i<5;i++){
      g.fillStyle=i===1?gold:teal
      g.fillRect(62,253+i*60,63,27)
      g.fillStyle='#afc6ab'
      g.fillRect(151,256+i*60,174,19)
    }
  },384,576),x,1.476,-1.217,.571,.742)
  glow('#f9bd5a',x,1.916,-1.267,.711,.053,.126)
  for(const p of [1.237,2.792]){
    block(ink,p,.251,-1.339,.099,.494,.453)
    rod(ink,[p,.45,-1.488],[p,.903,-1.585],.041)
  }
  block(oak,2.078,.466,-1.326,2.066,.071,.514)
  block(oak,2.078,.777,-1.561,2.066,.242,.081)
  bouquets(s,.865,.009,-1.265,.788)
}

function paneTexture(studio,florist){
  return decal((g,w,h)=>{
    const gradient=g.createLinearGradient(0,0,0,h)
    gradient.addColorStop(0,studio?'#456272':'#92543a')
    gradient.addColorStop(.38,studio?'#e2b38e':'#ffc779')
    gradient.addColorStop(.75,florist?'#f8db9d':'#ffdc8c')
    gradient.addColorStop(1,'#ae7052')
    g.fillStyle=gradient;g.fillRect(0,0,w,h)
    for(let i=0;i<9;i++){
      g.fillStyle='#9362453f';g.fillRect(0,i*91,w,2)
      g.fillRect((i%2)*w*.42+27,i*91,3,91)
    }
    g.fillStyle='#fff5c529'
    for(const x of [34,122,291]){
      g.beginPath();g.moveTo(x,0);g.lineTo(x+55,0)
      g.lineTo(x-112,h);g.lineTo(x-164,h);g.closePath();g.fill()
    }
    g.fillStyle='#fff4c14d'
    g.fillRect(12,0,5,h);g.fillRect(25,0,2,h)
  },256,872)
}
function sample(day){
  return decal((g,w,h)=>{
    g.fillStyle=day%2?'#f5a881':'#70b5cc';g.fillRect(0,0,w,h)
    g.fillStyle='#fff5bc';g.beginPath();g.arc(151,74,41,0,turn);g.fill()
    for(let layer=0;layer<2;layer++){
      g.fillStyle=layer?'#3d7171':'#689689'
      g.beginPath();g.moveTo(0,h)
      for(let j=0;j<41;j++)g.lineTo(j*7,136+layer*44+29*sin(j*.13+day+layer*2.09))
      g.lineTo(w,h);g.fill()
    }
    g.fillStyle='#fde5b2';g.fillRect(62,137,54,56)
    g.fillStyle='#b95639';g.beginPath();g.moveTo(51,138);g.lineTo(87,107);g.lineTo(129,138);g.fill()
    g.fillStyle=teal;g.fillRect(81,164,15,29)
  },256,240)
}

function storefront(s,beat){
  const {stamp,block,can,orb}=s
  const florist=beat===5,studio=beat===3
  const theme=studio?'#354966':florist?'#a85767':teal
  const x=florist?.504:studio?-.055:-.248
  const window=paneTexture(studio,florist)
  const title=studio?'한강 사진관':florist?'강변 꽃집':'새벽 한 잔'
  block('#e2ae79',x,1.664,-1.787,3.891,3.371,1.051)
  block(chestnut,x,.171,-1.208,3.915,.347,.207)
  for(let j=-3;j<=3;j++){
    const u=x+j*.528
    block(theme,u,1.091,-1.185,.516,1.854,.122)
    stamp(window,u,1.106,-1.089,.47,1.65)
    for(const y of [.618,1.051,1.751])block(theme,u,y,-1.066,.53,.033,.063)
    for(const height of [.289,1.062,1.789])block('#9d7045',u,height,-1.021,.519,.009,.014)
    if(j!==1){
      block(oak,u,.68,-.991,.523,.039,.172)
      if(florist)bouquets(s,u,.683,-.844,.816+.077*sin(j*3.7))
      else for(let k=0;k<3;k++){
        const px=u-.113+k*.124,h=.124+.045*cos(j*8+k*4)
        can([cream,theme,'#dd613e'][k],px,.7+h*.5,-.975,.049,h)
        can('#764638',px,.708+h,-.975,.052,.021)
        block('#f9cd85',px,.708+h*.56,-.924,.067,.038,.005)
      }
      if(!studio){
        can(ink,u,1.702,-.962,.008,.38)
        orb(theme,u,1.534,-.963,.105,.081,.09)
        orb('#ffefa4',u,1.501,-.961,.083,.055,.069,0,true)
      }
      if(studio){
        block(cream,u,1.333,-1.048,.373,.43,.044)
        stamp(sample(j),u,1.362,-1.018,.332,.309)
        block(oak,u,1.563,-1.013,.053,.069,.055)
      }
    }
  }
  block(theme,x+.53,1.022,-1.051,.523,2.041,.078)
  stamp(window,x+.53,1.222,-.991,.414,1.261)
  block(theme,x+.53,1.317,-.963,.439,.028,.044)
  can('#ffcd79',x+.744,1.007,-.958,.016,.285)
  for(let j=-9;j<=9;j++){
    const c=j%2?theme:cream
    block(c,x+j*.211,2.041,-.961,.213,.109,.634)
    orb(c,x+j*.211,1.975,-.661,.107,.109,.039)
  }
  block(chestnut,x,2.384,-1.184,2.831,.568,.156)
  block('#8a5739',x,2.713,-1.238,3.92,.095,.339)
  block('#a67149',x,2.814,-1.251,3.97,.083,.384)
  stamp(lettering(title,theme,cream,!florist&&!studio),x,2.388,-1.091,2.508,.493)
  for(const side of [-1,1]){
    bouquets(s,x+side*1.655,.006,-.481,1.321)
    can(ink,x+side*1.687,2.32,-.919,.044,.24)
    orb('#ffdfa3',x+side*1.687,2.177,-.919,.102,.105,.108,0,true)
  }
  if(studio){
    block(oak,-.061,.127,.626,2.933,1.239,.517)
    block('#f8c485',-.061,.762,.624,2.969,.061,.594)
    for(let j=0;j<3;j++){
      can(j%2?'#4b7859':'#ce5746',-.912+j*.097,.861,.652,.046,.128)
      can(ink,-.912+j*.097,.929,.652,.047,.022)
      block('#ffe6a3',-.912+j*.097,.867,.699,.068,.053,.006)
    }
    block(ink,.824,.824,.659,.384,.051,.33)
    block('#dab687',.817,.851,.659,.347,.014,.301)
    can('#895547',.81,.934,.671,.101,.153)
    can('#daba77',.81,1.017,.671,.105,.026)
  }
}

function filmCamera(parent){
  const camera=group(parent)
  camera.name='서윤의 필름 카메라'
  const silver='#b8cbc5',black='#17242d'
  const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.356,metalness:.249})
  box(camera,black,0,0,0,.241,.133,.086)
  box(camera,teal,0,-.009,0,.243,.084,.093)
  box(camera,silver,0,.052,0,.244,.035,.091)
  box(camera,silver,0,-.062,0,.246,.014,.093)
  box(camera,black,.034,.075,-.002,.083,.024,.067)
  box(camera,'#46637a',.034,.074,.036,.058,.012,.009)
  box(camera,black,-.084,.053,.048,.053,.024,.012)
  box(camera,cream,-.084,.054,.056,.043,.014,.006)
  box(camera,chestnut,-.101,-.006,.049,.037,.084,.023)
  box(camera,'#cc704d',-.101,-.006,.059,.03,.078,.012)
  const body=sculpt('필름 감개와 청록색 초점 링',({grid,shell,sweep,oval})=>{
    /** @type {[number,number,string][]} */
    const rings=[[.043,.069,silver],[.051,.072,silver],[.056,.071,black],[.066,.067,black],
      [.078,.067,'#366768'],[.094,.065,black],[.101,.066,silver],[.105,.061,black],[.107,.05,black],
      [.102,.043,'#428397'],[.098,.039,'#1b3847'],[.094,.022,'#2a5059'],[.091,0,'#111b28']]
    grid(60,rings.length-1,(u,_v,j)=>{
      const [z,r,c]=rings[j],a=u*turn
      return [vec(.008+r*sin(a),-.006+r*cos(a),z),c]
    })
    for(let j=0;j<44;j++){
      const a=turn*j/44,u=.008+.067*sin(a),v=-.006+.067*cos(a)
      sweep('#455860',[[u,v,.068],[u,v,.089]],.0019,.002,[1,0,0],false,2,4)
    }
    oval('#8ed6e9',-.016,.008,.103,.012,.006,.002,.685)
    oval('#ffdda8',.03,-.022,.099,.004,.004,.002)
    oval('#ce532f',.102,.052,.049,.008,.008,.005)
    for(const x of [-.09,.091]){
      shell(black,[[.066,.022,.022,0,x],[.081,.022,.022,0,x],[.081,.017,.017,0,x]])
      if(x>0)shell(silver,[[.081,.018,.018,0,x],[.087,.018,.018,0,x],[.087,0,0,0,x]])
    }
    sweep('#d15139',[[.121,.035,0],[.148,.001,.005],[.142,-.143,.006],[.156,-.181,.011],
      [.181,-.126,.005],[.149,.013,-.002],[.12,.031,.002]],.005,.002,[0,0,1],false,34)
    oval(brass,.121,.031,.001,.009,.009,.012)
  },metal)
  camera.add(body)
  const key=at(camera,sculpt('셔터 버튼',({shell})=>{
    shell('#eca451',[[0,.015,.015],[.011,.015,.015],[.013,.012,.012],[.013,0,0]])
  },metal),-.09,.081,0)
  const mark=decal((g,w,h)=>{
    words(g,'35',w/2,h/2,73,cream,97)
  },118,88)
  plane(camera,mark,.094,-.017,.048,.031,.022)
  return {camera,key}
}

function actor(parent,role,x=0,z=0,yaw=0){
  const person=typeof role==='number'?makeGuest(role):makeBarista(role)
  at(parent,person.root,x,0,z)
  person.root.rotation.y=yaw
  contact(person.root,0,.012,.068,.89,.56)
  return person
}
function reach(person,thing,p,weight=1,rest=[.214,.81,.226]){
  const world=thing.localToWorld(vec(...p))
  const hand=person.root.worldToLocal(world)
  return hand.lerp(vec(...rest),1-weight).toArray()
}
function hold(person,object,p,angle,press,pose,t){
  const {camera,key}=object
  camera.position.copy(person.root.localToWorld(vec(...p)))
  camera.rotation.set(angle,person.root.rotation.y,.021*cos(t*1.826)*(1-press),'YXZ')
  key.position.y=.081-.009*press
  person.animate(t,{
    left:reach(person,camera,[-.128,.011,.006]),
    right:reach(person,camera,[.116,-.059,.032]),
    ...pose
  })
}

function begin(parent,s){
  bus(s);stop(s)
  const hero=actor(parent,'street',.011,.057,-.112)
  const camera=filmCamera(parent)
  return (t,aspect,eye,beat)=>{
    if(beat===0){
      const push=sin(PI*ease(t,.316,.957))+.936*sin(PI*ease(t,1.442,2.044))
      hold(hero,camera,[0,1.166-.009*push,.367],-.086,push,{pitch:.361,smile:.147},t+.39)
      const a=ease(t,0,3.5)
      // 셔터를 누르는 두 손과 표정을 한 화면에 담는다.
      view(eye,aspect,[-.329+.235*a,1.434,1.736+.162*a],[-.019,1.376,.125],39,.767,.052)
    }else{
      const a=ease(t,.157,1.182),fail=ease(t,1.715,3.054),raise=a-fail
      hold(hero,camera,[0,1.147+.311*raise-.099*fail,.369-.094*raise],
        -.08+.097*raise-.076*fail,sin(PI*ease(t,1.14,1.682)),
        {pitch:.067+.339*fail-.043*raise,smile:.351-.331*fail,talk:.26*sin(PI*ease(t,2.452,3.265))},t+.616)
      view(eye,aspect,[.183-.321*fail,1.51,2.413+.326*fail],[.078,1.29,.105],35.9,1.554,.099)
    }
  }
}

function arrive(parent,s){
  storefront(s,2)
  const hero=actor(parent,'cafe')
  return (t,aspect,eye)=>{
    const step=ease(t,.023,1.671),tie=ease(t,1.249,1.964)-.77*ease(t,2.596,3.48)
    hero.root.position.set(.207-.217*step,0,-.421+.85*step)
    hero.root.rotation.y=-.348+.537*step
    const smile=ease(t,1.136,2.466)
    hero.animate(t+.25,{
      walk:.824*sin(step*PI),smile:.42+.56*smile,talk:.631*sin(PI*ease(t,2.299,3.367)),
      yaw:-.178*smile,pitch:.236*tie-.077*smile,
      left:tie>0?[-.247+.127*tie,.775+.457*tie,.128+.044*tie]:undefined,
      right:tie>0?[.247-.143*tie,.775+.261*tie,.128+.037*tie]:undefined
    })
    view(eye,aspect,[-.727+.743*step,1.254,3.829-.563*step],[-.129,1.365,.023],42.81,2.187,.081)
  }
}

function repair(parent,s){
  storefront(s,3)
  const artisan=actor(parent,3,-.384,.091,.738),hero=actor(parent,'street',.411,.113,-.712)
  const {camera}=filmCamera(parent)
  return (t,aspect,eye)=>{
    const offer=ease(t,0,1.121),receive=ease(t,.723,1.526),take=ease(t,1.571,2.702)
    const release=ease(t,1.598,2.323),bow=sin(PI*ease(t,2.611,3.483))
    camera.position.set(-.166+.173*offer+.181*take,1.123-.047*offer+.105*take-.033*bow,.437-.032*take)
    camera.rotation.set(-.09,.241-.488*take,.038-.063*take)
    artisan.animate(t+.37,{
      pitch:.157-.097*take,yaw:.172,smile:.845,talk:.691*(1-ease(t,.7,1.586)),
      left:reach(artisan,camera,[-.123,.012,.004],1-release,[-.195,.899,.21]),
      right:reach(artisan,camera,[.086,-.047,.004],1-ease(t,.426,1.143))
    })
    hero.animate(t+.542,{
      pitch:.202+.198*bow-.115*take,smile:.296+.704*receive,yaw:-.012-.294*take,
      talk:.679*sin(PI*ease(t,2.208,3.17)),
      left:reach(hero,camera,[-.048,-.077,.002],ease(t,1.045,1.839),[-.227,.871,.254]),
      right:reach(hero,camera,[.124,.009,.006],receive,[.192,.846,.262])
    })
    view(eye,aspect,[-.209-.156*take,1.374,3.629-.298*take],[.019+.041*take,1.413,.133],40.746,2.016,.098)
  }
}

function cup(parent){
  const drink=group(parent)
  drink.name='기사님의 첫 잔'
  drink.add(sculpt('첫차에 가져갈 따뜻한 한 잔',({shell,oval})=>{
    shell(cream,[[-.106,0,0],[-.104,.06,.06],[.073,.08,.08],[.081,.082,.082],[.084,0,0]],42)
    shell('#d39352',[[-.072,.067,.067],[.031,.079,.079]],40)
    shell(teal,[[.071,.087,.087],[.084,.087,.087],[.087,.077,.077],[.099,.075,.075],[.103,0,0]],40)
    oval(ink,0,.102,.057,.009,.002,.004)
  }))
  plane(drink,decal(g=>{
    g.fillStyle=teal;g.beginPath();g.arc(128,128,124,0,turn);g.fill()
    g.strokeStyle='#ebbb73';g.lineWidth=5;g.beginPath();g.arc(128,128,117,0,turn);g.stroke()
    sunCup(g,128,115,85);words(g,'새벽 한 잔',128,199,25,cream,166)
  },256,256),0,-.017,.078,.097,.097)
  return drink
}

function subject(parent){
  const driver=actor(parent,0)
  const coffee=cup(parent)
  return t=>{
    const nod=sin(PI*ease(t,.178,.966)),smile=ease(t,.345,1.422)
    coffee.position.set(-.017,1.023+.137*smile,.323+.037*smile)
    driver.animate(t+.711,{
      smile:.281+.701*smile,pitch:.135*nod-.031*smile,
      talk:.518*sin(PI*ease(t,0,.649)),
      left:reach(driver,coffee,[-.078,.006,.029]),right:reach(driver,coffee,[.074,-.044,.029])
    })
  }
}

function platform(s){
  bus(s)
  stop(s)
  s.orient(3.43,.937,-PI/2)
  storefront(s,2)
  s.orient()
}
function throughLens(camera,aspect,shift){
  view(camera,aspect,[-.057,1.461,1.059],[0,1.298,.068],shift?67.318:58.472,shift?1.433:1.284,shift)
}

// 셔터가 닫힌 프레임에서 촬영자 옆모습과 렌즈 시점을 바꾼다.
// 동작 줄이기와 인화 파일에는 이 덮개를 표시하지 않는다.
function shutter(parent){
  const uniforms={aspect:{value:1},closing:{value:0}}
  const cover=at(parent,new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 uvScreen;
      void main(){uvScreen=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 uvScreen;
      uniform float aspect,closing;
      void main(){
        vec2 p=uvScreen*vec2(aspect,1.);
        float angle=atan(p.y,p.x)+closing*.3;
        float distance=length(p)/length(vec2(aspect,1.));
        float blade=distance*cos(mod(angle+.392699,.785398)-.392699);
        float edge=1.06-closing*1.09;
        gl_FragColor=vec4(.059,.078,.092,.95*smoothstep(edge-.021,edge+.004,blade));
      }`
  })))
  cover.frustumCulled=false;cover.renderOrder=100
  return (t,aspect)=>{
    const fraction=ease(t,1.896,2)-ease(t,2,2.133)
    cover.visible=fraction>0
    uniforms.closing.value=fraction
    uniforms.aspect.value=aspect
  }
}

function portrait(parent,s){
  platform(s)
  const driver=subject(parent)
  const hero=actor(parent,'street',-.082,1.453,PI-.06)
  const photo=filmCamera(parent),click=shutter(parent)
  return (t,aspect,eye)=>{
    const aim=ease(t,.819,1.692),shoot=ease(t,1.875,2.023)
    driver(Math.min(t,2))
    hold(hero,photo,[0,1.096+.365*aim,.348-.062*aim],.155*aim,shoot,
      {smile:.791,talk:.561*(1-ease(t,.089,.621)),pitch:.074-.043*aim},t+.579)
    click(t,aspect)
    const close=t>=2
    hero.root.visible=photo.camera.visible=!close
    if(close)throughLens(eye,aspect,.066)
    else view(eye,aspect,[-2.569+.228*aim,1.465,1.847-.087*aim],[-.041,1.294,.739],
      34.705,2.543,.099)
  }
}

// 독립적으로 사진을 저장할 때도 촬영 시점의 인물, 컵, 배경을 같은 조명으로 렌더한다.
let print
export function firstPrint(){
  if(print)return print
  const scene=new T.Scene(),s=scenery(scene),camera=new T.PerspectiveCamera(42,1,.028,161)
  const water=dawn(scene,s,false,true)
  water(2)
  platform(s)
  subject(scene)(2)
  s.finish()
  const w=1184,h=872
  throughLens(camera,w/h,0)
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  const paper=document.createElement('canvas')
  paper.width=1280;paper.height=1120
  const g=paper.getContext('2d')
  try{
    renderer.setSize(w,h,false)
    renderer.render(scene,camera)
    g.fillStyle='#fffaeb';g.fillRect(0,0,paper.width,paper.height)
    g.drawImage(renderer.domElement,48,48)
  }finally{
    renderer.dispose()
    renderer.forceContextLoss()
  }
  const fade=g.createLinearGradient(48,48,1232,920)
  fade.addColorStop(0,'#fda85a26');fade.addColorStop(.56,'#ffb85f09');fade.addColorStop(1,'#a34c861c')
  g.fillStyle=fade;g.fillRect(48,48,w,h)
  const rand=random(151)
  for(let i=0;i<44440;i++){
    g.fillStyle=i%2?'#ac4b460c':'#ffecb90d'
    g.fillRect(48+rand()*w,48+rand()*h,1.54,1.54)
  }
  g.textAlign='left';g.textBaseline='middle'
  words(g,'첫차를 여는 손',61,1017,68,teal)
  g.textAlign='right'
  words(g,'한서윤  ·  첫 필름',1212,1031,35,'#805949')
  print=paper
  return print
}


// 둘째 날 꽃집 손님이 이야기한 라넌큘러스 한 송이.
function firstFlower(){
  return sculpt('기사님께 건넬 라넌큘러스',({grid,oval,sweep})=>{
    sweep('#38754a',[[.018,-.11,0],[.005,0,0],[-.022,.112,.015],[-.046,.234,.043]],.006)
    oval('#387e50',.011,.132,.024,.022,.065,.009,-.584)
    oval('#589850',-.054,.092,.027,.051,.019,.013,-.435)
    for(let ring=0;ring<4;ring++){
      const n=10-ring,r=.057-.0121*ring
      for(let i=0;i<n;i++){
        const a=(i/n+.069*ring)*turn
        grid(7,6,(u,v)=>{
          const angle=a+(u-.5)*1.09
          const radius=r*(.28+.78*v)+.003*sin(4*angle)
          const depth=.038+.012*ring+.019*sin(PI*v)+.011*v*sin(PI*u)
          const c=new T.Color('#ba404c').lerp(new T.Color(ring>1?'#ffc487':'#ff9b97'),.33+.63*v)
          return [vec(-.046+cos(angle)*radius,.225+sin(angle)*radius,depth),c]
        })
      }
    }
    oval('#ffb759',-.046,.225,.092,.014,.013,.009)
    for(const k of [-1,1])sweep('#ffb469',[[0,.053,.019],[k*.047,.067,.022],
      [k*.042,.044,.023],[0,.051,.02],[k*.045,-.029,.026]],.006,.003)
  })
}

function keepsake(parent,s){
  storefront(s,5)
  const hero=actor(parent,'street',-.127,.131,.064)
  const florist=actor(parent,1,.674,.051,-.648)
  const flower=at(florist.handL,firstFlower())
  const paper=group(parent)
  box(paper,cream,0,0,0,.398,.348,.004)
  const map=new T.CanvasTexture(firstPrint())
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  plane(paper,new T.MeshBasicMaterial({map}),0,0,.0025,.399,.349)
  return (t,aspect,eye)=>{
    const back=ease(t,.407,3.184),turn=ease(t,2.216,3.401)
    const narrow=aspect<.84
    hero.root.rotation.y=.047+.346*turn
    paper.position.set(-.149-.031*back,1.251-.132*back,.537-.04*back)
    paper.rotation.set(-.061,.039+.108*turn,-.046+.091*back)
    hero.animate(t+.539,{pitch:.233-.277*back,smile:.591+.409*back,yaw:.377*turn,
      left:reach(hero,paper,[-.194,-.061,0]),right:reach(hero,paper,[.199,-.041,0])})
    const enter=ease(t,.246,2.327)
    florist.root.position.x=(narrow?.538:.641)+.739*(1-enter)
    const offer=florist.root.worldToLocal(vec(narrow?.228:.306,1.162,.423))
    const arm=vec(-.207,.889,.16).lerp(offer,turn)
    florist.animate(t+.987,{walk:.512*sin(PI*enter),smile:.897,pitch:.053+.06*sin(PI*turn),yaw:-.441*turn,
      left:arm.toArray(),talk:.752*ease(t,1.222,2.028)})
    flower.rotation.set(.049,.477,.032+.148*turn)
    const x=mix(-.139,narrow?.127:.161,back)
    view(eye,aspect,[mix(-.297,-.763,back),1.417,mix(1.477,3.587,back)],
      [x,mix(1.246,1.336,back),mix(.507,.068,back)],mix(31.581,40.932,back),mix(.588,1.724,back),.081)
  }
}

export function makeFilm(scene){
  const sets=new Map()
  let last
  return ({t,aspect,camera,beat})=>{
    const id=beat===1?0:beat
    if(!sets.has(id)){
      const stage=group(scene),s=scenery(stage)
      const water=dawn(stage,s,beat<3,id===0||id===4)
      const update=[begin,begin,arrive,repair,portrait,keepsake][id](stage,s)
      s.finish()
      sets.set(id,{stage,update,water})
    }
    const item=sets.get(id)
    if(last!==item){
      if(last)last.stage.visible=false
      item.stage.visible=true
      last=item
    }
    t=Math.max(0,Math.min(3.5,t))
    item.water(beat===4?Math.min(2,t):t)
    item.update(t,aspect,camera,beat)
  }
}

