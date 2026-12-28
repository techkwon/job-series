import * as T from './vendor/three.module.js'

const pi=Math.PI, sin=Math.sin, cos=Math.cos, mix=T.MathUtils.lerp
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
const shine=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const parchment='#fff6e8', skin='#fbc79f'
const blue='#537db7', denim='#22365a', cuff='#8cb3d5', forest='#166c58', gold='#ffad3d'
const colors=new Map()
function tint(c){
  if(typeof c!=='string')return c
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
}
const blend=(a,b,f)=>tint(a).clone().lerp(tint(b),f)

// 같은 관절의 천, 봉제선, 단추 등을 하나의 정점 색상 메시로 묶는다.
/** @param {T.Material} [material] */
export function sculpt(name,draw,material=lit){
  const pos=[],rgb=[],indices=[]
  function grid(nx,ny,vertex){
    const base=pos.length/3
    for(let j=0;j<=ny;j++){
      for(let i=0;i<=nx;i++){
        const [p,c]=vertex(i/nx,j/ny,j)
        pos.push(p.x,p.y,p.z)
        const color=tint(c)
        rgb.push(color.r,color.g,color.b)
        if(i<nx&&j<ny){
          const k=base+j*(nx+1)+i
          indices.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)
        }
      }
    }
  }
  function oval(c,x,y,z,w,h,d,rot=0,sides=16,rings=10){
    grid(sides,rings,(u,v)=>{
      const a=2*pi*u,b=pi*(v-.5)
      const px=w*sin(a)*cos(b),py=h*sin(b)
      return [vec(x+px*cos(rot)-py*sin(rot),y+px*sin(rot)+py*cos(rot),z+d*cos(a)*cos(b)),c]
    })
  }
  // 각 단면은 높이, 폭 반경, 깊이 반경, 중심 z, 중심 x, 앞트임 각도 순이다.
  function shell(c,rows,n=28,relief=undefined){
    grid(n,rows.length-1,(u,v,j)=>{
      const [y,w,d,z=0,x=0,gap=0]=rows[j]
      const a=mix(gap,2*pi-gap,u)
      const r=relief?relief(j,a,v):1
      return [vec(x+r*w*sin(a),y,z+r*d*cos(a)),typeof c==='function'?c(j,a,v):c]
    })
  }
  function panel(c,points){
    const base=pos.length/3, color=tint(c)
    for(const p of points){
      pos.push(...p)
      rgb.push(color.r,color.g,color.b)
    }
    for(let i=2;i<points.length;i++)indices.push(base,base+i-1,base+i)
  }
  function sweep(c,points,width,depth=width,out=[0,0,1],taper=undefined,n=12,m=8){
    const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
    const N=vec(...out).normalize(),tangent=vec(),across=vec(),normal=vec(),p=vec()
    grid(m,n,(u,t)=>{
      if(u===0){
        curve.getPoint(t,p)
        curve.getTangent(t,tangent)
        across.crossVectors(tangent,N)
        if(across.lengthSq()<1e-7)across.crossVectors(tangent,vec(1,0,0))
        across.normalize()
        normal.crossVectors(across,tangent).normalize()
      }
      const a=2*pi*u
      const factor=typeof taper==='function' ? taper(t,a) : taper ? .025+.975*Math.pow(sin(pi*t),.65) : 1
      const q=p.clone().addScaledVector(across,width*factor*sin(a)).addScaledVector(normal,depth*factor*cos(a))
      return [q,typeof c==='function'?c(t,a):c]
    })
  }
  draw({grid,oval,shell,panel,sweep})
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.castShadow=true
  mesh.receiveShadow=true
  return mesh
}

const heads=[
  [-.172,.009,.011,.055],[-.166,.038,.043,.052],[-.151,.065,.074,.04],[-.13,.093,.102,.023],
  [-.10,.117,.12,.013],[-.068,.132,.135,.003],[-.037,.137,.139,-.002],
  [-.006,.143,.142,-.004],[.035,.145,.143,-.006],[.073,.139,.137,-.007],
  [.105,.119,.119,-.011],[.134,.082,.083,-.013],[.152,.01,.014,-.018]
]
const fall=x=>Math.exp(-x*x)
const ease=T.MathUtils.smoothstep
const weight=x=>T.MathUtils.clamp(x,0,1)
function section(y){
  for(let i=1;i<heads.length;i++){
    const right=heads[i]
    if(y>right[0])continue
    const left=heads[i-1],a=heads[Math.max(i-2,0)],b=heads[Math.min(i+1,heads.length-1)]
    const h=right[0]-left[0],f=weight((y-left[0])/h)
    const f2=f*f,f3=f*f2
    const value=k=>mix(left[k],right[k],3*f2-2*f3)+h*(
      (f3-2*f2+f)*(right[k]-a[k])/(right[0]-a[0])+(f3-f2)*(b[k]-left[k])/(b[0]-left[0]))
    return [value(1),value(2),value(3)]
  }
  return heads.at(-1).slice(1)
}
function relief(x,y){
  const cheek=fall((Math.abs(x)-.069)/.042)
  const brow=fall((Math.abs(x)-.056)/.04)
  return .010*fall(x/.015)*fall((y+.049)/.045)+.015*fall(x/.018)*fall((y+.071)/.014)
    +.003*cheek*fall((y+.075)/.024)-.003*brow*fall((y+.028)/.023)+.0027*fall(x/.042)*fall((y+.111)/.016)
}
function front(x,y,d=0){
  const [w,r,z]=section(y)
  return z+r*Math.sqrt(Math.max(0,1-(x/w)**2))+relief(x,y)+d
}

function face(){
  return sculpt('face',({grid,oval,sweep})=>{
    grid(76,51,(u,v)=>{
      const y=mix(-.172,.152,v),[w,r,z]=section(y),a=2*pi*(u-.5),f=Math.max(0,cos(a))
      const x=w*sin(a),sx=Math.abs(x)
      const cheek=fall((sx-.074)/.037)*fall((y+.066)/.019)*f
      const rim=fall((sx-.060)/.037)*fall((y+.017)/.022)*f
      const brow=.43*ease(y,.002,.05)+.19*fall((y-.007-.009*cos(67*x))/.012)*f
      const tinting=blend(skin,'#fa8675',cheek*.57+fall(x/.021)*fall((y+.075)/.017)*f*.25)
        .lerp(tint('#ad594d'),.43*rim+.20*fall((y+.124)/.006)*fall(x/.028)*f)
        .lerp(tint('#8d443d'),weight(brow+.38*fall((y+.17)/.02)+.21*fall((sx-.134)/.014)))
      return [vec(x,y,z+r*cos(a)+(f>0?relief(x,y):0)),tinting]
    })
    for(const s of [-1,1]){
      oval('#ebb28a',s*.138,-.052,-.012,.026,.041,.024,-s*.21)
      oval('#d47e65',s*.143,-.05,.004,.015,.026,.01,-s*.18)
      sweep('#ffce9f',[[.151*s,-.069,.007],[.154*s,-.042,.014],[.142*s,-.033,.015]],.003,.003,[0,0,1],true,8,5)
      sweep('#e99773',[[.15*s,-.041,.012],[.142*s,-.052,.013],[.145*s,-.064,.013]],.003,.002,[0,0,1],true,7,5)
      const x=s*.0105, y=-.081
      oval('#b5684f',x,y,front(x,y,.0004),.0031,.0011,.0013,s*.18,8,5)
      const fold=t=>{
        const x=s*(.021+.075*t), y=-.027+.019*sin(pi*t)+.006*t
        return [x,y,front(x,y,.001)]
      }
      sweep('#ce7c66',[0,.28,.5,.73,1].map(fold),.00092,.0008,[0,0,1],true,11,4)
      for(let i=0;i<3;i++){
        const x=s*(.064+.008*i),y=-.065+.003*sin(i*4)
        oval('#e99a77',x,y,front(x,y,.0005),.0014,.0012,.0007,0,7,4)
      }
    }
  })
}

