import * as T from './vendor/three.module.js'
import {makeMinjae,sculpt} from './minjae.js'
import {makeSora} from './sora.js'
import {parkedScooter,rider,ridingHelmet} from './rider-preview.js'

const {PI,sin,cos}=Math
const {smoothstep:step}=T.MathUtils
const vec=(...a)=>new T.Vector3(...a)
const cream='#fff1cb',ink='#32344a',copper='#b26a46',coral='#da503b',mint='#22877e'
function artwork(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map})
}

// 가게 주인의 볼펜 글씨. 같은 글자도 높이와 기울기를 조금씩 다르게 쓴다.
const strokes={
  민:'M13 15L14 51 51 49 52 13 14 15 M77 6L75 64 M23 64L22 86 81 84',
  재:'M10 23L49 18 M31 22Q28 54 5 73 M27 42L49 65 M63 9L60 84 M62 40L85 37 M86 5L83 90',
  씨:'M20 23Q19 54 4 73 M17 47L30 68 M50 19Q46 52 33 68 M45 43L65 68 M83 6L80 91',
  덕:'M48 12L12 15 13 49 52 46 M50 28L78 25 M80 5L77 58 M19 67L76 64 75 90',
  분:'M22 6L23 35 74 32 75 4 M24 21L72 18 M8 49L92 45 M52 48L50 68 M23 64L22 86 81 83',
  에:'M26 21C1 22 2 71 25 68C49 66 49 16 23 22 M43 41L61 40 M63 11L61 82 M84 5L82 91',
  오:'M51 9C12 8 13 53 50 51C84 51 90 7 47 10 M51 52L49 79 M5 81L93 77',
  늘:'M22 4L22 32 80 30 M5 46L93 43 M22 56L76 53 75 68 24 71 23 87 82 84',
  도:'M76 14L21 16 22 55 79 51 M49 55L48 78 M5 82L94 79',
  맛:'M11 15L12 49 49 46 48 13 12 15 M70 6L68 56 M69 27L90 25 M47 57Q41 80 10 89 M41 71L78 89',
  있:'M31 11C4 11 7 53 33 50C63 47 61 8 30 11 M77 4L76 56 M32 59Q27 79 9 90 M25 74L40 87 M67 58Q61 78 46 88 M60 72L83 89',
  게:'M9 26L41 22Q38 53 6 71 M46 43L62 41 M64 10L62 83 M84 4L82 91',
  잘:'M11 14L49 11 M31 14Q28 36 5 47 M25 30L49 43 M69 5L67 47 M68 25L89 22 M18 55L71 53 70 68 20 70 19 87 77 85',
  먹:'M10 13L12 50 49 47 48 11 12 13 M50 29L78 26 M80 5L77 58 M19 67L76 64 75 90',
  었:'M30 12C4 12 5 52 32 49C59 46 55 9 28 12 M51 30L78 27 M80 5L78 56 M32 59Q27 79 9 90 M25 74L40 87 M67 58Q61 78 46 88 M60 72L83 89',
  습:'M51 4Q43 24 14 34 M42 19L82 31 M6 48L93 45 M23 57L24 88 76 85 77 54 M26 72L75 69',
  니:'M16 21L16 65 61 61 M79 6L76 90',
  다:'M53 22L14 25 15 67 57 63 M72 5L69 90 M72 42L94 39',
  동:'M74 9L22 11 23 33 78 31 M49 33L48 46 M7 50L93 47 M50 58C12 60 15 93 52 88C88 84 79 55 46 59',
  네:'M11 22L11 66 47 61 M38 41L61 39 M63 11L61 82 M84 5L82 91',
  이:'M36 20C5 18 1 73 32 69C61 66 64 16 31 20 M79 5L76 91',
  웃:'M49 7C15 10 16 39 52 36C87 32 76 3 46 8 M6 50L94 46 M50 48L49 62 M49 61Q41 80 14 90 M43 73L82 88',
  들:'M75 8L21 10 21 33 77 30 M7 46L92 43 M22 57L76 54 75 69 23 71 23 88 82 85',
  드:'M76 15L20 18 21 55 79 51 M6 81L91 78',
  림:'M12 14L48 12 47 29 13 31 13 50 55 47 M77 4L76 55 M22 64L23 90 76 87 76 62 23 64',
  '.':'M15 77L17 79'
}
function gratitude(g,w,h){
  g.fillStyle='#fff3d9'
  g.fillRect(0,0,w,h)
  g.strokeStyle='#efc8a9'
  g.lineWidth=2
  for(let y=104;y<h;y+=74){
    g.beginPath()
    g.moveTo(40,y)
    g.lineTo(w-40,y)
    g.stroke()
  }
  function write(text,x,y,size,color){
    g.strokeStyle=color
    g.lineWidth=6.6
    g.lineJoin=g.lineCap='round'
    for(const ch of text){
      if(ch!==' '){
        g.save()
        g.translate(x,y+3*sin(x))
        g.scale(size/100,size/100)
        g.transform(1,.026*sin(x*.7),-.07+.031*sin(x*.2),1,0,0)
        g.stroke(new Path2D(strokes[ch]))
        g.restore()
      }
      x+=size*(ch===' '?.51:.99)
    }
  }
  write('민재 씨 덕분에 오늘도',129,117,91,'#463749')
  write('맛있게 잘 먹었습니다.',126,284,88,'#463749')
  write('동네 이웃들 드림',376,505,61,'#994934')
  g.lineWidth=6
  g.strokeStyle='#ef9670'
  g.beginPath()
  g.moveTo(135,396);g.quadraticCurveTo(523,375,927,382);g.stroke()
  g.translate(295,538)
  for(let i=0;i<5;i++){
    g.fillStyle='#ee9079'
    g.rotate(PI*2/5)
    g.beginPath();g.ellipse(0,24,15,22,0,0,2*PI);g.fill()
  }
  g.fillStyle='#f8ca61';g.beginPath();g.arc(0,0,13,0,PI*2);g.fill()
}
function makeNote(){
  const root=new T.Group()
  const cover=new T.Mesh(new T.BoxGeometry(.387,.251,.004),new T.MeshStandardMaterial({color:'#d4905f'}))
  cover.rotation.z=.084
  cover.position.set(.003,-.013,-.007)
  root.add(cover)
  const sheet=new T.Mesh(new T.PlaneGeometry(.37,.234,24,2),artwork(1152,728,gratitude))
  const pos=sheet.geometry.attributes.position
  for(let i=0;i<pos.count;i++)pos.setZ(i,.32*pos.getX(i)**2)
  root.add(sheet)
  // 엄지는 종이 앞에, 나머지 네 손가락은 뒤에 놓고 팔의 손목 목표와 연결한다.
  root.add(sculpt('편지를 받친 손',({oval,sweep})=>{
    const skin='#fbc79f'
    for(const s of [-1,1]){
      oval(skin,.196*s,-.079,-.007,.036,.052,.031,-.36*s,22,13)
      oval('#efaf80',.199*s,-.102,-.002,.034,.039,.033,-.35*s)
      for(let i=0;i<4;i++){
        const y=-.038-.019*i
        sweep(skin,[[.205*s,y,-.021],[.179*s,y+.002,-.026],[.142*s,y+.016,-.032]],.01)
      }
      sweep(skin,[[.209*s,-.074,.009],[.201*s,-.064,.027],[.183*s,-.055,.034],[.155*s,-.049,.027]],.017,.016,[0,0,1],t=>1.21-.41*t)
      oval(skin,.157*s,-.049,.028,.014,.0135,.013,-.4*s)
      oval('#ffdcb9',.16*s,-.049,.040,.0105,.0088,.003,-.28*s)
    }
  }))
  return root
}

