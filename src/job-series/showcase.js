// 첫 화면, 작은 표지와 빠른 선택창은 아래의 같은 작품 목록을 사용한다.
function showJobs(games,first,lesson,showAll){
  const id=s=>document.getElementById(s)
  const hero=document.querySelector('.hero')
  const strip=id('hero-thumbs'),link=id('hero-game'),toggle=id('hero-toggle')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const layers=/** @type {HTMLImageElement[]} */ ([...hero.querySelectorAll('.showcase img')])
  const faces=[76,74,75,75,72,72,69,68,69,64]
  let pos=0,top=0,timer,visible=true,paused=motion.matches,swipe
  let buttons=[]
  const image=g=>g.article.querySelector('.art img')
  const label=g=>Number(g.id)+'편 '+g.place+' · '+g.who+' · '+g.title
  const cancel=()=>clearTimeout(timer)
  function schedule(){
    cancel()
    if(paused||document.hidden||!visible||document.querySelector('dialog[open]'))return
    timer=setTimeout(()=>{
      // 학생이 지금 누르려는 시작 버튼의 목적지를 바꾸지 않는다.
      if(link.matches(':hover, :focus-visible')||document.querySelector('dialog[open]'))schedule()
      else change(pos+1)
    },6000)
  }
  function setPause(value){
    paused=value
    toggle.dataset.paused=String(value)
    toggle.setAttribute('aria-label',value?'자동 넘김 시작':'자동 넘김 멈추기')
    id('hero-story').setAttribute('aria-live',value?'polite':'off')
    schedule()
  }
  function change(index,manual=false){
    if(manual)setPause(true)
    pos=(index+games.length)%games.length
    const game=games[pos],cover=image(game)
    if(layers[top].src!==cover.src){
      top=1-top
      layers[top].src=cover.src
      layers[top].dataset.episode=game.id
      layers[top].style.setProperty('--subject',faces[Number(game.id)-1]+'%')
      layers.forEach((img,i)=>img.classList.toggle('showing',i===top))
    }
    id('hero-role').textContent=game.who+' · '+game.place
    id('hero-number').textContent=String(pos+1).padStart(2,'0')
    id('hero-title').textContent=game.title
    id('hero-line').textContent=game.article.querySelector('p').textContent
    link.setAttribute('href',game.play.getAttribute('href'))
    link.setAttribute('aria-label',label(game)+' 게임 시작')
    buttons.forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(i===pos))
      el.tabIndex=i===pos?0:-1
    })
    const active=buttons[pos]
    if(strip.scrollWidth>strip.clientWidth){
      const offset=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
      strip.scrollTo({left:offset,behavior:manual&&!motion.matches?'smooth':'instant'})
    }
    schedule()
  }
  buttons=games.map((g,i)=>{
    const button=document.createElement('button'),photo=new Image()
    const tag=document.createElement('b'),place=document.createElement('span')
    button.type='button'
    button.setAttribute('aria-label',label(g)+' 표지 보기')
    button.dataset.episode=g.id
    photo.alt='';photo.src=image(g).src
    tag.textContent=g.id;place.textContent=g.place
    button.append(photo,tag,place)
    button.onclick=()=>change(i,true)
    strip.append(button)
    return button
  })
  id('hero-total').textContent=String(games.length).padStart(2,'0')
  id('hero-next').onclick=()=>change(pos+1,true)
  id('hero-prev').onclick=()=>change(pos-1,true)
  toggle.onclick=()=>setPause(!paused)
  strip.onkeydown=e=>{
    const i={ArrowRight:pos+1,ArrowLeft:pos-1,Home:0,End:games.length-1}[e.key]
    if(i===undefined)return
    e.preventDefault()
    change(i,true)
    buttons[pos].focus({preventScroll:true})
  }
  const stage=/** @type {HTMLElement} */ (hero.querySelector('.hero-stage'))
  stage.addEventListener('touchstart',e=>{
    swipe=e.touches.length===1&&e.target instanceof Element&&!e.target.closest('a,button')?e.touches[0]:null
    if(swipe)cancel()
  },{passive:true})
  stage.addEventListener('touchend',e=>{
    if(!swipe)return
    const dx=e.changedTouches[0].clientX-swipe.clientX
    const dy=e.changedTouches[0].clientY-swipe.clientY
    swipe=null
    if(Math.abs(dx)>46&&Math.abs(dx)>1.5*Math.abs(dy))change(pos+(dx<0?1:-1),true)
    else schedule()
  },{passive:true})
  stage.addEventListener('touchcancel',()=>{swipe=null;schedule()},{passive:true})
  motion.addEventListener('change',e=>{if(e.matches)setPause(true)})
  document.addEventListener('visibilitychange',schedule)
  window.addEventListener('pagehide',cancel)
  window.addEventListener('pageshow',schedule)
  hero.addEventListener('focusin',e=>{
    if(e.target instanceof Element&&e.target!==toggle&&e.target.matches(':focus-visible'))setPause(true)
  })
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('close',schedule))
  if(window.IntersectionObserver)new IntersectionObserver(([e])=>{
    visible=e.isIntersecting
    schedule()
  }).observe(hero)
  setPause(paused)
  change(Math.max(0,games.indexOf(first)))
  const picker=/** @type {HTMLDialogElement} */ (id('chooser')),trigger=id('hero-choose')
  trigger.setAttribute('aria-controls','chooser')
  trigger.setAttribute('aria-haspopup','dialog')
  id('chooser-mode').textContent=lesson?'수업 모드 · 이 탭에서 이어서':'직업 체험 '+games.length+'편'
  trigger.addEventListener('click',e=>{
    if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return
    e.preventDefault()
    const grid=id('all-jobs')
    if(!grid.childElementCount)games.forEach(game=>{
      const a=document.createElement('a'),photo=new Image(),no=document.createElement('b')
      const text=document.createElement('span'),role=document.createElement('small')
      a.href=game.play.getAttribute('href')
      a.setAttribute('aria-label',label(game))
      a.style.setProperty('--face',faces[Number(game.id)-1]+'%')
      photo.alt='';photo.src=image(game).src
      no.textContent=game.id;role.textContent=game.who;text.append(role,game.place)
      a.append(photo,no,text);grid.append(a)
    })
    picker.showModal()
    grid.scrollTop=0
  })
  id('pick-early').onclick=()=>{picker.close();showAll()}
  id('pick-late').onclick=()=>picker.close()
  return ()=>games[pos]
}