// 소품과 몸은 그대로 두고 눈꺼풀·시선·입 모양만 별도 모프로 움직인다.
function morph(mesh,fn){
  const g=mesh.geometry,p=g.attributes.position,target=p.clone()
  for(let i=0;i<p.count;i++)target.setXYZ(i,...fn(p.getX(i),p.getY(i),p.getZ(i),i))
  ;(g.morphAttributes.position??=[]).push(target)
  mesh.updateMorphTargets()
  return mesh
}

function brows(){
  const mesh=sculpt('brows',({grid})=>{
    for(const s of [-1,1]){
      grid(18,3,(u,v)=>{
        const x=s*(.024+.082*u)
        const y=.004+.014*sin(pi*(.06+.83*u))-.005*u+(v-.5)*(.001+.0095*sin(pi*(.16+.84*u))**.66)
        return [vec(x,y,front(x,y,.0018)),blend('#412729','#241923',sin(pi*v))]
      })
    }
  })
  return morph(mesh,(x,y)=>{
    const h=y+.0065*fall((Math.abs(x)-.04)/.046)
    return [x,h,front(x,h,.0018)]
  })
}
const eyeTop=u=>-.034+.005*u+.019*Math.pow(Math.max(0,sin(pi*u)),.76)
const eyeBase=u=>-.034+.005*u-.014*Math.pow(Math.max(0,sin(pi*u)),.72)
const eyeX=u=>.020+.075*u
const eyeU=x=>weight((Math.abs(x)-.020)/.075)
function eyes(){
  const lids=sculpt('eyes',({grid})=>{
    for(const side of [-1,1]){
      grid(28,6,(u,v)=>{
        const x=eyeX(u)*side,y=mix(eyeBase(u),eyeTop(u),v)
        return [vec(x,y,front(x,y,.0016)),blend('#fff8e9','#cba89d',.43*v**4+.23*(2*u-1)**4)]
      })
      grid(32,2,(u,v)=>{
        const x=side*(.020+.078*u)
        const y=eyeTop(eyeU(x))+(v-.19)*(.0007+.0047*sin(pi*u*.86)**.75)+.004*ease(u,.87,1)
        return [vec(x,y,front(x,y,.0053)),blend('#301625','#17131c',v)]
      })
      grid(18,1,(u,v)=>{
        const q=.50+.5*u,x=side*eyeX(q),y=eyeBase(q)+v*.00185*u
        return [vec(x,y,front(x,y,.0047)),'#7e3831']
      })
    }
  })
  return morph(lids,(x,y,z)=>{
    const q=eyeU(x),edge=z-front(x,y),lash=edge>.003
    const h=-.033+.005*q-.0029*sin(pi*q)
    const yy=lash?h+.75*(y-(edge>.005?eyeTop(q):eyeBase(q))):h-.00003
    return [x,yy,front(x,yy,lash?.005:.0001)]
  })
}

function irises(){
  const mesh=sculpt('iris',({grid})=>{
    for(const side of [-1,1]){
      const cx=.055*side
      // 아래쪽의 따뜻한 반사광, 둘레의 짙은 고리, 작은 이중 캐치라이트.
      grid(28,14,(u,v)=>{
        const a=(u-.5)*pi,x=cx+.0172*sin(a),q=eyeU(x)
        const y=mix(Math.max(eyeBase(q),-.029-.019*cos(a)),Math.min(eyeTop(q),-.029+.019*cos(a)),v)
        const radius=Math.hypot((x-cx)/.0172,(y+.029)/.019)
        const coffee=blend('#b86a39','#301e25',weight(v*1.22))
          .lerp(tint('#21141b'),ease(radius,.73,.94))
          .lerp(tint('#180f18'),1-ease(radius,.49,.58))
        return [vec(x,y,front(x,y,.0032)),coffee]
      })
      for(const [dx,cy,r] of [[-.005,-.022,.0042],[.006,-.037,.0018],[.009,-.034,.0009]]){
        grid(13,1,(u,v)=>{
          const x=cx+dx+v*r*cos(2*pi*u),y=cy+v*r*sin(2*pi*u)
          return [vec(x,y,front(x,y,.0045)),'#fffdf2']
        })
      }
    }
  },shine)
  morph(mesh,(x,y,z)=>{
    const q=eyeU(x),h=-.033+.005*q-.0029*sin(pi*q)
    return [x,h,front(x,h,z-front(x,y))]
  })
  // 시선의 네 극점을 눈꺼풀 안쪽에서 잘라 두고 매 프레임 가중치만 섞는다.
  for(const dx of [-.005,.005])for(const dy of [-.0045,.0045]){
    morph(mesh,(x,y,z)=>{
      const xx=x+dx,q=eyeU(xx)
      const yy=T.MathUtils.clamp(y+dy,eyeBase(q)+.0007,eyeTop(q)-.0006)
      return [xx,yy,front(xx,yy,z-front(x,y))]
    })
  }
  return mesh
}

function mouth(){
  const line=(u,v,smile,open)=>{
    const q=u*2-1,w=Math.pow(Math.max(0,1-q*q),.80)
    const x=q*(.0315+.009*smile-.004*open)
    const curve=-.111+(.002+.0092*smile)*q*q+.0009*q-.0012*smile
    const depth=.0042+.0011*smile+.0168*open
    const y=curve+((v-.55)*depth-.0033*open)*(.095+.905*w)
    return vec(x,y,front(x,y,.0023))
  }
  const parts=['#c57265','#a54a45','#d87574','#973647','#5b2131','#40202b','#351d25','#783734','#efc9ad','#78372d','#9b5143']
  const neutral=[0,.10,.18,.28,.41,.56,.69,.79,.79,.81,1]
  const speaking=[0,.066,.14,.28,.38,.55,.61,.64,.78,.90,1]
  const mesh=sculpt('smile',({grid})=>{
    grid(32,parts.length-1,(u,_v,j)=>[line(u,neutral[j],0,0),parts[j]])
  })
  // 두 표정은 합산된다. 말하는 동안 입꼬리의 웃음을 그대로 유지한다.
  for(const [smile,open] of [[1,0],[0,1]]){
    const profile=open?speaking:neutral
    morph(mesh,(_x,_y,_z,i)=>line((i%33)/32,profile[Math.floor(i/33)],smile,open).toArray())
  }
  return mesh
}

