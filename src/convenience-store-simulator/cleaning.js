import * as T from './vendor/three.module.js'

const CX = 3, CZ = -1, WIDTH = 1.1, DEPTH = .8
const PAD_WIDTH = .32, PAD_DEPTH = .16
const SIZE = 200 // 바닥 1 m당 픽셀 수
const W = WIDTH * SIZE | 0, H = DEPTH * SIZE | 0

// 물, 오렌지 주스, 딸기우유. 타원 중심과 반지름은 바닥의 실제 길이 단위다.
const spills = [
  {
    color: [70, 183, 224],
    pools: [[0,0,.34,.24],[-.24,-.1,.15,.14],[.27,.055,.172,.117],[-.32,.07,.126,.13],
      [.07,-.17,.129,.15],[-.05,.18,.147,.13],[.39,-.17,.069,.049],[.47,-.198,.022,.017],
      [-.44,-.235,.041,.032],[-.32,.275,.061,.033],[.29,.26,.039,.026]]
  },
  {
    color: [254, 134, 33],
    pools: [[-.17,.11,.254,.165],[.06,0,.232,.17],[.234,-.174,.196,.124],
      [-.26,-.065,.118,.108],[.21,.165,.092,.07],[.43,.026,.039,.035],
      [.473,.119,.022,.014],[-.46,-.181,.045,.037],[-.08,-.316,.039,.022],[-.15,.338,.046,.029]]
  },
  {
    color: [240, 131, 163],
    pools: [[.11,0,.296,.23],[-.167,-.065,.205,.18],[-.35,-.15,.131,.1],
      [-.18,.161,.133,.139],[.282,.169,.139,.116],[.143,-.237,.13,.095],
      [-.41,.112,.055,.042],[-.503,.052,.017,.017],[.438,-.182,.05,.038],[.04,.296,.05,.03]]
  }
]

function fillSpill(rgba, variant) {
  const {color, pools} = spills[variant] ?? spills[0]
  rgba.fill(0)
  let wet = 0
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i+.5)/SIZE - WIDTH/2, z = DEPTH/2 - (j+.5)/SIZE
    let depth = -1
    for (const [cx,cz,rx,rz] of pools) {
      const d = (1 - Math.sqrt(((x-cx)/rx)**2 + ((z-cz)/rz)**2)) * Math.min(rx,rz)
      const blend = Math.max(0, .037 - Math.abs(d-depth))
      depth = Math.max(d,depth) + blend*blend/.148
    }
    if (depth <= 0) continue
    // 빛을 받은 가장자리와 타일이 비치는 반투명 표면
    const glint = ((x+.12+z*.33)/.086)**2 + ((z+.079+x*.082)/.011)**2 < 1 ||
      ((x-.135)/.035)**2 + ((z-.071)/.01)**2 < 1
    const rim = depth > .008 && depth < .016 && z < 0
    const shine = glint ? .93 : rim ? .68 : depth < .007 ? -.18 : .14 + depth*.7
    const k = (j*W+i)*4
    for (let c = 0; c < 3; c++) rgba[k+c] = Math.max(0,color[c] + (255-color[c])*shine)
    rgba[k+3] = glint || rim || depth < .007 ? 244 : 198
    wet++
  }
  return wet
}

function buildMop() {
  const mop = new T.Group(), pole = new T.Group()
  const cube = new T.BoxGeometry(), cylinder = new T.CylinderGeometry(1,1,1,16)
  const round = new T.CapsuleGeometry(.5,1,4,12).rotateZ(Math.PI/2)
  const mint = new T.MeshStandardMaterial({color:0x169e91})
  const cream = new T.MeshStandardMaterial({color:0xfff8dc})
  const cloth = new T.MeshStandardMaterial({color:0x8edcdb})
  const metal = new T.MeshStandardMaterial({color:0xcad7e0,metalness:.35,roughness:.38})
  const yellow = new T.MeshStandardMaterial({color:0xffa931})
  function piece(parent, geo, material, x,y,z, w,h,d) {
    const mesh = new T.Mesh(geo,material)
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    parent.add(mesh)
  }
  piece(mop, cube, cloth, 0,.025,0, PAD_WIDTH,.021,PAD_DEPTH)
  for (const side of [-1,1]) {
    piece(mop,round,cream,0,.03,side*.068,.161,.026,.032)
    piece(mop,cube,mint,side*.119,.049,0,.024,.018,.118)
  }
  piece(mop,cube,cream,0,.042,0,.295,.017,.109)
  piece(mop,round,mint,0,.057,0,.092,.021,.071)
  piece(mop,round,yellow,0,.069,0,.04,.045,.045)
  pole.position.y = .07
  piece(pole,cylinder,mint,0,.054,0,.027,.109,.027)
  piece(pole,cylinder,yellow,0,.104,0,.028,.015,.028)
  piece(pole,cylinder,metal,0,.74,0,.016,1.26,.016)
  piece(pole,cylinder,mint,0,1.20,0,.024,.34,.024)
  piece(pole,cylinder,yellow,0,1.035,0,.026,.024,.026)
  mop.add(pole)
  const up = new T.Vector3(0,1,0), direction = new T.Vector3()
  function position(x,z) {
    mop.position.set(x,0,z)
    direction.set(3.68-x,.55,.41-z)
    pole.quaternion.setFromUnitVectors(up,direction.normalize())
  }
  return {mop,position}
}

