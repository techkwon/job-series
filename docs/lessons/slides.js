(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const icon = id => '<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
  const cfg=new URLSearchParams(location.search)
  const course=window.JobCourse
  const level=course.levels.find(l=>l.id===cfg.get('level'))||course.levels[0]
  const volume=course.groups.find(g=>g.id===cfg.get('book'))||course.groups[0]
  const mode=cfg.get('mode')==='creative'?'creative':'subject'
  const deck=window.JobBooks(course,window.JobScenes,level.id,volume.id)
  const safe=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const line=text=>safe(text).replace(/B-\d+|\d{1,2}시 \d{1,2}분|[1-9]\d{0,2}(?:,\d{3})+원/g,token=>'<span class="keep">'+token+'</span>')
  const bound=page=>Math.max(1,Math.min(deck.length,Math.trunc(Number(page))||1))
  const fromHash=()=>bound(location.hash.slice(1))
  let page=fromHash(),x0=null
  const baseEpisode=deck[page-1].n
  const lesson=Number(cfg.get('lesson'))
  const labels={cover:'표지',contents:'차례',question:'첫 질문',play:'게임',look:'관찰',case:'사례',pair:'역할 나누기',value:'일의 가치',exit:'진로 기록'}
  const stage=$('board')
  let idleTimer=0
  function hideToolbar(){
    if(document.fullscreenElement||document.body.classList.contains('focus'))document.body.classList.add('projecting')
  }
  function showToolbar(){
    document.body.classList.remove('projecting')
    clearTimeout(idleTimer)
    if(document.fullscreenElement||document.body.classList.contains('focus'))idleTimer=setTimeout(hideToolbar,1900)
  }
  document.addEventListener('pointermove',showToolbar,{passive:true})
  document.addEventListener('keydown',e=>{if(e.key==='Tab')showToolbar()})
  const packageName='slides/'+level.id+'-'+volume.id
  const chip=l=>l.id==='elementary'?'초등 5~6학년':l.ages
  $('level').textContent=chip(level)
  $('name').textContent=volume.name
  $('pdf').href=packageName+'.pdf'
  document.body.dataset.book=volume.id
  const root=document.documentElement
  const pref=matchMedia('(prefers-reduced-motion: reduce)')
  function setMotion(){
    let off=pref.matches
    try{off=off||localStorage.getItem('techkwon.teacher.motion')==='off'}catch{}
    root.dataset.motion=off?'off':'on'
  }
  setMotion()
  pref.addEventListener('change',setMotion)
  window.addEventListener('storage',setMotion)
  for(const key of ['base','color','accent'])root.style.setProperty('--'+key,volume[key])
  const info=()=>deck[page-1]
  const current=()=>course.units[level.id][info().n-1]
  const spec=()=>info().n===baseEpisode?current().long[lesson-1]:null
  const dots=deck.map((s,i)=>{
    const el=document.createElement('button')
    el.setAttribute('aria-label',(i+1)+'쪽 '+s.title)
    el.title=(i+1)+'쪽 · '+s.title
    el.dataset.episode=String(s.n)
    if(s.kind==='question')el.className='break'
    el.onclick=()=>go(i+1)
    $('dots').appendChild(el)
    return el
  })
  function openPanel(title,html){
    $('panel-head').textContent=title
    $('panel-body').innerHTML=html
    $('panel').showModal()
    $('panel').scrollTop=0
  }
  function openList(){
    const list=deck.map((s,i)=>
      '<button data-page="'+(i+1)+'"'+(i+1===page?' aria-current="page"':'')+'><b>'+(i+1)+'</b><small>'+labels[s.kind]+'</small><span>'+safe(s.title)+'</span></button>').join('')
    openPanel(volume.name,'<div class="toc">'+list+'</div><p class="download"><a href="'+packageName+'.pptx" download>'+icon('down')+'편집용 PPTX</a><a target="_blank" rel="noopener" href="'+packageName+'.pdf">'+icon('down')+'인쇄용 PDF</a></p>')
    const currentRow=$('panel').querySelector('[aria-current="page"]')
    if(currentRow)currentRow.scrollIntoView({block:'center'})
  }
  function localResource(url){
    const start='https://techkwon.github.io/job-series/'
    if(!url.startsWith(start))return url
    const page=url.slice(start.length)
    if(page.startsWith('games/')){
      const code=page.slice(6,8)
      return location.protocol==='file:'&&Number(code)<7?'../portal.html?class=1&launch='+code:'../'+page+'?class=1'
    }
    if(page.startsWith('jobs/'))return '../'+page+(location.protocol==='file:'?'index.html':'')
    return page.startsWith('lessons/')?page.slice('lessons/'.length):url
  }
  function notes(){
    const item=info()
    let cues=item.notes
    if(spec()&&['play','question'].includes(item.kind)){
      cues=['연속 수업 '+lesson+'차시에는 '+spec().title+'을 다룹니다. '+spec().action,
         course.work[item.n-1].time.pause,...cues.slice(2)]
    }
    const label=url=>url.endsWith('plan.pdf')?'지도안':url.endsWith('answers.pdf')?'예시 답안':url.endsWith('student.pdf')?'학생 학습지':url.includes('/games/')?'게임':url.includes('/assets/')?'화면 원본':url.includes('/jobs/')?'일터 소개':url.includes('moe.go.kr')?'교육부 고시':url===course.standards.references.creative?'창의적 체험활동':'교과 교육과정'
    openPanel('교사용 노트 · '+page+'쪽','<h3>'+safe(item.title)+'</h3>'+cues.map(c=>'<p>'+safe(c)+'</p>').join('')+'<div class="download">'+item.sources.map(url=>'<a href="'+safe(localResource(url))+'" target="_blank" rel="noopener">'+label(url)+icon('arrow')+'</a>').join('')+'</div>')
  }
  function creative(){
    const u=current()
    openPanel('창체 · '+course.work[u.n-1].job,'<h3>모둠에서 해 볼 일</h3><p>'+safe(u.creative)+'</p><h3>나를 돌아보며</h3><p>'+safe(u.self)+'</p><h3>다음 시간까지</h3><p>'+safe(u.action)+'</p>')
  }
  function zoom(){
    const image=info().image
    if(!image)return
    const el=$('zoom').querySelector('img')
    el.src=image.file
    el.alt=image.alt
    $('zoom').querySelector('p').textContent=image.caption||image.alt
    $('zoom').showModal()
  }
  function go(to){
    const next=bound(to)
    if(next===page&&stage.querySelector('.slide'))return
    const dir=next<page?-1:1
    page=next
    hideToolbar()
    if(location.hash!=='#'+page)try{history.replaceState(null,'','#'+page)}catch{}
    const item=info(),w=course.work[item.n-1],image=item.image
    const showPhoto=image&&item.kind!=='cover'
    const isTall=showPhoto&&image.height>image.width
    const number=String(item.n).padStart(2,'0')
    const follow=spec()
    const back='index.html?level='+level.id+'&mode='+mode+(follow?'&lesson='+lesson:'')+'#ep'+number
    $('back').href=back
    $('launch').href=location.protocol==='file:'&&item.n<=6?'../portal.html?class=1&launch='+number:'../games/'+number+'.html?class=1'
    $('launch').hidden=item.kind!=='play'
    $('creative').hidden=mode!=='creative'||page<3
    $('prev').disabled=page===1
    $('next').setAttribute('aria-label',page===deck.length?'수업 준비실로 돌아가기':'다음 장')
    $('next').classList.toggle('end',page===deck.length)
    $('next').innerHTML=page===deck.length?icon('check'):icon('forward')
    $('page').innerHTML='<b>'+page+'</b><span> / '+deck.length+'</span>'
    $('tip').textContent=(mode==='creative'?'창체 · ':'')+(page>2?item.n+'편 '+w.job+'　':'')+'← → 이동　F 전체 화면'
    dots.forEach((btn,i)=>{
      btn.tabIndex=i===page-1?0:-1
      btn.classList.toggle('past',i+1<page)
      if(i+1===page)btn.setAttribute('aria-current','step')
      else btn.removeAttribute('aria-current')
    })
    document.title=level.name+' '+volume.name+' '+page+'쪽 · '+item.title
    let title=item.title,body=item.body,kicker=item.kicker,extra=item.extra
    if(follow&&item.kind==='play'){
      kicker=item.n+'편  '+w.job+'  ·  게임 '+follow.play+'분'
      title=follow.title
      body=follow.action
      extra='수업 '+lesson+'차시 · 다음에 이어 할 곳을 표시해 두세요.'
    }
    const picture=!image?'':'<img src="'+image.file+'" alt="'+safe(image.alt)+'" width="'+image.width+'" height="'+image.height+'" fetchpriority="high">'
    const figure=showPhoto?'<figure><button id="picture" aria-label="게임 장면 확대">'+picture+icon('zoom')+'</button><figcaption>'+safe(item.caption)+'</figcaption></figure>':''
    const lines=item.lines.length?'<ol>'+item.lines.map((line,i)=>'<li>'+(volume.first===10?safe(line):'<button data-page="'+(3+7*i)+'">'+safe(line)+icon('forward')+'</button>')+'</li>').join('')+'</ol>':''
    const pageTag='<div class="label"><b>'+safe(kicker)+'</b><span>'+String(page).padStart(2,'0')+'</span></div>'
    const slide=document.createElement('article')
    slide.className='slide '+item.kind+(showPhoto?(isTall?' tall':' wide'):' plain')
    slide.dataset.position=String(item.n-volume.first)
    slide.style.setProperty('--shift',(dir*16)+'px')
    slide.setAttribute('aria-label',page+'쪽 '+labels[item.kind])
    slide.innerHTML=(item.kind==='cover'?'<div class="front">'+picture+'</div>':'')+
      pageTag+'<h2>'+line(title)+'</h2>'+figure+'<div class="copy"><p>'+line(body)+'</p>'+lines+(extra?'<strong>'+line(extra)+'</strong>':'')+'</div>'
    stage.replaceChildren(slide)
    const nextImage=deck[page]?.image
    if(nextImage){const prep=new Image();prep.src=nextImage.file}
    if($('picture'))$('picture').onclick=zoom
    if(matchMedia('(max-aspect-ratio: 9/10)').matches)window.scrollTo(0,0)
  }
  function next(){
    if(page<deck.length)go(page+1)
    else location.assign($('back').href)
  }
  function jump(event){
    const target=event.target.closest('[data-page]')
    if(!target)return
    if($('panel').open)$('panel').close()
    go(Number(target.dataset.page))
  }
  function expandView(){
    function fallback(){
      document.body.classList.toggle('focus')
      if(document.body.classList.contains('focus'))hideToolbar();else showToolbar()
      const full=document.body.classList.contains('focus')
      $('expand').setAttribute('aria-label',full?'전체 화면 종료':'전체 화면')
      $('expand').innerHTML=icon(full?'reduce':'full')+'<span>'+(full?'전체 화면 종료':'전체 화면')+'</span>'
    }
    if(document.fullscreenElement)return document.exitFullscreen()
    if(root.requestFullscreen&&!document.body.classList.contains('focus'))return root.requestFullscreen().catch(fallback)
    fallback()
  }
  $('panel-body').onclick=jump
  stage.onclick=jump
  $('prev').onclick=()=>go(page-1)
  $('next').onclick=next
  $('menu').onclick=$('page').onclick=openList
  $('notes').onclick=notes
  $('creative').onclick=creative
  $('expand').onclick=()=>{const task=expandView();if(task?.then)task.then(()=>{if(document.fullscreenElement)stage.focus({preventScroll:true})})}
  document.addEventListener('fullscreenchange',()=>{
    if(document.fullscreenElement)hideToolbar();else showToolbar()
    const full=!!document.fullscreenElement,name=full?'전체 화면 종료':'전체 화면'
    $('expand').innerHTML=icon(full?'reduce':'full')+'<span>'+name+'</span>'
    $('expand').title=name;$('expand').setAttribute('aria-label',name)
  })
  for(const dialog of [$('panel'),$('zoom')])dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close()
  })
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||event.isComposing)return
    const k=event.key
    if($('panel').open||$('zoom').open)return
    if(k===' '&&event.target.closest('button,a')&&!event.target.closest('#next,#prev,#dots'))return
    const actions={ArrowRight:()=>go(page+1),ArrowLeft:()=>go(page-1),' ':()=>go(page+1),PageUp:()=>go(page-1),PageDown:()=>go(page+1),Home:()=>go(1),End:()=>go(deck.length),f:expandView,F:expandView,n:notes,N:notes,m:openList,M:openList,Escape:()=>{if(document.body.classList.contains('focus'))expandView()}}
    if(Object.hasOwn(actions,k)){event.preventDefault();actions[k]()}
  })
  stage.addEventListener('touchstart',event=>{x0=event.touches.length===1?[event.touches[0].clientX,event.touches[0].clientY]:null},{passive:true})
  stage.addEventListener('touchend',event=>{
    if(!x0||event.touches.length)return
    const dx=event.changedTouches[0].clientX-x0[0],dy=event.changedTouches[0].clientY-x0[1]
    x0=null
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.7)go(page+(dx<0?1:-1))
  },{passive:true})
  window.addEventListener('hashchange',()=>go(fromHash()))
  go(page)
})()