function hair(){
  // 부드러운 바탕 곡면에 가르마에서 시작한 곱슬결을 이어 붙인다.
  const base='#191724',upper='#372732',gloss='#92615a'
  const hairline=a=>.037-.157*ease(1-cos(a),.1,1.89)
    +.023*fall((Math.abs(a)-1.57)/.28)+.006*sin(5*a-.6)+.004*cos(9*a)
  const point=(a,t,extra=0)=>{
    const start=Math.acos((hairline(a)-.018)/.189)
    const h=start*(1-t)
    const q=a+.26*t*sin(2*a-.8)+.18*t*sin(a+.7)
    const w=.007*sin(5*a+2*t)+.0028*sin(13*a-1.4*t)+.0019*cos(27*a+3*t)
    const volume=(1-.025*(1-ease(t,0,.12)))*sin(h)
    const slope=(1-t)*sin(2.1*a+.2*t)
    return vec(.014*t+(.161+w+extra)*volume*sin(q),
      .018+.189*cos(h)+.007*slope+.0029*sin(5*a)*(1-t),
      -.016+(.168+w*.91+extra)*volume*cos(q))
  }
  const hairMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,side:T.DoubleSide})
  return sculpt('tousled hair',({grid,sweep})=>{
    grid(100,32,(u,v)=>{
      const a=(u-.5)*pi*2,p=point(a,v)
      const streak=.19*sin(15*a+1.1*v)+.13*cos(26*a-2*v)+.053*sin(42*a)
      const belt=fall((p.y-.100-.021*sin(3*a+1))/.028)
      const shade=blend(base,upper,weight(.12+v+streak))
      shade.lerp(tint(gloss),(.18+.08*sin(17*a))*belt)
      return [p,shade]
    })
    // 겉결의 중심을 약간 비틀고 중간의 얇은 반사광만 밝힌다.
    function lock(path,w,d,normal,color,index){
      const root=vec(...path[0]).multiplyScalar(.71)
      const leading=[root.toArray(),...path]
      sweep((t,a)=>{
        const top=Math.max(0,cos(a))
        const belt=fall((t-.54-.030*sin(index)-.037*sin(a))/.086)
        const edge=fall((t-.54+.033*cos(index))/.039)
        const grad=blend(base,color,.36+.61*top+.03*cos(index))
        return grad.lerp(tint(gloss),top*weight(.34*belt+.13*edge+.057*sin(3*a+2*t+index)))
      },leading,w,d,normal,t=>.001+.99*ease(t,0,.32)*(sin(pi*t)**.76)*(1-.34*t),18,10)
    }
    const cuts=[
      [[.016,.160,.053],[-.030,.152,.101],[-.105,.116,.117],[-.134,.059,.088],[-.134,.012,.064],[-.120,-.035,.057]],
      [[.029,.153,.062],[-.021,.117,.151],[-.081,.077,.157],[-.119,.040,.108],[-.131,.014,.059]],
      [[.023,.156,.072],[-.018,.116,.152],[-.047,.068,.171],[-.049,.013,.156],[-.021,-.009,.148]],
      [[.025,.155,.073],[.004,.126,.139],[.003,.076,.172],[.035,.032,.164],[.062,.008,.136]],
      [[.02,.151,.072],[.056,.129,.129],[.100,.076,.129],[.111,.028,.102],[.095,-.008,.102]],
      [[.025,.144,.058],[.096,.126,.102],[.145,.078,.082],[.161,.029,.029],[.147,-.011,.01]],
      [[.002,.150,.075],[-.063,.131,.131],[-.12,.105,.102],[-.146,.052,.058],[-.164,.028,.037]],
      [[-.016,.131,.119],[-.078,.096,.146],[-.091,.056,.143],[-.080,.025,.138],[-.063,.010,.134]],
      [[-.015,.116,.152],[-.018,.084,.176],[-.001,.045,.176],[.013,.015,.156]],
      [[.019,.141,.135],[.039,.093,.166],[.073,.055,.152],[.078,.016,.139]],
      [[-.021,.130,.131],[-.078,.12,.141],[-.125,.072,.115],[-.146,.049,.094]]
    ]
    cuts.forEach((points,i)=>{
      const wide=i<6
      lock(points,wide?.038:.015,wide?.016:.007,[0,.22,1],i%3?upper:'#302430',i)
    })
    // 옆머리와 목덜미의 곡면 위로 머리카락이 흘러내린다.
    const curls=[-.83,-1.04,-1.22,-1.47,-1.72,-2.03,-2.29,-2.6,-2.84,-3.05,
       3.04,2.72,2.36,2.18,1.86,1.59,1.32,1.09,.87]
    curls.forEach((a,i)=>{
      const side=Math.sign(a)
      grid(8,16,(u,v)=>{
        const arc=sin(pi*v)**.56
        const t=mix(.039+.031*sin(i),.716+.12*cos(3.9*i),v)
        const center=a-side*(.59*v+.16*sin(5*v+.71*i))+.05*sin(8*v-i)
        const theta=center+(u-.5)*(.28+.114*sin(i*4.5))*arc
        const amplitude=sin(pi*u)*arc
        const p=point(theta,t,-.005+(.017+.006*sin(3*i))*amplitude)
        const belt=fall((p.y-.102-.018*sin(a*3))/.034)
        const c=blend(base,upper,.32+.65*amplitude)
        c.lerp(tint(gloss),(.27+.08*sin(i))*amplitude*belt)
        return [p,c]
      })
    })
    for(const s of [-1,1]){
      lock([[s*.10,.097,.092],[s*.137,.048,.080],[s*.135,.006,.062],[s*.127,-.045,.038]],
        .026,.009,[s,.1,.4],base,s)
      lock([[s*.121,.077,.083],[s*.152,.035,.059],[s*.152,.001,.046],[s*.141,-.016,.034]],
        .018,.008,[s,.15,.6],upper,s)
    }
    // 잔머리는 가볍게 휘어져 큰 머리 덩어리 속으로 되돌아간다.
    const fine=[
      [[-.104,.113,.126],[-.149,.076,.118],[-.156,.034,.095],[-.14,.017,.074]],
      [[.025,.127,.119],[.045,.088,.172],[.094,.046,.138],[.096,.004,.114]],
      [[-.054,.116,.148],[-.072,.076,.173],[-.065,.034,.154],[-.049,.017,.148]],
      [[-.092,.147,.097],[-.051,.182,.102],[.022,.205,.054],[.056,.171,.049]],
      [[.025,.181,.048],[.066,.186,.090],[.112,.149,.094],[.128,.111,.08]],
      [[-.025,.172,.068],[-.067,.164,.12],[-.105,.130,.139],[-.12,.098,.112]],
      [[-.011,.126,.16],[.004,.087,.18],[.035,.042,.175],[.047,.025,.157]]
    ]
    fine.forEach((path,i)=>sweep(i%2?'#48313b':upper,path,.0037,.003,[0,.45,1],true,14,5))
  },hairMat)
}

// 곡면 앞치마에 얹는 작은 황동 집게와 한글 명찰. 글자까지 기하로 만들어 폰트에 의존하지 않는다.
function nametag(){
  const mesh=sculpt('민재 명찰',({panel,oval})=>{
    const m='#12483c'
    function stroke(c,x,y,w,h,d){
      panel(c,[[x,y,d],[x+w,y,d],[x+w,y+h,d],[x,y+h,d]])
    }
    stroke('#0c4136',-.060,-.029,.120,.056,-.001)
    stroke('#ce9751',-.059,-.026,.118,.053,0)
    stroke('#fff7db',-.056,-.023,.112,.047,.001)
    stroke('#8b5e39',-.012,.019,.024,.015,.002)
    stroke('#ffd979',-.009,.020,.018,.010,.003)
    oval('#ed7c27',-.039,0,.002,.012,.012,.002,0,11,7)
    oval('#fff7db',-.039,0,.004,.005,.005,.001,0,9,6)
    const bars=[
      [0,3,1,6],[0,8,5,1],[4,3,1,6],[0,3,5,1],[7,3,1,6],[1,0,1,2.6],[1,0,7,1],
      [10,8,5,1],[15.7,0,1,9],[16,4.4,2,1],[18,0,1,9]
    ]
    const x=k=>-.022+k*.00375,y=k=>-.015+k*.00345
    for(const [u,v,w,h] of bars)stroke(m,x(u),y(v),w*.00375,h*.00345,.0025)
    for(const s of [-1,1]){
      panel(m,[[x(12+s*.54),y(8),.0025],[x(12+s*.54),y(5.2),.0025],
        [x(12+s*2.9),y(1.5),.0025],[x(12+s*2.1),y(.74),.0025],
        [x(12),y(4.2),.0025],[x(12),y(8),.0025]])
    }
  },shine)
  mesh.position.set(.040,.285,.166)
  mesh.rotation.y=.14
  return mesh
}

