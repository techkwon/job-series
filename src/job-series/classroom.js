// 학생이 고른 일터와 학교급은 수업을 끝낼 때 이 탭의 게임 기록과 함께 지운다.
function classroom({games,lesson,homeGame,params,heroChoice,openJournal}){
  const el=id=>document.getElementById(id)
  const modal=/** @type {HTMLDialogElement} */ (el('lesson-intro'))
  const start=/** @type {HTMLButtonElement} */ (el('lesson-start')),resume=el('lesson-resume')
  const levels=JSON.parse(el('periods').textContent)
  const levelFor=v=>levels.find(l=>l.id===v)
  const gameFor=v=>games.find(g=>g.id===v)
  const key='techkwon.class.1.portal.choice'
  const done=location.hash==='#lesson-done'
  let prior
  try{prior=JSON.parse(sessionStorage.getItem(key))}catch{}
  const saved=gameFor(prior?.id)
  const requested=gameFor(params.get('launch'))||gameFor(params.get('ep'))
  let level=levelFor(params.get('level'))||levelFor(prior?.level)||levels[0]
  let active=homeGame||requested||saved||heroChoice()
  let draft=active,grade=level
  // 교사의 연속 수업과 창체 설정은 수업을 시작한 그 과목과 편에서만 쓴다.
  let creative=(params.get('mode')??prior?.mode)==='creative'
  let part=Number(params.get('lesson')??(prior?.id===active.id&&prior?.level===level.id?prior.part:0))
  const unit=(l,g)=>l.units[Number(g.id)-1]
  const label=l=>l.name+' '+l.total+'분'
  const extra=()=>unit(level,active).lessons[part-1]
  const options=()=>(creative?'&mode=creative':'')+(extra()?'&lesson='+part:'')
  const picture=g=>g.article.querySelector('.art img').src
  const title=g=>g.id+'편 · '+g.place
  const hasMaterials=!!el('school-link')?.getAttribute('href')
  const period=(l,g)=>label(l)+'　·　'+title(g)+'　·　게임 '+unit(l,g).minutes+'분'
  const selected=(button,value)=>button.setAttribute('aria-pressed',String(value))
  const text=(key,s)=>{el(key).textContent=s}
  const href=(g,l)=>{
    const url=new URL(location.href)
    url.search='?class=1'
    url.searchParams.set('level',l.id)
    url.searchParams.set('ep',g.id)
    if(g===active&&l===level){
      if(creative)url.searchParams.set('mode','creative')
      if(extra())url.searchParams.set('lesson',String(part))
    }
    url.hash='series'
    return url.href
  }
  function progress(){
    const stamp=document.querySelector('[data-stamp="'+Number(active.id)+'"]')
    const earned=stamp?.classList.contains('posted')
    const recorded=active.note.value.trim()!==''
    const step=recorded?'lesson-card':earned||active.tried.checked?'lesson-note':'lesson-play'
    for(const button of el('lesson-panel').querySelectorAll('.class-flow>*')){
      if(button.id===step)button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
    }
    text('lesson-help',recorded?'한 줄이 수첩에 남았어요. 활동 카드를 저장한 뒤 수업을 마치세요.':
      earned?'첫 근무 엽서가 도착했어요. 기억에 남은 선택을 한 줄로 써 보세요.':
      '게임을 마치면 ‘모음으로’를 눌러 이 탭으로 돌아오세요. 수업을 마치기 전에 활동 카드를 저장하세요.')
  }
  function showPlan(){
    const task=unit(level,active),follow=extra()
    el('lesson-cover').setAttribute('src',picture(active))
    text('lesson-title',active.title)
    text('lesson-period',label(level)+'　·　'+title(active)+(follow?'　·　'+part+'차시':'')+(creative?'　·　창체':''))
    text('lesson-question',follow?.action||(creative?task.creative:task.question))
    text('lesson-stop',follow?'이번 시간　'+follow.title:'오늘의 목표　'+task.stop)
    text('lesson-minutes',(follow?.minutes||task.minutes)+'분')
    el('lesson-play').setAttribute('href',active.play.getAttribute('href'))
    el('lesson-play').setAttribute('aria-label',title(active)+' 게임 시작 '+(follow?.minutes||task.minutes)+'분')
    if(hasMaterials){
      el('lesson-sheet').hidden=el('lesson-teacher').hidden=false
      el('lesson-sheet').setAttribute('href','lessons/files/'+level.id+'/'+active.id+'/student.pdf')
      const school='lessons/index.html?level='+level.id+options()+'#ep'+active.id
      for(const link of [el('school-link'),el('lesson-teacher')]){
        link.setAttribute('href',school)
        link.setAttribute('target','_blank')
        link.setAttribute('rel','noopener')
      }
      for(const link of document.querySelectorAll('a[href^="games/guide.html"]')){
        link.setAttribute('href','games/guide.html?level='+level.id+'#ep'+active.id)
      }
    }else el('lesson-sheet').parentElement.hidden=true
    games.forEach(g=>g.article.classList.toggle('in-class',active===g))
    progress()
  }
  function choose(game){
    if(game!==active)part=0
    active=game
    if(!lesson)return
    try{sessionStorage.setItem(key,JSON.stringify({id:active.id,level:level.id,mode:creative?'creative':'subject',part}))}catch{}
    if(!params.has('launch'))try{history.replaceState(null,'',href(active,level))}catch{}
    el('lesson-done').hidden=true
    showPlan()
  }
  function preview(){
    Array.from(el('lesson-level').children).forEach((b,i)=>selected(b,levels[i]===grade))
    Array.from(el('lesson-choice').children).forEach((b,i)=>selected(b,games[i]===draft))
    text('lesson-info',period(grade,draft))
    text('lesson-task',unit(grade,draft).question)
  }
  for(const l of levels){
    const b=document.createElement('button')
    b.type='button'
    b.dataset.level=l.id
    b.textContent=label(l)
    b.onclick=()=>{grade=l;preview()}
    el('lesson-level').append(b)
  }
  for(const g of games){
    const b=document.createElement('button'),photo=new Image()
    const no=document.createElement('b'),place=document.createElement('span')
    b.type='button'
    b.dataset.episode=g.id
    b.setAttribute('aria-label',title(g)+' '+g.title)
    photo.alt='';photo.src=picture(g)
    no.textContent=g.id;place.textContent=g.place
    b.append(photo,no,place)
    b.onclick=()=>{draft=g;preview()}
    el('lesson-choice').append(b)
  }
  const prepare=lesson?null:lessonEntry(start,modal,()=>location.assign(href(draft,grade)))
  function open(){
    draft=lesson?active:requested||heroChoice()
    grade=level
    preview()
    if(lesson){
      modal.showModal()
    }else{
      prepare()
      const fresh=modal.querySelector('[data-session-warning]').hasAttribute('hidden')
      resume.hidden=fresh||start.disabled
      if(!resume.hidden)resume.setAttribute('href',saved?href(saved,levelFor(prior?.level)||level):'?class=1#series')
    }
    modal.querySelector('.sheet-body').scrollTop=0
  }
  el('student-link').onclick=open
  if(lesson){
    el('student-link').querySelector('strong').textContent='수업 바꾸기'
    el('lesson-note').onclick=()=>openJournal(active)
    el('lesson-switch').onclick=open
    el('journal').addEventListener('close',progress)
    text('lesson-head','이번에는 어디서 일할까요?')
    text('lesson-privacy','일터나 학교급을 바꿔도 이 탭의 근무 기록과 수첩은 그대로 남아요.')
    text('lesson-start','선택한 수업으로')
    start.onclick=()=>{
      if(level!==grade)part=0
      level=grade
      choose(draft)
      modal.close()
      if(el('all-tab')?.getAttribute('aria-selected')==='false')el('all-tab').click()
      el('lesson-panel').scrollIntoView({block:'start'})
    }
    if(!done&&requested)choose(active)
    else showPlan()
    if(!done&&!params.has('launch')&&!['#notes','#ranking','#post-office'].includes(location.hash)){
      // 브라우저가 #episode-XX로 한 번 더 스크롤하기 전에 수업의 복귀 지점을 확정한다.
      try{history.replaceState(null,'',href(active,level))}catch{
        try{history.replaceState(null,'','#series')}catch{}
      }
      const focusPlan=()=>el('series').scrollIntoView({block:'start',behavior:'instant'})
      window.addEventListener('load',()=>requestAnimationFrame(focusPlan),{once:true})
      requestAnimationFrame(focusPlan)
    }
  }
  return {choose,open}
}
