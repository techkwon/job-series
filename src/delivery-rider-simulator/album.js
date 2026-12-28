import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'

const cube=new T.BoxGeometry()
const colors=new Map()
function block(parent,color,x,y,z,w,h,d){
  if(!colors.has(color))colors.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
  const obj=new T.Mesh(cube,colors.get(color))
  obj.position.set(x,y,z)
  obj.scale.set(w,h,d)
  obj.castShadow=obj.receiveShadow=true
  parent.add(obj)
  return obj
}
function paper(parent,x,z,back=false){
  const canvas=document.createElement('canvas')
  canvas.width=700;canvas.height=820
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const plane=new T.Mesh(new T.PlaneGeometry(.255,.299),new T.MeshBasicMaterial({map}))
  plane.position.set(x,0,z)
  if(back)plane.rotation.y=Math.PI
  parent.add(plane)
  const g=canvas.getContext('2d')
  return draw=>{draw(g);map.needsUpdate=true}
}

function flower(g,x,y,r){
  g.save();g.translate(x,y)
  for(let i=0;i<5;i++){
    g.rotate(2*Math.PI/5)
    g.fillStyle='#ffded6'
    g.beginPath();g.ellipse(0,-r*.63,r*.38,r*.54,0,0,2*Math.PI);g.fill()
  }
  g.fillStyle='#ffbf54';g.beginPath();g.arc(0,0,r*.26,0,2*Math.PI);g.fill()
  g.restore()
}
function page(g,photo,label,caption,tilt){
  g.fillStyle='#fff5dd';g.fillRect(0,0,700,820)
  g.textAlign='center'
  g.fillStyle='#8d5444';g.font='800 43px P,sans-serif'
  g.fillText(label,350,85)
  g.save();g.translate(350,386);g.rotate(tilt)
  g.shadowColor='#6c472d42';g.shadowOffsetY=9;g.shadowBlur=18
  g.fillStyle='white';g.fillRect(-302,-247,604,504)
  g.shadowColor='transparent'
  if(photo)g.drawImage(photo,-280,-226,560,440)
  else{
    g.fillStyle='#f4d7c2';g.fillRect(-280,-226,560,440)
    g.strokeStyle='#fffdf1';g.lineWidth=6;g.setLineDash([12,12])
    g.strokeRect(-260,-206,520,400)
    flower(g,0,-10,64)
  }
  g.fillStyle='#ed9b7aaf'
  g.fillRect(-86,-266,172,44)
  g.restore()
  g.font='750 40px P,sans-serif';g.fillStyle='#704538'
  g.fillText(caption,350,744,640)
  if(tilt<0){
    g.fillStyle='#c56248'
    for(let i=-2;i<=2;i++){g.beginPath();g.arc(350+42*i,672,9,0,Math.PI*2);g.fill()}
  }
  flower(g,627,617,37)
}

export function makeAlbum(){
  const root=new T.Group(),lid=new T.Group(),ribbon=new T.Group()
  const ink='#175857',gold='#ffcf78',red='#b52642'
  const base=block(root,ink,0,0,-.021,.27,.316,.01)
  block(root,'#fff2cd',.002,0,0,.256,.302,.033)
  for(let i=-2;i<=2;i++)block(root,'#dfc096',.002,0,i*.005,.257,.303,.001)
  block(root,'#114348',-.131,0,0,.013,.316,.048)
  lid.position.set(-.132,0,.023)
  root.add(lid)
  const cover=block(lid,ink,.132,0,0,.27,.316,.009)
  const face=paper(lid,.132,.0048)
  const left=paper(lid,.132,-.005,true),right=paper(root,0,.017)
  lid.add(ribbon)
  ribbon.position.set(.132,0,.006)
  block(ribbon,red,0,-.084,0,.271,.028,.005)
  block(ribbon,'#ef4d57',-.083,0,.001,.027,.318,.005)
  ribbon.add(sculpt('두 겹의 비단 리본',({sweep,oval})=>{
    for(const s of [-1,1]){
      sweep('#ff5269',[[0,-.084,.012],[.044*s,-.054,.027],[.068*s,-.06,.02],[.061*s,-.08,.011],[0,-.084,.009]],.011,.004,[0,0,1],false,25)
      sweep('#dd334c',[[0,-.084,.009],[.026*s,-.11,.018],[.053*s,-.135,.01]],.011,.003)
    }
    oval('#ff8d89',0,-.084,.024,.018,.016,.014)
  }))
  let first,last,kind
  function print(photos,handmade){
    if(kind!==handmade){
      kind=handmade
      cover.material=base.material=colors.get(ink)
      face(g=>{
        g.fillStyle=handmade?'#a45035':'#195e5b';g.fillRect(0,0,700,820)
        g.strokeStyle=gold;g.lineWidth=4;g.strokeRect(23,22,654,776)
        g.setLineDash([7,10]);g.strokeRect(34,33,632,754)
        g.fillStyle=gold;g.textAlign='center';g.font='800 70px P,sans-serif'
        g.fillText('우리의 봄',394,306)
        g.fillStyle='#fff4d7';g.font='700 33px P,sans-serif'
        g.fillText('소라에게, 민재가',394,383)
        flower(g,391,157,54);flower(g,545,461,28);flower(g,591,432,15)
      })
    }
    if(first!==photos.first){
      first=photos.first
      left(g=>page(g,first,'한 달 전','벚꽃이 내리던 날',-.048))
    }
    if(last!==photos.last){
      last=photos.last
      right(g=>page(g,last,'소라의 생일',last?'우리, 내년에도 여기서.':'오늘 같이 찍을 자리',.04))
    }
  }
  function open(f,tied){
    lid.rotation.y=-Math.PI*f
    ribbon.visible=tied
  }
  return {root,print,open}
}