function denimPanel(grid,apron,fabric,seam){
  const rows=[
    [-.078,.163,.130,.51],[-.072,.186,.145,.51],[-.045,.187,.142,.47],[.004,.183,.14,.46],
    [.038,.179,.128,.415],[.11,.168,.119,.41],[.226,.172,.121,.40],[.329,.191,.135,.375],
    [.405,.223,.119,.381],[.434,.211,.098,.43],[.457,.134,.083,.48],[.465,.073,.068,.5]
  ]
  grid(50,33,(u,v)=>{
    const row=Math.min(10,Math.floor(v*11)),f=11*v-row
    const value=k=>mix(rows[row][k],rows[row+1][k],f)
    const y=value(0),opening=apron?0:value(3),a=mix(opening,2*pi-opening,u)
    const side=Math.abs(sin(a))
    const cuffShadow=fall((side-.93)/.16)*fall((y-.27)/.18)
    const fold=sin(10*a+5*y)*.57+sin(17*a-7*y)*.31+cos(6*a+7*y)*.45
    const drape=side*fold*fall((y-.17)/.24)
    const diagonal=fall((y-.061-.055*sin(a*2))/.022)-.45*fall((y-.103-.055*sin(a*2))/.02)
    const offset=side*(.008*drape+.007*diagonal)
    const col=blend(seam,fabric,weight(.77+.19*drape+.15*diagonal-.35*cuffShadow-.36*fall((y-.42)/.051)))
    return [vec((value(1)+offset)*sin(a),y,(value(2)+offset)*cos(a)),col]
  })
}
function seamLine(panel,s,x,y,z){
  const p=(dx,dy)=>[s*(x+dx),y+dy,z]
  panel('#b5ccdf',[p(0,0),p(.008,0),p(.008,.0014),p(0,.0014)])
}

function torso(style){
  const apron=style==='apron'
  const fabric=apron?parchment:blue, seam=apron?'#d8c7b1':denim, trim=apron?'#fffbec':cuff
  const garment=sculpt('shirt',({grid,shell,sweep,panel,oval})=>{
    shell((_j,a,v)=>blend('#995145',skin,.27+.38*sin(pi*v)+.11*cos(a)),[
      [.399,.069,.061,0],[.456,.057,.059,0],[.517,.054,.056,-.001],[.558,.061,.057,.008],[.60,.061,.057,.008]
    ])
    shell('#fff2d8',[
      [-.104,.161,.102],[-.102,.164,.12],[.008,.162,.124],[.052,.151,.116],[.139,.141,.101],[.31,.17,.115],
      [.416,.147,.088],[.454,.093,.074],[.452,.064,.064]
    ])
    denimPanel(grid,apron,fabric,seam)
    shell(fabric,[[.439,.087,.074,0,0,.54],[.47,.079,.068,0,0,.57],[.48,.071,.067,0,0,.62]])
    shell(seam,[[.478,.072,.068,0,0,.62],[.481,.073,.068,0,0,.62]])
    for(const s of [-1,1]){
      const collar=[[s*.053,.479,.073],[s*(apron?.018:.039),.420,.131],[s*.089,.366,.150],[s*.132,.410,.118],[s*.113,.447,.097]]
      for(let i=0;i<collar.length;i++){
        const a=collar[i],b=collar[(i+1)%collar.length]
        const under=p=>[p[0],p[1]-.004,p[2]-.006]
        panel(seam,[a,b,under(b),under(a)])
      }
      panel(trim,[collar[0],collar[1],collar[2]])
      panel(apron?'#f9e9d6':'#6890b9',[collar[0],collar[2],collar[3],collar[4]])
      sweep(trim,[collar[2],collar[3],collar[4]],.0018,.0018,[0,0,1],false,6,5)
      sweep(seam,[[s*.172,.354,-.077],[s*.099,.342,-.121],[0,.337,-.14]],.0026,.002,[0,0,-1],false,10,5)
      if(!apron){
        for(let i=0;i<12;i++){
          const x=.013*i,z=-.142+.061*(x/.166)**2
          seamLine(panel,s,x,.329+.021*i/12,z)
        }
      }
      sweep(trim,[[s*.082,.447,-.039],[s*.139,.431,-.061],[s*.197,.415,-.058]],.002)
      if(!apron){
        sweep(fabric,[[s*.06,.395,.11],[s*.071,.33,.131],[s*.062,.202,.119],[s*.07,.04,.129],[s*.087,-.069,.134]],.012,.005)
        sweep(trim,[[s*.06,.393,.111],[s*.066,.34,.135],[s*.056,.2,.121],[s*.064,.043,.131],[s*.082,-.067,.136]],.0022,.002)
        for(let i=0;i<5;i++){
          const x=.067+.007*cos(i*1.4),y=.317-i*.081,z=[.135,.125,.122,.127,.136][i]
          if(s<0)oval('#f8ddb0',-x,y,z+.002,.007,.007,.004,0,10,6)
          else oval(denim,x,y,z+.002,.0017,.006,.002)
        }
      }
    }
    if(!apron){
      const pocket=(u,v,depth)=>[.082+.065*u,.203+.097*v+.012*Math.abs(u-.5)*2,.128-.039*u+depth+.006*v]
      grid(8,5,(u,v)=>[vec(...pocket(u,v,0)),blend('#2a4777',blue,v*.8+.16)])
      grid(8,2,(u,v)=>[vec(...pocket(u,.86+v*.14,.003)),blue])
      for(let i=0;i<8;i++){
        const [a,b,c]=pocket(i/8,.9,.007)
        seamLine(panel,1,a,b,c)
      }
      sweep('#e4cda7',[[-.065,.457,.064],[-.03,.43,.092],[0,.426,.093],[.03,.43,.092],[.065,.457,.064]],.005,.004)
    }else{
      // 앞치마의 교차 끈과 등 뒤의 매듭.
      shell((_j,a)=>blend('#0c463d',forest,.48+.46*cos(a)),[
        [-.222,.202,.164,.006],[-.20,.201,.163,.006],[.012,.195,.156,.004],[.089,.181,.143,.005]
      ])
      shell('#124d40',[[.045,.197,.16],[.079,.19,.153]])
      grid(18,9,(u,v)=>{
        const a=(u-.5)*mix(2.66,1.14,Math.min(1,v*2.1))
        const width=.192+.011*v
        return [vec(sin(a)*width,.073+.27*v,.002+.155*cos(a)),forest]
      })
      for(const s of [-1,1]){
        sweep(forest,[[s*.097,.331,.152],[s*.14,.405,.119],[s*.143,.448,.075],[s*.138,.463,0],[s*.129,.441,-.079]],.009,.017,[s,0,0],false,16,8)
        sweep(forest,[[s*.129,.442,-.079],[s*.08,.356,-.13],[-s*.068,.174,-.143],[-s*.13,.098,-.111]],.017,.009,[0,0,-1])
      }
      sweep(gold,[[-.11,.342,.136],[-.065,.342,.152],[0,.342,.161],[.065,.342,.152],[.11,.342,.136]],.0036)
      grid(12,2,(u,v)=>{
        const a=(u-.5)*1.16
        return [vec(.206*sin(a),-.117+.147*v,.008+.169*cos(a)),'#1c765f']
      })
      sweep(gold,[[-.112,.031,.152],[-.062,.031,.17],[0,.031,.179],[.062,.031,.17],[.112,.031,.152]],.004)
      for(const s of [-1,1])oval(gold,s*.095,.325,.146,.007,.007,.004,0,9,5)
      oval(forest,0,.054,-.148,.025,.017,.015)
      for(const s of [-1,1])sweep(forest,[[0,.054,-.146],[s*.067,.068,-.148],[s*.052,.034,-.15],[s*.012,.054,-.154],[s*.064,-.045,-.166]],.011,.007,[0,0,-1])
    }
  })
  // 앉을 때는 앞치마와 셔츠의 아랫단이 허벅지를 따라 접힌다.
  return morph(garment,(x,y,z)=>{
    const fold=Math.max(0,.114-y),front=T.MathUtils.smoothstep(z,-.014,.071)
    const bias=apron?.72:.23
    return [x,Math.max(-.067,y+fold*.92*front),z+fold*bias*front]
  })
}

