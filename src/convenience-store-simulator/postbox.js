import {icon,portrait} from './ui.js'

const serial=n=>String(n+1).padStart(2,'0')

// 게임의 저장 상태를 건드리지 않고 전달받은 여섯 통만 펼쳐 읽는다.
export function openPostbox(entries,selectedId,notice=''){
  if(!entries.length||document.getElementById('postbox'))return
  const count=entries.filter(entry=>entry.unlocked).length
  const opener=document.activeElement
  const box=document.createElement('dialog')
  box.id='postbox'
  box.setAttribute('aria-labelledby','postbox-title')
  box.innerHTML=
    '<div class="post-bar"><h2 id="postbox-title">'+icon('mail')+'동네 우편함</h2>'+
    '<span class="post-count">모은 쪽지 <b>'+count+' / '+entries.length+'</b></span>'+
    '<button type="button" data-postbox="close" aria-label="우편함 닫기">'+icon('close')+'</button></div>'+
    '<div class="post-stamps" role="group" aria-label="쪽지 고르기" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"></div>'+
    '<div id="post-letter" aria-live="polite" aria-atomic="true"></div>'
  const stamps=box.querySelector('.post-stamps')
  const paper=box.querySelector('#post-letter')
  const slots=entries.map((entry,i)=>{
    const key=document.createElement('button')
    key.type='button'
    key.dataset.letter=entry.id
    key.className=entry.unlocked?'post-earned':'post-sealed'
    const label=entry.unlocked?entry.title:'도착 전'
    key.setAttribute('aria-label',serial(i)+'번 쪽지 · '+label)
    key.setAttribute('aria-controls','post-letter')
    key.innerHTML='<small>'+serial(i)+'</small>'+icon(entry.unlocked?entry.icon:'lock')
    key.onclick=()=>select(i)
    stamps.append(key)
    return key
  })

  let current=-1
  function select(i){
    if(current===i)return
    current=i
    const entry=entries[i]
    slots.forEach((key,n)=>{
      key.setAttribute('aria-pressed',String(i===n))
      key.tabIndex=n===i?0:-1
    })
    const sender=/^(?:[0-5]|owner|apron|shirt|street)$/.test(String(entry.portrait))?entry.portrait:'apron'
    const face=entry.unlocked?portrait(sender):icon('lock')
    const card=document.createElement('article')
    card.className=entry.unlocked?'post-open':'post-locked'
    card.innerHTML='<div class="post-head"><span class="post-face">'+face+'</span>'+
      '<div><small></small><h3></h3></div></div><p class="post-message"></p>'
    const fill=(selector,value)=>{card.querySelector(selector).textContent=value}
    fill('small',entry.unlocked?entry.from+'의 쪽지':serial(i)+'번 쪽지 · 도착 전')
    fill('h3',entry.unlocked?entry.title:'어떻게 받을까요?')
    fill('.post-message',entry.unlocked?entry.message:entry.hint)
    if(count===entries.length){
      card.insertAdjacentHTML('beforeend','<div class="post-prize">'+icon('camera')+'동네 사람들에서 축제 사진이 열렸어요!</div>')
    }else if(entry.unlocked){
      card.insertAdjacentHTML('beforeend','<div class="post-mark" aria-hidden="true">'+
        '<svg viewBox="0 0 57 28" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 8q13-8 26 0t27 0M2 14q13-8 26 0t27 0M2 20q13-8 26 0t27 0"/></svg>'+
        '<span>'+icon(entry.icon)+'우리동네 마트</span></div>')
    }
    if(notice){
      const status=document.createElement('small')
      status.className='post-prize'
      status.setAttribute('role','status')
      status.textContent=notice
      card.append(status)
    }
    paper.replaceChildren(card)
    slots[i].focus({preventScroll:true})
    box.scrollTop=0
  }

  function remove(){
    if(!box.isConnected)return
    box.remove()
    if(opener instanceof HTMLElement&&opener.isConnected)opener.focus({preventScroll:true})
  }
  function close(){
    box.close()
    remove()
  }
  box.onclose=remove
  box.querySelector('[data-postbox="close"]').addEventListener('click',close)
  box.oncancel=e=>{e.preventDefault();close()}
  box.onclick=e=>{
    e.stopPropagation()
    if(e.target!==box)return
    const r=box.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)close()
  }
  box.onkeydown=e=>{
    e.stopPropagation()
    if(e.altKey||e.ctrlKey||e.metaKey)return
    const step=slots.length>2&&slots[0].offsetTop!==slots[2].offsetTop?2:1
    const keys={ArrowLeft:-1,ArrowRight:1,ArrowUp:-step,ArrowDown:step}
    if(!Object.hasOwn(keys,e.key))return
    e.preventDefault()
    select((current+keys[e.key]+slots.length)%slots.length)
  }
  document.body.append(box)
  const start=entries.findIndex(entry=>entry.id===selectedId)
  select(start>=0?start:Math.max(0,entries.findIndex(entry=>entry.unlocked)))
  slots[current].autofocus=true
  box.showModal()
}
