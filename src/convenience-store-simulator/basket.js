import * as T from './vendor/three.module.js'

// 손잡이 아래 네 칸은 바구니 좌표계, 진열대와 계산대는 매장 좌표계다.
const pockets = [[-.076,.073],[.076,.073],[-.076,-.073],[.076,-.073]]
const floorY = -.251
const packedScale = .84
const ease = t => T.MathUtils.smoothstep(t,0,1)

export function makeBasket(person,makeProduct){
  const carrier=person.getObjectByName('carry-basket')
  const hand=person.getObjectByName('pickup-hand')
  const group=new T.Group()
  group.name='basket-goods'
  carrier.add(group)

  const models=[],ids=[]
  const local=new T.Vector3(),start=new T.Vector3(),grip=new T.Vector3()
  const rotation=new T.Quaternion(),worldScale=new T.Vector3(),facing=new T.Vector3()
  let count=0

  function model(i,sku){
    if(ids[i]!==sku){
      models[i]?.removeFromParent()
      models[i]=makeProduct(sku)
      ids[i]=sku
    }
    const mesh=models[i]
    if(!mesh.parent)group.add(mesh)
    return mesh
  }

  function stow(i,mesh){
    const [x,z]=pockets[i]
    mesh.position.set(x,floorY,z)
    mesh.rotation.set(0,z<0?Math.PI:0,0)
    mesh.scale.setScalar(packedScale)
  }

  function sync(items){
    count=Math.min(items.length,pockets.length)
    if(items.some((sku,i)=>sku!==ids[i]))group.clear()
    for(let i=0;i<count;i++)stow(i,model(i,items[i]))
    for(let i=count;i<models.length;i++)models[i].removeFromParent()
  }

  function clear(){
    count=0
    group.clear()
  }

  // 손에 들고 걷더라도 바닥 기준 좌표와 실제 포장 크기가 어긋나지 않게 한다.
  function toBasketSpace(){
    group.getWorldQuaternion(rotation).invert()
    group.getWorldScale(worldScale)
  }

  function collect(sku,from,t){
    if(count>=pockets.length)return
    const mesh=model(count,sku)
    stow(count,mesh)
    toBasketSpace()
    // 선반 바깥으로 포장을 충분히 빼기 전에는 아래 칸으로 떨어뜨리지 않는다.
    person.getWorldDirection(facing)
    hand.getWorldPosition(grip)
    grip.y=Math.max(from.y+.012,grip.y-.09)
    const depth=facing.dot(local.copy(from).sub(grip))
    if(depth<.24)grip.addScaledVector(facing,depth-.24)
    group.worldToLocal(start.copy(from))
    group.worldToLocal(grip)
    grip.x+=.048
    const reach=ease(t/.26), drop=ease((t-.26)/.74)
    start.lerp(grip,reach)
    // 손끝에서 몸 앞쪽으로 한 번 빼내어 바구니 테두리 위로 넘긴다.
    mesh.position.lerpVectors(start,mesh.position,drop)
    const arc=4*drop*(1-drop)
    mesh.position.z+=arc*.071
    mesh.position.y+=arc*.20
    mesh.quaternion.slerp(rotation,1-drop)
    mesh.rotateZ(.11*arc)
    mesh.scale.setScalar(T.MathUtils.lerp(1/worldScale.x,packedScale,drop))
  }

  function unload(to,t){
    if(!count)return
    const lift=ease(t/.22)*ease((1-t)/.13)
    person.userData.present(lift,Math.sin(t*Math.PI*count))
    toBasketSpace()
    // 뒷줄까지 한꺼번에 튀어나오지 않게 같은 순서로 조금씩 늦춰 꺼낸다.
    const delay=.16
    for(let i=0;i<count;i++){
      const mesh=models[i]
      stow(i,mesh)
      if(!to[i])continue
      const f=ease((t-.135-i*delay)/(.865-(count-1)*delay))
      group.worldToLocal(local.copy(to[i]))
      mesh.position.lerp(local,f)
      mesh.position.y+=4*f*(1-f)*.217
      mesh.quaternion.slerp(rotation,f)
      mesh.scale.setScalar(T.MathUtils.lerp(packedScale,(to[i].scale??1.35)/worldScale.x,f))
    }
  }

  return {sync,collect,unload,clear,group}
}