function street(scene){
  const pieces=[],leaves=[],lit=[],iron=[],cards=[]
  const base=new T.Matrix4(),item=new T.Object3D()
  let seed=905
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=list=>list[Math.floor(rnd()*list.length)]
  const origin=(x=0,z=0,a=0)=>base.makeRotationY(a).setPosition(x,0,z)
  function add(list,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    item.position.set(x,y,z)
    item.rotation.set(rx,ry,rz)
    item.scale.set(w,h,d)
    item.updateMatrix()
    list.push([base.clone().multiply(item.matrix),color])
  }
  const box=(...v)=>add(pieces,...v)
  const bulb=(...v)=>add(lit,...v)
  const round=(...v)=>add(iron,...v)
  const bud=(...v)=>add(leaves,...v)
  function sign(text,c,x,y,z,w,h,angle=0){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),artwork(640,Math.floor(640*h/w),(g,cw,ch)=>{
      g.fillStyle=c;g.fillRect(0,0,cw,ch)
      g.fillStyle=g.strokeStyle=cream;g.lineWidth=4
      g.strokeRect(10,10,cw-20,ch-20)
      g.textAlign='center';g.textBaseline='middle';g.font='890 '+Math.floor(ch*.64)+'px P, sans-serif'
      g.fillText(text,cw*.5,ch*.51,cw*.84)
    }))
    mesh.position.set(x,y,z)
    mesh.rotation.y=angle
    mesh.applyMatrix4(base)
    cards.push(mesh)
  }
  function pot(x,z,k){
    round(copper,x,.353,z,.183,.418,.183)
    round('#df855a',x,.554,z,.214,.074,.214)
    round('#65423b',x,.591,z,.177,.01,.177)
    for(let i=0;i<8;i++){
      const a=2.41*i
      bud(i%2?'#4c9262':'#80aa4a',x+.132*sin(a),.63+i*.018,z+.116*cos(a),.13,.124,.1)
      if(k)bud(i%2?'#ffbb48':'#ed7255',x+.134*sin(a),.736+i*.018,z+.12*cos(a),.043,.048,.038)
    }
  }
  function tree(x,z,pink){
    round('#775149',x,1.44,z,.114,2.7,.114)
    box('#94726b',x,.22,z,.74,.21,.74)
    for(let i=0;i<11;i++){
      const a=i*2.4
      const shade=pink?['#ee9393','#ffb7b2','#ffd0bf']:['#5f955e','#94b455','#bcd260']
      const spread=.94+.075*cos(a*1.4)
      bud(shade[Math.floor(i/4)],x+.69*cos(a),2.71+i*.139,z+.74*sin(a),spread,.82+.071*sin(a),.87,i,a)
    }
  }
  function shop(i,side){
    const main=i===0&&side===1
    const x=i*5.62-.74
    origin(x,-5.62*side,side===1?0:PI)
    const k=(20-i+2*side)%8
    const c=main?coral:pick(['#3a8282','#d67348','#d89d49','#796381','#ac6461','#3f7197'])
    const h=5.94+Math.floor(rnd()*3)*2.19
    const facade=pick(['#ebbd9c','#e9ba92','#e5cfab','#a3beb3','#f4d9b6'])
    box(facade,0,h/2,-2.31,5.61,h,4.62)
    box(ink,0,h,-2.31,5.66,.18,4.81)
    box(cream,0,h-.17,-2.31,5.63,.16,4.76)
    box(ink,0,1.39,.019,5.44,2.68,.12)
    for(let j=-2;j<=2;j++){
      const u=1.064*j
      box('#91563d',u,1.36,.096,1.043,2.35,.113)
      bulb(j?(j%2?'#ffe6af':'#ffce85'):'#976657',u,1.499,.158,.959,1.977,.044)
      box(cream,u,2.093,.195,.98,.049,.061)
      if(j){
        box('#874739',u,.575,.181,.97,.264,.079)
        box('#723b36',u,.897,.245,1.07,.068,.214)
        for(let m=-1;m<=1;m++){
          const height=.16+.29*rnd()
          const cx=u+m*.294
          if(k===3||k===6||main&&j<0){
            round('#e8c59e',cx,1.037,.256,.122,.164,.122)
            bud(m===0?'#9fae62':'#fe9256',cx,1.16,.256,.117,.123,.117)
            bud('#6da675',cx+.048,1.28,.256,.059,.034,.054)
          }else if(k===7||k===2){
            round('#677f86',cx,1.047,.264,.072,.245,.072)
            round(cream,cx,1.214,.264,.047,.102,.047)
            round(c,cx,1.077,.264,.074,.121,.074)
          }else{
            box([cream,c,coral][m+1],cx,.924+height/2,.247,.252,height,.17)
            box(cream,cx,.957+height/2,.342,.161,.062,.014)
          }
        }
        if(main){
          round(ink,u,2.324,.307,.012,.462,.012)
          round(c,u,2.037,.307,.121,.108,.121)
          bulb('#fff5bc',u,1.98,.307,.115,.086,.115)
        }
      }
    }
    box('#834d3a',0,1.42,.219,.94,2.51,.074)
    box('#525665',0,1.62,.27,.793,1.7,.065)
    box(cream,.321,1.169,.318,.057,.448,.072)
    box('#b59079',0,.17,.352,1.37,.087,.63)
    for(let j=-6;j<7;j++){
      const tint=j%2?cream:c
      box(tint,j*.43,2.651,.486,.43,.086,1.03,.224)
      box(tint,j*.43,2.45,.968,.431,.237,.058)
    }
    box(c,0,3.153,.15,5.39,.849,.32)
    const shops=['나무책방','하루사진관','초록약국','새봄세탁','소담슈퍼','별빛문구','꽃잎다방','달빛빵집']
    if(side===1||i%2)sign(main?'봄날분식':shops[k],c,0,3.153,.33,5.27,.767)
    for(let j=0;j<(h-3.8)/2.19;j++){
      for(const o of [-1,1]){
        const y=4.727+j*2.19,u=o*1.28
        box(cream,u,y,.056,1.96,1.48,.15)
        box(ink,u,y,.142,1.81,1.354,.069)
        if(rnd()>.55)bulb('#ffdc9b',u,y,.191,1.678,1.212,.054)
        else box('#536e88',u,y,.191,1.678,1.212,.054)
        box(cream,u,y,.233,.046,1.25,.036)
        box(ink,u,y-.721,.166,2.13,.068,.58)
      }
    }
    if(main){
      sign('영업 중',mint,0,1.775,.327,.637,.238)
      sign('봄날분식',coral,-1.59,1.635,.299,1.58,.421)
      sign('김밥 · 떡볶이','#a83c2c',1.586,1.647,.31,1.624,.412)
      for(let j=-2;j<=2;j++){
        const u=2.195+j*.124
        round('#ea9051',u,.324,.56,.057,.38,.057)
        round(cream,u,.372,.56,.059,.121,.059)
      }
      for(let j=0;j<3;j++){
        box('#bf6239',1.989,.192+.101*j,.728,.85,.061,.046)
        box('#f1b95f',1.989,.228+.101*j,.729,.797,.022,.047)
      }
      box('#94503e',-2.269,.643,.873,.674,.936,.094,-.127)
      box('#164f50',-2.269,.643,.933,.559,.826,.032,-.127)
      for(let n=0;n<4;n++)box(cream,-2.269,.872-n*.128,.928+n*.018,.403-.041*n,.024,.023,-.127)
    }
    pot(-1.45,.628,true)
    pot(1.156,.683,false)
    if(i%2===0)tree(2.54,1.55,main||i%4===0)
  }

  box('#625f70',-19,-.054,0,140,.108,15)
  for(let i=-18;i<9;i++)box('#ffc567',i*4,.004,0,2,.008,.102)
  for(const side of [-1,1]){
    box('#dbaf8e',-19,.064,side*5.2,140,.128,3.41)
    box(cream,-19,.005,side*3.4,140,.009,.085)
    for(let j=-33;j<=14;j++){
      box('#e0bfac',j*2,.072,side*3.59,1.976,.144,.167)
      box('#cc9f82',j*2,.13,side*4.637,.024,.006,1.91)
    }
    for(let i=-10;i<5;i++)shop(i,side)
    origin()
    for(let i=-6;i<3;i++){
      const x=i*10-3.9,z=side*3.84
      round(ink,x,2.428,z,.056,4.856,.056)
      round('#4b505b',x,.61,z,.091,1.02,.091)
      round(copper,x,1.133,z,.093,.134,.093)
      box(ink,x,4.59,z-side*.513,.085,.091,1.13)
      box(ink,x,4.52,z-side*1.053,.531,.106,.29)
      bulb('#fff4c9',x,4.456,z-side*1.053,.458,.063,.257)
      for(let j=0;j<8;j++){
        const a=PI*j/8,b=PI*(j+1)/8
        const dy=.396*(sin(a)-sin(b))
        box(ink,x+(j+.5)*1.25,4.798-.198*(sin(a)+sin(b)),z,1.267,.015,.015,0,0,Math.atan2(dy,1.25))
      }
    }
    for(let j=0;j<16;j++)bud('#b39398',side*86,-2.91,j*7-54,7,3+rnd()*4,9)
  }
  function batch(rows,geo,material,shade=false){
    const mesh=new T.InstancedMesh(geo,material,rows.length)
    const color=new T.Color()
    rows.forEach(([m,c],i)=>{
      mesh.setMatrixAt(i,m)
      mesh.setColorAt(i,color.set(c))
    })
    mesh.receiveShadow=shade
    scene.add(mesh)
  }
  const opaque=new T.MeshLambertMaterial(),block=new T.BoxGeometry()
  batch(pieces,block,opaque,true)
  batch(leaves,new T.IcosahedronGeometry(1,1),opaque)
  batch(iron,new T.CylinderGeometry(1,.89,1,12),opaque)
  batch(lit,block,new T.MeshBasicMaterial())
  scene.add(...cards)
  const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:'#fff0b1',transparent:true,opacity:.83}),76)
  const dots=Array.from({length:dust.count},()=>[rnd()*PI*2,rnd()*6-3,rnd()*3.1,rnd()*5-5])
  dust.frustumCulled=false
  scene.add(dust)
  return (t,x)=>{
    dots.forEach(([a,u,v,w],i)=>{
      item.position.set(x+u+.63*cos(a+t*.48),.18+(v+t*.105)%3.1,w+.28*sin(a+t*.57))
      item.scale.setScalar(.008*(.66+.34*sin(a+1.6*t)))
      item.rotation.set(a,t*.43,a)
      item.updateMatrix()
      dust.setMatrixAt(i,item.matrix)
    })
    dust.instanceMatrix.needsUpdate=true
  }
}
function sunrise(scene){
  scene.fog=new T.FogExp2('#ffe2c1',.039)
  const sky=new T.Mesh(new T.SphereGeometry(94,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        vec3 col=mix(vec3(1.,.715,.408),vec3(.94,.35,.332),smoothstep(-.01,.23,d.y));
        col=mix(col,vec3(.21,.33,.71),smoothstep(.2,.58,d.y));
        float a=distance(d,normalize(vec3(-1.,.123,.024)));
        col+=vec3(1.,.73,.31)*(.81*exp(-10.*a)+.064*exp(-2.*a));
        col+=vec3(1.,1.,.89)*(1.-smoothstep(.041,.042,a));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.frustumCulled=false
  sky.renderOrder=-2
  scene.add(sky)
  const fill=new T.DirectionalLight('#fff1d8',1.39)
  fill.position.set(2,2.84,5.32)
  const key=new T.DirectionalLight('#ffb879',2.57)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:.1,far:17})
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias=.008
  key.shadow.bias=-.00024
  scene.add(key,key.target,fill,new T.HemisphereLight('#fce2d1','#d0a0a2',1.67))
  return x=>{
    key.position.set(x-7,3.69,-4.36)
    key.target.position.set(x,.65,-2.78)
  }
}