function satchel(){
  return sculpt('satchel',({grid,sweep,shell,oval})=>{
    const leather='#443342',edge='#665059'
    const front=[[-.143,.458,.035],[-.144,.433,.087],[-.127,.375,.134],[-.043,.272,.145],[.064,.173,.143],[.159,.065,.087],[.192,.006,-.007]]
    const back=[[-.143,.458,.035],[-.146,.458,-.034],[-.146,.425,-.092],[-.129,.391,-.11],[-.046,.294,-.137],[.088,.147,-.12],[.185,.058,-.107]]
    for(const path of [front,back]){
      sweep(leather,path,.023,.008,[0,0,1])
      sweep(edge,path.map(([x,y,z])=>[x-.011,y-.006,z+Math.sign(z)*.007]),.0015,.0015)
    }
    const bag=[[ -.21,.112,.044],[-.198,.137,.063],[-.044,.143,.064],[.006,.133,.053],[.014,.111,.04]]
    shell(leather,bag.map(([y,w,d])=>[y,w,d,-.124,.152]))
    grid(18,5,(u,v)=>{
      const a=(u-.5)*2.31
      return [vec(.152+.147*sin(a),-.129+.139*v+.019*a*a,-.127-.071*cos(a)), '#59404b']
    })
    sweep('#9c7a6d',[[.028,-.1,-.166],[.074,-.112,-.19],[.151,-.118,-.201],[.226,-.112,-.19],[.276,-.1,-.166]],.002)
    for(const x of [.077,.221]){
      oval('#33252d',x,-.113,-.193,.015,.05,.005)
      oval('#c9a87d',x,-.13,-.201,.009,.009,.004)
    }
    sweep(leather,[[.185,.058,-.107],[.206,.028,-.119],[.214,-.035,-.182]],.02,.008)
    oval('#f3c483',.211,-.005,-.185,.012,.01,.005)
    oval('#ba996d',.068,.164,.149,.015,.009,.006,-.8)
  })
}

