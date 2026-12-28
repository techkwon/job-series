// 앱 서버와 압축판에서 같은 작품 선택 파일을 쓴다. 별도 모듈을 로드하지 않아 파일로도 열 수 있다.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {episode as cinema} from './ep7.js'
import {episode as park} from './ep8.js'
import {episode as festival} from './ep9.js'
import {episode as burger} from './ep10.js'
import {names,jobs,playable} from './shift.js'
import {keyFor} from './save.js'

const root=fileURLToPath(new URL('..',import.meta.url))
const read=path=>readFileSync(resolve(root,path))
const data=(path,mime)=>'data:'+mime+';base64,'+read(path).toString('base64')
const font=data('fonts/PretendardVariable.woff2','font/woff2')
const license=read('fonts/PRETENDARD-LICENSE').toString().replaceAll('-->','-- >')
const instructions=[
  {main:'엔딩 크레딧이',second:'끝나면',label:'영화관',role:'검표와 매점',action:'검표부터 팝콘 준비까지, 마지막 관객과 함께해요.',question:'분실물을 발견했을 때 다음 근무자에게 어떤 단서를 남겼나요?',art:'팝콘과 관람권을 든 진우가 달빛극장 입구에서 맞아 줘요.',pos:69},
  {main:'웃는 얼굴',second:'안쪽',label:'테마파크',role:'인형탈 공연',action:'둥글북과 함께 손을 흔들고 동료에게 교대 신호를 보내요.',question:'인형탈 안에서 손을 흔드는 사람은 동료에게 언제 도움을 요청해야 할까요?',art:'바람숲 동산의 진우와 북 모양 마스코트 둥글북',pos:68},
  {main:'무대 뒤의',second:'주인공',label:'여름 축제',role:'공연 진행',action:'빗속에서 바뀐 공연 시각을 무대 안팎에 알려요.',question:'공연 시각이 바뀌면 누구에게 전하고 어떤 답을 확인해야 할까요?',art:'반짝이는 무대 뒤에서 무전기로 동료를 찾는 진우',pos:69},
  {main:'100번 주문,',second:'열두 번째 저녁',label:'버거 전문점',role:'주인공 선택',action:'포장, 주방, 카운터 중 한 자리를 맡아 열두 명의 저녁을 챙겨요.',question:'한 사람이 늦게 왔어요. 주문을 받은 사람과 만드는 사람은 무엇을 공유해야 할까요?',art:'노을버거 매장에서 처음으로 함께 일하는 민재, 서윤과 진우',pos:70}
]
const list=[cinema,park,festival,burger].map((e,i)=>{
  const cfg=instructions[i]
  const id=String(e.id).padStart(2,'0')
  assert.equal(e.title,cfg.main+' '+cfg.second)
  return {...cfg,id,title:e.title,location:e.location,key:keyFor(e.id),wage:e.wage,shifts:e.shifts.map(s=>s.name),actors:playable(e.id).map(role=>({role,name:names[role],job:e.id===10?jobs[role]:e.job}))}
})
const icons={
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 .3m8 0 2-.3',
  leave:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',cross:'M5 5l14 14M5 19 19 5',
  cap:'m2 9 10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6M22 9v7',
  play:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM10 9l5 3-5 3Z',time:'M12 2v4M9 2h6M5 7 3 5M20 5l-2 2M12 10v4l2 1M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',trial:'M20 5v6h-6m6 0a8.5 8.5 0 1 0-2 7M11 9v6l4-3-4-3Z',
  print:'M6 8V3h12v5M5 17H2V8h20v9h-3M6 14h12v7H6Zm12-3h.5',
  star:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4L7 14.5l-5-5 7-1Z',
}
const icon=(name,extra='')=>'<svg class="ico '+extra+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'
const badge=(index)=>'<svg aria-hidden="true" class="seal" viewBox="0 0 80 80">'+[
  '<g transform="rotate(-11 40 40)"><rect x="18" y="23" width="44" height="26" rx="4" fill="#d8ecff"/><path d="M14 32h52l-6 37H20Z" fill="#fff6db"/><path d="m16 32 5 34h6l-2-34Zm20 0h9l-2 37h-5Zm20 0h9l-6 36h-6Z" fill="#f06a57"/><path d="M14 33Q6 26 14 20q2-10 13-7Q32 4 43 12q9-6 14 3 13-1 10 12 2 5-4 8H15Z" fill="#ffe1a3"/><g fill="none" stroke="#dc914b" stroke-linecap="round" stroke-width="2"><path d="M25 22q3-5 8-2m11 2q2-5 7-2m9 6q3 0 4 3M16 27q5-3 7 1m9 1q4-4 7-1"/></g><rect x="12" y="32" width="56" height="5" rx="2.5" fill="#e45243"/><circle cx="40" cy="51" r="12" fill="#284364"/><path d="M43 43a8 8 0 1 1-10 10 7.5 7.5 0 0 0 10-10" fill="#ffd466"/></g>',
  '<path d="M19 42q-9 1-12-14M61 42q9 1 12-14" stroke="#ffcb67" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M20 61q-9 9 8 9l4-8m15 0 4 8q17 0 8-9" fill="#162945"/><rect x="15" y="21" width="50" height="45" rx="14" fill="#ef8852"/><rect x="18" y="23" width="44" height="33" rx="15" fill="#ffedc6"/><ellipse cx="40" cy="19" rx="26" ry="9" fill="#244369"/><ellipse cx="40" cy="17" rx="24" ry="6.5" fill="#ffc04e"/><path d="M31 15q9-15 18 0Z" fill="#129581"/><g fill="#233451"><ellipse cx="31" cy="37" rx="2.4" ry="3.4"/><ellipse cx="49" cy="37" rx="2.4" ry="3.4"/></g><path d="M35 43q5 8 10 0" fill="none" stroke="#233451" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="42" r="3.2" fill="#f8a16e"/><circle cx="56" cy="42" r="3.2" fill="#f8a16e"/><path d="m20 57 6 5 7-5 7 6 7-6 7 5 6-5" stroke="#ffda62" stroke-width="2" fill="none"/>',
  '<g transform="rotate(9 40 40)"><path d="M50 6v24m-20-9v7" stroke="#f7dd8e" stroke-width="6" stroke-linecap="round"/><rect x="20" y="24" width="40" height="48" rx="7" fill="#bfa5f0"/><rect x="23" y="24" width="37" height="46" rx="6" fill="#48558c"/><rect x="28" y="31" width="27" height="12" rx="3" fill="#89ecca"/><path d="M30 37h4l2-4 3 8 4-6 3 2h6" stroke="#3f597d" stroke-width="1.8" fill="none"/><path d="M31 50h22m-22 6h22m-22 6h22" stroke="#202c56" stroke-width="3" stroke-linecap="round"/><path d="M58 9Q64 14 59 19M64 4q11 8 3 19" stroke="#fef0b4" stroke-width="3" stroke-linecap="round" fill="none"/></g><path d="m13 19 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffe073"/>',
  '<g transform="rotate(-8 40 40)"><rect x="10" y="48" width="60" height="17" rx="8.5" fill="#f69a43"/><rect x="9" y="40" width="62" height="15" rx="7.5" fill="#884330"/><path d="M10 41h60L55 50 41 43 32 53 20 44Z" fill="#ffda4b"/><rect x="10" y="32" width="60" height="8" rx="4" fill="#e74e3c"/><path d="M13 40q6-4 10 0t11-1 10 1 12 0 11-2" stroke="#8ec85b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M8 33Q10 12 40 12t32 21Z" fill="#ffb954"/><path d="M8 33h64" stroke="#ef924b" stroke-width="4" stroke-linecap="round"/><path d="m24 24 2-2m8-4 2 1m11 1-2-1m7 6h4m-16 0-2 1" stroke="#fff0bc" stroke-width="3" stroke-linecap="round"/></g>'
][index]+'</svg>'
const logo='<svg viewBox="0 0 48 42" aria-hidden="true"><path fill="#73e3c9" d="M12 9h23q7 0 8 8l4 17q0 7-7 6l-8-8H16l-8 8Q1 41 1 34l4-17q1-8 7-8Z"/><path d="M9 21h10m-5-5v10" stroke="#132238" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="24" r="2.7" fill="#132238"/><circle cx="37" cy="18" r="2.7" fill="#132238"/><path d="m24 0 3 6 7 2-7 3-3 6-3-6-7-3 7-2Z" fill="#ffcd73" stroke="#142037" stroke-width="1.5"/></svg>'

