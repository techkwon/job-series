import {makeCargo,menus} from './cargo.js'
import {money} from './work.js'

// 물품별 오배치 결과다. 정답과 어울리는 색이나 문구를 선택 전에 붙이지 않는다.
const risks={
  떡볶이:{fix:'고정해도 떡이 식으면 딱딱해져요.',cold:'찬 기운에 소스가 굳고 떡이 딱딱해져요.'},
  김밥:{hot:'뜨거운 김에 김밥이 눅눅해져요.',cold:'차가운 면 옆에서 밥이 굳고 눌려요.'},
  식혜:{hot:'따뜻한 칸에서는 식혜가 미지근해져요.',fix:'용기를 세워도 식혜가 쉽게 데워져요.'},
  '갓 구운 빵':{fix:'빈틈만 막으면 갓 구운 온기가 빠져요.',cold:'찬 칸에 두면 빵 표면에 물기가 맺혀요.'},
  케이크:{hot:'열 때문에 크림 장식이 녹을 수 있어요.',cold:'찬 칸에도 빈틈이 있어 모서리가 밀려요.'},
  우유:{hot:'뜨거운 빵 곁에 두면 우유가 따뜻해져요.',fix:'우유가 차갑게 유지되지 않아요.'},
  도시락:{fix:'용기를 세워도 밥이 식어 가요.',cold:'차가운 과일 곁에서 밥이 금방 식어요.'},
  '소스 병':{hot:'칸이 넓어 병이 넘어지면 소스가 흘러요.',cold:'빈틈 때문에 병이 과일컵에 부딪혀요.'},
  과일컵:{hot:'열에 잘라 둔 과일이 물러질 수 있어요.',fix:'고정만 하면 과일의 시원함이 사라져요.'},
  어묵국:{fix:'국물이 식으면 따뜻하게 드릴 수 없어요.',cold:'뜨거운 국 때문에 냉국수가 데워져요.'},
  냉국수:{hot:'국물이 데워져 면이 불 수 있어요.',fix:'흔들림을 막아도 찬 국물이 미지근해져요.'},
  유자차:{fix:'컵만 세워 두면 따뜻한 차가 식어요.',cold:'유자차가 식고 곁의 얼음이 녹아요.'},
  꿀단지:{hot:'단지가 구르면 컵 뚜껑을 칠 수 있어요.',cold:'단지가 밀리면 찬 음료가 쏟아져요.'},
  아이스티:{hot:'유자차 열기에 얼음이 녹아 맛이 묽어져요.',fix:'컵을 세워도 얼음이 녹아 차가 묽어져요.'},
  단호박죽:{fix:'자리를 잡아도 따뜻한 죽이 식어요.',cold:'뜨거운 죽 때문에 물김치까지 데워져요.'},
  '참기름 병':{hot:'병이 따뜻한 죽에 부딪혀 뚜껑이 열려요.',cold:'병이 흔들리면 물김치 용기를 쳐요.'},
  물김치:{hot:'죽의 열기가 물김치에 그대로 전해져요.',fix:'물김치가 차게 유지되지 않아요.'}
}
export const packingRisk=(name,slot)=>risks[name]?.[slot]
const types=['hot','fix','cold']
const labels={hot:'보온',fix:'고정',cold:'보냉'}
const orders=[[0,1,2],[0,2,1],[2,1,0],[1,2,0],[1,0,2],[2,0,1]]