function sleeve(style){
  const white=style==='apron'
  const shirt=white?parchment:blue,fold=white?'#d6bfa5':denim
  const rim=white?'#fff5e2':cuff
  return sculpt('sleeve',({grid,shell,sweep,panel})=>{
    const rows=[
      [-.30,.061,.063],[-.261,.073,.077],[-.248,.078,.081],[-.230,.070,.072],
      [-.213,.077,.080],[-.178,.081,.081],[-.154,.074,.079],[-.12,.077,.084],
      [-.058,.081,.088],[-.016,.075,.081],[.012,.063,.069],[.032,.043,.048],[.042,.002,.002]
    ]
    grid(24,rows.length-1,(u,_v,j)=>{
      const a=2*pi*u
      const [h,x,z]=rows[j]
      const lower=fall((h+.201)/.069)
      const dart=cos(a*3.0+4*h)+sin(a-1)*.8
      const crease=fall((h+.209+.029*cos(a))/.014)-.65*fall((h+.15+.023*sin(a))/.021)
      const y=h+.010*lower*sin(a*2+3.8*h)+.005*dart
      const r=(.004*dart+.0085*crease)*lower
      const light=weight(.76+.14*dart+.22*crease+(.013-h)*.16-.33*fall((h+.238)/.023))
      return [vec((x+r)*sin(a),y,(z+r)*cos(a)),blend(fold,shirt,light)]
    })
    // 접어 올린 두 겹의 소맷단과 가장자리 바느질.
    shell((i,a)=>blend(fold,rim,.70+.13*cos(a*2)+.13*(i%2)),[
      [-.301,.061,.063],[-.298,.077,.081],[-.290,.079,.082],[-.271,.078,.08],
      [-.265,.072,.075],[-.263,.081,.083],[-.245,.077,.081],[-.241,.072,.074]
    ],22)
    shell(fold,[[-.294,.079,.082],[-.290,.079,.082]],22)
    sweep(fold,[[0,.022,.055],[0,-.026,.084],[.012,-.13,.089],[.009,-.195,.085]],.0014,.0014,[0,0,1],true,10,4)
    for(let i=0;i<34;i++){
      const a=i*2*pi/34,b=a+.089
      const point=(y,u)=>[.079*sin(u),y,.083*cos(u)]
      panel(rim,[point(-.277,a),point(-.277,b),point(-.275,b),point(-.275,a)])
    }
  })
}
function forearm(){
  return sculpt('forearm',({shell,oval})=>{
    oval('#eeb083',0,0,0,.054,.055,.054,0,13,8)
    oval(skin,0,-.244,0,.033,.030,.034,0,11,7)
    shell((_j,_a,v)=>blend(skin,'#ca784d',v**5*.7),[
      [-.264,.027,.03],[-.242,.033,.035],[-.199,.033,.037],[-.078,.05,.054],[-.024,.051,.053],[.023,.039,.04]
    ],16)
  })
}
// 상품 중심이 원점이고 +Z가 직원 쪽이다. 엄지는 라벨 아래쪽, 나머지 네 손가락은
// 포장 뒤편을 감싼다. 두 쥐기 자세가 같은 정점을 공유해 손을 펴는 중에도 틈이 없다.
export function cashierGrip(){
  const skin='#f4b083',warm='#e29c72',peach='#ffcca4'
  const tint=new T.Color(skin),light=new T.Color(peach)
  const paint=(t,a)=>tint.clone().lerp(light,.34+.28*Math.cos(a)+.22*t)
  const draw=(open,extended=false)=>sculpt('cashier-hand',({sweep,oval,shell})=>{
    // 어깨, 팔꿈치, 손목의 축을 분리하고 팔꿈치 아래에서 소매를 접는다.
    const path=extended?
      [[.812,-.57,1.25],[.599,-.393,.813],[.543,-.311,.616],[.514,-.247,.493],
        [.392,-.214,.377],[.261,-.156,.229],[.134,-.096,.087],[.094,-.069,.035]]:
      [[.464,-.501,.337],[.373,-.408,.255],[.311,-.313,.197],[.270,-.260,.155],
        [.225,-.214,.129],[.155,-.149,.082],[.122,-.102,.059],[.094,-.069,.035]]
    const [xElbow,yElbow,zElbow]=path[3]
    oval('#efae83',xElbow,yElbow,zElbow,.055,.053,.055,.1,15,10)
    // 팔꿈치 쪽 근육은 손목보다 두껍고, 손바닥으로 넘어갈 때 다시 조금 넓어진다.
    // 손등 쪽 뼈와 팔뚝 바깥쪽의 근육이 각기 다른 높이에서 도드라진다.
    const tendon=(t,a)=>cos(2*a+.62*t)*fall((t-.68)/.24)
    const joint=(t,a)=>fall((t-.765+.024*sin(a))/.018)
    sweep((t,a)=>blend('#b7684b',peach,.55+.23*cos(a)+.09*sin(2*a)+.09*t
      +.08*tendon(t,a)-.23*joint(t,a)-.13*fall((t-.815+.014*cos(a))/.016)
      -.19*fall((t-.31+.04*sin(a))/.071)),path.slice(3),
      .05,.045,[0,1,0],(t,a)=>1.03-.49*t+.205*fall((t-.33)/.18)
      +.097*cos(a-1.5)*fall((t-.54)/.23)+.068*tendon(t,a)
      +.106*fall((t-.72)/.052)-.045*joint(t,a)+.225*fall((t-.91)/.098),45,22)
    const fold=(v)=>path[3].map((a,i)=>a+(path[4][i]-a)*v)
    // 팔꿈치에서 천이 모이고, 접힌 소맷단은 팔뚝을 한 바퀴 감싼다.
    sweep((t,a)=>blend('#063c37','#429978',.53+.12*sin(a*3)+.13*cos(31*t+2*sin(a))
      -.31*fall((t-.755)/.038)-.17*fall((t-.587-.032*cos(a))/.022)),[...path.slice(0,4),fold(.56)],.077,.074,[0,1,0],
      (t,a)=>1.12-.22*t+.045*sin(19*t)+.077*fall((t-.705)/.061)
        -.069*fall((t-.86)/.039)+.048*cos(6*a+9*t)+.032*sin(a*3+34*t),38,24)
    // 접어 올린 소매의 천과 실밥도 같은 손 메시와 함께 굽혀진다.
    sweep((t,a)=>blend('#104033','#48a888',.48+.19*sin(4*a)+.17*sin(13*t)+.042*cos(14*a)),
      [fold(.39),fold(.72),fold(1.11)],.077,.074,[0,1,0],t=>1.01+.042*sin(2.7*pi*t),15,28)
    sweep('#ffc479',[fold(.71),fold(.8)],.081,.078,[0,1,0],undefined,3,28)
    sweep('#103f3b',[fold(1.01),fold(1.122)],.081,.078,[0,1,0],undefined,3,28)
    for(const v of [.53,.937]){
      sweep((_t,a)=>cos(22*a)>.12?'#a9d7bb':'#255c4a',[fold(v),fold(v+.026)],
        .082,.079,[0,1,0],undefined,2,88)
    }
    // 팔목에서 손가락 뿌리까지 이어지는 손바닥.
    const spread=.019*open
    shell((_j,a,v)=>paint(v,a),[
      [-.117,.027,.027,.06,.119],[-.091,.036,.039,.042,.109],
      [-.059,.038,.058,.014,.098+spread*.55],[-.026,.032,.059,.002,.093+spread],
      [.008,.023,.043,-.008,.087+spread],[.019,.013,.029,-.009,.087+spread],
      [.023,.002,.016,-.009,.087+spread]
    ],18)
    for(let i=0;i<4;i++){
      const y=.013-i*.024,rad=[.0122,.0124,.0118,.01][i]
      const edge=.082+spread+i*.003
      const dx=.009*i+spread*.88,dz=-.063-.033*open
      const path=[[edge,y-.009,.008],[edge+.005,y+.001,-.029],[.067+spread,y+.01,-.055],
        [.029+dx,y+.014,dz-.009],[dx-.012,y+.011,dz]]
      sweep(paint,path,rad,rad,[0,1,0],t=>1.1-.25*t,11,9)
      oval(skin,dx-.012,y+.011,dz,rad*.87,rad*.86,rad*.86,0,9,6)
    }
    // 엄지 쪽 살집과 손톱은 바코드 아래에 걸친다.
    oval(warm,.09+spread,-.053,.055,.029,.039,.022,-.3,13,9)
    const x=.017+.032*open, y=-.046+.04*open, z=.064+.035*open
    sweep(paint,[[.111,-.091,.048],[.087+spread,-.061,.067],[.063+spread,-.047,.073+.025*open],
      [x+.02,y-.005,z+.003],[x,y,z]],.018,.016,[0,0,1],t=>1.39-.65*t,12,11)
    oval(peach,x,y,z,.015,.0136,.0118,-.22,12,8)
    oval('#f7c0a3',x+.006,y+.001,z+.0106,.012,.008,.003,-.24,12,6)
    oval('#ffdec9',x+.004,y+.003,z+.012,.0095,.0052,.0019,-.24,11,6)
  })
  const grip=draw(0),poses=[draw(1),draw(0,true)]
  grip.geometry.morphAttributes.position=poses.map(p=>p.geometry.attributes.position)
  grip.geometry.morphAttributes.normal=poses.map(p=>p.geometry.attributes.normal)
  grip.updateMorphTargets()
  grip.castShadow=grip.receiveShadow=false
  return grip
}

// 둥근 병과 각진 팩은 엄지와 손바닥 사이의 간격이 다르다.
const sizes={milk:[1,1],rice:[.94,.84],water:[.76,.91],ramyeon:[1.04,1.27],
  bread:[1.08,.9],juice:[.84,1],snack:[1.02,.94]}
export function fitGrip(hand,sku){
  const [w,d]=sizes[sku]
  hand.scale.set(w,1,d)
}

// 수첩에 닿은 펜촉을 원점으로 잡는다. 손목·연필과 손가락이 글씨를 쓸 때 함께 움직인다.
const writingWrist=[.105,.047,-.076]
function writingHand(){
  const warm='#de9368',light='#ffcfaa'
  const axis=(d)=>[.349*d,.886*d,-.307*d]
  return sculpt('writing-grip',({sweep,oval})=>{
    const tone=(t,a)=>blend(warm,light,.5+.23*cos(a)+.1*sin(2*a)+.11*t)
    sweep(tone,[writingWrist,[.09,.045,-.062],[.068,.043,-.043],[.057,.041,-.024]],
      .035,.027,[0,1,0],t=>.82+.22*sin(pi*t),16,16)
    oval(skin,.062,.042,-.034,.027,.026,.029,.23)
    // 엄지와 검지는 심의 반대쪽에 닿고 중지는 아래에서 받친다.
    const fingers=[
      [[.076,.047,-.059],[.041,.058,-.055],[.012,.053,-.034],[.002,.044,-.016]],
      [[.071,.055,-.039],[.072,.071,-.012],[.045,.073,.001],[.032,.055,-.002],[.027,.042,-.005]],
      [[.079,.049,-.027],[.075,.034,.005],[.049,.02,.012],[.024,.021,-.003]],
      [[.089,.043,-.028],[.084,.023,.004],[.064,.013,.008],[.049,.013,-.01]],
      [[.097,.034,-.033],[.095,.019,-.003],[.083,.011,.004],[.069,.01,-.016]]
    ]
    for(const [i,points]of fingers.entries()){
      const radius=[.013,.0104,.0097,.009,.008][i]
      sweep(tone,points,radius,radius,[0,1,0],t=>1.15-.24*t+.068*cos(4*pi*t),14,10)
      const [x,y,z]=points.at(-1)
      oval(light,x,y,z,radius*.94,radius*.96,radius*.93,0,10,7)
      if(i<2)oval('#ffe1cc',x+(i?.004:-.004),y+.002,z+radius*.82,radius*.54,radius*.53,.002,-.27,9,5)
    }
    sweep('#3a3443',[axis(0),axis(.004)],.0014,.0014,[1,0,0],undefined,2,8)
    sweep('#e8bb7d',[axis(.003),axis(.016)],.0065,.0065,[1,0,0],t=>.24+.76*t,4,10)
    sweep('#16456a',[axis(.016),axis(.165)],.0067,.0067,[1,0,0],undefined,3,8)
    for(const d of [.02,.151,.158])sweep('#fac766',[axis(d),axis(d+.004)],.0072,.0072,[1,0,0],undefined,2,10)
    oval('#f47e69',.058,.148,-.051,.0069,.0086,.0069,-.34,10,6)
  })
}
function paperRest(){
  return sculpt('paper-rest',({sweep,oval})=>{
    const light='#ffcea6',warm='#dc8b68'
    const tone=(t,a)=>blend(warm,light,.47+.15*t+.24*cos(a))
    sweep(tone,[[0,0,0],[.004,-.004,.023],[.008,-.007,.044],[.009,-.013,.06]],
      .034,.018,[0,1,0],t=>.86+.23*sin(pi*t),12,16)
    oval(skin,.008,-.01,.045,.037,.017,.027,.02,14,8)
    for(let i=0;i<4;i++){
      const x=.037-i*.019,r=.0098-i*.00056,end=[.116,.125,.119,.103][i]
      const offset=(1.5-i)*.004
      sweep(tone,[[x,-.01,.051],[x,-.009,.071],[x+offset*.64,-.015,.087],[x+offset,-.02,end]],
        r,r,[0,1,0],v=>1.12-.25*v,10,9)
      oval(light,x+offset,-.02,end,r*.92,r*.96,r,0,10,6)
      oval('#ffe3ce',x+offset,-.02+r*.89,end-.004,r*.63,.0018,r*.85,0,9,5)
    }
    sweep(tone,[[.025,-.004,.017],[.045,-.013,.025],[.057,-.017,.043],[.065,-.019,.056]],
      .012,.011,[0,1,0],t=>1.1-.25*t,10,10)
    oval(light,.065,-.019,.056,.011,.01,.011,0,10,7)
    oval('#ffe3ce',.064,-.01,.056,.006,.002,.009,0,10,5)
  })
}

