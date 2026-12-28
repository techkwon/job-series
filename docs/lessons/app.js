(() => {
  'use strict'
  const course = window.JobCourse
  const $ = id => document.getElementById(id)
  const all = selector => Array.from(document.querySelectorAll(selector))
  const icon = id => '<svg aria-hidden="true" class="icon"><use href="#i-'+id+'"/></svg>'
  const text = (id,value) => { $(id).textContent = value }
  const two = i => String(i).padStart(2,'0')
  const offline = location.protocol==='file:'
  const savedSelection=offline?history.state?.selection:null
  const preferences = {
    get(key){try{return localStorage.getItem('techkwon.teacher.'+key)}catch{return null}},
    set(key,val){try{localStorage.setItem('techkwon.teacher.'+key,val)}catch{}}
  }
  const query = new URLSearchParams(location.search)
  const validGrade = key => course.levels.some(l=>l.id===key)
  const hashGame = () => Number(location.hash.match(/^#ep(0[1-9]|10)$/)?.[1])||0
  const chosenLevel = [savedSelection?.grade,query.get('level'),preferences.get('grade')].find(validGrade)
  let levelId = chosenLevel||'elementary'
  let n = hashGame()||1
  let mode = (savedSelection?.type||query.get('mode')||preferences.get('mode'))==='creative'?'creative':'subject'
  let route = Math.max(0,Number.parseInt(savedSelection?.period??query.get('lesson'),10)||0)
  let work,unit,group,level,agenda,extended,play,folder,book
  let elapsed=0,started=0,interval=0,current=-1,noticeTimeout=0
  const motionMedia=matchMedia('(prefers-reduced-motion: reduce)')
  const useMotion=()=>!motionMedia.matches&&preferences.get('motion')!=='off'
  const isCreative=()=>mode==='creative'
  const courseName=()=>isCreative()?'창체 진로활동':level.subject
  const progress=()=>Math.min(level.total*60000,elapsed+(interval?Math.max(0,performance.now()-started):0))
  const alertUser = msg => {
    clearTimeout(noticeTimeout)
    text('notice',msg)
    noticeTimeout=setTimeout(()=>text('notice',''),2600)
  }
  function drawMotion(){
    const on=useMotion()
    document.documentElement.dataset.motion=on?'on':'off'
    $('motion').setAttribute('aria-pressed',String(on))
    $('motion').title=motionMedia.matches?'기기의 동작 줄이기 설정을 따릅니다':(on?'화면 움직임 끄기':'화면 움직임 켜기')
  }
  $('motion').onclick=()=>{
    if(motionMedia.matches)return alertUser('지금은 기기의 동작 줄이기 설정을 따릅니다.')
    preferences.set('motion',useMotion()?'off':'on')
    drawMotion()
    alertUser(useMotion()?'화면 움직임을 켰습니다.':'화면 움직임을 껐습니다.')
  }
  motionMedia.addEventListener('change',drawMotion)
  drawMotion()
  const keyForUrl=()=>{
    const u=new URL(location.href)
    u.search='';u.searchParams.set('level',levelId)
    u.searchParams.set('mode',mode)
    if(route)u.searchParams.set('lesson',String(route))
    u.hash='ep'+two(n)
    return u
  }
  const updateUrl=()=>{
    const state=offline?{selection:{grade:levelId,type:mode,period:route}}:null
    try{history.replaceState(state,'',offline?'#ep'+two(n):keyForUrl().href)}catch{}
  }
  const shareAddress=()=> {
    const here=keyForUrl()
    return offline?'https://techkwon.github.io/job-series/lessons/'+here.search+here.hash:here.href
  }
  $('share').onclick=async()=>{
    const url=shareAddress()
    try{await navigator.clipboard.writeText(url);alertUser('선택한 수업 링크를 복사했습니다.')}
    catch{
      modal('수업 링크 복사','<p>주소를 복사해 선생님과 공유하세요.</p><p><input aria-label="수업 주소" readonly id="address"></p>')
      $('address').value=url;$('address').focus();$('address').select()
    }
  }
  function modal(title,html){
    text('info-title',title)
    $('info-body').innerHTML=html
    $('info').showModal()
    $('info').scrollTop=0
  }
  $('info').addEventListener('click',e=>{
    if(e.target!==$('info'))return
    const rect=$('info').getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)$('info').close()
  })
  function link(url,label){return '<a href="'+url+'" target="_blank" rel="noopener">'+label+icon('arrow')+'</a>'}
  function section(title,...copy){
    return '<section><h3>'+title+'</h3>'+copy.map(t=>'<p>'+t+'</p>').join('')+'</section>'
  }
  function source(item){return link(item.url+'#page='+item.pdfPage,'국가교육과정정보센터 '+item.book+' '+item.page+'쪽')}
  function showStandards(){
    const standards=course.standards
    const subjects=section(level.ages+' '+level.subject+' '+unit.code,unit.standard.summary+' (요약)',source(unit.standard))
    const creative=section('창의적 체험활동 · 진로활동',
      '<b>진로 탐색 활동</b>　'+unit.creative,
      '<b>진로 설계 및 실천 활동</b>　'+unit.action+' 다음 시간에 해 본 일을 나눕니다.',
      source(standards.creative[0]))
    modal('2022 개정 교육과정', (isCreative()?creative+subjects:subjects+creative) +
      section('수업을 계획할 때',
        '학교 교육과정에 따라 진로활동과 교과를 연계하세요. 창체에서는 학생이 맡은 일과 나중에 해 본 일을 기록합니다. 교과 성취기준은 교과 수업을 설계할 때 참고하세요.',
        '초등 5~6학년은 2026년 3월부터 적용합니다. 중·고등학교는 1학년부터 2025년, 2026년, 2027년 3월에 차례로 적용합니다.',
        '게임을 마쳤다는 기록만으로 교과 성취기준 달성이나 현장 체험 실적이 인정되지는 않습니다.',
        link(standards.references.notice,'교육부 고시 제2022-33호')+' '+link(standards.references.general,'초·중등학교 교육과정 총론')))
  }
  function phaseCopy(){
    const another=extended&&route>1
    return [
      another?'지난 근무에서 맡았던 일과 오늘 할 일을 비교합니다.':isCreative()?'직업 이름을 가리고 이 장면에 나온 사람이 하는 일을 짝에게 설명해 보세요.':
        ['화면에서 민재가 눈여겨봐야 할 곳을 손으로 짚어 봐요.','주문을 기다리는 손님과 길을 건너는 사람의 입장에서 생각해 봐요.',
        '상자가 엉뚱한 곳으로 가면 누가 기다리게 될까요?', '첫차가 다니기 전부터 문을 여는 이유를 짐작해 봐요.',
        '손님이 떠난 식탁에서 제일 먼저 눈에 띄는 곳을 찾아요.','잔을 놓기 전에 손님이 앉을 자리에서 둘러보세요.',
        '입구 직원과 관객으로 나눠 영화표 한 장을 함께 살펴봐요.','손짓으로만 교대를 부탁한다면 어떤 신호를 쓰고 싶나요?',
        '진우가 들은 소식을 지금 기다리는 사람은 누구일까요?','주문을 받은 뒤 손님에게 건네기까지 세 사람의 일을 나눠 봐요.'][n-1],
      another?'지난번에 멈춘 곳을 확인하고 짝과 역할을 바꿔 보세요.':'화면에서 함께 찾아보세요. '+work.object+'. 한 사람은 조작하고 짝은 메모합니다.',
      extended?extended.action:unit.focus,
      another?'이번 근무에서 고르기 어려웠던 행동은 무엇인가요? 다른 쪽을 골랐다면 어떻게 됐을까요?':unit.task,
      isCreative()?unit.creative:another?'내가 선택한 장면을 짝에게 들려주세요. 짝은 그때 동료나 손님이 어떤 도움을 받았는지 이야기합니다.':unit.pair,
      isCreative()?unit.action:unit.self
    ]
  }
  function flow(){
    const copy=phaseCopy()
    return '<ol class="timings">'+agenda.map((a,i)=>'<li><b>'+a.start+'~'+a.end+'분</b><strong>'+a.label+' · '+a.minutes+'분</strong><span>'+copy[i]+'</span></li>').join('')+'</ol>'
  }
  function pathDetails(){
    return section('이 수업에서 할 일',extended?extended.action:work.time.route,'<b>준비물</b>　'+work.supply,work.tip)
      +section('게임을 여는 두 가지 방법',
        '이 화면의 ‘게임 열기’를 누르면 수업용 탭이 열립니다. 학생 한 명이 끝낼 때까지 그 탭에서 이어 가세요. 새 탭을 열면 기록이 따로 생깁니다.',
        '<b>게임 모음에서 시작하기</b>　'+work.time.mode)
      +section('다음에 이어 하려면',work.time.pause)
  }
  function timeDetails(){
    const related=unit.long.map((l,i)=>'<li><b>'+l.title+' · 게임 '+l.play+'분</b><br>'+l.action+'</li>').join('')
    let at=0
    const stages=unit.phases.map(a=>{
      const start=at;at+=a.minutes
      return '<li><b>'+start+'~'+at+'분</b><strong>'+a.title+'</strong><span>'+a.task+'</span><span>여기까지　'+a.end+'</span></li>'
    }).join('')
    return '<section><h3>첫 수업에서 게임에 쓸 '+unit.playMinutes+'분</h3><ol class="timings">'+stages+'</ol></section>'+
      '<section><h3>'+unit.long.length+'차시로 나눠 할 때</h3><ol>'+related+'</ol><p>'+unit.note+'</p><p>'+work.time.extra+'</p></section>'+
      '<section><h3>어떻게 시간을 잡았나요?</h3><p>실제 게임을 해 보고 안내 읽기, 조작과 재시도 시간을 더했습니다. 학생들의 평균 기록은 아닙니다.</p><details><summary>근무 장면과 계산 방법</summary><p>'+work.time.evidence+'</p><p>'+work.time.assumption+'</p></details></section>'
  }
  $('startInfo').onclick=()=>modal(work.job+'에서 할 일',pathDetails())
  $('standards').onclick=showStandards
  $('helpSchedule').onclick=()=>modal(work.job+' · 게임 시간과 이어 하기',timeDetails()+section('멈춤과 저장',work.time.pause))
  $('helpGuide').onclick=()=>modal('수업 질문과 관찰할 점',section('도입',unit.question,unit.goal)+section('게임에서 본 것',unit.prompt,unit.support)+
    section('교실에서 풀어 볼 상황',unit.dilemma,unit.task)+
    section('선생님 참고',unit.pitfall,unit.coach,'<b>한 가지 풀이</b>　'+unit.solution,'<b>대화 예시</b>　“'+unit.say+'”')+
    section('누가 어떤 도움을 받았나요?',unit.value,isCreative()?unit.creative:unit.criterion,unit.action,link(folder+'answers.pdf','예시 답안 열기')))
  $('detail').onclick=()=>modal(work.job+' · '+level.total+'분 진행표',flow()+
    section(extended?extended.title:'교실에서 풀어 볼 상황',extended?extended.action:unit.dilemma)+
    section('일찍 마친 모둠에는',unit.extension)+section('마무리',unit.self,unit.action))
  $('helpPrint').onclick=()=>window.print()
  function material(label,sign,file,extension){
    const slug=work.id+'편 '+work.job+' '+level.name+' '
    return '<div class="file"><b>'+icon(sign)+label+'</b>'+
      ['pdf',extension].map(ext=>{
        const name=ext.toUpperCase()
        const identifier=ext==='pptx'||file===book?level.name+' '+group.name:slug
        return '<a class="'+ext+'" href="'+file+'.'+ext+'" aria-label="'+identifier+' '+label+' '+name+'" '+
          (ext==='pdf'?'target="_blank" rel="noopener"':'download="'+identifier.trim()+' '+label+'.'+ext+'"')+'>'+name+'</a>'
      }).join('')+'</div>'
  }
  function buildRoute(){
    $('route').replaceChildren(new Option('한 차시','0'),...unit.long.map((s,i)=>new Option((i+1)+'/'+unit.long.length+'차시 · '+s.title,String(i+1))))
    $('route').value=String(route)
    text('long-aim',extended?'이번 시간에는 '+extended.title+'에서 시작합니다. '+unit.note:'')
    $('long-aim').hidden=!extended
    text('time-total',level.total+'분')
    text('time-play','게임 '+play+'분')
    const track=$('track')
    track.style.gridTemplateColumns=agenda.map((a,i)=>'minmax('+(i===2?125:108)+'px,'+a.minutes+'fr)').join(' ')
    track.innerHTML=agenda.map((a,i)=>'<button class="step" data-index="'+i+'" aria-label="'+a.label+' '+a.minutes+'분, '+a.start+'분부터 시작"><b>'+a.label+'</b><span>'+a.minutes+'분</span></button>').join('')
    $('printPlan').innerHTML='<p>테크권 직업 체험　·　'+level.ages+' '+courseName()+' '+level.total+'분</p><h1>'+work.n+'편 '+work.job+'　'+(extended?extended.title:unit.title)+'</h1>'+
      '<p>'+ (isCreative()?unit.creative:unit.goal)+'</p><p>준비물　'+work.supply+'</p><h2>수업 흐름</h2>'+flow()+'<h2>교실에서</h2><p>'+(extended?extended.action:unit.dilemma)+'</p><p>'+work.tip+'</p><h2>마무리</h2><p>'+unit.action+'</p>'
  }
  const clockString=seconds=>two(Math.floor(seconds/60))+':'+two(seconds%60)
  function paintTimer(){
    const value=progress(),end=level.total*60000,over=value>=end
    if(over&&interval){
      clearInterval(interval);interval=0;elapsed=end
    }
    const phase=over?6:agenda.findIndex(a=>a.end*60000>value)
    const running=Boolean(interval)
    $('plan').classList.toggle('running',running)
    $('run').querySelector('span').textContent=over?'다시 시작':running?'멈춤':value?'계속':'시작'
    $('run').querySelector('use').setAttribute('href',running?'#i-pause':'#i-play')
    $('run').setAttribute('aria-label',over?'타이머 다시 시작':running?'타이머 일시 정지':value?'타이머 계속':'타이머 시작')
    $('next').disabled=over
    $('next').setAttribute('aria-label',phase===5?'수업 마치기':'다음 단계')
    $('reset').disabled=!running&&!value
    const time=clockString(Math.ceil((end-value)/1000))
    if($('clock').textContent!==time)text('clock',time)
    const phaseTime=over?'':clockString(Math.ceil((agenda[phase].end*60000-value)/1000))
    if($('phase-time').textContent!==phaseTime)text('phase-time',phaseTime)
    if(phase!==current){
      current=phase
      const task=over?'수업을 마쳤습니다. 필요한 기록을 저장하고 게임 모음에서 ‘수업 마치기’를 눌러 주세요.':phaseCopy()[phase]
      const label=over?'수업 끝':agenda[current].label
      text('phase',label)
      text('phase-live',label+' '+phaseTime)
      text('activity',task)
      all('.step').forEach((el,i)=>{
        el.classList.toggle('is-past',i<current)
        if(i===current)el.setAttribute('aria-current','step')
        else el.removeAttribute('aria-current')
        el.style.setProperty('--fill',i<current?'1':'0')
      })
    }
    if(!over){
      const a=agenda[current]
      $('track').children[current].style.setProperty('--fill',String(Math.max(0,(value/60000-a.start)/a.minutes)))
    }
  }
  function stopClock(){
    if(!interval)return
    elapsed=progress()
    clearInterval(interval);interval=0
  }
  function begin(){
    if(elapsed>=level.total*60000)elapsed=0
    started=performance.now()
    interval=window.setInterval(paintTimer,400)
  }
  function jump(target){
    const active=!!interval
    stopClock()
    elapsed=(agenda[target]?.start??level.total)*60000
    if(active&&target<agenda.length)begin()
    paintTimer()
  }
  function restart(){
    stopClock()
    elapsed=0;current=-1
    paintTimer()
  }
  $('run').onclick=()=>{if(interval)stopClock();else begin();paintTimer()}
  $('next').onclick=()=>jump(current+1)
  $('reset').onclick=restart
  $('track').onclick=e=>{
    const segment=e.target.closest('[data-index]')
    if(segment)jump(Number(segment.dataset.index))
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)paintTimer()})
  function centerShelf(){
    const btn=$('ep'+two(n)),rail=$('stages')
    if(rail.scrollWidth<=rail.clientWidth)return
    const left=btn.getBoundingClientRect().left-rail.getBoundingClientRect().left
    rail.scrollTo({left:rail.scrollLeft+left-(rail.clientWidth-btn.clientWidth)/2,behavior:useMotion()?'smooth':'instant'})
  }
  function render({changeScene=false,keepTime=false,initial=false}={}){
    level=course.levels.find(l=>l.id===levelId)
    work=course.work[n-1];unit=course.units[levelId][n-1]
    group=course.groups[work.group]
    if(!Number.isSafeInteger(route)||!unit.long[route-1])route=0
    extended=unit.long[route-1]
    agenda=extended?.agenda||unit.agenda
    play=extended?.play||unit.playMinutes
    folder='files/'+levelId+'/'+work.id+'/'
    book='slides/'+levelId+'-'+group.id
    const tint=['#ffcb77','#80e7c8','#c8abff','#ff9284'][work.group]
    document.documentElement.style.setProperty('--accent',tint)
    $('stage').style.setProperty('--base',group.base)
    $('stage').style.setProperty('--face',[74,77,68,66,70,68,68,69,67,69][n-1]+'%')
    for(const [selector,key,value] of [['[data-grade]','grade',levelId],['[data-mode]','mode',mode],['.episode','id',String(n)]]){
      all(selector).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[key]===value)))
    }
    text('code',work.id);text('job',work.job)
    text('person',n===10?'세 사람 중 선택':work.role)
    text('title',work.game)
    text('question',extended?extended.action:isCreative()?unit.creative:unit.question)
    text('stop',extended?extended.title+' · 게임 '+play+'분':work.stop)
    text('paper-grade',levelId==='elementary'?'초등 5~6학년':level.ages)
    text('course-name',isCreative()?'창체 · 진로활동':level.subject+' '+unit.code)
    text('curriculum',isCreative()?'진로 탐색과 실천':'2022 개정 교육과정')
    $('screen').href='slides.html?level='+levelId+'&book='+group.id+'&mode='+mode+(route?'&lesson='+route:'')+'#'+unit.slide
    $('screen').title=group.name+' '+unit.slide+'쪽부터 새 탭에서 봅니다'
    $('game').href='../portal.html?class=1&launch='+work.id+'&level='+levelId+'&mode='+mode+(route?'&lesson='+route:'')
    $('game').title='수업 모드에서 '+work.job+' 게임을 새 탭으로 엽니다'
    $('downloads').innerHTML=material('수업지도안','doc',folder+'plan','docx')+
      material('학생 학습지','pencil',folder+'student','docx')+
      material('예시 답안','check',folder+'answers','docx')+
      material('슬라이드','display',book,'pptx')
    const art=$('art')
    const src='assets/covers/'+work.id+'.jpg'
    if(art.getAttribute('src')!==src){
      const img=new Image()
      img.id='art';img.src=src;img.alt='';img.width=1280;img.height=720
      art.replaceWith(img)
    }
    if(changeScene&&useMotion()){
      for(const node of [document.querySelector('.visual'),$('code'),$('downloads')]){
        node.animate([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:265,easing:'ease-out'})
      }
    }
    buildRoute()
    if(keepTime){current=-1;paintTimer()}else restart()
    text('selection',level.name+' '+courseName()+', '+n+'편 '+work.job+', '+level.total+'분 중 게임 '+play+'분')
    $('school-bundle').href='https://github.com/techkwon/job-series/releases/latest/download/lessons-'+levelId+'.zip'
    $('school-bundle').querySelector('span').textContent=level.name+' 수업 자료만 받기'
    if(!initial)updateUrl()
    requestAnimationFrame(centerShelf)
  }
  function choose(changes){
    const scene=changes.n!=null&&changes.n!==n
    const grade=changes.levelId&&changes.levelId!==levelId
    const type=changes.mode&&changes.mode!==mode
    const period=changes.route!=null&&changes.route!==route
    if(!(scene||grade||type||period)){updateUrl();return}
    function apply(){
      levelId=changes.levelId||levelId
      n=changes.n||n
      mode=changes.mode||mode
      route=scene?0:changes.route??route
      preferences.set('grade',levelId);preferences.set('mode',mode)
      render({changeScene:scene||grade,keepTime:!!type&&!grade&&!period&&!scene})
    }
    if((scene||grade||period)&&progress()>0&&progress()<level.total*60000){
      $('route').value=String(route)
      const dialog=$('change')
      if(dialog.open)return
      dialog.returnValue='stay'
      dialog.addEventListener('close',()=>{if(dialog.returnValue==='start')apply();else updateUrl()},{once:true})
      dialog.showModal()
    }else apply()
  }
  for(const button of all('[data-grade]'))button.onclick=()=>choose({levelId:button.dataset.grade})
  for(const button of all('[data-mode]'))button.onclick=()=>choose({mode:button.dataset.mode})
  for(const button of all('.episode')){
    const number=Number(button.dataset.id)
    button.onclick=()=>choose({n:number})
    button.setAttribute('aria-label',number+'편 '+course.work[number-1].job)
  }
  $('route').onchange=()=>choose({route:Number($('route').value)})
  $('stages').onkeydown=event=>{
    if(['ArrowRight','ArrowLeft','Home','End'].includes(event.key)){
      const prev=Number(event.target.dataset.id)
      const pos={ArrowRight:prev%10+1,ArrowLeft:(prev+8)%10+1,Home:1,End:10}[event.key]
      if(!pos)return
      event.preventDefault()
      const focus=$('ep'+two(pos))
      focus.focus({preventScroll:true});focus.click()
    }
  }
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||document.querySelector('dialog[open]')||
       event.target.closest('select,textarea,input,[contenteditable]'))return
    if(/^[0-9]$/.test(event.key))choose({n:Number(event.key)||10})
  })
  window.addEventListener('hashchange',()=>{const id=hashGame();if(id)choose({n:id})})
  $('standards').setAttribute('aria-haspopup','dialog')
  document.querySelector('.home').setAttribute('aria-label','게임 모음으로')
  render({initial:true})
  // 브라우저가 첫 선택 버튼으로 스크롤한 뒤에도 학교급 선택이 보이게 한다.
  if(location.hash)window.addEventListener('load',()=>requestAnimationFrame(()=>{window.scrollTo(0,0);centerShelf()}),{once:true})
})()