export function packingOrder(job){
  const sequence=orders[(job.number+job.house)%6]
  const slots=orders[(job.number*5+job.store+3)%6].map(i=>types[i])
  const items=sequence.map(i=>({name:menus[job.store][i],type:types[i]}))
  return {slots,items}
}
export function packFeedback(job){
  if(!job.repacks)return ''
  const {slots,items}=packingOrder(job)
  const item=items[Math.floor(job.lastMistake/3)],slot=slots[job.lastMistake%3]
  const risk=packingRisk(item?.name,slot)
  if(!risk)return ''
  return (job.secured?'다시 포장 '+job.repacks+'회 · ':'정리 중단 · ')+item.name+' → '+labels[slot]+' 칸. '+risk
}
export function makePacking(canvas,finish,tone){
  const panel=document.getElementById('packing')
  const note=panel.querySelector('p'),close=panel.querySelector('button')
  const apply=panel.querySelector('footer').querySelector('button'),counter=panel.querySelector('b')
  let model,layout,job,selected,placed,drag,pointer,rejected=-1
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function show(o){
    model??=makeCargo()
    job=o
    layout=packingOrder(o)
    placed=[-1,-1,-1]
    panel.setAttribute('aria-label','포장 정리. 1, 2, 3은 '+layout.items.map(i=>i.name).join(', ')+'. Q, W, E는 '+layout.slots.map(s=>labels[s]).join(', '))
    selected=rejected=-1;drag=pointer=null
    panel.hidden=false
    panel.querySelector('h2').textContent=o.shop+' · 배달함 정리'
    panel.querySelector('.request span').textContent=o.care[0]
    update('음식을 끌거나, 음식과 칸을 차례로 눌러요.')
  }
  function update(line){
    const count=placed.filter(i=>i>=0).length
    counter.textContent=count+' / 3'
    panel.classList.toggle('retry',rejected>=0)
    const bonus=money(job.tip+job.premium)
    panel.querySelector('small').textContent=job.repacks>=2?'여분 소진 · 특별 수당 0원 · 기본 배달료 유지':job.repacks?'재배치 '+job.repacks+'회 · '+bonus+(count===3?' 조건 회복':' 보류'):'재배치 1회 가능 · 수당 +'+bonus
    apply.disabled=count!==3
    apply.textContent=count===3?'배달함 닫기':'정리 중'
    note.textContent=count===3&&job.repacks>=2?'포장 완료 · 다음엔 처음부터 온도와 흔들림을 확인해요.':count===3?(job.repacks?'다시 정리해 손님 요청을 지켰어요.':'온도와 흔들림을 모두 확인했어요.'):line
  }
  function chooseItem(index){
    if(placed[index]!==-1)return
    selected=index;rejected=-1
    update(layout.items[index].name+' 선택 · 어떤 칸에 실을까요?')
  }
  function drop(index){
    if(selected<0){update('먼저 앞에 놓인 음식을 골라요.');return}
    const item=layout.items[selected]
    if(layout.slots[index]!==item.type){
      job.repacks++
      job.lastMistake=selected*3+index
      rejected=index
      update(item.name+' · '+packingRisk(item.name,layout.slots[index]))
      tone(false)
      return
    }
    placed[selected]=index
    selected=rejected=-1
    tone(true)
    update(item.name+' 정리 완료. 다음 음식도 챙겨 볼까요?')
  }
  function coords(e){
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
  }
  function cancel(){drag=pointer=null}
  canvas.addEventListener('pointerdown',e=>{
    if(panel.hidden||pointer||e.button!==0)return
    const p=coords(e),hit=model.hit(...p)
    if(!hit)return
    if('slot' in hit){drop(hit.slot);return}
    if(placed[hit.item]!==-1)return
    chooseItem(hit.item)
    pointer={id:e.pointerId,p}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return
    const p=coords(e)
    if(Math.hypot(pointer.p[0]-p[0],pointer.p[1]-p[1])>.012)drag=p
  })
  canvas.addEventListener('pointerup',e=>{
    if(pointer?.id!==e.pointerId)return
    if(drag||Math.hypot(coords(e)[0]-pointer.p[0],coords(e)[1]-pointer.p[1])>.03){
      const hit=model.hit(...coords(e))
      if(hit&&'slot' in hit)drop(hit.slot)
      else if(selected>=0)chooseItem(selected)
    }
    cancel()
  })
  canvas.addEventListener('pointercancel',cancel)
  canvas.addEventListener('lostpointercapture',cancel)
  function keys(code){
    if(panel.hidden)return
    if(['Digit1','Digit2','Digit3'].includes(code))chooseItem(Number(code.slice(-1))-1)
    const slot=['KeyQ','KeyW','KeyE'].indexOf(code)
    if(slot!==-1)drop(slot)
  }
  close.onclick=()=>finish(false)
  apply.onclick=()=>{if(placed.every(i=>i>=0))finish(true)}
  function draw(renderer,t,aspect){
    model.update({...layout,t,aspect,placed,selected,drag,rejected,reduced:reduced.matches,store:job.store,gear:job.equipped})
    renderer.render(model.scene,model.camera)
  }
  return {show,draw,keys,cancel}
}