function hand(s){
  // 손목에서 손가락 끝까지 이어지는 같은 위상에 펼침과 쥠을 입힌다.
  const palm=(spread,grasp)=>sculpt('hand',({shell,oval,sweep})=>{
    const warm='#efae84',peach='#ffcea6'
    shell((_i,a,v)=>blend('#d88766',skin,.59+.24*sin(a)+.10*v),[
      [-.025,.017,.031,.003],[-.017,.021,.040,.002],[.006,.026,.042],
      [.027,.025,.038],[.052,.024,.031,-.003],[.061,.024,.029,-.003]
    ],16)
    oval(warm,-s*.011,.008,.019,.016,.035,.019,s*.36,11,7)
    for(let i=0;i<4;i++){
      const length=[.073,.078,.070,.056][i]+spread*.006
      const z=.030-i*.0203,width=[.0098,.010,.0093,.0082][i]
      const curl=.017+.004*i-.017*spread+.034*grasp
      const base=-.011+.002*i
      const pts=[
        [s*.004,base,z],
        [s*(.005-curl*.08),base-.36*length,z*(1.01+.13*spread)],
        [s*(.004-curl*.38),base-(.72-.08*grasp)*length,z*(1.04+.27*spread)],
        [-s*curl,base-length*(1-.33*grasp-.024*i),z*(1.09+.47*spread)]
      ]
      const tintFinger=(t,a)=>blend(warm,peach,.28+.41*sin(a)*s+.14*fall((t-.52)/.17))
      sweep(tintFinger,pts,width,width,[0,0,1],t=>1.18-.29*t+.035*cos(4*pi*t),8,7)
      const [x,y,d]=pts[3]
      oval(peach,x,y,d,width*.88,width*.86,width*.90,0,9,5)
      oval('#ffdbc1',x+s*.008,y+.006,d,.0018,.0064,.0057,-s*curl*14,8,4)
    }
    const thumb=[
      [0,.035,.019],[-.012*s,.021,.033],[-s*(.024+.012*grasp),.004,.045+.008*spread],
      [-s*(.032+.012*grasp),-.016-.008*spread,.036+.029*spread-.013*grasp]
    ]
    sweep(warm,thumb,.014,.015,[0,0,1],t=>1.16-.36*t,10,8)
    const [x,y,z]=thumb[3]
    oval(skin,x,y,z,.012,.013,.012,0,10,6)
    oval('#ffdac3',x-s*.01,y+.004,z,.003,.008,.006,0,8,5)
  })
  const mesh=palm(0,0),attrs=mesh.geometry.morphAttributes
  for(const open of [true,false]){
    const other=palm(Number(open),Number(!open)).geometry
    for(const key of ['position','normal'])(attrs[key]??=[]).push(other.attributes[key])
  }
  mesh.updateMorphTargets()
  return mesh
}
const greeting=new T.Quaternion().setFromRotationMatrix(
  new T.Matrix4().makeBasis(vec(0,0,1),vec(0,-1,0),vec(1,0,0))
)
const waveAxis=vec(0,0,1)
function lower(style){
  const p=style==='street'?'#80664f':'#303444'
  const seam=style==='street'?'#594434':'#24283c'
  const pelvis=sculpt('trousers',({shell})=>{
    shell(p,[[-.065,.093,.053],[-.057,.139,.074],[.011,.154,.095],[.064,.144,.09]])
  })
  const thigh=sculpt('upper leg',({shell})=>{
    shell((j,a)=>blend(seam,p,.79+.14*sin(4*a+j)),[
      [-.446,.047,.05],[-.423,.071,.079],[-.393,.076,.076],[-.348,.067,.071],[-.24,.079,.083],
      [-.105,.082,.095],[0,.083,.099],[.033,.073,.084],[.065,.037,.064]
    ],20)
  })
  const shin=sculpt('lower leg',({shell})=>{
    shell((j,a)=>blend(seam,p,.81+.14*sin(4*a+j)),[
      [-.353,.046,.044],[-.326,.063,.064],[-.303,.068,.068],[-.269,.061,.064],
      [-.222,.067,.069],[-.139,.069,.067],[-.027,.068,.072],[.005,.075,.082],[.04,.057,.062]
    ],20)
    shell(seam,[[-.351,.064,.068],[-.32,.067,.067]],20)
    shell('#f8e5c8',[[-.389,.05,.049],[-.331,.051,.051]],16)
  })
  const shoe=sculpt('sneaker',({oval,shell,sweep})=>{
    shell('#f9f4da',[[0,.056,.126,.045],[.011,.069,.132,.046],[.032,.07,.135,.046],
      [.066,.066,.129,.041],[.087,.062,.107,.022],[.109,.064,.081,-.003],[.13,.055,.066,-.007]],24)
    shell('#c3a486',[[.005,.068,.132,.045],[.013,.07,.133,.045]],24)
    shell('#32384a',[[.029,.071,.136,.046],[.034,.071,.136,.046]],24)
    oval('#e2e5dd',0,.051,.144,.041,.016,.028,0,12,6)
    oval('#ced5d7',0,.10,.048,.036,.012,.056,0,12,6)
    for(const s of [-1,1])sweep(blue,[[s*.055,.061,-.038],[s*.068,.082,.003],[s*.063,.059,.087]],.008,.003,[s,0,0])
    for(let i=0;i<4;i++)sweep(parchment,[[-.033,.097-i*.007,.036+.02*i],[0,.111-i*.008,.04+.02*i],[.033,.097-i*.007,.036+.02*i]],.004)
  })
  return {pelvis,shin,thigh,shoe}
}