// 한 프레임에 멀리 움직여도 두 지점 사이 밀대가 지난 띠만 지운다.
// 각 픽셀 행을 덮는 시간 구간을 구하고 그동안 밀대가 차지한 가로 범위를 닦는다.
function sweep(rgba, x0,z0,x1,z1) {
  const a = (x0-CX+WIDTH/2)*SIZE-.5, b = (CZ-z0+DEPTH/2)*SIZE-.5
  const dx = (x1-x0)*SIZE, dy = (z0-z1)*SIZE
  const w = PAD_WIDTH*SIZE/2, h = PAD_DEPTH*SIZE/2
  const top = Math.max(0,Math.ceil(b+Math.min(0,dy)-h))
  const bottom = Math.min(H-1,Math.floor(b+Math.max(0,dy)+h))
  let removed = 0
  for (let j = top; j <= bottom; j++) {
    const mid = dy ? (j-b)/dy : 0, range = dy ? h/Math.abs(dy) : 1
    const start = a + dx*Math.max(0,mid-range)
    const finish = a + dx*Math.min(1,mid+range)
    const left = Math.max(0,Math.ceil(Math.min(start,finish)-w))
    const right = Math.min(W-1,Math.floor(Math.max(start,finish)+w))
    for (let i = left; i <= right; i++) {
      const alpha = 4*(j*W+i)+3
      if (rgba[alpha]) { rgba[alpha] = 0; removed++ }
    }
  }
  return removed
}

export function makeCleaning(scene) {
  const rgba = new Uint8Array(W*H*4)
  const texture = new T.DataTexture(rgba,W,H)
  texture.colorSpace = T.SRGBColorSpace
  texture.magFilter = texture.minFilter = T.LinearFilter
  const surface = new T.Group()
  const pool = new T.Mesh(new T.PlaneGeometry(WIDTH,DEPTH).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
  surface.add(pool)
  surface.position.set(CX,.01,CZ)
  const {mop,position} = buildMop()
  scene.add(surface,mop)
  const star = new T.Shape()
  star.moveTo(0,1)
  for (const [x,y] of [[.19,.2],[.81,0],[.19,-.2],[0,-1],[-.19,-.2],[-.81,0],[-.19,.2],[0,1]]) star.lineTo(x,y)
  const sparkle = new T.Mesh(new T.ShapeGeometry(star),new T.MeshBasicMaterial({color:0xfffee9,side:T.DoubleSide}))
  const sparks = Array.from({length:12},()=>{
    const s = sparkle.clone()
    s.rotation.x = -.74
    scene.add(s)
    return s
  })
  let total, remaining, cursor = 0, previous = null
  function end() { previous = null }
  function setTool(visible) {
    if (visible && !mop.visible) position(3.18,-.55)
    mop.visible = visible
    if (!visible) end()
  }
  function reset(variant = 0) {
    remaining = total = fillSpill(rgba, variant)
    texture.needsUpdate = true
    surface.visible = pool.visible = true
    setTool(false)
    for (const s of sparks) s.visible = false
  }
  function move(x,z,down) {
    if (!mop.visible || !surface.visible || !remaining || !Number.isFinite(x) || !Number.isFinite(z)) return end()
    position(x,z)
    if (!down) return end()
    const removed = sweep(rgba,previous?.x ?? x,previous?.z ?? z,x,z)
    previous = {x,z}
    if (!removed) return
    remaining -= removed
    if (remaining <= total*.1) {
      remaining = 0
      pool.visible = false
      rgba.fill(0)
      end()
    }
    texture.needsUpdate = true
    const count = remaining ? Math.min(3,Math.ceil(removed/350)) : sparks.length
    for (let i = 0; i < count; i++) {
      const s = sparks[cursor++ % sparks.length]
      s.visible = true
      s.userData.age = 0
      const px = remaining ? x : CX, pz = remaining ? z : CZ
      s.position.set(px + Math.sin(cursor*2.4)*(remaining?.17:.42),.067,pz + Math.cos(cursor*4.1)*(remaining?.11:.28))
      s.scale.setScalar(.01)
    }
  }
  function tick(t,dt) {
    for (const s of sparks) if (s.visible) {
      const age = s.userData.age += dt
      if (age >= .5) { s.visible = false; continue }
      s.position.y += dt*.28
      s.rotation.z = Math.sin(t*4)*.16
      s.scale.setScalar(.043*Math.sin(age*Math.PI*2))
    }
  }
  reset()
  return {reset,setTool,move,end,tick,get progress(){return 1-remaining/total},surface,mop}
}