// 글꼴과 표지를 받기 전에 전체 모음에서 직접 시작한 게임의 복귀를 처리한다.
function shelfEntry(ids){
  const params=new URLSearchParams(location.search)
  const guest=params.get('guest')==='1'
  const lesson=!guest&&params.get('class')==='1'
  const temporary=lesson&&params.get('temporary')==='1'
  const classPrefix='techkwon.class.1.'
  const returnKey=guest||temporary||document.documentElement.dataset.only==='summer'?'':lesson?classPrefix+'portal.return':'techkwon.portal.1.return'
  const episode=location.hash.slice(1)
  if(returnKey&&ids.includes(episode)){
    try{
      if(sessionStorage.getItem(returnKey)===episode){
        sessionStorage.removeItem(returnKey)
        location.replace('portal.html'+(lesson?'?class=1':'')+'#episode-'+episode)
        return null
      }
    }catch{} // 저장소 접근이 막혀도 여름 모음은 그대로 연다.
  }
  return {guest,lesson,temporary,classPrefix,returnKey}
}

// 이 함수는 독립 HTML 안에 삽입된다. 셸이나 네트워크가 없는 교실용 컴퓨터도 지원한다.
function openShelf(books,{guest,lesson,temporary,classPrefix,returnKey}){
  const el=id=>document.getElementById(id)
  /** @template {HTMLElement} T
   * @param {string} id
   * @param {{new(): T}} Type
   */
  function typed(id,Type){
    const node=el(id)
    if(!(node instanceof Type))throw Error('모음을 여는 데 필요한 항목이 없어요. '+id)
    return node
  }
  const mode=guest?'?guest=1':lesson?(temporary?'?class=1&temporary=1':'?class=1'):''
  const prefix=lesson?classPrefix:''
  const tabs=Array.from(document.querySelectorAll('[role="tab"]')).filter(e=>e instanceof HTMLButtonElement)
  const art=Array.from(document.querySelectorAll('.scene img'))
  const pages=Array.from(document.querySelectorAll('.episode')).filter(e=>e instanceof HTMLElement)
  const dot=el('dot'),primary=typed('start',HTMLAnchorElement),extra=typed('once',HTMLAnchorElement)
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const lessonStart=typed('class-start',HTMLDialogElement),lessonEnd=typed('class-end',HTMLDialogElement)
  const emergency=el('storage')
  const report=typed('log',HTMLDialogElement)
  const short=n=>new Intl.NumberFormat('ko-KR').format(n)
  const noteName=b=>prefix+'techkwon.summer.log.1.'+b.id
  let i=0,first=true,origin=null,area=null,broken=false,positions=[]
  function fault(){
    broken=true
    emergency.textContent=temporary?'임시 수업 중입니다. 나가기 전에 각 게임의 수첩을 파일로 보관하세요.':'이 창에서는 저장을 확인할 수 없어요. 체험 후 기록을 인쇄해 두세요.'
    emergency.hidden=false
  }
  if(temporary)fault()
  else if(!guest)try{area=lesson?sessionStorage:localStorage}catch{fault()}
  function read(key){
    try{return area?.getItem(key)??''}catch{fault();return ''}
  }
  function summary(b){
    let profile=null,invalid=false
    const raw=read(prefix+b.key)
    if(raw){
      try{
        const p=JSON.parse(raw)
        if(p?.v===1&&p.id===Number(b.id)&&p.route)profile=p
        else invalid=true
      }catch{invalid=true}
    }
    const natural=(x,m=100000000)=>Number.isSafeInteger(x)&&x>=0&&x<=m?x:0
    let done=0,photos=0,rush=0
    const rows=b.actors.map(a=>{
      const c=profile?.route?.[a.role]
      const num=natural(c?.completed,b.shifts.length)
      const work=c?.work
      const good=c?.ending==='ending'
      if(good)photos++
      rush=Math.max(rush,natural(c?.rush))
      done+=num
      let state='시작 전'
      if(good)state='진엔딩'
      else if(c?.ending==='normal')state='인계 다시 하기'
      else if(work&&work.role===a.role&&['story','repair'].includes(work.kind))state=(natural(work.shift,b.shifts.length-1)+1)+'교대 진행 중'
      else if(num)state=num+'교대 마침'
      return {...a,num,state,working:!!work}
    })
    const free=natural(profile?.freeCount,10000000),earn=(done+free)*b.wage
    const active=rows.find(r=>r.role===profile?.role)||rows[0]
    const paused=!!profile?.free||rows.some(r=>r.working)
    const has=done>0||paused||rush>0
    let progress=''
    if(invalid)progress='게임에서 기록 확인'
    else if(profile?.free&&profile.last==='free')progress='무한 알바 진행 중'
    else if(photos>0)progress=b.actors.length>1?'진엔딩 '+photos+' / '+b.actors.length:'진엔딩 · 무한 알바'
    else if(active.working||done)progress=(b.actors.length>1?active.name+' · ':'')+active.state
    else if(rush)progress='60초 도전 '+short(rush)+'점'
    return {rows,earn,rush,done,free,photos,progress,paused,has}
  }
  function display(chosen,focus=false){
    i=(chosen+books.length)%books.length
    const b=books[i],state=positions[i]
    document.documentElement.dataset.ep=b.id
    for(let k=0;k<books.length;k++){
      const selected=k===i
      art[k].classList.toggle('chosen',selected)
      art[k].setAttribute('aria-hidden',String(!selected))
      pages[k].hidden=!selected
      tabs[k].setAttribute('aria-selected',String(selected))
      tabs[k].tabIndex=selected?0:-1
    }
    el('poster').setAttribute('aria-labelledby','tab'+b.id)
    primary.href='games/'+b.id+'.html'+mode+(guest?'#quick':'#play')
    extra.href='games/'+b.id+'.html?guest=1#quick'
    const rush=typed('rush',HTMLAnchorElement)
    rush.href='games/'+b.id+'.html'+mode+'#rush'
    rush.setAttribute('aria-label',b.title+' 60초 도전')
    const startLabel=state?.paused?'이어 하기':state?.photos===b.actors.length?'다시 플레이':b.id==='10'?'인물 선택하기':state?.done?'이어 하기':'게임 시작'
    el('start-text').textContent=startLabel
    primary.setAttribute('aria-label',b.title+' '+startLabel)
    extra.setAttribute('aria-label',b.title+' 일회 체험')
    dot.textContent=state?.progress||''
    dot.hidden=!state?.progress
    document.title=(lesson?'수업 모드 · ':guest?'일회 체험 · ':'')+'진우의 여름과 100번 주문 · 테크권 직업 체험'
    el('now').textContent=Number(b.id)+'편 '+b.title+', '+b.label+' 알바'
    if(focus)tabs[i].focus({preventScroll:true})
    if(!first&&location.hash!=='#'+b.id){
      try{history.replaceState(null,'','#'+b.id)}catch{location.hash=b.id}
    }
    first=false
  }
  function chooseFromUrl(){
    const idx=books.findIndex(b=>b.id===location.hash.slice(1)||Number(b.id)===Number(location.hash.slice(1)))
    return idx<0?0:idx
  }
  function sync(){
    positions=books.map(summary)
    for(const [index,b] of books.entries()){
      const stat=positions[index]
      const tab=tabs[index]
      const visited=tab.querySelector('.visited')
      if(visited instanceof HTMLElement)visited.hidden=!stat.photos
      tab.setAttribute('aria-label',Number(b.id)+'편 '+b.label+' · '+b.title+(stat.progress?' · '+stat.progress:''))
    }
    display(chooseFromUrl())
  }
  function changeMode(query){
    const url=new URL(location.href)
    url.search=query
    url.hash=books[i].id
    return url.href
  }
  function configure(){
    document.documentElement.dataset.mode=guest?'guest':lesson?'lesson':'normal'
    if(location.protocol==='file:'){
      for(const item of document.querySelectorAll('a[data-resource][download]')){
        if(!(item instanceof HTMLAnchorElement))continue
        item.removeAttribute('download')
        item.target='_blank';item.rel='noopener'
        const caption=item.querySelector('span')||item
        caption.textContent=item.getAttribute('href')?.endsWith('.pdf')?'PDF 열기 ↗':'영상 열기 ↗'
      }
    }
    const back=typed('previous',HTMLAnchorElement)
    back.hidden=guest||temporary||document.documentElement.dataset.only==='summer'
    if(!back.hidden)back.href='portal.html'+(lesson?'?class=1#series':'#series')
    el('start-mode').hidden=guest
    el('mode-label').textContent=lesson?'수업 마치기':'수업 모드'
    el('menu-log').hidden=guest
    extra.hidden=guest||lesson
    el('go-normal').hidden=!guest
    el('active-mode').textContent=temporary?'임시 수업 · 저장 안 함':guest?'일회 체험 · 기록 없이 진행':lesson?'수업 모드 · 이 탭에 저장':''
    el('active-mode').hidden=!lesson&&!guest
    if(temporary){
      el('log-note').textContent='이 창에서 메모한 내용은 나가기 전에 인쇄하세요. 게임 기록은 해당 게임에서 파일로 보관할 수 있어요.'
      el('confirm-msg').textContent='임시 수업을 마치고 이 화면에서 쓴 메모를 지웁니다. 다른 수업과 개인 기록은 건드리지 않아요.'
      el('finish-title').textContent='임시 수업을 마칠까요?'
      el('finished').querySelector('h2').textContent='임시 수업을 마쳤어요.'
    }else if(lesson){
      el('log-note').textContent='이 탭의 수업 기록에 저장돼요. 마치기 전에 인쇄할 수 있어요.'
      el('confirm-msg').textContent=document.documentElement.dataset.only==='summer'?'이 탭의 직업 체험 수업 기록을 모두 지웁니다. 평소 기록은 그대로 남아요.':'이 탭에서 1~10편 수업 중 남긴 게임 기록과 수첩, 우표를 지웁니다. 평소 기록은 그대로 남아요.'
    }
  }
  function open(d){
    if(!d.open)d.showModal()
    d.scrollTop=0
  }
  function paper(){
    const screen=el('log-items')
    screen.replaceChildren()
    let total=0
    for(const [index,b] of books.entries()){
      const s=positions[index]
      const node=typed('unit',HTMLTemplateElement).content.firstElementChild.cloneNode(true)
      if(!(node instanceof HTMLElement))throw Error('체험 수첩의 한 줄을 만들 수 없어요.')
      const write=(q,t)=>{node.querySelector(q).textContent=t}
      write('.num',b.id)
      write('h3',b.label)
      write('.q',b.question)
      const completed=s.done+s.free
      total+=completed
      write('.record',s.has?[completed+'회 근무',short(s.earn)+'원',s.rush?'도전 '+short(s.rush)+'점':''].filter(Boolean).join(' · '):'아직 정산 전')
      for(const r of s.rows){
        const desc=document.createElement('div')
        const who=document.createElement('b')
        const gauge=document.createElement('span')
        const ratio=document.createElement('small')
        who.textContent=r.name+' · '+r.job
        gauge.className='bars'
        gauge.setAttribute('aria-hidden','true')
        for(let j=0;j<b.shifts.length;j++){
          const bar=document.createElement('i')
          if(j<r.num)bar.className='full'
          gauge.append(bar)
        }
        ratio.textContent=r.state
        desc.append(who,gauge,ratio)
        node.querySelector('.earned').append(desc)
      }
      const input=node.querySelector('input')
      input.value=read(noteName(b)).slice(0,80)
      input.addEventListener('input',()=>{
        const key=noteName(b)
        write('.printed',input.value)
        try{
          if(temporary){el('memo').textContent='이 창에만 표시돼요. 지금 인쇄할 수 있어요.';return}
          if(input.value)area.setItem(key,input.value)
          else area.removeItem(key)
          if((area.getItem(key)||'')!==input.value)throw Error()
          el('memo').textContent=lesson?'이 탭에 저장했어요.':'이 브라우저에 저장했어요.'
        }catch{
          fault()
          el('memo').textContent='글을 저장하지 못했어요. 창을 닫기 전에 인쇄하세요.'
        }
      })
      write('.printed',input.value)
      screen.append(node)
    }
    el('summary').textContent='7~10편　·　총 '+total+'회 근무'
  }
  function fillLog(){
    if(guest)return
    positions=books.map(summary)
    if(!broken||!el('log-items').children.length)paper()
    el('memo').textContent=broken?'저장 상태를 확인할 수 없어요.':'이름이나 연락처는 쓰지 마세요.'
    open(report)
  }
  function confirm(){
    if(lessonEnd.open)lessonEnd.close()
    fillLog()
  }
  function finish(){
    if(!lesson||!lessonEnd.open)return
    try{
      const keys=temporary?[]:Object.keys(sessionStorage).filter(k=>k.startsWith(classPrefix))
      for(const k of keys)sessionStorage.removeItem(k)
      if(keys.some(k=>sessionStorage.getItem(k)!==null))throw Error()
      el('log-items').replaceChildren()
      lessonEnd.close()
      sync()
      open(el('finished'))
    }catch{el('clear-feedback').textContent='이 탭의 기록 삭제를 확인할 수 없어요. 사용한 탭을 닫아 주세요.'}
  }
  el('go-normal').onclick=el('normal').onclick=()=>location.replace(changeMode(''))
  const startClass=window['lessonEntry'](el('begin'),lessonStart,
    ()=>location.assign(changeMode('?class=1')),
    ()=>location.assign(changeMode('?class=1&temporary=1')))
  el('start-mode').onclick=()=>lesson?open(lessonEnd):startClass()
  el('menu-log').onclick=fillLog
  el('check').onclick=confirm
  el('done').onclick=finish
  el('print').onclick=()=>window.print()
  const theater=typed('reel',HTMLDialogElement),clip=typed('playback',HTMLVideoElement)
  for(const button of document.querySelectorAll('[data-reel]')){
    button.addEventListener('click',()=>{
      if(!clip.getAttribute('src'))clip.src='release/summer-preview.mp4'
      open(theater)
      clip.play().catch(()=>{})
    })
  }
  theater.addEventListener('close',()=>{clip.pause();clip.currentTime=0})
  for(const dialog of document.querySelectorAll('dialog')){
    dialog.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>dialog.close()))
    dialog.addEventListener('click',ev=>{
      if(ev.target!==dialog)return
      const box=dialog.getBoundingClientRect()
      if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)dialog.close()
    })
  }
  for(const [k,tab] of tabs.entries()){
    tab.onclick=()=>display(k)
    tab.onkeydown=e=>{
      if(e.key==='Home'||e.key==='End'){e.preventDefault();display(e.key==='Home'?0:tabs.length-1,true)}
      if(e.key==='Enter'&&tab.getAttribute('aria-selected')==='true'){e.preventDefault();primary.click()}
    }
  }
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      display(i+(e.key==='ArrowLeft'?-1:1),true)
    }else if(e.key==='Enter'&&e.target===document.body){e.preventDefault();primary.click()}
  })
  const poster=el('poster')
  poster.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.pointerType==='mouse'||!(e.target instanceof Element)||e.target.closest('a,button'))return
    origin=[e.pointerId,e.clientX,e.clientY]
  })
  poster.addEventListener('pointerup',e=>{
    if(!origin||origin[0]!==e.pointerId)return
    const dx=e.clientX-origin[1],dy=e.clientY-origin[2]
    origin=null
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)display(i+(dx<0?1:-1))
  })
  poster.addEventListener('pointercancel',()=>{origin=null})
  let raf=0,x=0,y=0
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||media.matches||document.querySelector('dialog[open]'))return
    x=6*(.5-e.clientX/innerWidth)
    y=6*(.5-e.clientY/innerHeight)
    if(!raf)raf=requestAnimationFrame(()=>{
      raf=0
      el('scene').style.transform='translate3d('+x+'px,'+y+'px,0)'
    })
  })
  function sameTab(e){
    if(e.defaultPrevented||e.button>1)return
    const link=e.target.closest('a[href]')
    if(!link||link.hasAttribute('data-resource'))return
    if(returnKey&&link.matches('#start,#rush,#once')){
      try{sessionStorage.removeItem(returnKey)}catch{}
    }
    if(!lesson)return
    e.preventDefault()
    location.assign(link.href)
  }
  document.addEventListener('click',sameTab)
  document.addEventListener('auxclick',sameTab)
  window.addEventListener('hashchange',()=>display(chooseFromUrl()))
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return
    for(const d of document.querySelectorAll('dialog'))if(d.open)d.close()
    if(lesson)el('log-items').replaceChildren()
    sync()
  })
  window.addEventListener('storage',e=>{
    if(e.storageArea!==area||guest)return
    if(!e.key||books.some(b=>e.key===prefix+b.key))sync()
  })
  window.addEventListener('beforeprint',()=>{if(!guest&&!report.open)paper()})
  configure();sync()
}

