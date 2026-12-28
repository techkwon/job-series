// 앱별 저장은 읽기만 한다. 수첩의 '해 봤어요'와 실제로 첫 근무를 마친 표시는 서로 독립적이다.
;(()=>{
  const keys=['','our-town-market.career.v1','techkwon.rider.2.v1','techkwon.starlight.3','techkwon.firstcup.4','techkwon.jobs.5.1','techkwon.jobs.6.1']
  const prefix='techkwon.portal.1.post.'
  const passed=i=>{
    try{
      const r=JSON.parse(localStorage.getItem(keys[i]))
      if(!r)return false
      if(i===1)return r.version===1&&(r.log.some(k=>k==='work'||k==='warning')||!!r.ends.length)
      if(r.v!==1)return false
      if(i===2)return r.campaign?.day>0||r.campaign?.phase==='home'||!!Object.keys(r.seen||{}).length
      if(i===3)return r.count>0
      if(i===4)return r.days>0
      return r.id===i&&r.shifts>0
    }catch{return false}
  }
  if(document.documentElement.dataset.storageBlocked)return
  const lesson=document.documentElement.dataset.lesson==='1'
  const episode=Number(document.currentScript?.getAttribute('data-episode'))
  if(episode){
    const ui=document.getElementById('series-tools')?.shadowRoot
    if(!ui)return
    const home=ui.getElementById('home-link')
    const memo=ui.querySelector('footer p'),copy=memo.textContent
    if(document.documentElement.dataset.guest==='1'){
      const button=ui.getElementById('series-button')
      button.lastChild.textContent='일회 체험'
      button.setAttribute('aria-label','일회 체험 · 시리즈 메뉴')
      memo.textContent='일회 체험 중이에요. 이 페이지를 떠나거나 새로고침하면 진행 기록이 사라져요. 기존 기록과 동네 우체통에는 반영되지 않아요.'
      window.dispatchEvent(new Event('resize'))
      return
    }
    const section=episode<=3?'minjae':'seoyun'
    ui.getElementById('series-button').addEventListener('click',()=>{
      const posted=passed(episode)
      memo.textContent=posted?(lesson?'수업 우표가 왔어요. 모음에서 이웃의 편지를 읽고 활동 카드에 담아 보세요.':'첫 근무 기념 우표가 도착했어요. 모음으로 돌아가 이웃의 엽서를 읽어 보세요.'):copy
      // 로컬 파일은 문서마다 저장소가 다를 수 있다. 모음으로 돌아갈 때 편 번호만 넘긴다.
      home.onclick=()=>location.assign('../portal.html'+(lesson?'?class=1':'')+'#'+section+(posted?'~'+episode:''))
    })
    return
  }
  const box=document.getElementById('post-office')
  if(!box)return
  const arrived=/^#(minjae|seoyun)~([1-6])$/.exec(location.hash)
  const requested=Number(arrived?.[2])
  let delivery=arrived&&(requested<=3)===(arrived[1]==='minjae')?requested:0
  if(arrived){
    try{history.replaceState(null,'','#'+arrived[1])}catch{location.hash=arrived[1]}
  }
  const slots=[...box.querySelectorAll('button[data-stamp]')]
  function checkMail(){
    let count=0
    for(const button of slots){
      const i=Number(button.getAttribute('data-stamp'))
      let earned=passed(i)||i===delivery&&location.protocol==='file:'&&!lesson
      try{
        const old=localStorage.getItem(prefix+i)
        if(earned&&old!=='1')localStorage.setItem(prefix+i,'1')
        if(old==='1')earned=true
      }catch{}
      button.classList.toggle('posted',earned)
      button.querySelector('small').textContent=earned?'엽서 읽기':'받는 방법'
      if(earned)count++
    }
    document.getElementById('stamp-count').textContent=count+' / '+slots.length
    const description=document.getElementById('post-guide')
    description.textContent=count===slots.length?'함께 일한 이웃들이 모두 편지를 보냈어요. 우표를 눌러 한 장씩 간직해 보세요.':'각 이야기의 첫 근무를 마치면 이웃의 엽서가 도착해요. 게임 첫 화면에서 시리즈를 눌러 모음으로 돌아오세요.'
    const link=document.getElementById('mail-link')
    link.hidden=count===0
    link.textContent='도착한 엽서 '+count+'장　↓'
  }
  checkMail()
  document.addEventListener('clear-cards',()=>{
    delivery=0
    slots.forEach(button=>button.classList.remove('posted','arrived'))
    for(const button of slots)button.querySelector('small').textContent='받는 방법'
    document.getElementById('stamp-count').textContent='0 / '+slots.length
    document.getElementById('mail-link').hidden=true
    document.getElementById('post-guide').textContent='이야기 첫 근무를 마치고 게임 첫 화면의 시리즈를 눌러 이웃의 편지를 모아 보세요.'
  })
  window.addEventListener('pageshow',checkMail)
  window.addEventListener('storage',e=>{if(!e.key||keys.includes(e.key)||e.key.startsWith(prefix))checkMail()})
  if(delivery)window.addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const stamp=/** @type {HTMLButtonElement} */(box.querySelector('[data-stamp="'+delivery+'"].posted'))
    if(!stamp)return
    box.scrollIntoView({behavior:'instant',block:'center'})
    stamp.classList.add('arrived')
    if(document.activeElement===document.body||document.activeElement===document.documentElement)stamp.focus({preventScroll:true})
    const status=document.getElementById('mail-status')
    if(status)status.textContent=delivery+'편 '+stamp.querySelector('strong').textContent+'에서 엽서가 도착했어요.'
  })),{once:true})
})()