export function makeCareerScene(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.023,148)
  const sun=sunrise(scene),motes=street(scene)
  const hero=makeMinjae(),sora=makeSora(),note=makeNote(),cap=ridingHelmet()
  const body=hero.root.getObjectByName('body')
  sora.root.position.set(-6.71,.13,-4.143)
  sora.root.scale.setScalar(.946)
  const parked=parkedScooter(),bike=rider()
  scene.add(hero.root,sora.root,note,cap,parked,bike)
  parked.position.set(.416,.004,-3.037)
  parked.rotation.y=.185
  /** @param {[number,number,number]} target */
  function frame(eye,target,angle,width,up,shift=0){
    camera.position.fromArray(eye);camera.lookAt(...target)
    const d=camera.position.distanceTo(vec(...target))
    camera.fov=Math.max(angle,2*Math.atan(width/(d*2*camera.aspect))*180/PI)
    camera.setViewOffset(camera.aspect,1,-shift*camera.aspect,up,camera.aspect,1)
  }
  function hold(object,x,y,z){
    return hero.root.worldToLocal(object.localToWorld(vec(x,y,z))).toArray()
  }
  function read(t,mobile){
    const push=step(t,.03,3.51)
    hero.root.position.set(-.96,.13,-3.89)
    hero.root.rotation.y=PI
    note.position.set(-.957+.009*sin(t*1.42),1.371+.054*push+.006*sin(2.1*t),-4.327)
    note.rotation.set(-.625+.133*push,.124+.029*sin(1.4*t),.058-.081*push)
    hero.animate(t,{pitch:.58,smile:.6,
      left:hold(note,.183,-.057,-.017),right:hold(note,-.183,-.057,-.017)})
    const center=note.position
    frame([-.85-.047*push,1.769-.064*push,-3.892-.03*push],
      [center.x,center.y,center.z],43,.489,mobile?.103:.08)
  }
  function decide(t,mobile){
    const lift=step(t,.34,2.056),smile=step(t,1.68,3.18),glance=step(t,2.86,4.5)
    hero.root.position.set(-.786,.13,-3.836)
    hero.root.rotation.y=-.053-.263*glance
    cap.position.set(-.852-.039*glance,1.031+.186*lift+.006*sin(t*2.45),-3.523)
    cap.rotation.set(.06+.11*lift,.839+.102*lift-.172*glance,-.096+.076*lift)
    hero.animate(t,{pitch:.39-.458*smile+.034*sin(t*1.61),yaw:-.105-.204*smile,
      talk:t<3.3?.55:0,smile:.376+.56*smile,left:hold(cap,-.159,-.09,-.071),right:hold(cap,.013,-.052,.181)})
    const pan=step(t,.1,5.81)
    frame([-2.11+.62*pan,1.53-.32*pan,mobile?.41:.16-.49*pan],[mobile?.155:.034,1.109,-3.492],
      mobile?43:39,mobile?3.075:2.81,mobile?.122:.085)
  }
  // 출발과 감속을 적분한 경로. 마지막 정차 뒤에도 카메라가 잠시 더 따라간다.
  function depart(t,mobile){
    const ramp=(v,d)=>v<=0?0:v<d?v*v/(2*d):v-d*.5
    const dist=5.187*(ramp(t,2.418)-ramp(t-8.32,2.5))
    function lane(s){return -3.037+1.464*step(s,0,6.96)-1.442*step(s,34.36,42.68)}
    const x=.416-dist,z=lane(dist)
    const yaw=Math.atan2(lane(dist+.061)-lane(dist-.061),.122)
    sora.root.visible=dist<15
    if(sora.root.visible){
      const turn=1.1-2.2*step(dist,.06,12)
      sora.root.rotation.y=turn*.59
      sora.animate(t,{smile:.99,yaw:turn*.34,pitch:.088,wave:.88+.12*sin(4.6*t),
        left:[-.316+.042*cos(4.8*t),1.5+.042*sin(4.8*t),.136]})
    }
    bike.position.set(x,.005+.004*sin(dist*2.9),z)
    bike.rotation.set(-.084*sin(PI*2*step(dist,0,6.96))+.068*sin(PI*2*step(dist,34.36,42.68)),yaw,0,'YXZ')
    const speed=Math.max(0,Math.min(1,t/2.418,(10.82-t)/2.5))
    bike.userData.ride?.(dist,speed,0,t>=8.32)
    const orbit=step(t,.05,6.88),rise=step(t,6.1,11.82)
    const a=-.924+(mobile?2.42:2.289)*orbit
    const gap=3.71+.34*orbit+rise*.92
    const ahead=.371*orbit+.37*rise
    frame([x+gap*sin(a),1.083+.12*orbit+.638*rise,z+gap*cos(a)],
      [x-ahead,1.023+.362*rise,z+.067*rise],43,mobile?2.766:3.22,mobile?.119:.1)
  }
  function title(t,aspect,fresh){
    const wide=aspect>=1.23
    const portrait=!wide&&fresh
    const pan=.119*sin(t*.314)
    bike.position.set(.493,.007,-2.466)
    bike.rotation.set(0,2.302,0,'YXZ')
    bike.userData.ride?.(0,0,0,true)
    const x=bike.position.x,z=bike.position.z
    frame([x+4.236+pan*.33,1.112+.034*cos(.46*t),z+.712-pan],
      [x-.036,.832,z],wide?35:portrait?56:60,portrait?2.255:2.428,wide?-.02:portrait?.066:.097,wide?.2:.04)
  }
  function update(cut,t,aspect,fresh=true){
    camera.aspect=aspect
    const mobile=aspect<.84
    note.visible=cut==='letter'
    cap.visible=cut==='decision'
    body.visible=hero.handL.visible=hero.handR.visible=!note.visible
    sora.root.visible=false
    hero.root.visible=parked.visible=note.visible||cap.visible
    bike.visible=cut==='dawn'||cut==='title'
    bike.userData.parked(cut==='title',t)
    if(cut==='title')title(t,aspect,fresh)
    else if(note.visible)read(t,mobile)
    else if(cap.visible)decide(t,mobile)
    else depart(t,mobile)
    const x=bike.visible?bike.position.x:0
    sun(x);motes(t,x)
  }
  return {scene,camera,update}
}