const style=`
@font-face{font-family:P;src:url("${font}") format("woff2");font-weight:100 950;font-style:normal;font-display:swap}
:root{--ground:#0c192c;--paper:#fffbef;--gold:#ffce76;--teal:#8bedd0;--ink:#172a40;--edge:clamp(24px,6vw,118px);--inset-left:max(var(--edge),env(safe-area-inset-left));--inset-right:max(var(--edge),env(safe-area-inset-right));--col:#ffc079;--night:#1e1736;color-scheme:dark;font:530 16px/1.45 P,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:-.027em;color:var(--paper);background:var(--ground);word-break:keep-all;overflow-wrap:break-word}
html[data-ep="08"]{--col:#8cf0cc;--night:#073744}
html[data-ep="09"]{--col:#dbbeff;--night:#241848}
html[data-ep="10"]{--col:#ffbd78;--night:#421a2b}
*,*:before,*:after{box-sizing:border-box}
html,body,main,h1,h2,h3,p,ol,ul{margin:0}
svg{display:block;flex:none}
a,button,input{font:inherit;letter-spacing:inherit;color:inherit}
button,a{padding:0;border:0;background:none;text-decoration:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
[hidden],html[data-only="summer"] .series{display:none!important}
a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--teal);outline-offset:4px}
.ico{width:1.25em;height:1.25em;stroke:currentColor;fill:none;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round}
.sr{position:absolute;white-space:nowrap;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#app{display:grid;grid-template-rows:auto minmax(auto,1fr) auto;position:relative;isolation:isolate;min-height:100vh;min-height:100svh;min-height:100dvh;overflow:hidden;overflow:clip}
.frame{padding-left:var(--inset-left);padding-right:var(--inset-right)}
.scene{position:absolute;inset:-6px -6px 8%;z-index:-4;background:var(--ground);transition:transform .3s ease-out;pointer-events:none}
.scene img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--pic-x) 26%;opacity:0;transform:scale(1.025);transition:opacity .24s,transform .58s cubic-bezier(.18,.65,.22,.99)}
.scene img.chosen{opacity:1;transform:scale(1)}
#app:before,#app:after{content:"";position:absolute;inset:0;pointer-events:none}
#app:before{background:linear-gradient(90deg,var(--night),#0b1732ca 28%,transparent 68%);background:linear-gradient(90deg,var(--night) 0%,color-mix(in srgb,var(--night) 91%,transparent) 18%,color-mix(in srgb,var(--night) 60%,transparent) 36%,transparent 65%);z-index:-3}
#app:after{background:linear-gradient(180deg,#0b112bef,rgba(12,19,40,.41) 9%,transparent 23%),linear-gradient(0deg,#0c192c 0%,#0c192c 10%,rgba(12,25,44,.94) 17%,rgba(12,25,44,.41) 32%,transparent 52%);z-index:-2}
.mast,.brand,.mast nav,.logo,.tool,.launch,.play,.side,.head,.bar,.opt,.titleline,.rack,.navhead,.close,#dot{display:flex;align-items:center}
.mast,.bar,.navhead,.head,.titleline{justify-content:space-between}
.mast{padding-block:max(20px,env(safe-area-inset-top)) 8px;gap:18px;text-shadow:0 1px 6px #060e25bb;background:linear-gradient(#0d183837,#0d183833 68%,transparent)}
.brand,.mast nav{gap:clamp(14px,2.5vw,38px)}
.brand{position:relative;gap:21px;min-width:0}
.brand .title{font-size:18px;font-weight:790;letter-spacing:-.04em;white-space:nowrap}
.logo{font-weight:910;font-size:25px;letter-spacing:-.065em;gap:9px;color:#fffbf1}
.logo svg{width:39px;height:36px}
.brand .title{padding-left:20px;border-left:1px solid #fff9de73;line-height:1.05}
.tool{min-height:45px;font-size:16px;font-weight:680;gap:7px;white-space:nowrap}
.tool.light{color:#ffde9d}
.tool .ico{width:20px}
.tool:hover,.side:hover{color:var(--teal)}
#active-mode{color:#ffe2a2;font-size:13px;font-weight:740;white-space:nowrap}
#poster{position:relative;display:flex;align-items:center;padding-block:clamp(44px,6vh,91px) 4vh;touch-action:pan-y pinch-zoom}
.copy{width:min(47vw,830px);max-width:100%;text-shadow:0 1px 10px #0d19347a}
.eyebrow{display:flex;gap:11px;align-items:center;font-size:clamp(17px,1.2vw,24px);font-weight:755;color:var(--paper)}
.eyebrow:before{content:'';width:8px;height:8px;background:var(--col);border-radius:100%;box-shadow:0 0 0 5px #fff3c413}
.eyebrow b{color:var(--col);letter-spacing:.04em;font-weight:840}
.eyebrow em{height:12px;width:1px;background:#fff6}
h1{width:max-content;max-width:100%;font-size:clamp(54px,min(6.75vw,10.4vh),134px);font-weight:940;line-height:1.07;letter-spacing:-.052em;white-space:nowrap;color:#fff9e9;margin:.2em 0 .31em -.03em;text-shadow:0 .055em #15163279,0 6px 19px #160e2850;transform:skew(-4deg)}
h1 b{color:var(--col);font-weight:inherit;display:block}
.episode h1 span{display:block}
.episode h1 span,.episode h1 b{animation:.36s both enter ease-out}
.episode h1 b{animation-delay:.035s}
.episode p{font-size:clamp(17px,min(1.38vw,2.4vh),25px);font-weight:590;max-width:min(36vw,32em);text-wrap:balance;line-height:1.56;letter-spacing:-.019em;animation:.32s .07s both enter ease-out}
.launch{margin-top:clamp(26px,4.2vh,46px);gap:clamp(16px,2vw,34px)}
.play{height:clamp(60px,5.14vw,84px);color:var(--ground);background:var(--gold);justify-content:space-between;text-shadow:none;font-size:clamp(19px,1.54vw,28px);font-weight:850;letter-spacing:-.04em;line-height:1;gap:1.9em;padding:0 0 0 1.35em;position:relative;border-radius:12px;box-shadow:0 5px 0 #e18f4a,0 14px 33px #0d10224d;transition:transform .18s,box-shadow .18s}
.play .ticket{display:grid;place-items:center;position:relative;height:100%;width:2.75em}
.play .ticket:before{content:'';position:absolute;left:0;top:14%;height:72%;border-left:2px dashed #6d4f2c69}
.ticket svg{width:1.55em;height:1.55em;transition:transform .18s;stroke-width:2.2}
.play:hover{transform:translateY(-3px);box-shadow:0 7px 0 #e18f4a,0 16px 40px #0d10224d;background:#ffd890}
.play:hover svg{transform:translateX(3px)}
.play:active{transform:translateY(3px);box-shadow:0 1px 0 #e18f4a}
.play span{white-space:nowrap}
.side{white-space:nowrap;min-height:48px;gap:7px;font-size:16px;font-weight:700;color:#fffdf3}
#dot{font-size:15px;gap:9px;color:var(--teal);font-weight:725;margin-top:18px}
#dot:before{content:"";width:11px;height:7px;border-left:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);margin-bottom:4px}
#storage{font-size:14px;margin-top:12px;color:#ffe0a0}
.launch{width:max-content;max-width:100%}
a.rushLink{color:#ffe1a0}
.menu{padding-bottom:max(clamp(22px,4.5vh,60px),env(safe-area-inset-bottom));padding-top:12px}
.navhead{gap:15px;margin-bottom:14px}
.navhead h2{font-weight:770;letter-spacing:-.02em;font-size:16px}
.navhead .rule{height:1px;background:#f7fbff40;flex:1}
.navhead small{font-size:14px;color:#d2dfeb;font-weight:585}
.navhead kbd{font:inherit;border-radius:4px;border:1px solid #99a7bbab;border-bottom-width:2px;padding:.03em .45em;margin-right:4px}
.rack{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;gap:clamp(10px,1.35vw,24px)}
.tab{color:#e2e9f3;display:flex;align-items:center;position:relative;width:100%;padding:clamp(12px,1.24vw,21px) clamp(12px,1.6vw,33px);gap:clamp(9px,1.2vw,23px);border-radius:15px;background:#21304a;box-shadow:inset 0 0 0 1px #a1c0ec23;text-align:left;transition:color .24s,background .24s,transform .22s}
.tab .seal{width:clamp(50px,4.9vw,90px);height:auto;flex:none;filter:drop-shadow(0 4px 6px #13203547)}
.tab .flag{font-style:normal;font-variant-numeric:tabular-nums;font-size:clamp(14px,1vw,18px);font-weight:725;display:block;color:#becbda;letter-spacing:.03em}
.tab strong{font-size:clamp(18px,1.54vw,30px);line-height:1.22;font-weight:810;display:block;letter-spacing:-.041em;margin-top:3px}
.tab .little{font-size:13px;font-weight:620;letter-spacing:-.03em;color:#c1cde2;margin-left:.7em}
.tab[aria-selected="true"]{background:#fffbef;color:#132844;box-shadow:inset 0 -4px 0 var(--col),0 7px 14px #07142335;transform:translateY(-4px)}
.tab[aria-selected="true"] .flag{color:#2a555c}
.tab[aria-selected="true"] .little{color:#546578}
.tab[aria-selected="false"]:hover{background:#324563;transform:translateY(-3px)}
.tab:active{transform:translateY(2px)}
.visited{position:absolute;right:12px;top:13px;color:#ffda78;filter:drop-shadow(0 1px 1px #1b233c88)}
.visited svg{fill:currentColor;width:18px;height:18px}
.mobile{display:none}
@keyframes enter{from{opacity:0;transform:translate(-.17em,.18em)}to{opacity:1;transform:translate(0,0)}}
dialog{color-scheme:light;background:var(--paper);color:var(--ink);margin:auto;padding:0;width:min(525px,calc(100vw - 30px));max-width:100%;max-height:calc(100dvh - 32px);overflow:auto;border:none;border-radius:22px;box-shadow:0 18px 80px #05132c75;overscroll-behavior:contain}
dialog::backdrop{background:#071226ac;backdrop-filter:blur(5px)}
dialog[open]{animation:enter .2s ease-out}
dialog :focus-visible{outline-color:#29776a}
.head{padding:24px 26px 17px;gap:14px}
.head>div>span{font-size:14px;color:#147165;font-weight:770;display:block;letter-spacing:.015em;margin-bottom:5px}
.head h2{font-size:27px;line-height:1.22;font-weight:865;letter-spacing:-.053em}
.close{width:43px;height:43px;flex:none;justify-content:center;background:#e5ece9;color:#213d47;border-radius:50%}
.close:hover{background:#dce6e3}
.inside{padding:4px 26px 24px;line-height:1.58}
.inside p+p{font-size:15px;margin-top:9px;color:#4c5d71}
.bar{gap:13px;padding:16px 26px 20px;border-top:1px solid #dedfd5}
.bar button{min-height:46px;padding:9px 18px;border-radius:11px;font-size:16px;line-height:1.3;font-weight:760}
.bar .fill{color:white;background:#14625e}
.bar .fill:hover{background:#10514e}
.bar .neutral{background:#e8ece9;color:#2c4d5a}
.bar .neutral:hover{background:#dde7e5}
.bar .danger{background:#934131}
.bar small{color:#4c6572;flex:1}
.bar .opt{gap:6px;white-space:nowrap}
.bar .single{margin-left:auto}
#log{width:min(750px,calc(100vw - 30px));scrollbar-width:thin}
#log .head,#log .bar{background:var(--paper);z-index:1;position:sticky}
#log .head{top:0;border-bottom:1px solid #ebe8d9}
#log .bar{bottom:0}
#log .inside{padding-top:16px}
#log-note{font-size:15px;color:#4b6373}
#log .inside .setting{font-size:14px;color:#526977;line-height:1.55;padding-top:11px;border-top:1px solid #dce3e2}
.unit{padding:20px 0}
.unit+.unit{border-top:1px solid #dce3e2}
.titleline{gap:10px;flex-wrap:wrap;justify-content:flex-start;margin-bottom:9px}
.titleline .num{font-weight:800;color:#15665e}
.titleline h3{font-size:21px;letter-spacing:-.04em;line-height:1.2}
.titleline .record{font-size:14px;color:#425f66;font-weight:610;margin-left:auto}
.earned>div{display:flex;align-items:center;gap:9px;line-height:1.8}
.earned b{font-size:14px;color:#476273;font-weight:680}
.bars{display:flex;gap:3px}
.bars i{width:16px;height:5px;border-radius:10px;background:#d4ddd9}
.bars .full{background:#188678}
.earned small{color:#366257;font-size:13px;font-weight:720}
.unit .q{font-size:16px;font-weight:615;display:block;margin:10px 0 6px}
.unit input{width:100%;font-size:16px;line-height:1.5;border:1.4px solid #c9d1c9;background:#fff;border-radius:8px;padding:10px 13px}
.printed{display:none}
@media(max-width:1110px){
 .brand .title{font-size:16px}
 .brand{gap:15px}
 .brand .title{padding-left:15px}
 .tab .little{display:none}
 .tab{padding:13px 10px;gap:9px;justify-content:center;border-radius:13px}
 .mast nav{gap:20px}
 .play{gap:1em}
 .episode p{max-width:40vw}
}
@media(min-width:741px) and (max-width:910px){
 :root{--edge:4vw}
 .tool{font-size:15px}
 .logo{font-size:22px}.logo svg{width:35px}
 #active-mode{font-size:12px}
 .brand .title{display:none}
 .tab .seal{width:44px}
 .tab strong{font-size:17px}
 .play{font-size:17px;height:54px}
 .side{font-size:15px}
 .launch{gap:14px}
 h1{font-size:min(6.65vw,8.4vh)}
 .copy{max-width:50vw}
 .episode p{max-width:44vw;font-size:17px}
}
@media(min-width:741px) and (min-aspect-ratio:19/9){
 .scene{inset:-6px -6px 2%}
 .scene img{object-position:var(--pic-x) 33%}
}
@media(min-width:741px) and (max-aspect-ratio:6/5){
 .scene{inset:-4px -4px 24%}
 .scene img{object-position:44% 29%}
 #app:after{background:linear-gradient(#0d152df0,transparent 20%),linear-gradient(0deg,var(--ground) 0% 26%,transparent 58%)}
 #app:before{background:linear-gradient(90deg,var(--night),color-mix(in srgb,var(--night) 78%,transparent) 28%,transparent 69%)}
 .copy{max-width:49vw}
 h1{font-size:6.4vw}
 #poster{padding-top:17vh}
}
@media(orientation:portrait), (max-width:499px){
 :root{--edge:clamp(16px,5.6vw,36px)}
 .mast{padding-block:max(12px,env(safe-area-inset-top)) 4px;gap:6px}
 .mast nav{gap:15px}.mast{background:linear-gradient(#0d18384d,#0d183843 67%,transparent)}
 .brand{gap:8px}
 .logo{font-size:20px;gap:6px}.logo svg{width:31px;height:30px}
 .brand .title,.mast .tool .ico,.desktop{display:none}
 .tool{font-size:14px;gap:0;font-weight:720}
 .scene{inset:-5px -5px auto;height:max(285px,52dvh)}
 .scene img{object-position:var(--pic-x) 15%}
 html[data-ep='07'] .scene img.chosen{object-position:81% 15%}
 html[data-ep='10'] .scene{height:min(max(258px,51dvh),101vw)}
 html[data-ep='10'] .scene img.chosen{object-position:92% 12%}
 html[data-ep='10'] #app:after{background:linear-gradient(to top,var(--ground) 0% calc(100% - min(max(255px,51dvh),100vw)),rgba(12,25,44,.66) calc(100% - min(max(205px,39dvh),79vw)),transparent calc(100% - min(max(166px,30dvh),67vw)))}
 #app:before{background:linear-gradient(180deg,#0b1434ef,rgba(12,19,40,.38) 6%,transparent 17%)}
 #app:after{background:linear-gradient(0deg,var(--ground) 0% calc(100% - max(282px,51dvh)),rgba(12,25,44,.96) calc(100% - max(261px,47dvh)),rgba(12,25,44,.48) calc(100% - max(220px,39dvh)),transparent calc(100% - max(130px,26dvh)))}
 #poster{align-items:flex-end;padding-block:calc(max(235px,41dvh) - 56px) clamp(12px,1.8dvh,32px)}
 .copy{max-width:none;width:100%}
 .eyebrow{font-size:15px;gap:9px}
 .eyebrow:before{width:6px;height:6px}
 h1{font-size:clamp(43px,min(11.9vw,6.4dvh),65px);line-height:1.05;margin:.18em 0 .25em -.03em}
 .episode p{font-size:clamp(15px,3.9vw,18px);max-width:32em;line-height:1.45;min-height:2.7em;text-wrap:balance}
 .launch{gap:clamp(12px,5vw,24px);margin-top:clamp(14px,2.35dvh,22px)}
 .play{font-size:18px;line-height:1;height:54px;gap:1em}
 .side{font-size:15px;gap:6px}
 .navhead{margin-bottom:12px}
 .navhead h2{font-size:14px}
 .navhead small{font-size:13px}
 #dot{font-size:13px;margin-top:13px}
 .rack{gap:7px}
 .menu{padding-top:12px;padding-bottom:max(18px,env(safe-area-inset-bottom))}
 .tab{padding:6px 2px 10px;gap:0;flex-direction:column;border-radius:12px;text-align:center}
 .tab .flag{font-size:12px;line-height:1;font-weight:770;position:absolute;left:7px;top:7px}
 .tab .seal{width:clamp(42px,12.7vw,65px);margin-top:8px}
 .tab strong{font-size:clamp(13px,3.5vw,18px);margin-top:0;font-weight:760}
 .mobile{display:inline}
 .tab .long{display:none}
 .visited{right:7px;top:7px}
 .visited svg{width:14px;height:14px}
 #active-mode{display:none}
 :root[data-mode="lesson"] .logo:after,:root[data-mode="guest"] .logo:after{display:block;font-weight:680;font-size:12px;letter-spacing:-.03em;line-height:1.2;color:#ffe091}
 :root[data-mode="lesson"] .logo:after{content:'수업'}
 :root[data-mode="guest"] .logo:after{content:'일회 체험'}
}
@media(orientation:portrait) and (min-width:650px){
 .logo{font-size:24px}
 .logo svg{width:36px}
 .mast .title,.mast .tool .ico{display:inline-flex}
 .mast nav{gap:22px}
 .mast{padding-top:21px}
 .tool{font-size:16px}
 .brand{gap:16px}
 .copy{width:100%}
 .eyebrow{font-size:18px}
 .episode p{font-size:19px;min-height:0}
 .play{height:64px;padding-inline-start:25px;font-size:21px;gap:24px}
 .side{font-size:18px}
 .scene{height:56dvh}
 html[data-ep='10'] .scene{height:56dvh}
 #app:after,html[data-ep='10'] #app:after{background:linear-gradient(0deg,var(--ground) 0% 45%,rgba(12,25,44,.35) 56%,transparent 68%)}
 #poster{padding-top:calc(43dvh - 60px);align-items:center}
 .menu{padding-bottom:3.8vh}
 .navhead h2,.navhead small{font-size:16px}
 .tab{padding:9px 0 14px}.tab .flag{font-size:15px;left:11px;top:9px}.tab strong{font-size:18px}
 .tab .seal{width:58px;margin-top:4px}
}
@media(orientation:portrait) and (max-height:716px){
 .navhead{display:none}
 .menu{padding-block:7px max(14px,env(safe-area-inset-bottom))}
 #poster{padding-block:calc(max(208px,38dvh) - 61px) 13px}
 .episode p{min-height:0;font-size:15px}
 .launch{margin-top:15px}
 #dot{margin-top:12px;font-size:13px}
}
@media(orientation:portrait) and (max-height:615px){
 .mast{padding-top:5px}
 .scene{height:48dvh}
 html[data-ep='10'] .scene{height:48dvh}
 #app:after,html[data-ep='10'] #app:after{background:linear-gradient(0deg,var(--ground) 0% 52.5%,rgba(12,25,44,.65) 63%,transparent 77%)}
 #poster{padding-block:calc(35dvh - 56px) 10px}
 .launch{margin-top:9px}
 h1{font-size:38px}.episode p{font-size:14px}
 .tab{padding-block:6px 8px}
 #dot{margin-top:8px}
}
@media(max-width:375px){
 .mast nav{gap:10px}.tool{font-size:13px}
 .logo{font-size:18px}.logo svg{width:27px;height:25px}
 #once{font-size:14px}
 .launch{gap:12px}
 .play{font-size:16px;padding-left:1.05em;height:49px}
 #active-mode{display:none}
 .eyebrow{font-size:14px}
 .tab{border-radius:10px}
 .tab .seal{width:40px}
 .tab strong{font-size:12px}
}
@media(min-width:500px) and (orientation:landscape) and (max-height:605px){
 :root{--edge:4.4vw}
 .mast{padding-block:5px 3px}
 .brand .title{display:none}
 .logo{font-size:19px}
 .logo svg{width:28px}
 .tool{font-size:14px}
 .tool svg{display:none}
 #poster{padding-block:12px}
 .copy{width:49vw;max-width:49vw}
 .episode p{font-size:15px;max-width:45vw;line-height:1.33}
 h1{font-size:clamp(34px,min(6vw,9vh),57px);line-height:1.05;margin:.15em 0 .22em}
 .eyebrow{font-size:13px}
 .launch{margin-top:11px;gap:13px}
 .play{font-size:16px;gap:1em;height:45px;padding-left:19px}
 .side{font-size:14px}
 #dot{font-size:13px;margin-top:9px}
 .navhead{display:none}
 .menu{padding-block:8px max(11px,env(safe-area-inset-bottom))}
 .tab{padding:8px 6px}
 .tab .flag{font-size:12px}
 .tab strong{font-size:15px}
 .tab .seal{width:40px}
 .tab .little{display:none}
 .scene{inset:-6px -6px 0}
}
@media(orientation:landscape) and (max-height:385px){
 .mast{padding-block:0}.mast .tool{min-height:42px}
 .mast nav{gap:14px}.tool{font-size:13px}
 #poster{padding-block:5px}
 #dot{position:absolute;right:var(--inset-right);bottom:11px;background:#0c1b34e8;padding:6px 10px;border-radius:8px;font-size:13px}
 .menu{padding-block:6px 10px}
 .tab{padding:6px 5px}.tab strong{font-size:14px}.tab .seal{width:37px}.visited{right:5px;top:4px}
 .visited .ico{width:14px;height:14px}
 .episode p{font-size:14px}
 .play{font-size:15px;height:42px;gap:.85em}
 .launch{margin-top:8px}
}
@media(orientation:portrait) and (max-height:835px){
 .navhead{display:none}
 .menu{padding-top:7px}
 .episode p{min-height:0}
 #poster{padding-top:calc(38dvh - 59px);padding-bottom:10px}
 .eyebrow{text-shadow:0 1px 7px #08162d}
 .scene img{mask-image:linear-gradient(180deg,#000 52%,#0009 74%,transparent 96%)}
 .mast .tool:focus-visible{outline-offset:0}
}
@media(orientation:portrait) and (max-height:620px){
 #poster{padding-top:calc(35dvh - 56px)}
}
@media(orientation:portrait) and (min-width:630px) and (max-height:940px){
 .mast .title{display:none}
 .mast{padding-top:max(12px,env(safe-area-inset-top))}
 .navhead{display:none}
 .tab{padding:6px 3px 9px}
 .menu{padding-bottom:max(18px,env(safe-area-inset-bottom))}
 .tab .seal{width:51px}
 .tab strong{font-size:16px}
 .launch{margin-top:16px}
 #poster{padding-block:calc(39dvh - 61px) 13px}
 .scene{height:51dvh}
 html[data-ep='10'] .scene{height:51dvh}
 #app:after,html[data-ep='10'] #app:after{background:linear-gradient(0deg,var(--ground) 0% 50%,rgba(12,25,44,.65) 61%,transparent 74%)}
}
@media(max-width:600px){
 .head{padding:20px 17px 13px}.inside{padding:0 17px 17px}
 .head h2{font-size:23px}.head>div>span{font-size:13px}
 .bar{padding:14px 17px;gap:8px;flex-wrap:wrap}
 .bar button{font-size:15px;padding:10px 14px}
 .unit .q,.unit input{font-size:15px}
 .titleline{gap:7px}.titleline h3{font-size:18px}.titleline .record{font-size:12px}
 .earned>div{display:flex;gap:6px;flex-wrap:wrap}.earned b{font-size:13px}.bars i{width:12px}
 #log .head{position:relative}
}
@media(prefers-reduced-motion:reduce){
 *,*:before,*:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
 .scene{transform:none!important}
}
@page{size:A4 portrait;margin:12mm}
@media(max-width:1040px){
 .launch .side{gap:5px;font-size:14px}
 .launch{gap:clamp(11px,1.6vw,17px)}
 .launch .side .ico{width:17px}
}
@media(max-width:870px){
 .launch .side .ico{display:none}
 .launch .side{font-size:14px}
 .launch{gap:14px}
}
@media(max-width:405px){
 .launch .side{font-size:13px}
 .launch{gap:12px}
 .launch .play{padding-left:13px;gap:12px;font-size:16px}
 .launch .ticket{width:36px}
}
@media(max-width:350px){
 .launch .side{font-size:12px}
 .launch{gap:10px}
 .launch .play{padding-left:11px;gap:8px;font-size:15px}
 .launch .ticket{width:32px}
}
/* 도전과 일회 체험의 터치 영역을 분리한다. */
.launch .side{min-height:46px;justify-content:center;border-radius:12px;padding-inline:13px;box-shadow:inset 0 0 0 1px #d5e5fa4a;background:#18294183}
.launch .rushLink{background:#68451347;box-shadow:inset 0 0 0 1px #fabc565c}
.launch .side:is(:hover,:focus-visible){background:#ffffff24;color:#fff9e8}
.launch{gap:12px}
@media(max-width:1040px){
 .launch{gap:9px}
 .launch .side{padding-inline:9px}
}
@media(max-width:880px){
 .launch .side{min-height:43px}
}
@media(max-width:405px){
 .launch{gap:7px}
 .launch .side{padding-inline:8px}
}
@media(max-width:360px),(max-height:435px) and (max-width:700px){
 .launch .side{font-size:12.5px;padding-inline:6px;min-height:42px}
 .launch{gap:6px}
}
[data-session-warning]{font-size:15px;font-weight:640;color:#993d29}
#class-start .bar{flex-wrap:wrap;gap:8px}
#class-start:has([data-session-warning]:not([hidden])) .inside>p{display:none}
#class-start .bar button:disabled{opacity:.48;cursor:default}
.showReel{color:var(--paper);font-size:14px;font-weight:710;display:inline-flex;align-items:center;gap:7px;line-height:1;min-height:32px;white-space:nowrap}
.showReel .ico{color:var(--col);height:20px;width:20px}
#reel{width:min(1080px,95vw);color:var(--paper);background:#101c30}
#reel .head{padding:14px 22px}
#reel .head h2{font-size:21px}
#reel .head>div>span{color:#ffdf9c}
#reel video{width:100%;display:block;aspect-ratio:16/9;max-height:calc(100dvh - 165px);background:#080d15}
#reel .morePlay{font-size:14px;color:var(--paper);padding:15px 23px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
#reel .morePlay a{color:var(--gold);font-weight:725}
.materials{margin-top:14px;display:flex;flex-wrap:wrap;gap:9px 15px;color:#115d57}
.materials>*{font-size:14px;letter-spacing:-.015em;font-weight:750;padding:5px 0;display:inline-flex;align-items:center;gap:5px;color:inherit}
.materials .ico{width:17px;height:17px}
@media(max-width:990px){.navhead .desktop,.navhead small.mobile{display:none}.showReel{font-size:13px;min-height:24px}}
@media print{
 .materials{display:none!important}
 :root,body{color-scheme:light;color:#122335;background:white}
 #app,dialog:not(#log),#log .bar,#log-note,#log .close,.unit input,html[data-mode="guest"] #log{display:none!important}
 dialog#log{position:static!important;inset:auto!important;display:block!important;background:white!important;overflow:visible!important;max-height:none!important;height:auto!important;max-width:100%!important;width:100%!important;margin:0!important;border-radius:0!important;box-shadow:none!important;color:#122335!important;padding:0!important}
 dialog::backdrop{display:none}
 #log .head{position:static;background:white;padding:3mm 0 5mm;border-bottom:2px solid #26324f}
 #log .inside{padding:0}
 .unit{padding:5mm 0;break-inside:avoid}
 .titleline{margin-bottom:4px}
 .titleline h3{font-size:18px}
 .earned>div,.earned b,.earned small,.record{font-size:13px;line-height:1.4}
 .unit .q{font-size:15px;margin:5px 0}
 .printed{display:block;min-height:14mm;overflow-wrap:anywhere;border-bottom:1px solid #9cafbc;font-size:16px}
 .bars{print-color-adjust:exact;-webkit-print-color-adjust:exact}
}
`

