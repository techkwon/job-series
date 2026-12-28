import * as T from './vendor/three.module.js'

// 카메라, 하늘, 인물 조명은 장면의 연출 쪽에서 제어한다. 출입문은 월드 +X로 미는 구조.
export function buildStreet(scene,time='dusk'){
  const street=new T.Group(),door=new T.Group()
  street.name='우리동네 골목';door.name='우리동네 마트 미닫이문'
  scene.add(street);street.add(door)
  const morning=time==='morning',night=time==='night'
  const pi=Math.PI,ink='#292839',cream='#ffefcd',mint='#208981',orange='#fb7d30'
  let seed=1948
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const choose=colors=>colors[Math.floor(rand()*colors.length)]
  const exterior=new T.MeshStandardMaterial({roughness:.87})
  const interior=new T.MeshStandardMaterial({roughness:.81,emissive:'#582c15',emissiveIntensity:morning?.62:1.25})
  const light=new T.MeshBasicMaterial({toneMapped:false})
  const metal=new T.MeshStandardMaterial({roughness:.45,metalness:.18})
  const cube=new T.BoxGeometry()
  const cylinder=new T.CylinderGeometry(1,1,1,12)
  const tapered=new T.CylinderGeometry(1,.76,1,10)
  const orb=new T.SphereGeometry(1,12,7)
  const leaf=new T.IcosahedronGeometry(1,0)
  const ring=new T.TorusGeometry(1,.06,6,40)
  const batches=new Map(),model=new T.Object3D(),up=new T.Vector3(0,1,0)
  const vector=new T.Vector3()
  function instance(geo,mat,color,group){
    const key=group.id+'/'+geo.id+'/'+mat.id
    let batch=batches.get(key)
    if(!batch){
      batch={group,geo,mat,entries:[]}
      batches.set(key,batch)
    }
    model.updateMatrix()
    batch.entries.push([model.matrix.clone(),new T.Color(color)])
  }
  /** @param {T.BufferGeometry} [geo] @param {T.Material} [mat] */
  function shape(x,y,z,w,h,d,color,geo=cube,mat=exterior,rx=0,ry=0,rz=0,group=street){
    model.position.set(x,y,z);model.scale.set(w,h,d);model.rotation.set(rx,ry,rz)
    instance(geo,mat,color,group)
  }
  /** @param {T.Material} [mat] */
  function rod(a,b,r,c,mat=metal,group=street){
    vector.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    model.scale.set(r,vector.length(),r)
    model.position.set(a[0],a[1],a[2]).addScaledVector(vector,.5)
    model.quaternion.setFromUnitVectors(up,vector.normalize())
    instance(cylinder,mat,c,group)
  }
  /** @param {T.Material} [mat] */
  function line(points,r,c,mat=metal,group=street){
    for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,mat,group)
  }
  function paint(w,h,draw){
    const paper=document.createElement('canvas')
    paper.width=w;paper.height=h
    draw(paper.getContext('2d'),w,h)
    const texture=new T.CanvasTexture(paper)
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
    return texture
  }
  const sheet=new T.PlaneGeometry()
  function plane(x,y,z,w,h,mat,rx=0,ry=0,group=street){
    const p=new T.Mesh(sheet,mat)
    p.position.set(x,y,z);p.rotation.set(rx,ry,0);p.scale.set(w,h,1)
    p.receiveShadow=true
    group.add(p)
    return p
  }
  function sign(x,y,z,w,h,text,bg,fg,angle=0,group=street){
    const map=paint(Math.round(176*w/h),176,(c,a,b)=>{
      c.fillStyle=bg;c.fillRect(0,0,a,b)
      c.textBaseline='middle';c.textAlign='center'
      c.font='900 118px Town,"Apple SD Gothic Neo","Noto Sans KR",sans-serif'
      c.fillStyle=fg;c.fillText(text,a/2,b/2+6,a-28)
    })
    plane(x,y,z,w,h,new T.MeshBasicMaterial({map,toneMapped:false}),0,angle,group)
  }
  const halo=paint(128,128,c=>{
    const ramp=c.createRadialGradient(64,64,0,64,64,64)
    ramp.addColorStop(0,'rgba(255,255,255,1)')
    ramp.addColorStop(.26,'rgba(255,255,255,.45)')
    ramp.addColorStop(.68,'rgba(255,255,255,.10)')
    ramp.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=ramp;c.fillRect(0,0,128,128)
  })
  const blends=new Map()
  function gradient(color,opacity,additive=false){
    const key=color+'/'+opacity+'/'+additive
    if(!blends.has(key))blends.set(key,new T.MeshBasicMaterial({map:halo,color,transparent:true,
      opacity,depthWrite:false,toneMapped:false,blending:additive?T.AdditiveBlending:T.NormalBlending}))
    return blends.get(key)
  }
  function glow(x,y,z,w,h,strength){
    plane(x,y,z,w,h,gradient('#ffae52',morning?strength*.36:strength,true))
  }
  function pool(x,z,w,d,shadow=false,y=.005){
    const mat=shadow?gradient('#1d1526',.72):gradient('#ffb160',night?.65:morning?.17:.43,true)
    plane(x,y,z,w,d,mat,-pi/2)
  }

  // 반사색을 입힌 젖은 차도와 포석. 골목은 모퉁이를 지나 완만하게 올라간다.
  const pavement=paint(512,512,(c,w,h)=>{
    c.fillStyle='#655964';c.fillRect(0,0,w,h)
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=128*i+64*(j%2)
      c.fillStyle=choose(['#bc9d8f','#ad968f','#b89d92','#baaba1','#9d8c8d'])
      c.fillRect(x+1,64*j+1,126,62)
      c.fillStyle='#fff4d855';c.fillRect(x+2,64*j+1,124,3)
      c.fillStyle='#33203635';c.fillRect(x+2,64*j+59,124,3)
    }
    for(let i=0;i<9300;i++){
      c.fillStyle=i%2?'#fff2d520':'#1c152825'
      c.fillRect(rand()*w,rand()*h,rand()*4+1,rand()*2+.4)
    }
  })
  pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.repeat.set(7.2,1.8)
  const sidewalk=new T.MeshStandardMaterial({map:pavement,color:night?'#897c9e':morning?'#ffeae0':'#cfabb8',roughness:.76})
  plane(1,0,1.79,15,3.58,sidewalk,-pi/2)
  shape(1,-.105,1.79,15,.19,3.58,'#5b5063')
  for(let i=0;i<21;i++)shape(-6.15+i*.716,-.072,3.64,.708,.144,.134,choose(['#94858d','#8e7b7e','#9c8a8b']))
  // 차도 바닥 그림은 노면 재질에만 들어간다. 모든 조명, 건물, 표지판은 실제 입체다.
  const asphalt=paint(1536,768,(c,w,h)=>{
    c.fillStyle=night?'#222541':morning?'#7c7579':'#514661';c.fillRect(0,0,w,h)
    for(let i=0;i<46000;i++){
      c.fillStyle=i%3?'#211c3340':'#fce1ca32'
      c.fillRect(rand()*w,rand()*h,2+rand()*6,rand()*2+.3)
    }
    for(const [x,spread] of [[460,53],[842,102],[996,146],[1260,56]]){
      for(let j=0;j<510;j++){
        const y=rand()**1.8*h
        c.globalAlpha=(morning?.13:.56)*rand()*(1-y/h)
        c.fillStyle=choose(['#ffbb61','#f79384','#ffb170','#ffd88c','#e7b1dc'])
        c.fillRect(x+(rand()+rand()-1)*spread*(.85+y/h),y,rand()*27+2,rand()*4+1)
      }
    }
    c.globalAlpha=1
  })
  plane(0,-.138,6.8,24,6.7,new T.MeshStandardMaterial({map:asphalt,roughness:.35}),-pi/2)
  shape(0,-.136,3.96,24,.003,.056,'#ecc275')
  for(let i=-5;i<6;i++)shape(i*2.3,-.136,7.53,1.22,.003,.083,'#ebdebe')
  shape(-3.9,-.017,-.86,4.19,.03,3.25,'#6b6072')
  const slope=.054
  const ground=z=>Math.max(0,-z-2.45)*slope
  shape(-4,-.08+ground(-15),-15,4.25,.154,25.22,night?'#3b3d59':'#695a6c',cube,exterior,slope)
  for(const x of [-5.92,-2.12])shape(x,.015+ground(-14.9),-14.9,.049,.012,25.13,'#cea882',cube,exterior,slope)
  for(let j=0;j<15;j++){
    const z=-1.13-j*1.76
    for(const x of [-6.03,-1.96])shape(x,ground(z),z,.22,.19,1.755,'#83767b',cube,exterior,slope)
  }
  // 배수구와 맨홀
  for(let i=0;i<3;i++){
    const x=-4.67+i*5.1
    shape(x,-.126,3.809,.76,.02,.21,ink)
    for(let j=0;j<17;j++)shape(x-.344+.043*j,-.111,3.809,.015,.014,.20,'#625962')
  }
  shape(-1.76,-.126,4.85,.354,.019,.354,'#423a4b',cylinder)
  for(let k=0;k<2;k++)shape(-1.76,-.113,4.85,.324-k*.076,.139,.324-k*.076,'#7f7073',ring,metal,-pi/2)
  for(let i=-3;i<=3;i++)shape(-1.76,-.11,4.85+i*.052,.4-.011*i*i,.013,.015,'#716370')

  // 매장 외피와 유리창. 옆 유리와 미닫이문 면을 분리해 열었을 때 겹치지 않는다.
  const plaster=night?'#635c70':morning?'#d1bb9d':'#aa8f90',trim='#574958'
  shape(2,1.97,-5.04,8.03,4.02,.12,'#ffca80',cube,interior)
  shape(2,-.064,-2.48,8,.128,5,'#ffd38d',cube,interior)
  shape(2,3.085,-2.54,8,.13,5.04,'#ffce8c',cube,interior)
  for(const x of [-1.94,5.94]){
    shape(x,2.13,-2.48,.132,4.26,5.13,plaster)
    shape(x,2.13,-.024,.22,4.26,.235,plaster)
    for(let j=0;j<8;j++)shape(x,j*.55,.096,.22,.012,.006,trim)
  }
  shape(2,3.59,-.083,8,1.34,.235,plaster)
  shape(2,4.27,-2.46,8.15,.16,5.23,trim)
  shape(2,4.38,-.054,8.16,.06,.274,'#c6a384')
  for(let i=0;i<16;i++)shape(-2+i*.5,3.59,.038,.008,1.36,.006,trim)
  shape(2,3.75,.04,8,.01,.006,trim)
  function wall(x,w){
    shape(x,.231,-.015,w,.46,.166,plaster)
    shape(x,.468,.012,w,.049,.186,'#c8aca1')
    shape(x,.044,.072,w,.086,.043,trim)
    for(let i=-Math.floor(w/.8);i<=Math.floor(w/.8);i++)shape(x+i*.4,.24,.071,.009,.39,.007,trim)
  }
  wall(-.944,1.88);wall(3.75,4.23)
  const glass=new T.MeshBasicMaterial({color:night?'#a4ccfc':'#ffdfdb',opacity:night?.061:.086,transparent:true,depthWrite:false,side:T.DoubleSide})
  for(const [x,w] of [[-.93,1.9],[3.75,4.25]]){
    plane(x,1.681,-.016,w,2.4,glass)
    shape(x,1.004,-.023,w,.04,.053,ink)
  }
  for(const x of [-1.804,-.912,.132,1.669,3.07,4.442,5.82]){
    shape(x,1.482,-.016,.067,2.945,.085,ink)
    shape(x+.026,1.48,.029,.012,2.925,.007,'#f6c088',cube,interior)
  }
  shape(2,2.535,-.038,7.68,.066,.075,ink)
  shape(2,2.898,-.022,7.8,.107,.081,trim)
  shape(.898,2.53,.056,1.61,.116,.108,ink)
  plane(.9,2.727,-.016,1.43,.325,glass)
  shape(.891,.01,.005,1.43,.018,.143,'#bea490')
  plane(.9,1.248,.032,1.414,2.43,glass,0,0,door)
  for(const x of [.213,1.587])shape(x,1.248,.034,.061,2.441,.049,ink,cube,metal,0,0,0,door)
  for(const y of [.077,2.427])shape(.9,y,.034,1.4,.092,.05,ink,cube,metal,0,0,0,door)
  shape(.9,1.428,.035,1.33,.072,.008,mint,cube,interior,0,0,0,door)
  shape(.9,1.367,.035,1.33,.019,.009,orange,cube,interior,0,0,0,door)
  for(const y of [.951,1.288])rod([.44,y,.033],[.44,y,.077],.018,'#96796c',metal,door)
  rod([.44,.945,.07],[.44,1.296,.07],.021,'#e5be98',metal,door)
  shape(.429,1.12,.083,.007,.344,.011,'#fff4bd',cube,light,0,0,0,door)
  sign(1.126,1.81,.049,.495,.176,'영업 중',mint,cream,0,door)
  for(const s of [-1,1])rod([1.126+s*.168,1.897,.045],[1.126,2.029,.045],.004,ink,metal,door)
  shape(.9,2.545,.12,.312,.091,.039,'#1c2133')
  shape(.969,2.543,.141,.025,.012,.008,'#7dffd5',cube,light)

  // 차양의 패널과 봉제선, 받침살
  const pitch=.562
  for(let i=0;i<12;i++){
    const x=-1.674+i*.668
    for(const [a,b,color] of /** @type {[number, number, string][]} */ ([[0,.681,i%2?'#218a80':'#29978b'],[.681,.765,cream],[.765,1,orange]])){
      const s=(a+b)*.5
      shape(x,3.409-Math.sin(pitch)*s,.064+Math.cos(pitch)*s,.666,.038,b-a+.001,color,cube,exterior,pitch)
    }
    shape(x,2.795,.912,.666,.19,.032,i%2?'#ff782b':'#ff8537',cube,interior)
    shape(x,2.701,.913,.662,.012,.047,'#be5328')
    shape(x-.33,2.798,.929,.006,.19,.003,'#9a512e')
  }
  for(const x of [-1.92,.158,1.665,3.99,5.92]){
    line([[x,2.58,.02],[x,2.86,.882],[x,3.316,.07]],.022,trim)
  }
  shape(2,3.39,.083,8.21,.097,.146,trim)
  shape(1.89,3.884,.128,4.85,.721,.12,'#28504f')
  shape(1.89,3.884,.196,4.724,.61,.032,cream,cube,light)
  const wordmark=paint(1800,232,(c,w,h)=>{
    c.fillStyle='#fff6d9';c.fillRect(0,0,w,h)
    c.fillStyle=mint;c.beginPath();c.arc(164,116,87,0,2*pi);c.fill()
    c.fillStyle='#ffad41';c.beginPath();c.arc(168,111,43,0,2*pi);c.fill()
    c.fillStyle='#fffce8';c.beginPath();c.roundRect(107,114,122,46,15);c.fill()
    c.font='900 173px Town,"Apple SD Gothic Neo","Noto Sans KR",sans-serif'
    c.textBaseline='middle';c.fillStyle='#166357';c.fillText('우리동네',377,130,910)
    c.fillStyle='#ee7327';c.fillText('마트',1127,130,477)
  })
  plane(1.89,3.884,.214,4.69,.594,new T.MeshBasicMaterial({map:wordmark,toneMapped:false}))
  glow(1.89,3.86,.226,6.28,1.23,.082)

  // 옥상 실외기와 누수관
  shape(4.98,3.845,.246,1.047,.612,.419,'#d2b7a2')
  shape(4.98,3.518,.232,1.16,.047,.51,trim)
  shape(4.832,3.859,.455,.253,.019,.253,'#493f4a',cylinder,metal,pi/2)
  for(let i=1;i<5;i++)shape(4.832,3.859,.472,.057*i,.057*i,.065,'#ada49a',ring,metal)
  for(let i=0;i<7;i++)shape(4.832,3.859,.481,.486,.007,.008,'#aca2a3',cube,metal,0,0,pi*i/7)
  for(let i=0;i<8;i++)shape(5.289,3.679+i*.046,.462,.206,.012,.012,'#9f8478')
  line([[5.489,3.789,.272],[5.75,3.789,.272],[5.912,3.628,.272],[5.912,.24,.272]],.034,'#d7c3af')
  for(let y=.48;y<3.6;y+=.63)shape(5.911,y,.247,.086,.049,.28,trim)
  // 매장 천장 조명과 쇼윈도 반사
  for(let row=0;row<4;row++)for(let i=0;i<4;i++){
    const x=-1.01+i*2.01,z=-.548-row*1.21
    shape(x,2.983,z,1.33,.088,.32,'#ddac7c',cube,interior)
    shape(x,2.922,z,1.253,.048,.262,'#fff8c8',cube,light)
    glow(x,2.881,z+.14,2.57,.55,.71)
  }
  glow(1.07,1.933,-.248,6.48,2.85,.265)
  glow(4.1,2.33,-.12,4.79,1.43,.234)
  pool(.944,.865,4.94,3.9);pool(3.839,1.08,4.67,3.39)
  const shine=new T.MeshBasicMaterial({color:'#ffe9cc',transparent:true,opacity:.105,depthWrite:false})
  for(const x of [-1.531,1.326,3.96,4.999]){
    plane(x,1.695,.008,.107,1.632,shine).rotation.z=-.267
    plane(x+.1,1.695,.009,.021,1.632,shine).rotation.z=-.267
  }

  const carton=['#f75f43','#ffb32e','#35a372','#ffe4a1','#7660c4','#f280ab','#49b4ea','#f8ca5a']
  function rack(x,z,width,rows,cold=false,offset=0){
    const sides=cold?'#636376':'#c08663'
    const shelf=rows*.349
    const num=Math.floor((width-.069)/.173)
    shape(x,.258+shelf*.5,z-.15,width,shelf+.27,.033,cold?'#9cdfed':'#ffba72',cube,cold?light:interior)
    shape(x,.172,z,width,.314,.416,sides,cube,interior)
    for(const dir of [-1,1]){
      shape(x+dir*(width-.038)*.5,.27+shelf*.5,z,.049,shelf+.238,.36,sides,cube,interior)
      if(cold)shape(x+dir*(width-.111)*.5,.27+shelf*.5,z+.183,.018,shelf+.132,.018,'#d3ffff',cube,light)
    }
    for(let j=0;j<=rows;j++){
      const y=.319+j*.349
      shape(x,y,z,width,.041,.392,cold?'#cadddf':'#ffe9bb',cube,interior)
      shape(x,y-.023,z+.203,width,.038,.012,sides,cube,interior)
      if(j===rows)continue
      for(let k=0;k<num;k++){
        const u=x+(k-(num-1)/2)*.173
        const style=j+Math.floor(k/3)+offset
        const pigment=carton[style%carton.length]
        const drink=cold||style%3===0
        const h=drink?.204:.166+.025*(style%4)
        if(drink){
          shape(u,y+.022+h*.5,z+.011,.053,h,.053,pigment,cylinder,interior)
          shape(u,y+.039+h,z+.011,.037,.036,.037,cream,cylinder,interior)
          shape(u,y+.064+h,z+.011,.033,.023,.033,sides,cylinder,interior)
          shape(u,y+.53*h,z+.011,.055,.069,.055,cream,cylinder,interior)
        }else{
          shape(u,y+.022+h*.5,z+.008,.148,h,.121,pigment,cube,interior)
          shape(u,y+.022+h*.706,z+.071,.109,.043,.007,cream,cube,interior)
          shape(u,y+.022+h*.322,z+.073,.031,.026,.008,carton[(style+2)%8],orb,interior)
        }
        if(k%2===0)shape(u,y-.017,z+.213,.083,.026,.007,cream,cube,light)
      }
    }
    if(cold){
      shape(x,.422+shelf,z,width,.155,.361,sides,cube,interior)
      shape(x,.413+shelf,z+.187,width-.11,.066,.015,'#fcffff',cube,light)
    }
  }
  for(let i=0;i<6;i++)rack(-1.237+i*1.28,-4.478,1.277,5,true,i)
  rack(-.894,-1.181,1.627,4)
  rack(2.677,-1.361,1.742,4,false,2)
  rack(4.663,-1.361,2.067,4,false,5)
  rack(3.036,-2.99,2.025,5,false,4)
  rack(-.844,-2.99,1.8,5,false,6)
  sign(2.669,1.936,-1.353,.919,.242,'오늘의 간식','#e86a27',cream)
  sign(4.856,1.936,-1.353,.91,.242,'새 상품',mint,cream)
  for(const x of [2.31,3.016,4.551,5.16])shape(x,1.785,-1.385,.025,.25,.025,ink)

  // 물품 운반 상자와 동네 자전거
  function crate(x,y,z,color){
    shape(x,y+.024,z,.483,.048,.37,color)
    for(const sign of [-1,1]){
      for(let i=0;i<=6;i++)shape(x-.229+i*.076,y+.145,z+sign*.176,.018,.244,.016,color)
      for(let i=0;i<=4;i++)shape(x+sign*.229,y+.145,z-.176+i*.088,.016,.244,.019,color)
      for(const dy of [.058,.141,.255,.271]){
        shape(x,y+dy,z+sign*.179,.489,.022,.022,color)
        shape(x+sign*.23,y+dy,z,.02,.022,.368,color)
      }
    }
  }
  for(let i=0;i<4;i++)crate(4.466,i*.284,.716,'#197671')
  for(let i=0;i<2;i++)crate(4.978,i*.284,.792,'#ee772e')
  pool(4.714,.76,1.91,1.055,true)

  function bicycle(x,z){
    const steel='#9fa3a9',rubber='#282431',blue='#277d89'
    /** @returns {[number, number, number]} */
    const pt=(u,y,d=0)=>[x+u,y,z+d]
    for(const u of [-.543,.543]){
      shape(...pt(u,.343),.324,.324,.324,rubber,ring)
      shape(...pt(u,.343),.303,.303,.16,steel,ring,metal)
      for(let i=0;i<13;i++){
        const dx=Math.cos(i*pi/13)*.297,dy=Math.sin(i*pi/13)*.297
        rod(pt(u-dx,.343-dy),pt(u+dx,.343+dy),.0037,steel)
      }
      shape(...pt(u,.343),.032,.128,.032,ink,cylinder,metal,pi/2)
      shape(...pt(u,.343,.07),.012,.009,.012,cream,cylinder,metal,pi/2)
    }
    line([pt(-.543,.343),pt(-.403,.806),pt(-.384,.965),pt(-.449,1.006)],.021,blue)
    line([pt(-.422,.732),pt(-.206,.409),pt(-.074,.323),pt(.109,.323),pt(.543,.343),pt(.181,.753),pt(.096,.323)],.019,blue)
    rod(pt(-.419,.686),pt(.151,.61),.015,blue)
    rod(pt(.17,.715),pt(.196,.839),.019,steel)
    shape(...pt(.21,.862),.131,.043,.072,'#482f2a',orb)
    for(const s of [-1,1]){
      line([pt(-.449,1.006),pt(-.442,1.012,.17*s),pt(-.361,1.004,.209*s)],.0125,steel)
      rod(pt(-.361,1.004,.209*s),pt(-.259,1.031,.229*s),.022,rubber)
      rod(pt(.095,.32,.069*s),pt(.19*s+.095,.32+.072*s,.069*s),.009,steel)
      shape(...pt(.19*s+.095,.32+.072*s,.117*s),.064,.021,.112,rubber)
    }
    for(const d of [-1,1])rod(pt(.09,.32+d*.081,.038),pt(.543,.343+d*.046,.038),.007,rubber)
    shape(...pt(.092,.32,.04),.09,.09,.12,steel,ring)
    rod(pt(.159,.322,.048),pt(.26,.014,.166),.009,steel)
    // 가는 철망 바구니와 후미 반사판
    for(const side of [-1,1]){
      for(let j=0;j<6;j++){
        rod(pt(-.79+j*.054,.713,side*.112),pt(-.809+j*.062,.926,side*.146),.0043,steel)
        rod(pt(-.652+side*.134,.713,-.112+j*.045),pt(-.652+side*.155,.926,-.146+j*.0585),.0043,steel)
      }
      for(let j=0;j<5;j++){
        const y=.715+j*.053,d=.112+j*.0085,w=.134+j*.0052
        rod(pt(-.652-w,y,d*side),pt(-.652+w,y,d*side),j===4?.009:.0043,steel)
        rod(pt(-.652+w*side,y,-d),pt(-.652+w*side,y,d),j===4?.009:.0043,steel)
      }
    }
    rod(pt(-.653,.711),pt(-.543,.343),.009,steel)
    rod(pt(.291,.736),pt(.692,.736),.012,steel)
    rod(pt(.674,.736),pt(.543,.343),.01,steel)
    shape(...pt(.706,.728),.051,.046,.067,'#fd5634',cube,interior)
    pool(x,z,2.084,.486,true)
  }
  bicycle(-.924,.291)

  // 화분과 담쟁이, 여러 겹의 잎과 꽃송이
  const greens=night?['#324458','#1d3d42','#48515b','#526238']:['#3a6148','#598347','#879149','#427957']
  function foliage(x,y,z,size){
    shape(x,y,z,size*.69,size*.72,size*.53,choose(greens),leaf)
    for(let i=0;i<21;i++){
      const a=i*2.396,b=.4+rand()*.6
      shape(x+Math.cos(a)*size*.66*b,y+size*(rand()-.3),z+Math.sin(a)*size*.5*b,
        size*.46,size*.157,size*.206,choose(greens),leaf,exterior,rand(),a,rand()*1.45-.725)
    }
  }
  function flowers(x,z,h,color){
    shape(x,h*.42,z,h*.49,h*.84,h*.49,color,tapered)
    shape(x,h*.816,z,h*.531,h*.14,h*.531,color,cylinder)
    shape(x,h*.895,z,h*.475,.02,h*.475,'#452e32',cylinder)
    foliage(x,h*1.332,z,h*.911)
    for(let i=0;i<17;i++){
      const a=i*2.391,dx=x+Math.cos(a)*h*.652,dz=z+Math.sin(a)*h*.436,dy=h*(1.39+rand()*.94)
      rod([x,h*.9,z],[dx,dy,dz],.0051,greens[0])
      const hue=choose(['#ec6995','#fac9d5','#f38bb8','#fbd18a'])
      for(let j=0;j<5;j++){
        const th=j*2*pi/5
        shape(dx+.029*Math.cos(th),dy+.029*Math.sin(th),dz,.024,.023,.022,hue,leaf,interior)
      }
      shape(dx,dy,dz+.019,.014,.014,.014,'#ffca56',leaf,light)
    }
    pool(x,z,h*2.1,h*1.61,true)
  }
  flowers(1.937,.259,.333,'#ba6757')
  flowers(2.339,.219,.268,'#ead8c2')
  flowers(5.652,.728,.415,'#ae5d40')
  flowers(5.453,1.148,.3,'#dbc7b1')
  for(const x of [-1.82,5.675]){
    for(let j=0;j<8;j++){
      const u=x+(j-3.5)*.164,length=2+Math.floor(7*rand())
      for(let i=0;i<length;i++){
        const y=4.427-i*.1
        const z=y>3.389?.244:.28+(3.389-y)*1.84
        shape(u+rand()*.068,y,z,.108,.102,.079,choose(greens),leaf,exterior,rand(),j,rand()*1.91)
      }
    }
  }
  function tree(x,z,height){
    const bark=night?'#292332':'#54404a'
    const y=ground(z)
    rod([x,y,z],[x+.036,y+height*.754,z],.11,bark,exterior)
    for(let k=0;k<8;k++){
      const a=k*2.393,w=.8+rand()*.6
      const p=[x+Math.cos(a)*w,y+height*(.825+rand()*.231),z+Math.sin(a)*w]
      const origin=[x,y+height*(.48+rand()*.246),z]
      const joint=[x+(p[0]-x)*.7,origin[1]+.379,z+(p[2]-z)*.61]
      rod(origin,joint,.047,bark,exterior);rod(joint,p,.033,bark,exterior)
      foliage(...p,.69+rand()*.46)
      if(!night)for(let j=0;j<11;j++){
        shape(p[0]+rand()-.5,p[1]+rand()-.5,p[2]+.397,.068,.058,.05,choose(['#fa9ead','#ed7b96','#ffdbcb']),leaf)
      }
    }
    pool(x,z,2.2,2,true,y+.011)
  }
  tree(-5.863,1.236,3.68)
  tree(6.703,1.478,4.4)
  tree(-6.004,-10.59,3.19)

  // 모퉁이 너머 완만한 골목 양옆의 낮은 주택.
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const z=-6.73-i*3.905,x=-4+s*3.98,y=ground(z)
      const height=2.41+rand()*.81
      const base=choose(['#816f77','#ac8d86','#b59781','#776d7d'])
      shape(x,y+height/2-.114,z,3.7,height+.36,3.61,base)
      shape(x,y+height+.14,z,3.98,.149,3.866,trim)
      for(let j=0;j<2;j++){
        const u=x-s*1.887,v=z-.92+j*1.79
        shape(u,y+1.578,v,.069,.857,.937,ink)
        shape(u-s*.037,y+1.578,v,.017,.783,.871,choose(['#ffbc79','#ffd891','#414e69']),cube,light)
        shape(u-s*.059,y+1.578,v,.018,.815,.045,ink)
        shape(u-s*.06,y+1.572,v,.018,.034,.927,ink)
      }
      shape(x-s*1.88,y+.424,z,.14,1.156,3.78,'#625869')
      shape(x-s*1.88,y+1.014,z,.206,.088,3.783,'#998080')
      if(i%2===0)foliage(x-s*1.875,y+1.218,z-.8,.596)
    }
  }
  for(let j=0;j<9;j++){
    const z=2.57-j*.812
    shape(-6.12,1.069,z,.316,2.21,.806,choose(['#615c71','#776977','#796675']))
    shape(-6.12,2.19,z,.383,.11,.818,'#474657')
    if(j%3===0)foliage(-6.048,2.278,z,.61)
  }

  // 모퉁이 쪽으로 카메라가 돌 때도 횡단 도로가 시야 끝까지 이어진다.
  for(const side of [-1,1]){
    const origin=side>0?8.5:-6.5
    shape(origin+side*19,-.105,1.79,38,.20,3.58,night?'#615977':'#aa8782')
    shape(side*30,-.16,6.80,36,.042,6.68,night?'#282c4b':'#565269')
    shape(side*30,-.136,3.96,36,.003,.056,'#d6a560')
    for(let i=0;i<14;i++){
      const x=origin+side*(i+.5)*2.6
      shape(x,-.072,3.64,2.59,.144,.134,'#987b77')
      shape(x,-.136,7.53,1.32,.003,.075,'#dfd2c6')
      const h=3.4+(i*7%5)*.76
      shape(x,h*.5-.1,-2.5,2.58,h,4.99,night?'#423a57':['#ad837a','#887184','#887678'][i%3])
      shape(x,h-.09,-2.45,2.62,.16,5.29,trim)
      for(const off of [-.61,.61]){
        for(let lv=1.48;lv<h-.45;lv+=1.65){
          shape(x+off,lv,.009,.91,.985,.063,ink)
          shape(x+off,lv,.048,.84,.91,.02,(i+lv)%3<1?'#ffc78e':'#5c6981',cube,light)
          shape(x+off,lv,.066,.04,.90,.04,ink)
        }
      }
      if(i%3===0){
        rod([x,0,3.25],[x,3.21,3.25],.057,ink,metal)
        shape(x,3.14,3.25,.26,.39,.26,'#ffe4ac',cube,light)
        shape(x,3.35,3.25,.36,.08,.36,ink)
      }
    }
    shape(side*37,2.35,6.8,4.82,6.2,11,night?'#272946':'#675981')
  }

  // 언덕 위에서 길을 한번 꺾어 멀리 건물과 나무가 겹쳐 보이게 한다.
  const ridge=ground(-27)
  shape(-4,ridge-.13,-27.49,6.81,.13,2.6,'#57536a')
  shape(-3.417,ridge+.42,-26.52,4.62,1.04,.18,'#817079')
  shape(-3.417,ridge+.949,-26.52,4.72,.105,.265,'#4e495c')
  shape(-3.553,ridge+1.182,-27.708,4.613,2.54,1.887,'#9c7781')
  for(const d of [-1,1]){
    shape(-3.56+d*1.2,ridge+2.662,-27.652,2.69,.107,2.34,ink,cube,exterior,0,0,-d*.205)
    const x=-3.578+d*.935
    shape(x,ridge+1.603,-26.742,.984,.73,.064,ink)
    shape(x,ridge+1.604,-26.707,.892,.624,.034,'#ffcf85',cube,light)
    shape(x,ridge+1.612,-26.681,.035,.641,.027,ink)
    foliage(x+.142,ridge+.926,-26.45,.63)
  }
  tree(-6.31,-24,3.2)
  // 각 집의 대문, 벽돌 이음선, 돌출한 처마 아래쪽.
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const z=-5.24-i*3.905,x=-4+side*2.012,y=ground(z)
    shape(x,y+.812,z,.053,1.674,.664,ink)
    shape(x-side*.049,y+.835,z,.064,1.58,.514,'#60434a')
    shape(x-side*.058,y+1.704,z,.51,.065,.926,trim)
    shape(x-side*.11,y+1.661,z,.042,.052,.315,'#ffc878',cube,light)
    for(let j=0;j<4;j++)shape(x,y+.279*j,z-1.882,.073,.018,2.865,'#524655')
  }
  // 창고 쪽 외벽은 콘크리트 줄눈과 빗물받이로 분리한다.
  for(let i=1;i<8;i++)shape(-2.014,.514*i,-2.501,.018,.009,4.964,'#745f69')
  for(const z of [-.367,-3.77]){
    rod([-2.048,.023,z],[-2.048,4.289,z],.059,trim)
    for(let j=0;j<6;j++)shape(-2.053,.33+.697*j,z,.068,.06,.068,ink,cylinder)
  }
  // 주택가 전주 위 애자, 처진 전선과 노란 안전 띠.
  function wire(a,b,droop){
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(...a),
      new T.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2-droop*2,(a[2]+b[2])/2),new T.Vector3(...b))
    line(curve.getPoints(13).map(p=>p.toArray()),.012,'#292738')
  }
  const poles=[[-5.77,1.21,-20],[-2.433,.596,-11.806],[-2.394,.013,-.796],[6.68,0,1.68]]
  for(const [i,[x,y,z]] of poles.entries()){
    const h=y+5.26
    rod([x,y-.09,z],[x,h,z],.092,'#574e59',exterior)
    for(let j=0;j<5;j++){
      shape(x,y+.78+j*.131,z,.101,.127,.101,j%2?'#ffb346':ink,cylinder)
    }
    for(const dy of [.57,1.355,2.19,3.7,4.021,4.57,4.72,5.014])
      shape(x,y+dy,z,.106,.048,.106,ink,cylinder)
    shape(x,h-.319,z,1.18,.081,.092,ink)
    shape(x+.205,h-.959,z+.073,.359,.536,.257,'#8b8082')
    shape(x+.205,h-.74,z+.073,.372,.056,.289,ink)
    for(const a of [-.49,-.183,.266,.505]){
      shape(x+a,h-.195,z,.047,.111,.047,'#59495b',cylinder)
      shape(x+a,h-.14,z,.067,.043,.067,ink,cylinder)
      if(i){
        const [u,v,w]=poles[i-1]
        wire([u+a,v+5.12,w+a*.331],[x+a,y+5.12,z+a*.331],.42+a*.265)
      }
    }
  }
  function lamp(x,z,side,y=0,height=3.363){
    const h=y+height,lampX=x+side*.9
    rod([x,y,z],[x,h,z],.048,ink)
    shape(x,y+.268,z,.093,.532,.093,trim,tapered)
    line([[x,h-.3,z],[x+side*.12,h-.112,z],[x+side*.261,h,z],[lampX,h,z]],.036,ink)
    shape(lampX,h-.119,z,.222,.115,.222,ink,orb)
    shape(lampX,h-.175,z,.189,.072,.189,'#fff4bb',orb,light)
    glow(lampX,h-.204,z+.079,1.053,.688,.816)
    glow(lampX,h-.18,z+.068,2.315,2.248,.266)
    pool(lampX,z,2.776,1.812,false,y+.046)
  }
  lamp(-4.78,1.2,1,0,3.064)
  lamp(6.294,2.732,-1)
  for(const z of [-4.32,-11.933,-19.53])lamp(-5.81,z,1,ground(z),2.99)

  for(const {group,geo,mat,entries} of batches.values()){
    const mesh=new T.InstancedMesh(geo,mat,entries.length)
    entries.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
    mesh.castShadow=mat!==light
    mesh.receiveShadow=mat!==light
    group.add(mesh)
  }
  // 같은 골목 바닥의 부드러운 그림자를 발에 붙인다. 발을 들면 접지면도 약해진다.
  function footprints(){
    const feet=[]
    scene.traverse(o=>{if(o.name==='sneaker')feet.push(o)})
    const marks=feet.map(foot=>{
      const spot=plane(0,.008,0,.34,.51,gradient('#24182d',.75),-pi/2,0,foot.parent)
      spot.renderOrder=3
      return {foot,spot}
    })
    return ()=>{
      for(const {foot,spot} of marks){
        spot.position.set(foot.position.x,.008,foot.position.z+.039)
        const ground=T.MathUtils.smoothstep(foot.position.y,.002,.091)
        spot.scale.set(.34-.13*ground,.51-.21*ground,1)
        spot.visible=ground<.90
      }
    }
  }
  return {door,footprints}
}

