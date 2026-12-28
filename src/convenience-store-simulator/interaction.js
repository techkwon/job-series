// 터치와 마우스는 한 번에 물건 하나만 잡는다. 탭 두 번과 드래그는 같은 판정을 쓴다.
export function controls(shop,actions){
  const stage=document.getElementById('stage')
  const targets=document.querySelector('#targets')
  const path=document.querySelector('#line')
  const eq=shop.equipment
  let nodes=[],pointer=null,selected=null,readTimer
  function stopReading(){
    clearTimeout(readTimer);readTimer=null
  }
  const get=(x,y,targetsOnly=false)=>{
    const el=document.elementFromPoint(x,y)?.closest('[data-hit]')
    const caption=el&&nodes.find(n=>n.b===el&&(!targetsOnly||n.target))
    if(caption)return caption
    let nearest=null,distance=Infinity
    for(const n of nodes){
      if(targetsOnly&&!n.target)continue
      const dx=Math.abs(x-n.x),dy=Math.abs(y-n.y)
      if(dx>n.w/2+4||dy>n.h/2+4)continue
      const d=(dx/n.w)**2+(dy/n.h)**2
      if(d<distance){nearest=n;distance=d}
    }
    return nearest
  }
  // 한 프레임 사이에 상품을 빠르게 통과시켜도 판독창 중앙과 만났는지 확인한다.
  function crossed(p,x,y){
    if(!selected?.barcode)return null
    const scanner=nodes.find(n=>n.id==='scanner')
    if(!scanner)return null
    const dx=x-p.x,dy=y-p.y
    const t=((scanner.x-p.x)*dx+(scanner.y-p.y)*dy)/(dx*dx+dy*dy)
    if(!(t>0&&t<1))return null
    return Math.abs(p.x+t*dx-scanner.x)<scanner.w*.34&&
      Math.abs(p.y+t*dy-scanner.y)<scanner.h*.27?scanner:null
  }
  function layout(){
    targets.replaceChildren()
    nodes=[]
    if(!shop.focused)return
    for(const entry of eq.keys){
      const pos=eq.bounds(entry)
      if(!pos)continue
      const b=document.createElement('button')
      b.type='button'
      b.dataset.hit=entry.id
      b.className=entry.source?'source':entry.target?'destination':'handle'
      b.setAttribute('aria-label',entry.name+(entry.source?' 집기':entry.target?'에 놓기':''))
      if(entry.description)b.setAttribute('aria-description',entry.description)
      if(entry.source)b.setAttribute('aria-pressed','false')
      if(entry.shortcut)b.setAttribute('aria-keyshortcuts',entry.shortcut)
      Object.assign(b.style,{left:pos.x+'px',top:pos.y+'px',width:pos.w+'px',height:pos.h+'px'})
      b.tabIndex=0
      const node={...pos,...entry,b}
      if(node.barcode){
        const label=document.createElement('small')
        label.className='counter-price'
        label.textContent=node.price
        label.setAttribute('aria-hidden','true')
        b.appendChild(label)
        const point=id=>{if(!selected&&eq.suggest(id))actions.preview()}
        b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')point(node.id)})
        b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')point(null)})
        b.addEventListener('focus',()=>point(node.id))
        b.addEventListener('blur',()=>point(null))
      }
      // 물건마다 Tab으로 전체 화면을 다시 돌지 않도록 키보드 초점을 넘긴다.
      // 결제는 내역부터 확인할 수 있게 두고, 누르고 있는 Enter로 연속 판독하지 않는다.
      b.addEventListener('keydown',e=>{if(e.repeat&&e.key==='Enter')e.preventDefault()})
      b.addEventListener('click',e=>{
        if(e.detail!==0)return
        activate(node)
        if(selected===node)nodes.find(n=>n.target)?.b.focus({preventScroll:true})
        else if(node.target&&!selected&&!b.isConnected&&!document.querySelector('dialog[open]')){
          const next=nodes.find(n=>n.source)?.b??document.querySelector('#work .receipt-button, #work [data-action=lift], #work [data-action^="go-"]')
          if(next instanceof HTMLElement)next.focus({preventScroll:true})
        }
      })
      if(!entry.source&&!entry.sku&&!entry.marked){
        const caption=document.createElement('span')
        caption.textContent=entry.name
        b.appendChild(caption)
      }
      targets.appendChild(b)
      nodes.push(node)
    }
  }
  function guide(x,y){
    if(!selected||selected.id.startsWith('food-')||selected.id.startsWith('sort-'))return
    const dest=nodes.find(n=>n.target&&(!n.sku||n.sku===selected.object.userData.id))
    if(!dest)return
    const dx=dest.x-x,dy=dest.y-y
    const distance=Math.hypot(dx,dy)
    if(distance<65){path.setAttribute('d','');return}
    const inset=selected.barcode||selected.grip?Math.min(distance*.52,Math.min(innerHeight*.11,innerWidth*.15)):0
    const mx=x+dx*.63,my=y+dy*.63-Math.min(42,Math.abs(dx)*.17)
    path.setAttribute('d','M '+(x+dx*inset/distance)+' '+(y+dy*inset/distance)+' Q '+mx+' '+my+' '+(dest.x-dx*24/distance)+' '+(dest.y-dy*24/distance))
  }
  function select(node,x=node.x,y=node.y){
    if(selected)cancel()
    if(!eq.grab(node.id,x,y))return
    selected=node
    node.b.setAttribute('aria-pressed','true')
    document.body.classList.add('holding')
    node.b.classList.add('selected')
    for(const dest of nodes)if(dest.target&&(!dest.sku||dest.sku===node.object.userData.id))dest.b.classList.add('ready')
    guide(x,y)
    actions.held(node)
  }
  function release(ok=false,target=''){
    stopReading()
    if(!selected)return
    eq.release(ok,target)
    selected.b.setAttribute('aria-pressed','false')
    selected=null
    document.body.classList.remove('holding')
    for(const n of nodes)n.b.classList.remove('ready','selected','over','resting')
    path.setAttribute('d','')
    actions.held(null)
  }
  function cancel(){
    pointer=null
    shop.cleaning.end()
    const back=selected?.b
    const refocus=targets.contains(document.activeElement)||document.activeElement?.matches('[data-action=cancel]')
    release()
    if(back?.isConnected&&refocus)back.focus({preventScroll:true})
  }
  function land(target){
    const source=selected
    if(!source)return
    if(!target?.target){cancel();actions.miss();return}
    const ok=actions.transfer(source.id,target.id)
    release(ok,target.id)
    actions.refresh(ok&&target.id==='verify')
  }
  function above(node){
    if((node.id.startsWith('food-')||node.id.startsWith('sort-'))&&innerHeight>innerWidth){
      // 두 개의 목적지 표찰을 확인하도록 손목이 매대에 닿기 전에 식품을 눈높이로 든다.
      return [node.x,Math.max(186,node.y-Math.min(innerHeight*.301,innerWidth*.63))]
    }
    const x=node.barcode?Math.max(innerWidth*(innerWidth<innerHeight?.614:.56),Math.min(innerWidth*.65,node.x)):node.x
    return [x,Math.max(76,node.y-Math.min(80,innerHeight*.118))]
  }
  function activate(node){
    if(!node)return
    if(node.target){
      // 맞춤 포장은 지금 한 가지만 작업대 가운데 올려 둔다. 목적지만 눌러도 같은 판정을 쓴다.
      if(!selected){
        const packing=nodes.find(n=>n.id.startsWith('sort-'))
        if(packing)select(packing)
      }
      if(selected)land(node)
      else actions.noItem(node.id)
    }else if(node.source){
      if(selected===node)cancel()
      else select(node,...above(node))
    }else actions.handle(node.id)
  }
  function aim(x,y){
    const node=get(x,y)
    if(node)activate(node)
    else if(selected)cancel()
    else if(shop.washing){shop.wipe(x,y);shop.cleaning.end()}
    else actions.pick(shop.pick(x,y))
  }
  // 스캔을 끝낸 터치가 방금 같은 자리에 그려진 결제 버튼까지 누르지 않게 한다.
  // 새 포인터 입력이나 키보드로 누르는 버튼은 그대로 처리한다.
  let stagePress=null
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary)stagePress=null
  },true)
  document.addEventListener('click',e=>{
    if(stagePress===null||!e.detail)return
    const source=stagePress
    stagePress=null
    if(e instanceof PointerEvent&&e.pointerId>0&&source!==e.pointerId)return
    if(e.target instanceof Node&&stage.contains(e.target))return
    e.preventDefault()
    e.stopPropagation()
  },true)
  stage.addEventListener('pointerdown',e=>{
    if(pointer||e.button!==0||!e.isPrimary||document.querySelector('dialog').open)return
    stagePress=e.pointerId
    const x=e.clientX,y=e.clientY
    const node=get(x,y)
    e.preventDefault()
    if(node?.source&&selected!==node)select(node,x,y)
    stage.setPointerCapture(e.pointerId)
    const type=shop.washing?'wipe':selected?'hold':node?'tap':'look'
    pointer={id:e.pointerId,x,y,startX:x,startY:y,type,node,moved:false,
      previous:!!node?.b.classList.contains('resting')}
    if(type==='wipe')shop.wipe(x,y)
  })
  stage.addEventListener('pointermove',e=>{
    if(!pointer||pointer.id!==e.pointerId)return
    const p=pointer,x=e.clientX,y=e.clientY
    if(Math.hypot(x-p.startX,y-p.startY)>6)p.moved=true
    if(p.type==='wipe')shop.wipe(x,y)
    else if(p.moved&&p.type==='hold'&&selected){
      const target=get(x,y,true)
      const passed=!target&&(p.over||crossed(p,x,y))
      if(passed){pointer=null;land(passed);return}
      const px=target?.x??x,py=target?.y??y
      const scanning=target?.id==='scanner'&&selected.barcode
      p.over=scanning?target:null
      eq.move(px,py,scanning)
      if(scanning&&!readTimer){
        readTimer=setTimeout(()=>{
          if(!pointer||!selected)return
          pointer=null
          land(target)
        },155)
      }
      if(!scanning)stopReading()
      guide(px,py)
      for(const n of nodes)n.b.classList.toggle('over',n===target)
    }else if(p.moved&&p.type==='look')shop.look(x-p.x,y-p.y)
    p.x=x;p.y=y
  })
  stage.addEventListener('pointerup',e=>{
    if(pointer?.id!==e.pointerId)return
    const p=pointer,x=e.clientX,y=e.clientY
    pointer=null
    if(p.type==='wipe'){
      shop.wipe(x,y);shop.cleaning.end()
    }else if(selected){
      const target=get(x,y,true)||p.over||crossed(p,x,y)
      if(target||p.moved||Math.hypot(x-p.startX,y-p.startY)>8)land(target)
      else if(p.node===selected&&!p.previous){
        const [x,y]=above(selected)
        eq.move(x,y);guide(x,y)
        selected.b.classList.add('resting')
      }else cancel()
    }else if(!p.moved)aim(x,y)
  })
  /** @param {PointerEvent} event */
  function interrupted(event){
    if(event.pointerId===pointer?.id)cancel()
  }
  stage.addEventListener('pointercancel',interrupted)
  stage.addEventListener('lostpointercapture',interrupted)
  return {layout,cancel,aim}
}