const head=(id,heading,label,tag='')=>`<header class="head"><div><span${tag?' id="'+tag+'"':''}>${label}</span><h2 id="${id}">${heading}</h2></div><button type="button" data-close class="close" aria-label="닫기" autofocus>${icon('cross')}</button></header>`
const open=e=>`<div class="eyebrow"><b>${Number(e.id)}편</b><em></em>${e.actors.length===1?'김진우 · '+e.actors[0].job:'민재 · 서윤 · 진우 중 한 명 선택'}</div>`
const chapter=(e,k)=>`<div class="episode" ${k?'hidden':''}>
${open(e)}<h1><span>${e.main}</span> <b>${e.second}</b></h1>
<p>${e.action}</p></div>`
const entry=(e,k)=>`<button type="button" class="tab" id="tab${e.id}" role="tab" aria-controls="poster" aria-selected="${k===0}" tabindex="${k?-1:0}">
${badge(k)}<span class="name"><span class="flag">${e.id}<span class="little">${e.role}</span></span><strong>${e.id==='10'?'<span class="long">버거 전문점</span><span class="mobile">버거점</span>':e.label}</strong></span><span class="visited" hidden>${icon('star')}</span></button>`
export function renderHub(covers){
  const screens=list.map((e,k)=>`<img src="${covers[k]}" width="1600" height="900" style="--pic-x:${e.pos}%" class="${k?'':'chosen'}" alt="${e.art}" aria-hidden="${k!==0}" draggable="false">`).join('\n')
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0c192c">
<title>진우의 여름과 100번 주문 · 테크권 직업 체험 7~10편</title>
<meta name="description" content="영화관, 테마파크, 여름 축제와 버거 전문점. 세 주인공과 함께하는 테크권의 3D 직업 체험 게임 7~10편입니다.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(logo.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))}">
<script>const summerEntry=(${shelfEntry.toString()})(${JSON.stringify(list.map(e=>e.id))})</script>
<style>${style}</style>
<!--${license}-->
</head>
<body>
<div id="app">
<div class="scene" id="scene">${screens}</div>
<header class="frame mast">
<div class="brand"><span class="logo">${logo}테크권</span><span class="title">진우의 여름과 100번 주문</span><span id="active-mode" hidden></span></div>
<nav aria-label="모음 메뉴">
<a class="tool series" id="previous" hidden>${icon('leave')}전체 10편</a>
<button class="tool" type="button" id="menu-log" aria-haspopup="dialog">${icon('book')}체험 수첩</button>
<button class="tool light" type="button" id="start-mode" aria-haspopup="dialog">${icon('cap')}<span id="mode-label">수업 모드</span></button>
<button class="tool light" type="button" id="go-normal" hidden>${icon('leave')}일반 모드</button>
</nav></header>
<main class="frame" id="poster" role="tabpanel" aria-labelledby="tab07">
<div class="copy">
${list.map(chapter).join('\n')}
<div class="launch">
<a id="start" class="play" href="games/07.html"><span id="start-text">게임 시작</span><span class="ticket">${icon('next')}</span></a>
<a id="rush" href="games/07.html#rush" class="side rushLink" title="개인 최고 점수에 도전해요">${icon('time')}60초 도전</a>
<a id="once" href="games/07.html?guest=1" class="side" title="진도를 남기지 않고 한 번 체험해요">${icon('trial')}일회 체험</a>
</div><div id="dot" hidden></div><p role="status" id="storage" hidden></p>
</div>
<span id="now" class="sr" aria-live="polite"></span>
</main>
<nav class="frame menu" aria-label="7~10편 게임 선택">
<div class="navhead"><h2>일터 고르기</h2><button class="showReel" type="button" data-reel aria-haspopup="dialog">${icon('play')} 48초 미리보기</button><div class="rule"></div><small class="desktop"><kbd>←</kbd><kbd>→</kbd> 작품 이동</small><small class="mobile">7~10편</small></div>
<div class="rack" role="tablist" aria-label="일터 선택">${list.map(entry).join('\n')}</div>
</nav>
</div>
<dialog id="reel" aria-labelledby="preview-title">
${head('preview-title','네 일터 미리보기','실제 게임 플레이　·　48초')}
<video id="playback" preload="none" controls playsinline aria-label="검표, 둥글북 공연, 축제 진행과 버거 조립을 보여 주는 영상"></video>
<div class="morePlay"><span>검표와 팝콘　·　둥글북 공연　·　무대 안내　·　버거 조립</span><a data-resource href="release/summer-preview.mp4" download="테크권-직업체험-7~10편.mp4">영상 저장</a></div>
</dialog>
<dialog id="log" aria-labelledby="log-title">
${head('log-title','내 체험 수첩','진우의 여름과 100번 주문','summary')}
<div class="inside"><p id="log-note">이 브라우저에 저장돼요. 공용 컴퓨터에서는 수업 모드를 이용하세요.</p>
<nav class="materials" aria-label="게임 자료">
<button type="button" data-reel>${icon('play')}48초 영상</button>
<a data-resource href="output/pdf/summer-class.html" target="_blank" rel="noopener">${icon('book')}수업 자료</a>
<a data-resource href="output/pdf/summer-class.pdf" download="테크권-직업체험-수업자료.pdf">${icon('print')}<span>PDF 저장</span></a>
</nav><div id="log-items"></div><p class="setting">등장인물은 모두 만 20세 이상입니다. 근무 조건과 급여는 게임을 위해 만든 설정입니다.</p></div>
<footer class="bar"><small id="memo" role="status"></small><button id="print" type="button" class="opt fill">${icon('print')}수첩 인쇄</button></footer>
</dialog>
<template id="unit"><section class="unit">
<div class="titleline"><span class="num"></span><h3></h3><span class="record"></span></div>
<div class="earned"></div>
<label><span class="q"></span><input type="text" maxlength="80" autocomplete="off" placeholder="한 줄로 남기기 · 선택 80자"></label>
<div class="printed"></div></section>
</template>
<dialog id="class-start" aria-labelledby="class-title">
${head('class-title','수업 모드로 시작할까요?','공용 컴퓨터에서 함께할 때')}
<div class="inside"><p>게임과 수첩을 이 탭에만 보관해요. 같은 탭에서 일터를 옮기며 오늘 한 일을 기록해 보세요.</p>
<p>다음 사람에게 넘기기 전 수첩을 인쇄하고 화면 위의 ‘수업 마치기’를 눌러 기록을 지워 주세요.</p><div class="materials"><a data-resource href="output/pdf/summer-class.html" target="_blank" rel="noopener">활동지와 교사용 해설 보기 ↗</a></div></div>
<div class="inside" data-session-warning hidden role="status"></div>
<footer class="bar"><button class="neutral" data-close>돌아가기</button><button class="opt fill" id="begin">수업 시작${icon('next')}</button></footer></dialog>
<dialog id="class-end" aria-labelledby="end-title">
${head('end-title','수업을 마칠까요?','수업 모드')}
<div class="inside"><p id="confirm-msg"></p><p>지운 기록은 복원할 수 없어요. 남길 내용이 있으면 먼저 수첩을 인쇄해 두세요.</p><p id="clear-feedback" role="status"></p></div>
<footer class="bar"><button class="neutral" id="check">수첩 보기</button><button class="fill danger" id="done">지우고 마치기</button></footer>
</dialog>
<dialog id="finished" aria-labelledby="finish-title">
${head('finish-title','수업 기록을 지웠어요.','수업 마무리')}
<div class="inside"><p>다음 사람이 이 탭에서 새로 시작할 수 있어요.</p></div>
<footer class="bar"><button id="normal" class="neutral">일반 모드로</button><button class="fill" data-close>다음 수업 시작</button></footer>
</dialog>
<script>${read('lesson-start.js').toString('utf8')}</script>
<script>if(summerEntry)(${openShelf.toString()})(${JSON.stringify(list).replaceAll('<','\\u003c')},summerEntry)</script>
</body>
</html>
`
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const covers=list.map(e=>data('covers/'+e.id+'.jpg','image/jpeg'))
  const html=renderHub(covers)
  assert.equal((html.match(/id="tab\d+" role="tab"/g)||[]).length,4)
  writeFileSync(join(root,'summer.html'),html)
  console.log('진우의 여름과 100번 주문 · 작품 '+list.length+'편 · '+Buffer.byteLength(html)+'바이트')
}
