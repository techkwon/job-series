import * as T from './vendor/three.module.js'
import {humps,humpHeight} from './route.js'

export function town(scene){
  const pi=Math.PI, blocks=[], leaves=[], trunks=[], planters=[], lights=[], clouds=[], hills=[], local=new T.Object3D(), base=new T.Matrix4()
  const milk='#fff1cf', ink='#40515a', wood='#92604b', glass='#548193'
  const pools=[],lampPoints=[]
  let seed=31415
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  function origin(x=0,z=0,a=0){base.makeRotationY(a).setPosition(x,0,z)}
  function box(color,x,y,z,w,h,d,tilt=0,group=blocks){
    local.position.set(x,y,z)
    local.rotation.set(tilt,0,0)
    local.scale.set(w,h,d)
    local.updateMatrix()
    group.push([base.clone().multiply(local.matrix),color])
  }
  function lit(...args){ box(...args,0,lights) }
  function puff(c,x,y,z,w,h=w,d=w){box(c,x,y,z,w,h,d,0,leaves)}
  function sign(name,color,x,y,z,w,h,angle=0){
    const canvas=document.createElement('canvas')
    canvas.width=512
    canvas.height=Math.round(512*h/w)
    const g=canvas.getContext('2d')
    g.fillStyle=color
    g.fillRect(0,0,512,canvas.height)
    g.strokeStyle=g.fillStyle=milk
    g.lineWidth=3
    g.strokeRect(7,7,498,canvas.height-14)
    g.textAlign='center'
    g.textBaseline='middle'
    g.font='900 '+Math.min(85,canvas.height*.69)+'px P, Apple SD Gothic Neo, sans-serif'
    g.fillText(name,256,canvas.height*.53,465)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    mesh.position.set(x,y,z)
    mesh.rotation.y=angle
    mesh.applyMatrix4(base)
    scene.add(mesh)
  }
  // 아스팔트와 차선. 중앙의 보행자 통로는 네 방향 모두 비워 둔다.
  box('#666779',0,-.09,0,94,.18,94)
  for(const a of [0,pi/2]){
    origin(0,0,a)
    for(const x of [-24,0,24]){
      for(const z of [-36,-12,12,36]){
        for(const s of [-1,1])box(milk,x+s*3.65,.009,z,.095,.012,15.9)
        for(let i=-5;i<=5;i+=2.5)box('#ffc05c',x,.009,z+i,.13,.012,1.36)
        for(const side of [-1,1]){
          box(ink,x+side*3.85,.013,z,.22,.014,.74)
          for(let i=-3;i<=3;i++)box('#929598',x+side*3.85,.022,z+i*.095,.21,.01,.036)
        }
      }
    }
    for(const s of [-1,1]){
      // 횡단보도 양 끝의 점자블록과 보행자 출입구는 구분해 표시한다.
      for(const side of [-1,1]){
        for(let j=0;j<5;j++){
          box('#efb83d',side*4.33,.161,s*(4.271+j*.297),.472,.042,.277)
          for(const offset of [-.13,0,.13])box('#ffcf46',side*4.33+offset,.187,s*(4.271+j*.297),.047,.021,.171)
        }
      }
      // 바깥 네 갈림길은 교통 신호가 없는 횡단보도다.
      for(const [u,v] of [[-24,0],[24,0],[0,-24],[0,24]]){
        for(let i=-5;i<=5;i++)box(milk,u+i*.627,.016,v+s*4,.304,.013,1.31)
        box(milk,u+s*1.86,.017,v+s*5.42,3.4,.013,.17)
      }
      for(let i=-6;i<=6;i++)box(milk,i*.56,.014,s*4,.31,.015,1.5)
      box(milk,s*1.86,.015,s*5.42,3.4,.014,.18)
    }
  }
  for(const [x,z] of humps){
    origin(x,z)
    for(let j=-5;j<=5;j++){
      const u=j*.158
      const h=humpHeight(x+u,z)
      const slope=Math.atan2(humpHeight(x+u+.079,z)-humpHeight(x+u-.079,z),.158)
      for(let i=-6;i<6;i++){
        local.position.set(u,.018+h,(i+.5)*.584)
        local.rotation.set(0,0,slope)
        local.scale.set(.168,.033,.583)
        local.updateMatrix()
        blocks.push([base.clone().multiply(local.matrix),i%2?'#f9b035':'#fff9db'])
      }
    }
  }
  function tree(x,z,n){
    const pink=n%5===2
    box(wood,x,1.39,z,.139,2.58,.139,0,trunks)
    box('#b49378',x,.18,z,1.04,.19,1.04)
    puff(pink?'#d9817b':'#488563',x,2.61,z,1.09,1,1)
    for(let i=0;i<6;i++){
      const a=i*2.4
      puff((pink?['#ffb3a1','#ffcdc0']:['#91bf62','#baca58','#76ac63'])[i%(pink?2:3)],
        x+.58*Math.sin(a),2.72+i*.16,z+.52*Math.cos(a),.8,.83,.75)
    }
    puff(pink?'#ffe3cc':'#baca58',x,3.74,z,.84,.76,.84)
  }
  function pot(x,z){
    box('#c56a48',x,.34,z,.242,.44,.242,0,planters)
    box('#e49866',x,.53,z,.266,.095,.266,0,planters)
    box('#824d38',x,.577,z,.23,.019,.23,0,planters)
    puff('#528454',x,.72,z,.37,.35,.34)
    for(let i=-1;i<=1;i++)puff(i?'#ffce55':'#ff8e72',x+i*.18,.93-rnd()*.1,z+.17,.11)
  }
  const shops=['소풍문구','하루사진관','모모세탁','단풍책방','산들약국','마루슈퍼','바다수선','새벽꽃집','여름과일','구름미용실']
  const palette=['#428e86','#c9664d','#52739b','#dd8246','#638762','#ba5e68']
  let count=0,shopIndex=0
  // 건물 정면은 지역 좌표의 +Z. 같은 창틀과 차양을 골목 방향에 맞춰 돌린다.
  function house(x,z,a,name,color){
    const k=count++
    const home=/(빌라|주택|맨션)$/.test(name)
    const special=Boolean(name)
    if(!name){
      const district=['','솔길 ','달길 ','숲길 '][Math.floor(shopIndex/shops.length)]
      name=district+shops[shopIndex++%shops.length]
    }
    color ||= palette[k%palette.length]
    const wall=['#e2b18d','#f2d6a6','#ffe2c4','#e2a38b','#c2d7ce'][k%5]
    const floors=home?3:special?1:1+Math.floor(rnd()*3)
    const top=3.75+2.46*floors
    origin(x,z,a)
    box(wall,0,top/2,-.4,6.1,top,6.1)
    box(wood,0,.35,2.68,6.16,.44,.22)
    box(milk,0,top-.21,-.4,6.27,.27,6.27)
    box(ink,0,top,-.4,6.44,.2,6.44)
    box(wall,-1.14,top+.58,-1,2.62,1.16,2.72)
    box(ink,-1.14,top+1.18,-1,2.75,.14,2.87)
    box('#94afb0',1.31,top+.56,.14,1.27,.92,1.29)
    for(let j=0;j<floors;j++){
      const y=4.91+j*2.46
      for(const i of [-1,1]){
        const u=i*1.42
        const pane=rnd()>.6?'#ffc789':glass
        box(milk,u,y,2.68,2.09,1.62,.13)
        box(ink,u,y,2.76,1.93,1.49,.07)
        const windowPane=pane===glass?box:lit
        windowPane(pane,u,y,2.8,1.82,1.36,.04)
        box(milk,u,y,2.85,.066,1.36,.04)
        box('#ffe0b2',u-.72,y,2.84,.3,1.35,.04)
        box(wood,u,y-.8,2.9,2.26,.1,.52)
        box(ink,i*3.07,y,-1, .1,1.5,2)
        box(glass,i*3.13,y,-1,.04,1.34,1.84)
        box(milk,i*3.16,y,-1,.045,1.36,.09)
        if(j===0){
          box('#b76643',u,y-.62,3.03,1.6,.28,.29)
          for(let l=-2;l<=2;l++)puff(l%2?'#638c46':'#8ba951',u+l*.3,y-.42,3.04,.25,.24,.2)
        }
      }
    }
    // 모퉁이 옆면의 낮은 쇼윈도와 외부 배관
    for(const side of [-1,1]){
      box(wood,side*3.09,.4,-.4,.12,.52,6.1)
      box(milk,side*3.09,3.27,-.4,.18,.18,6.2)
      box(ink,side*3.13,1.78,-.4,.14,1.87,3.97)
      for(let i=-1;i<=1;i++){
        lit(i?'#ffcb87':'#ffda9c',side*3.21,1.78,i*1.3-.4,.045,1.67,1.19)
        box(milk,side*3.25,2.14,i*1.3-.4,.04,.07,1.2)
        if(special||k%3===0){
          const u=i*1.3-.4
          box(wood,side*3.26,1.275,u,.1,.064,1.18)
          box(ink,side*3.255,1.985,u,.036,.285,.025)
          box(color,side*3.275,1.863,u,.081,.115,.312)
          lit('#ffefd3',side*3.286,1.783,u,.079,.055,.212)
          for(let j=-1;j<=1;j++){
            const h=.175+.079*((k+j+3)%3)
            box([color,milk,'#be7846'][j+1],side*3.288,1.303+h*.5,u+j*.302,.11,h,.213)
          }
        }
      }
      box(color,side*3.29,2.69,-.4,.56,.2,4.3)
      box(wood,side*3.27,.84,-.4,.41,.15,4.21)
      box('#789694',side*3.13,top/2,-3.09,.1,top,.15)
      for(let i=-3;i<=3;i++)puff(i%2?'#648d58':'#9cbf57',side*3.46,.46,i*.56-.4,.36,.49,.46)
    }
    box(wood,0,1.47,2.7,5.6,2.64,.13)
    for(let j=-2;j<=2;j++){
      const display=j&&!home?lit:box
      display(j?(home?glass:'#ffcc85'):ink,j*1.09,1.48,2.8,1.01,j?1.81:2.48,.1)
      if(j&&!home){
        box('#974d37',j*1.09,1.26,2.88,1.02,.1,.14)
        for(let t=-1;t<=1;t++)box([milk,color,'#ff9847'][t+1],j*1.09+t*.28,1.48,2.89,.21,.33,.13)
      }
    }
    box(glass,0,1.66,2.88,.84,1.65,.055)
    box(milk,.34,1.27,2.96,.055,.45,.07)
    box('#bb9675',0,.206,3.04,1.5,.17,.74)
    box(color,0,3.37,2.81,5.9,.91,.36)
    sign(name,color,0,3.38,3.006,5.74,.88)
    if(special){
      box(ink,-2.54,3.97,3.43,.1,.09,1.5)
      box(color,-2.54,3.37,3.69,.19,1.04,1.04)
      for(const s of [-1,1])sign(name.slice(0,2),color,-2.54+s*.101,3.37,3.69,1,1,s*pi/2)
    }
    for(let j=-6;j<=6;j++){
      const c=home||j%2?color:milk
      box(c,j*.45,2.73,3.24,.45,.12,1.18,.28)
      box(c,j*.45,2.48,3.77,.45,.26,.1)
    }
    pot(2.4,3.42)
    pot(1.86,3.57)
    box(wood,-1.77,.68,3.58,.88,1.12,.15,-.14)
    box('#385453',-1.77,.73,3.67,.74,.89,.04,-.14)
    for(let i=0;i<4;i++)box(milk,-1.77,.98-i*.13,3.67+i*.02,.5-i*.04,.04,.03)
    if(!special&&k%2)tree(-2.91,3.67,k)
  }
  // 정수 좌표로 코너 건물을 식별한다.
  const sites=new Map([
    ['832,832',[-pi/2,'봄날분식','#d84f39']],
    ['-832,-832',[pi/2,'달빛빵집','#426aa1']],
    ['1568,-832',[0,'해솔빌라','#408d78']],
    ['-1568,832',[pi,'노을주택','#ae5b57']],
    ['-832,832',[pi,'마루도시락','#428c76']],
    ['832,-832',[0,'바다김밥','#386b93']],
    ['-3232,832',[pi/2,'유자찻집','#c47e18']],
    ['3232,-832',[-pi/2,'라온죽집','#b85d42']],
    ['832,-1568',[pi,'은하맨션','#685a99']],
    ['-832,1568',[0,'다온빌라','#43718c']],
    ['-1568,-1568',[-pi/2,'나루주택','#a45669']],
    ['1568,1568',[pi/2,'별빛빌라','#49769c']]
  ])
  for(const x of [-36,-12,12,36])for(const z of [-36,-12,12,36]){
    origin(x,z)
    box('#d3bba6',0,.056,0,16,.112,16)
    for(const s of [-1,1])for(let j=-7;j<8;j+=2){
      box('#efdbc2',j,.091,7.88*s,1.96,.128,.24)
      box('#efdbc2',7.88*s,.09,j,.24,.126,1.96)
    }
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=Math.round(x*100)+i*368,v=Math.round(z*100)+j*368
      const site=sites.get(u+','+v)
      if(site)house(u/100,v/100,...site)
      else if(Math.abs(u)<2100||Math.abs(v)<2100)house(u/100,v/100,i===j?i*pi/2:j>0?0:pi)
      else {
        origin(x,z)
        tree(i*3,j*3,count++)
      }
    }
  }
  // 교차로에서 멀리 떨어진 보도에 가로등과 작은 화단을 둔다.
  for(const a of [0,pi/2])for(const x of [-24,0,24])for(const z of [-12,12]){
    origin(0,0,a)
    for(const side of [-1,1]){
      const u=x+4.39*side
      box(ink,u,2.37,z,.115,4.63,.115)
      box(ink,u,.58,z,.26,.88,.26)
      box('#e7ac56',u,1,z,.28,.12,.28)
      box(ink,u-side*.51,4.64,z,1.16,.1,.11)
      box(ink,u-side,4.58,z,.55,.16,.72)
      lit('#fff4b3',u-side,4.44,z,.46,.14,.63)
      box('#e5b75e',u,1.19,z,.23,.072,.23)
      if(side===Math.sign(z)){
        const roadName=(a===0?['달빛길','봄길','바닷길']:['다온길','마루길','은하길'])[x/24+1]
        box(ink,u-side*.442,3.915,z,1.04,.09,.086)
        box('#245576',u-side*.786,3.65,z,1.5,.458,.087)
        sign(roadName,'#1c587e',u-side*.786,3.65,z+.05*side,1.47,.423,side===1?0:pi)
      }
      local.position.set(u-side*1.58,.036,z)
      local.rotation.set(-pi/2,0,0);local.scale.set(6.8,8.9,1);local.updateMatrix()
      pools.push([base.clone().multiply(local.matrix),'#ffbb78'])
      lampPoints.push(new T.Vector3(u-side,4.34,z).applyMatrix4(base))
      if(x!==0)tree(u+.35*side,z+side*1.25,count++)
    }
    edgeView(x,Math.sign(z),a!==0)
  }
  // 도로 끝 북쪽 다리, 동쪽 등대, 남쪽 정류장, 서쪽 장터를 길잡이로 둔다.
  // 차가 도는 반경 바깥에서 기존 도형과 조명 묶음을 이용한다.
  function edgeView(x,end,across){
    const id=(across?6:0)+(end>0?3:0)+1+x/24
    const water=id===1||id===10
    const front=end<0?0:pi
    const brick=['#df8360','#4b9690','#c38753','#a15056'][id%4]
    const rail=water?'#377582':wood
    box('#d7c2aa',x,.076,end*35,8,.15,13)
    box(rail,x,.84,end*29.7,7.8,.12,.14)
    for(const i of [-3,-1,1,3]){
      box(ink,x+i,.5,end*29.7,.16,.92,.16)
      box(milk,x+i,.93,end*29.7,.2,.09,.2)
    }
    const beam=(color,cx,y,z,w,h,d,r)=>{
      local.position.set(x+cx,y,end*z)
      local.rotation.set(0,0,r)
      local.scale.set(w,h,d)
      local.updateMatrix()
      blocks.push([base.clone().multiply(local.matrix),color])
    }
    if(water){
      box('#48a6b2',x,.14,end*40,8,.17,16)
      for(let n=0;n<12;n++)box('#a0d9cd',x+(n*3.7%6)-3,.231,end*(32.6+n*.6),.8+(n%3)*.5,.01,.12)
      if(id===1){
        box('#9d423a',x,1.61,end*40,16,.52,1.48)
        box(milk,x,1.9,end*40,16,.12,1.53)
        for(const i of [-1,1]){
          const pier=x+i*3.39
          box('#85736d',pier,.88,end*40,.49,1.48,.95)
          box('#ab968c',pier,1.27,end*40,.87,.28,1.18)
        }
        // 계류한 작은 강변 배.
        box('#e5a33d',x-.95,.43,end*35.7,1.94,.37,.72)
        box(milk,x-.95,.64,end*35.7,2.03,.087,.8)
        box(glass,x-.84,.87,end*35.7,.76,.4,.56)
        box(milk,x-.84,1.11,end*35.7,.94,.09,.7)
        for(let n=-6;n<6;n++){
          const y=6.3-.114*n*n,next=6.3-.114*(n+1)**2
          beam('#ce483a',n+.5,(y+next)/2,40,Math.hypot(1,y-next)+.13,.33,.38,Math.atan2(next-y,1))
          if(n%2===0)box('#923a39',x+n,1.74+(y-1.74)/2,end*40,.113,y-1.74,.12)
        }
      }else{
        const cx=x+.22
        for(let i=-2;i<=2;i++)puff(i%2?'#736f78':'#89858b',cx+i*.81,.39,end*(39-(i%2)*.56),.81,.62,.84)
        for(let n=0;n<5;n++)box(n%2?milk:'#c74539',cx,1.04+n*.81,end*39,1.88-.16*n,.83,1.88-.16*n)
        for(const y of [1.78,3.49])box(ink,cx,y,end*38.19,.37,.45,.25)
        box(ink,cx,4.78,end*39,2.17,.21,2.17)
        lit('#ffef89',cx,5.34,end*39,1.22,.97,1.22)
        for(const i of [-1,1])box(ink,cx+i*.65,5.34,end*38.35,.12,1,.12)
        box('#b62734',cx,5.95,end*39,1.83,.27,1.83)
        box('#bf393a',cx,6.17,end*39,1.31,.21,1.31)
        box(ink,cx,6.55,end*39,.11,.63,.11)
      }
      tree(x+(id===10?-3.01:3.32),31.6*end,id+1)
      return
    }
    if(id===4||id===7){
      const bus=id===4,color=bus?'#22737b':'#cb584a'
      for(const i of [-1,1])box(ink,x+2.42*i,1.75,33*end,.13,3.2,.14)
      for(let j=-4;j<=4;j++){
        const cloth=bus||j%2?color:milk
        box(cloth,x+.626*j,3.25,33.5*end,.63,.15,2.7,-.14*end)
        box(cloth,x+.626*j,2.99,32.18*end,.62,.29,.13)
      }
      box(color,x,3.73,33.7*end,4.12,.82,.22)
      sign(bus?'강변 정류장':'봄꽃 장터',color,x,3.73,33.57*end,4.04,.78,front)
      if(bus){
        box('#7cacae',x,1.56,34*end,4.91,2.7,.11)
        box(milk,x-1.53,1.76,33.8*end,1.11,1.58,.16)
        for(let j=0;j<4;j++)box(j%2?ink:color,x-1.53,2.22-j*.27,33.7*end,.8,.091,.05)
        box(wood,x+.6,.77,32.94*end,2.9,.18,.9)
        for(const i of [-1,1])box(ink,x+.6+i,.43,32.94*end,.2,.73,.74)
      }else{
        for(let j=-2;j<=2;j++){
          const cx=x+j*.95
          box(wood,cx,.48,32.83*end,.88,.72,1.26)
          puff('#518652',cx,1.12,32.8*end,.55,.48,.6)
          for(const k of [-1,1])puff(j%2?'#fdd565':'#f4858c',cx+k*.21,1.47,32.78*end,.25)
        }
      }
      tree(x+3.18,36.2*end,id);tree(x-2.65,37*end,id+2)
      return
    }
    const side=(id===5||id===8?-1:1)*end
    if(id===0||id===5||id===8||id===9){
      for(const n of [-1,1]){
        const cx=x+1.92*n,floors=n===side?3:2
        const paint=(n===side?['#fde0ad','#d6b7a6','#8abab0','#e4bb90']:['#d98158','#97aab9','#c98a68','#8da693'])[(id+Number(across))%4]
        box(paint,cx,1.25*floors,end*36,3.72,2.5*floors,4)
        for(let k=0;k<3;k++)box(paint,cx,2.5*floors+.075+k*.16,end*36,3.26-k*.88,.18,4)
        for(let f=0;f<floors;f++){
          for(const k of [-1,1]){
            if(!f&&k===side){
              box(brick,cx+k*.78,1.06,33.76*end,.99,1.87,.2)
              box(glass,cx+k*.78,1.55,33.62*end,.72,.66,.09)
              box(milk,cx+k*.78,2.09,33.57*end,1.47,.14,1.04)
              continue
            }
            box(glass,cx+k*.78,1.46+f*2.5,33.93*end,1.19,1.31,.14)
            if((n+f+k+id)%3===0)lit('#f6cd82',cx+k*.78,1.47+f*2.5,33.83*end,1.04,1.16,.06)
          }
          if(f>0){
            box(milk,cx,.82+f*2.5,33.77*end,3.1,.13,.49)
            if(n===side)box(brick,cx,1.63+f*2.5,33.52*end,.087,1.47,.11)
          }
        }
        for(const k of [-1,1])beam(n===side?brick:ink,n*1.92+k*.95,2.5*floors+.32,36,2.2,.24,4.58,-.36*k)
      }
      tree(x-2.52*side,31.8*end,id)
    }else{
      box('#82a666',x,.14,end*39,8,.11,13)
      for(const k of [-1,1]){
        box(wood,x+2.2*k,1.57,33.2*end,.21,2.9,.21)
        box(wood,x+k*1.35,.51,33.2*end,.23,.77,.55)
        tree(x+k*3.08,(34+side*k*1.6)*end,id+k)
      }
      for(let k=-4;k<=4;k++)box(brick,x+k*.677,3.18,end*33.06,.44,.18,2.3)
      box(ink,x,3,33.2*end,5.85,.25,.24)
      box(wood,x,.82,33.2*end,3.24,.17,.75)
      box(wood,x,1.19,33.5*end,3.24,.57,.16)
      if(across)for(const q of [-1,0,1])lit('#ffc066',x+q*1.2,2.68,33.01*end,.27,.43,.27)
      for(let i=-1;i<=1;i++)pot(x+side*2.8,31.5*end+i*.61)
    }
  }
  origin()
  for(let i=0;i<40;i++){
    const a=i*pi/20
    box(i%2?'#699fa9':'#5d92a2',74*Math.sin(a),-5,74*Math.cos(a),13,7+rnd()*11,13,0,hills)
    for(let j=-1;j<=1;j++)box(milk,54*Math.sin(a)+j*4,12+i%9,54*Math.cos(a),5,j?1.5:2.7,3,0,clouds)
  }
  // 같은 모양의 네 방향 신호기를 부품별로 묶는다. 정지선이 세로 화면에도 보이게 차로 쪽에 달았다.
  const posts=[],feet=[],strips=[],frames=[],lenses=[]
  for(let d=0;d<4;d++){
    origin(0,0,d*pi/2)
    box('#354350',3.64,1.5,5,1,1,1,0,posts)
    box('#263c46',3.64,.26,5,1,1,1,0,feet)
    for(const h of [.55,.69])box('#edb342',3.64,h,5,1,1,1,0,strips)
    box('#314454',2.93,3,5,1.54,.095,.1,0,frames)
    box('#1a2c39',2.22,3,5,1.335,.536,.28,0,frames)
    for(const n of [-1,0,1])box(n===0?'#40515b':'#364853',2.22+n*.424,3,5.113,1,1,.55,0,lenses)
  }
  const cube=new T.BoxGeometry(),round=new T.IcosahedronGeometry(1,1)
  // 나뭇잎 덩어리의 외곽만 완만하게 흔들고 법선은 둥글게 이어 둔다.
  const verts=round.getAttribute('position')
  for(let k=0;k<verts.count;k++){
    const x=verts.getX(k),y=verts.getY(k),z=verts.getZ(k)
    const size=1+.042*Math.sin(3*x+2*y)*Math.cos(4*z+y)
    verts.setXYZ(k,x*size,y*size,z*size)
  }
  /** @param {T.MeshLambertMaterial|T.MeshBasicMaterial} [material] */
  function batch(rows,geo,material=new T.MeshLambertMaterial()){
    const mesh=new T.InstancedMesh(geo,material,rows.length)
    rows.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,new T.Color(color))
    })
    mesh.castShadow=mesh.receiveShadow=rows===blocks||rows===leaves||rows===trunks||rows===planters
    scene.add(mesh)
    return mesh
  }
  const metal=new T.MeshBasicMaterial()
  batch(posts,new T.CylinderGeometry(.068,.095,3),metal)
  batch(feet,new T.CylinderGeometry(.124,.145,.52),metal)
  batch(strips,new T.CylinderGeometry(.104,.104,.069),metal)
  batch(frames,cube,metal)
  const lightsAtCrossing=batch(lenses,new T.SphereGeometry(.182,14,10),metal)
  lightsAtCrossing.name='건널목 신호등'
  const stop=new T.Color(0xff3938),go=new T.Color(0x44ff99),off=new T.Color(0x364853)
  batch(blocks,cube)
  batch(leaves,round)
  batch(trunks,new T.CylinderGeometry(.77,1,1,11))
  batch(planters,new T.CylinderGeometry(1,.83,1,16))
  const lamps=batch(lights,cube,new T.MeshBasicMaterial())
  // 여러 가로등이 비추는 노면의 빛을 한 번의 그리기로 합친다.
  const wash=document.createElement('canvas')
  wash.width=wash.height=128
  const g=wash.getContext('2d'),glow=g.createRadialGradient(64,64,0,64,64,64)
  glow.addColorStop(0,'white');glow.addColorStop(.42,'#ffffff90');glow.addColorStop(1,'#ffffff00')
  g.fillStyle=glow;g.fillRect(0,0,128,128)
  const pool=batch(pools,new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(wash),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false
  }))
  pool.renderOrder=2
  const halo=new T.Points(new T.BufferGeometry().setFromPoints(lampPoints),
    new T.PointsMaterial({map:pool.material.map,size:2.83,color:'#ffd598',transparent:true,
      depthWrite:false,blending:T.AdditiveBlending,fog:false}))
  halo.name='가로등의 잔빛'
  scene.add(halo)
  const ridge=batch(hills,new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial())
  const sky=batch(clouds,round,new T.MeshBasicMaterial({fog:false}))
  const tones={
    day:['#ffebdb','#ebfaff','#ffffff'],
    dusk:['#ffb656','#ffb5ac','#c48696'],
    night:['#ffa556','#586c97','#425376']
  }
  let previous,wasRed
  return (t,period='day',red=false)=>{
    if(red!==wasRed){
      wasRed=red
      for(let i=0;i<lenses.length;i+=3){
        lightsAtCrossing.setColorAt(i,red?stop:off)
        lightsAtCrossing.setColorAt(i+2,red?off:go)
      }
      lightsAtCrossing.instanceColor.needsUpdate=true
    }
    sky.position.x=5*Math.sin(t*.047)
    if(period===previous)return
    previous=period
    const [warm,cloud,hill]=tones[period]||tones.day
    halo.visible=pool.visible=period!=='day'
    halo.material.opacity=period==='night'?.56:.255
    pool.material.opacity=period==='dusk'?.084:.191
    lamps.material.color.set(warm).multiplyScalar(period==='day'?1:1.52)
    sky.material.color.set(cloud)
    ridge.material.color.set(hill)
  }
}
