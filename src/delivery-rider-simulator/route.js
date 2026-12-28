// 도로 중심선 단위 1칸은 게임 속 10m. 북, 동, 남, 서 순이다.
// 주택 진입로에 걸친 방지턱의 중심 좌표다. 표지, 타이어 높이와 판정을 공유한다.
export const humps=[[11.5,0],[-11.5,0],[11.5,-24],[-11.5,24]]
export function humpHeight(x,z){
  for(const [cx,cz] of humps){
    if(Math.abs(z-cz)>3.58||Math.abs(x-cx)>.89)continue
    return .103*Math.cos((x-cx)*Math.PI/1.78)**2
  }
  return 0
}
export function nextHump(x,z,dir,end){
  if(!(dir%2))return Infinity
  const forward=dir===1?1:-1
  for(const [cx,cz] of humps){
    const distance=(cx-x)*forward
    if(cz===z&&distance>0&&distance<=end&&distance<=11.5)return distance
  }
  return Infinity
}
// 다음 모퉁이에 이미 회전을 예약했을 때만 해당 차로의 방지턱을 미리 알린다.
export function turnHump(plan,dir,turn){
  if(!turn||turn!==plan.turn||plan.gap>13||plan.points.length<3)return false
  const [x,z]=plan.points[1],next=nextDir(dir,turn)
  return Number.isFinite(nextHump(x,z,next,along(x,z,next,plan.points[2])))
}
export const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
export const onRoad=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&inside(x,z)&&(x%24===0||z%24===0)
export const junction=(x,z)=>x%24===0&&z%24===0
export const inside=(x,z)=>Math.abs(x)<=24&&Math.abs(z)<=24
export const nextDir=(dir,t)=>(dir+t+4)%4
export const toNode=(x,z,dir)=>{
  const [dx,dz]=dirs[dir]
  return 24-(((x*dx+z*dz)%24+24)%24)
}
export function along(x,z,dir,goal){
  const [a,b]=dirs[dir]
  const distance=(goal[0]-x)*a+(goal[1]-z)*b
  return distance>=0&&(a?goal[1]===z:goal[0]===x)?distance:Infinity
}

// 한 블록을 되돌아 가로지르지 않고 실제로 회전할 수 있는 길만 탐색한다.
export function route(x,z,dir,goal,committed=false){
  if(!Number.isInteger(dir)||!dirs[dir]||!onRoad(x,z)||(dir%2===0?x:z)%24!==0||
    !Array.isArray(goal)||!onRoad(goal[0],goal[1]))return null
  // 이미 방향을 정해 교차로를 통과한 프레임에서는 다음 교차로까지 직진한다.
  const [a,b]=dirs[dir],gap=junction(x,z)&&!committed?0:toNode(x,z,dir)
  const same=along(x,z,dir,goal)
  if(same===0)return {points:[goal],distance:0,turn:null,gap:0}
  if(same<=gap)return {points:[[x,z],goal],distance:same,turn:null,gap:same}
  const points=[[x,z]]
  if(gap)points.push([Math.round(x+a*gap),Math.round(z+b*gap)])
  const queue=[{path:points,facing:dir,first:null,length:gap}],seen=new Set()
  let best
  for(const {path,facing,first,length} of queue){
    const [sx,sz]=path.at(-1)
    const id=[sx,sz,facing].join()
    if(seen.has(id)||length>=best?.distance)continue
    seen.add(id)
    for(const t of [0,-1,1]){
      const d=nextDir(facing,t),[dx,dz]=dirs[d]
      const nx=sx+dx*24,nz=sz+dz*24
      if(!inside(nx,nz))continue
      const end=along(sx,sz,d,goal)
      const turn=first??t
      if(end<=24){
        if(!best||length+end<best.distance)best={points:[...path,goal],distance:length+end,turn,gap}
      }else queue.push({path:[...path,[nx,nz]],facing:d,first:turn,length:length+24})
    }
  }
  return best??null
}