const common={},costumes=new Map(),down=vec(0,-1,0),segment=vec()
function build(style){
  if(!common.face)Object.assign(common,{
    face:face(),hair:hair(),eyes:eyes(),iris:irises(),brow:brows(),mouth:mouth(),
    forearm:forearm(),hands:[hand(-1),hand(1)]
  })
  if(!costumes.has(style))costumes.set(style,{
    torso:torso(style),upper:sleeve(style),badge:style==='apron'?nametag():null,bag:style==='street'?satchel():null,...lower(style)
  })
  return costumes.get(style)
}

function child(parent,source,name=''){
  const node=source?source.clone():new T.Group()
  if(name)node.name=name
  parent.add(node)
  return node
}
function lengthen(mesh,p,q,reference){
  mesh.position.copy(p)
  segment.subVectors(q,p)
  mesh.scale.y=segment.length()/reference
  mesh.quaternion.setFromUnitVectors(down,segment.normalize())
}

export function makeMinjae(outfit='shirt'){
  const suit=build(outfit)
  const root=new T.Group()
  root.name='민재'
  const trunk=child(root,null,'body')
  const garment=child(trunk,suit.torso)
  child(trunk,suit.pelvis)
  if(suit.bag)child(trunk,suit.bag)
  if(suit.badge)child(trunk,suit.badge)
  const head=child(trunk,null,'head')
  head.position.set(0,.69,0)
  child(head,common.face)
  child(head,common.hair)
  const lids=child(head,common.eyes),iris=child(head,common.iris),brow=child(head,common.brow)
  const lips=child(head,common.mouth)
  const sides=[-1,1].map((s,i)=>{
    const grip=child(root,null,s<0?'handL':'handR')
    const palm=child(grip,common.hands[i])
    return {s,grip,palm,upper:child(root,suit.upper),lower:child(root,common.forearm),
      thigh:child(root,suit.thigh),shin:child(root,suit.shin),shoe:child(root,suit.shoe)}
  })

  const hipJoint=vec(),ankle=vec(),knee=vec(),shoulder=vec()
  const axis=vec(),pole=vec(),elbow=vec(),wrist=vec(),palmBase=vec()
  const wavePose=new T.Quaternion()
  let writing=null,support=null

  function animate(t,pose={}){
    const {sit=false,walk=0,smile=0,yaw=0,pitch=0,wave=0,talk=0}=pose
    const step=sit?0:T.MathUtils.clamp(walk,0,1)
    const phase=t*7.05
    const hip=(sit ? .53 : .865)+.0025*sin(t*2.25)+.014*step*(1-Math.abs(sin(phase)))
    trunk.position.y=hip
    garment.morphTargetInfluences[0]=sit?1:0
    const joy=weight(smile),speaking=weight(talk)
    const articulation=speaking*weight(.54+.29*sin(t*16.3)+.18*sin(t*23.1)+.11*cos(t*9.1))
    const tilt=.010*sin(t*1.63)+.006*sin(t*2.38)+.022*speaking*sin(t*5.2)
    head.rotation.set(pitch+tilt,yaw-.25*wave+.021*sin(t*1.07),.013*sin(t*1.95)-.039*joy,'YXZ')
    head.position.set(0,.14,0).applyQuaternion(head.quaternion)
    head.position.y+=.55
    const blink=ease(Math.abs((t+1.15)%3.77-2.4),.006,.105)*(1-.066*joy)
    lids.morphTargetInfluences[0]=1-blink
    iris.morphTargetInfluences[0]=1-blink
    iris.visible=blink>.23
    const gx=weight(.5+.13*Math.tanh(sin(t*1.82)*5)+.12*sin(t*.8)-.34*wave)
    const gy=sit?.16+.03*sin(2*t):.46+.10*cos(1.88*t)
    iris.morphTargetInfluences[1]=blink*(1-gx)*(1-gy)
    iris.morphTargetInfluences[2]=blink*(1-gx)*gy
    iris.morphTargetInfluences[3]=blink*gx*(1-gy)
    iris.morphTargetInfluences[4]=blink*gx*gy
    brow.morphTargetInfluences[0]=weight(.19+.29*joy+.37*articulation+.10*sin(t*2.13))
    lips.morphTargetInfluences[0]=joy
    lips.morphTargetInfluences[1]=articulation

    for(const side of sides){
      const {s,grip,palm,upper,lower,thigh,shin,shoe}=side
      const stride=s*step*sin(phase)
      const lift=step*Math.max(0,s*cos(phase))
      hipJoint.set(s*.084,hip,0)
      ankle.set(s*.096,.097+.089*lift,sit?.414:stride*.255)
      knee.set(s*.096,sit?.474:hip*.524+.048*lift,sit?.396:.036+stride*.13+lift*.105)
      lengthen(thigh,hipJoint,knee,.392)
      lengthen(shin,knee,ankle,.36)
      shoe.position.copy(ankle)
      shoe.position.y-=.097
      shoe.rotation.set(.16*lift,s*.069,0)

      const target=s<0?pose.left:pose.right
      const atPage=s>0&&pose.writing
      if(s>0){
        if(atPage&&!writing){
          common.writing??=writingHand()
          writing=child(grip,common.writing,'writing-grip')
          writing.position.fromArray(writingWrist).negate()
        }
        if(writing)writing.visible=!!atPage
        palm.visible=!atPage
      }
      const resting=s<0&&pose.writing
      if(s<0){
        if(resting&&!support){
          common.support??=paperRest()
          support=child(grip,common.support,'paper-rest')
        }
        if(support)support.visible=!!resting
        palm.visible=!resting
      }
      if(resting)grip.position.set(-.17,.786,.44)
      else if(atPage)grip.position.fromArray(atPage).sub(writing.position)
      else if(target)grip.position.fromArray(target)
      else grip.position.set(s*(sit?.135:.263),sit?.647:hip-.133+.038*Math.abs(stride),sit?.289:.074-stride*.225)

      // 두 관절로 손잡이를 겨냥하고, 아주 먼 목표에서는 팔 길이를 함께 늘린다.
      shoulder.set(s*.196,hip+.424,.002)
      axis.subVectors(grip.position,shoulder)
      const dist=axis.length()
      if(dist<.001)axis.copy(down)
      else axis.divideScalar(dist)
      pole.set(s*.69,-.78,-.88)
      pole.addScaledVector(axis,-pole.dot(axis))
      if(pole.lengthSq()<.0001)pole.crossVectors(axis,down)
      pole.normalize()
      const total=Math.max(.579,dist*1.006)
      const a=total*.471,b=total-a
      const projected=dist<.05?0:(dist*dist+a*a-b*b)/(2*dist)
      elbow.copy(shoulder).addScaledVector(axis,projected)
        .addScaledVector(pole,Math.sqrt(Math.max(0,a*a-projected*projected)))
      if(atPage||resting)wrist.copy(grip.position)
      else wrist.lerpVectors(grip.position,elbow,.061/b)
      const open=s<0?weight(wave):0
      if(open){
        wavePose.setFromAxisAngle(waveAxis,.37+.17*sin(5.3*t)).multiply(greeting)
        palmBase.set(0,.052,0).applyQuaternion(wavePose).add(grip.position)
        wrist.lerp(palmBase,open)
      }
      lengthen(upper,shoulder,elbow,.322)
      lengthen(lower,elbow,wrist,.247)
      palm.quaternion.copy(lower.quaternion)
      palm.morphTargetInfluences[0]=open
      palm.morphTargetInfluences[1]=(1-open)*(target?(sit?.57:.75):outfit==='street'&&s>0?.53:.06)
      if(open)palm.quaternion.slerp(wavePose,open)
    }
  }
  animate(0)
  return {root,head,handL:sides[0].grip,handR:sides[1].grip,animate}
}

