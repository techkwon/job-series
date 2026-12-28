import {timing,lengthOf,range,curveAmount} from './shift.js'

const field=document.getElementById('viewport')
const deck=document.getElementById('actions')
const ghost=document.getElementById('gesture')
const meter=document.getElementById('meter')
const app=document.getElementById('app')

// 3D 좌표와 하단 버튼에 같은 조작을 배정한다. 한 번에 한 손만 소유하며, 취소된 손동작은 채점하지 않는다.
export function controls(world,read,submit,cue){
  let press=null,hover='',meterValue=0,counter=0,returning=false
  const bar=meter.querySelector('div')
  function buttonAt(target){
    return target?.closest?.('[data-key]')?.dataset.key||''
  }
  function light(id){
    if(id&&id===hover&&!press)return
    hover=id
    for(const b of document.querySelectorAll('[data-key]'))b.classList.toggle('activeKey',!!press&&!!id&&b.getAttribute('data-key')===id)
  }
  function locate(e,via,ignore='',loose=false){
    const el=via?document.elementFromPoint(e.clientX,e.clientY):e.target
    if(el&&deck.contains(el))return buttonAt(el)
    if(el&&field.contains(el))return world.pick(e.clientX,e.clientY,ignore,loose)
    return ''
  }
  function disarm(){
    const old=press
    press=null;light('')
    if(old&&old.pointerId!=null&&app.hasPointerCapture(old.pointerId))app.releasePointerCapture(old.pointerId)
    ghost.hidden=true;meter.classList.remove('held')
    document.body.classList.remove('dragging','carrying')
    return old
  }
  function clear(){
    disarm();meterValue=0;counter=0;returning=false
    bar.style.setProperty('--p','0%')
    meter.classList.remove('inside')
  }
  function finish(chosen){
    const d=disarm()
    if(!d)return
    const target=chosen||d.id
    const ctx=read()
    if(!ctx||!ctx.step.actions.some(a=>a.id===target))return
    submit(target,d.atPress??meterValue,ctx.easy,d.drop,d.dragSource,d.returning)
  }
  function begin(id,source,x,y,key,pointerId,raw=false){
    const ctx=read()
    if(!ctx||press)return false
    const {step}=ctx
    if(!id||!source&&!step.actions.some(a=>a.id===id))return false
    cue('start')
    const arc=raw&&step.mirror?{x,y,length:0,turn:0,angle:null}:null
    press={id,key,pointerId,source,x,y,arc,start:x,startY:y,length:0,elapsed:0,raw,returning,atPress:step.type==='timing'?meterValue:undefined}
    if(pointerId!=null)app.setPointerCapture(pointerId)
    light(id)
    if(source){
      ghost.textContent=step.source.label
      ghost.hidden=false;document.body.classList.add('dragging')
      moveGhost(x,y);cue('paper')
    }else if(step.type==='hold'||step.type==='swipe'){
      meterValue=0;meter.classList.add('held');cue('tap')
    }else{
      // 타이밍은 눌렀던 순간을 보존하되 손을 잘못 댔다면 밖으로 밀어 취소할 수 있다.
      if(pointerId==null)finish(id)
    }
    return true
  }
  function moveGhost(x,y){
    const rect=field.getBoundingClientRect()
    if(press.length>8&&rect.width>0&&rect.height>0){
      press.dragSource={x:range((x-rect.left)/rect.width,.04,.96),y:range((y-rect.top)/rect.height,.055,.945)}
    }
    const half=Math.min(rect.width*.48,ghost.offsetWidth*.5+6)
    ghost.style.left=range(x-rect.left,half,rect.width-half)+'px'
    ghost.style.top=range(y-rect.top,ghost.offsetHeight*1.27,rect.height-10)+'px'
  }
  function down(e){
    if(!e.isPrimary||e.button!==0||press||!read())return
    const ctx=read()
    const fromWorld=field.contains(e.target)
    if(!fromWorld&&!deck.contains(e.target))return
    const st=ctx.step
    let id=locate(e,false)
    // 타이밍과 문지르기는 손가락이 작업물을 가리지 않도록 옆에서도 시작할 수 있다.
    if(!id&&fromWorld&&!st.source&&st.actions.length===1&&['swipe','timing','hold'].includes(st.type))id=st.actions[0].id
    const source=st.type==='drag'&&st.source?.id===id
    if(!id)return
    e.preventDefault()
    begin(id,source,e.clientX,e.clientY,'',e.pointerId,fromWorld)
  }
  // 출발 표식만 짚거나 다시 제자리로 돌아온 동작을 옆 목적지로 처리하지 않는다.
  function dropTarget(e,d){
    if(!e||Math.hypot(e.clientX-d.start,e.clientY-d.startY)<10)return ''
    const id=locate(e,true,'',true)
    return id===d.id?'':id
  }
  function move(e){
    if(e.isPrimary)world.orient(e.clientX,e.clientY)
    const ctx=read()
    if(!ctx)return
    if(!press){
      // 제스처 도중 자동 완료되면 눌린 포인터가 다음 과제를 미리 고르지 않도록 한다.
      if(e.pointerType==='mouse'&&!e.buttons)light(locate(e,false))
      return
    }
    if(press.pointerId!==e.pointerId)return
    e.preventDefault()
    const d=press
    d.length+=Math.hypot(e.clientX-d.x,e.clientY-d.y)
    if(d.raw&&ctx.step.view==='lane')d.length=Math.max(0,d.startY-e.clientY) /* @episode 7 */
    d.x=e.clientX;d.y=e.clientY
    if(ctx.step.scene==='stack')d.drop=Math.hypot(d.x-d.start,d.y-d.startY)>10?world.dropAt(d.x,d.y):null
    if(!d.raw&&ctx.step.scene!=='stack'&&buttonAt(document.elementFromPoint(d.x,d.y))!==d.id){
      disarm();return
    }
    if(d.source){
      moveGhost(d.x,d.y)
      light(dropTarget(e,d)||d.id)
    }
    if(ctx.step.type==='swipe'&&!ctx.easy){
      meterValue=d.arc?curveAmount(d.arc,d.x,d.y,lengthOf(ctx.step)):range(d.length/lengthOf(ctx.step))
      if(meterValue>=1)finish()
    }
  }
  function release(e){
    const d=press,ctx=read()
    if(!d){if(e?.isPrimary)light('');return}
    if(!ctx)return
    const st=ctx.step
    if(e&&e.pointerId!==d.pointerId)return
    const traveled=e?Math.hypot(e.clientX-d.start,e.clientY-d.startY):0
    if(e&&st.scene==='stack'&&traveled>26&&(d.raw||buttonAt(document.elementFromPoint(e.clientX,e.clientY))!==d.id)){
      d.drop=world.dropAt(e.clientX,e.clientY)
      if(d.drop?.inside)finish()
      else {disarm();cue('plateHelp')}
    }else if(d.source){
      if(e)moveGhost(e.clientX,e.clientY)
      const target=dropTarget(e,d)
      if(target)finish(target)
      else {disarm();cue('dragHelp')}
    }else if(e&&!d.raw&&buttonAt(document.elementFromPoint(e.clientX,e.clientY))!==d.id){
      disarm()
    }else if(st.type==='hold'&&!ctx.easy&&d.elapsed<.12){
      disarm();cue('holdHelp')
    }else if(st.type==='swipe'&&!ctx.easy&&meterValue<1){
      if(d.raw&&st.view==='lane'){disarm();cue('leverHelp');return} /* @episode 7 */
      disarm();cue(d.arc?'roundHelp':'swipeHelp')
    }else if(e&&st.type!=='hold'&&st.type!=='swipe'&&d.raw&&traveled>26&&locate(e,true)!==d.id){
      disarm()
    }else{
      if(st.scene==='stack')d.drop=null
      finish()
    }
  }
  function keydown(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return false
    const ctx=read()
    if(!ctx)return false
    const idx=Number(e.key)-1
    const isSpace=e.code==='Space'
    const focused=buttonAt(document.activeElement)
    if((isSpace||e.key==='Enter')&&document.activeElement?.closest('button')&&!focused)return false
    const confirm=isSpace||e.key==='Enter'
    const id=confirm?(focused||(ctx.step.actions.length===1?ctx.step.actions[0].id:'')):ctx.step.actions[idx]?.id
    if(!id)return false
    if(!e.repeat)begin(id,false,0,0,e.code,null)
    return true
  }
  function tick(dt,age){
    const ctx=read()
    if(!ctx)return 0
    const {step,easy}=ctx
    const d=press
    const isSwipe=step.type==='swipe'
    if(d)d.elapsed+=dt
    if(step.type==='timing'||step.type==='hold'){
      const tm=timing(step,step.type==='hold'?d?.elapsed||0:age,easy)
      meterValue=d?.atPress??tm.value
      returning=d?.returning??tm.returning
      meter.classList.toggle('inside',meterValue>=tm.low&&meterValue<=tm.high)
      if(d&&!d.source&&step.type==='hold'&&((easy&&d.elapsed>=.14)||tm.value>=1))finish()
    }else if(isSwipe){
      if(d){
        const alt=d.pointerId==null||!d.raw
        counter+=dt
        if(alt||easy)meterValue=range(d.elapsed/(easy?.13:.68))
        if(meterValue>=1)finish()
        else if(counter>.24&&(alt||d.length>0)){cue('rub');counter=0}
      }else meterValue=0
    }
    if(!meter.hidden)bar.style.setProperty('--p',(meterValue*100).toFixed(2)+'%')
    return meterValue
  }
  app.addEventListener('pointerdown',down)
  app.addEventListener('pointermove',move)
  app.addEventListener('pointerup',release)
  for(const event of ['pointercancel','lostpointercapture'])app.addEventListener(event,e=>{if(press?.pointerId===/** @type {PointerEvent} */(e).pointerId)disarm()})
  app.addEventListener('pointerleave',()=>{if(!press)light('')})
  // 보조 기술에서 오는 합성 클릭은 누르는 시간과 무관하게 처리한다.
  deck.addEventListener('click',e=>{
    if(e.detail!==0||press||!read())return
    const id=buttonAt(e.target)
    if(id)submit(id,0,true)
  })
  addEventListener('keyup',e=>{if(press?.key&&press.key===e.code){e.preventDefault();release(null)}})
  return {keydown,tick,disarm,clear,get held(){return press?.id||''},get hover(){return hover},get drag(){return press?.drop},get dragSource(){return press?.dragSource}}
}