// 앨범은 손에서 건넨 뒤 같은 물체를 탁자 위에 내려놓고 표지를 젖힌다.
export function makeDesk(){
  const scene=new T.Scene()
  scene.background=new T.Color('#573330')
  scene.add(new T.HemisphereLight(0xfff0e2,0xffd5be,1.65))
  const lamp=new T.DirectionalLight(0xffe0ad,1.86)
  lamp.position.set(-.85,.82,1.35);lamp.castShadow=true
  Object.assign(lamp.shadow.camera,{left:-.8,right:.8,bottom:-.8,top:.8,near:.05,far:5})
  lamp.shadow.bias=-.0002
  scene.add(lamp)
  const wood=['#a15d41','#ae6849','#a55c43','#99563e']
  for(let j=-6;j<=6;j++){
    block(scene,wood[(j+8)%4],0,j*.127,-.054,2.8,.125,.052)
    for(let n=0;n<5;n++){
      block(scene,'#8d4f39',Math.sin(j*8+n*32)*.51,j*.127-.049+.021*n,-.0278,.22+.17*Math.cos(j+n),.0006,.0003)
    }
  }
  scene.add(sculpt('책 옆에 떨어진 꽃잎',({oval})=>{
    for(let j=0;j<58;j++){
      const x=.33*Math.cos(45*j)*(1+(j%11)*.16),y=.19*Math.sin(45*j)*(1+(j%7)*.31)
      if(Math.abs(x)<.295&&Math.abs(y)<.183)continue
      oval(j%2?'#ffd3cc':'#ffaeae',x,y,-.024,.008,.014,.003,j*1.14,10,5)
    }
  }))
  return scene
}

// 집에 돌아온 날마다 사진 옆 메모에 점 하나가 늘어난다.
export function makeJournal(desk){
  const root=new T.Group()
  desk.add(root)
  root.visible=false
  const print=new T.Group(),pad=new T.Group()
  root.add(print,pad)
  print.position.set(-.124,.018,.009)
  print.rotation.z=.128
  block(print,'#fffae8',0,0,-.005,.261,.305,.009)
  const picture=paper(print,0,.0004)
  pad.position.set(.141,-.018,.009)
  pad.rotation.z=-.1
  pad.scale.setScalar(.87)
  block(pad,'#1a5752',0,0,-.011,.275,.333,.019)
  const note=paper(pad,0,.001)
  for(let i=-3;i<=3;i++){
    const ring=new T.Mesh(new T.TorusGeometry(.018,.0028,7,18),new T.MeshStandardMaterial({color:'#a76f42'}))
    ring.position.set(i*.034,.151,.005)
    ring.rotation.y=1.34
    ring.castShadow=true
    pad.add(ring)
  }
  const pen=new T.Group()
  root.add(pen)
  pen.position.set(.315,-.052,-.014)
  pen.rotation.z=-.34
  const stick=(color,r1,r2,h,y)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(r1,r2,h,8),new T.MeshStandardMaterial({color}))
    mesh.position.y=y;mesh.castShadow=true
    pen.add(mesh)
  }
  stick('#eeaa41',.012,.012,.235,0)
  stick('#ffdda4',.012,.002,.036,-.135)
  stick('#28344d',.003,0,.009,-.156)
  stick('#666e78',.013,.013,.023,.12)
  stick('#f58f79',.011,.011,.024,.14)
  let previous,printed
  function update(photo,count,total){
    root.visible=true
    if(printed!==photo){
      printed=photo
      picture(g=>{
        g.fillStyle='#fffbea';g.fillRect(0,0,700,820)
        g.drawImage(photo,23,22,654,566)
        g.textAlign='center';g.fillStyle='#654633';g.font='800 46px P'
        g.fillText('봄날의 우리 둘',350,710)
        flower(g,605,680,41)
      })
    }
    const key=count+'/'+total
    if(previous!==key){
      previous=key
      note(g=>{
        g.fillStyle='#fff6da';g.fillRect(0,0,700,820)
        g.textAlign='center';g.fillStyle='#95522f';g.font='850 55px P'
        g.fillText('소라의 생일까지',350,157)
        g.fillStyle='#135c58';g.font='950 112px P';g.fillText('D−'+[30,23,16,9,2,1][count],350,321)
        g.fillRect(66,399,568,5)
        g.fillStyle='#614831';g.font='750 47px P';g.fillText('앨범 저금통',350,503)
        g.font='900 75px P';g.fillText(total.toLocaleString('ko-KR')+'원',350,614)
        for(let i=0;i<5;i++){
          g.fillStyle=i<count?'#cd5b45':'#e6d5b1'
          g.beginPath();g.arc(169+90*i,711,21,0,2*Math.PI);g.fill()
        }
      })
    }
  }
  return {update,root}
}
