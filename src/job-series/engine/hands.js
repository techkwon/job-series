// 표식에서 짧게 손을 떼면 자동 동작, 끌면 손의 이동 거리에 맞춰 동작을 재생한다.
const turns={rotate:'좌우로 밀어 돌리기',wipe:'문질러 닦기',dry:'물기 닦기',clean:'통로 닦기'}
export function gesture(a,id){
  if(a.strokes?.[id])return a.strokes[id]
  if(a.cleanup)return ''
  if(a.id==='bag'&&id==='purse')return '손잡이 들어 올리기'
  if(a.id==='bag'&&id==='chop')return '수저 밀어 놓기'
  if(a.chairCheck&&/^s[0-7]$/.test(id))return '원탁 쪽으로 의자 밀기'
  if(a.linen&&id==='smooth')return '마지막 주름 펴기'
  if(a.targets.length&&!a.clock&&!a.inspection&&!a.linen&&!a.registration)return ''
  if(a.id==='linen'&&/^edge[0-3]$/.test(id))return '바깥으로 천 펴기'
  if(id==='cloth'&&a.id==='bag')return '식탁 쓸어 닦기'
  return turns[id]||''
}
export function distance(press,x,y,span){
  const dx=x-press.prevX,dy=y-press.prevY
  press.prevX=x;press.prevY=y
  if(press.id==='tray'||press.id==='locker')press.moved=Math.max(0,press.moved+(press.id==='tray'?dy:dx))
  else if(press.id==='purse'||press.id==='share')press.moved=Math.max(0,press.moved-dy)
  else if(press.id==='rotate')press.moved+=Math.abs(dx)
  else if(/^s[0-7]$/.test(press.id)){
    const angle=Number(press.id.slice(1))*Math.PI/4
    press.moved=Math.max(0,press.moved-dx*Math.sin(angle)-dy*Math.cos(angle))
  }
  else if(press.id.startsWith('edge')){
    const normal=[[0,1],[1,0],[0,-1],[-1,0]][Number(press.id.slice(-1))]
    press.moved=Math.max(0,press.moved+dx*normal[0]+dy*normal[1])
  }else press.moved+=Math.hypot(dx,dy)
  const reach=(press.id==='tray'||press.id==='locker')?.21:
    (press.id==='purse'||press.id==='chop'||press.id==='share')?.18:/^s[0-7]$/.test(press.id)?.135:press.id.startsWith('edge')?.115:press.id==='rotate'?.39:.53
  return Math.min(.99,press.moved/(span*reach))
}