// 도로와 건물은 한 번만 그린다. 이후 프레임에는 신호, 변경 경로, 위치만 얹는다.
const tiles=new WeakMap()
function mapBase(w,h,scale){
  const tile=document.createElement('canvas')
  tile.width=w;tile.height=h
  const g=tile.getContext('2d')
  g.fillStyle='#d5e8d9';g.fillRect(0,0,w,h)
  g.setTransform(scale,0,0,scale,w/2,h/2)
  for(let x=-84;x<=84;x+=24)for(let z=-36;z<=36;z+=24){
    for(const i of [-1,1])for(const j of [-1,1]){
      const park=Math.abs(x+i*4)>18&&Math.abs(z+j*4)>18
      g.fillStyle=park?'#95c99e':(i*j>0?'#b5d1c8':'#b6cdd4')
      g.beginPath()
      g.roundRect(x+i*4.42-3.82,z+j*4.42-3.82,7.64,7.64,1.22)
      g.fill()
    }
  }
  for(const size of [6.4,5.3]){
    g.fillStyle=size===6.4?'#8caeab':'#fffef6'
    for(const n of [-24,0,24]){
      g.fillRect(-w/(2*scale),n-size/2,w/scale,size)
      g.fillRect(n-size/2,-32,size,64)
    }
  }
  // 노란 빗금은 실제 도로에 있는 감속 구간이다.
  for(const [x,z] of humps){
    g.fillStyle='#bc7114'
    g.fillRect(x-1.52,z-3.8,3.04,7.6)
    g.fillStyle='#ffe187'
    for(let y=-3;y<4;y+=2)g.fillRect(x-1,y+z-.45,2,.9)
  }
  return tile
}
export function drawMap(canvas,paths,dir,red=false,overview=false){
  const g=canvas.getContext('2d')
  const {width:w,height:h}=canvas
  const scale=Math.min(w,h)/64
  let tile=tiles.get(canvas)
  if(!tile||tile.width!==w||tile.height!==h){
    tile=mapBase(w,h,scale)
    tiles.set(canvas,tile)
  }
  g.setTransform(1,0,0,1,0,0)
  g.drawImage(tile,0,0)
  g.setTransform(scale,0,0,scale,w/2,h/2)
  function line(path,color,size){
    g.beginPath()
    path.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z))
    g.lineWidth=size;g.strokeStyle=color;g.lineJoin='round';g.lineCap='round';g.stroke()
  }
  function spot(pos,r,color){
    g.fillStyle=color;g.beginPath();g.arc(...pos,r,0,Math.PI*2);g.fill()
  }
  for(let i=paths.length-1;i>=0;i--){
    const path=paths[i]
    const color=i?'#426497':'#006959'
    line(path,color,3.18)
    line(path,i?'#6d93dc':'#24c8a4',1.62)
    if(path.length>2)spot(path[1],1.24,'#fff')
  }
  // 중앙 사거리의 횡단보도 한 곳에만 실제 보행 신호가 있다.
  if(overview){
    spot([0,0],2.8,'#143347')
    for(let i=-1;i<=1;i++)spot([i*1.4,0],.61,i<0?'#ff806d':i?'#66ecc6':'#ffcf60')
  }else{
    spot([0,0],3.89,'#153c4d')
    spot([0,0],3.15,red?'#ff6d57':'#77c786')
  }
  for(let i=paths.length-1;i>=0;i--){
    const end=paths[i].at(-1)
    spot(end,3.88,'#fff');spot(end,3.19,i?'#416391':'#db531a');spot(end,1.23,'#fff5cd')
  }
  if(overview&&w===h){
    g.fillStyle='#17384b';g.textAlign='center';g.font='900 3.4px P,sans-serif'
    g.fillText('북',16,-26)
    g.beginPath();g.moveTo(16,-31.5);g.lineTo(14.4,-29.5);g.lineTo(17.6,-29.5);g.fill()
    // 지도의 숫자는 가게와 손님 순서다.
    paths.forEach((path,i)=>{
      const [px,pz]=path.at(-1)
      g.fillStyle='white';g.font='900 4.15px P,sans-serif'
      spot([px,pz],3.35,i?'#345595':'#ac430f')
      g.fillStyle='white';g.fillText(String(i+1),px,pz+1.46)
    })
  }
  g.translate(...paths[0][0]);g.rotate(dir*Math.PI/2)
  g.fillStyle='#112f50';g.beginPath();g.moveTo(0,-5.45);g.lineTo(3.95,3.75);g.lineTo(0,2.72);g.lineTo(-3.95,3.75);g.closePath()
  g.lineJoin='round';g.lineWidth=1.35;g.strokeStyle='white';g.stroke();g.fill()
}

// 길을 틀어 가게에 들어온 방향이 바뀔 때에도 출발 차로에 맞춰 다음 구간을 안내한다.
export function lastHeading(path,fallback){
  if(path.length<2)return fallback
  const [x,z]=path.at(-2),[endX,endZ]=path.at(-1)
  return dirs.findIndex(([a,b])=>a===Math.sign(endX-x)&&b===Math.sign(endZ-z))
}
