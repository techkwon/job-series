import {createWorld} from './render.js'
import {souvenir} from './memento.js'
import {audioDesk} from './sound.js'
import {controls} from './input.js'
import {notebook} from './save.js'
import {fresh,begin,act,settle,build,current,unlocked,reunion,range,coin,names,randomSeed,speedRound,withoutClock,rushNext,clock,income,retries,redoOne} from './shift.js'
import {icon,button as btn,esc,pad} from './icons.js'
import {titleScreen,roleScreen,movieScreen,workScreen,reportScreen,finishScreen,breakScreen,sparks,showHint,missMarker,stateButtons,set,show,speak} from './screens.js'
import {backupMenu,menuDialog,pauseMenu,journalTabs,notePage,settings,records,boardMenu} from './menus.js'
const $=id=>document.getElementById(id)
function meterRecap(mark){
  if(!mark)return ''
  const pct=v=>Math.round(v*100)
  const value=pct(mark.value),low=pct(mark.low),high=pct(mark.high)
  return '<span class="ruler" role="img" aria-label="지난 시도 '+value+'%, 목표 '+low+'에서 '+high+'%"><i style="--prev:'+value+'%;--from:'+low+'%;--to:'+high+'%"></i><span>당시 위치 '+value+'%</span><span>목표 '+low+'~'+high+'%</span></span>'
}
const isFilm=m=>['intro','normal','ending','extra'].includes(m)
const media=matchMedia('(prefers-reduced-motion:reduce)')
const safetyRole=r=>['minjae','seoyun','jinwoo'].includes(r)

export async function main(game,makeStage){
  const ep=game.episode,ten=ep.id===10,dialog=menuDialog(close)
  document.body.dataset.ep=String(ep.id)
  document.title=ep.title+' · 테크권 직업 체험 '+ep.id+'탄'
  const book=notebook(game,onConflict)
  let p=book.profile,prefs=p.prefs
  const sound=audioDesk(ep.id,()=>prefs)
  const reduced=()=>prefs.reduced||media.matches
  const dim=()=>prefs.low||autoLow
  let world,keys
  let mode='title',beforeRest=null,g=null,cards=[],card=null,step=null
  let routeKind='story',quick=false,match=0,replay=false,staged=null,saved=0,paid=false
  let movie=[],shotIndex=0,clipShift=0,lastFilm='',actor=p.role
  let age=0,t=0,previous=0,paused=0,slow=0,frames=0,autoLow=false,lost=false,needsDraw=true
  let lastTry=null
  let hit=null,help=false,attempts=0,expires=0,hideMemo=0,hintShown=false,asked=false
  let tabRole=actor,pressedByKey=false,clockRunning=false,returned=null,guestDirty=false,leaving=false
  let saveNotice=false,backups=[],backupPage=0
  const gesture=()=>mode==='work'&&!dialog.open&&!hit&&!book.stale&&!lost&&step?{step,easy:help||prefs.easy}:null
  function onConflict(){
    keys?.disarm()
    dialog.draw('다른 탭의 기록이 바뀌었어요','<p class="explainer">이쪽 근무를 멈췄어요. 가장 최근에 저장한 장면에서 다시 만나요.</p>'+btn('reload','최신 기록 불러오기','go wideAct'),'conflict','',true)
    sync()
  }
  function store(){
    if(book.stale)return
    book.store()
    if(book.guest&&(p.visits||p.free||p.best||Object.values(p.route).some(c=>c.completed||c.rush)))guestDirty=true
    if(book.temporary&&!saveNotice){
      saveNotice=true
      notice(book.warning,6800)
      document.body.classList.add('temporary')
      if(document.querySelector('.saveTag'))document.querySelector('.saveTag').textContent=book.status
    }
  }
  function sync(){
    document.body.classList.toggle('reduced',reduced())
    document.body.classList.toggle('lightweight',!!dim())
    sound.apply(mode,dialog.open||document.hidden||lost||book.stale,isFilm(mode))
    if(dialog.name!=='options'||document.hidden||lost||book.stale||prefs.muted)sound.stopPreview()
    stateButtons(prefs)
    needsDraw=true
  }
  function notice(msg,ms=2300){
    $('snack').textContent=msg
    show('snack',true);expires=performance.now()+ms
  }
  function go(next){
    if(book.stale)return
    if(dialog.open)dialog.close()
    if(mode==='work'&&next!=='work')keys?.clear()
    mode=next;age=0;needsDraw=true;hit=null;hintShown=false;hideMemo=0
    document.body.dataset.mode=next
    document.body.classList.remove('success','fail','finishing','assisted')
    show('front',mode==='title');show('cut',isFilm(mode));show('hud',mode==='work')
    show('curtain',['report','roles','final','rest'].includes(mode))
    if(!book.temporary||!saveNotice)show('snack',false)
    show('spots',mode==='work');show('deskMsg',false);show('response',false);show('flash',false)
    $('viewport').classList.remove('streak')
    show('earned',false)
    if(mode!=='work'){card=null;step=null}
    if(!isFilm(mode))set('cut','')
    if(mode==='title')set('curtain','')
    $('curtain').scrollTop=0
    world?.invalidate();sync()
  }
  function home(){
    if(book.stale)return
    if(dialog.open)dialog.close()
    backups=[];backupPage=0
    g=null;returned=null;cards=[];movie=[];shotIndex=0;replay=false;staged=null;actor=p.role
    beforeRest=null;paid=false;match=0;quick=false;routeKind='story'
    go('title')
    document.body.classList.toggle('limited',book.guest||book.lesson||book.temporary)
    titleScreen(ep,p,book)
  }
  function toHub(){
    if(!book.stale)store()
    const suffix=book.temporaryLesson?'?class=1&temporary=1':book.lesson?'?class=1':book.guest?'?guest=1':''
    const dest=(document.body.dataset.hub||'../summer.html')+suffix+'#'+pad(ep.id)
    if(!leaving&&(guestDirty||book.temporary&&p.visits)){popup('leave');return}
    location.href=dest
  }
  function watch(which,role,replaying=false,date=0){
    actor=role;replay=replaying;lastFilm=which
    const c=p.route[role]
    clipShift=which==='intro'?(replaying?date:g?.shift??0):ep.shifts.length-1
    movie=game.film({mode:which,role,shift:clipShift,prize:c.prize})
    shotIndex=which==='intro'&&!replaying?(g.opening??0):0
    if(which==='intro'&&!replaying){g.opening=shotIndex;store()}
    go(which)
    movieScreen(which,movie,shotIndex,prefs.autoFilm)
  }
  function cutNext(skip=false){
    if(!isFilm(mode)||dialog.open||book.stale)return
    if(!skip&&shotIndex<movie.length-1){
      shotIndex++;age=0
      if(mode==='intro'&&!replay&&g){g.opening=shotIndex;store()}
      movieScreen(mode,movie,shotIndex,prefs.autoFilm)
      needsDraw=true;return
    }
    const which=mode,c=p.route[actor]
    if(which==='intro'&&!replay&&g)delete g.opening
    if(which==='extra')p.extra=true
    else if(!c.watched.includes(which))c.watched.push(which)
    store()
    if(which==='intro'){
      if(replay){home();return}
      enterWork();return
    }
    if(!g)g={role:actor,shift:ep.shifts.length-1,kind:'view'}
    go('final');finishScreen(ep,p,g,which,replay)
  }
  function chooseMode(kind,instant=false){
    routeKind=kind;quick=instant
    if(kind==='free'&&p.free){startRole(p.free.role);return}
    if(ten){
      g=null;tabRole=p.role
      go('roles');roleScreen(p,kind,book)
    }else startRole('jinwoo')
  }
  function startRole(role){
    if(!safetyRole(role)||!p.route[role]||book.stale)return
    if(dialog.open)dialog.close()
    const c=p.route[role]
    actor=role
    if(routeKind==='story'&&c.ending==='ending'){
      p.role=role;store();home();popup('done');return
    }
    const kind=routeKind==='story'&&c.ending==='normal'?'repair':routeKind
    const existing=kind==='story'||kind==='repair'?c.work:kind==='free'?p.free:null
    g=begin(p,ep,role,kind,match||randomSeed());cards=build(game.deck,g)
    if(kind==='rush')g.origin=g.seed
    match=0;returned=null;replay=false;paid=false
    clockRunning=false;beforeRest=null
    if(quick&&g.opening!=null)delete g.opening
    if(kind==='story'||kind==='free'||kind==='repair'){p.visits++;store()}
    if(kind==='story'&&!quick&&(!existing||g.opening!=null)&&(!g.shift||ep.shiftIntro))watch('intro',role)
    else enterWork()
  }
  function enterWork(){
    if(g.at>=cards.length){report();return}
    go('work')
    updateStep(true)
  }
  function showBanner(body,good=true,length=1.2){
    $('deskMsg').className='paper '+(good?'':'wrong')
    set('deskMsg',icon(good?'check':'idea')+'<span>'+esc(body)+'</span>')
    show('deskMsg',true);hideMemo=t+length
    speak(body)
  }
  function updateStep(initial=false){
    // 선택 버튼을 교체하기 전에 키보드 초점의 원래 위치를 기억한다.
    const restoreFocus=pressedByKey&&document.activeElement?.closest('#actions,.proceed')
    keys.clear()
    const prevCard=card
    const active=current(g,cards)
    card=active.card;step=active.step
    lastTry=g.slip?.at===g.at&&g.slip?.index===g.index&&Number.isFinite(g.slip?.position)?g.slip.position/10000:card.reference?.value??null
    age=0;hit=null;attempts=0;help=false;hintShown=false;asked=false
    document.body.classList.remove('fail','success','finishing','assisted')
    show('deskMsg',false);show('response',false);show('flash',false)
    workScreen(ep,g,cards,card,step,prefs,prefs.easy)
    // 새 지시는 #prompt가 읽으므로 직전 동작의 오류 알림만 지운다.
    speak('')
    world.invalidate()
    if((initial||prevCard!==card)&&card.incident)sound.play('new')
    if(restoreFocus)$('prompt').focus({preventScroll:true})
    needsDraw=true
  }
  function hint(auto=false){
    if(!gesture())return
    // 첫 질문에는 원리를, 같은 동작에서 또 물으면 대상 위치까지 짚어 준다.
    const guide=asked||help
    if(!asked&&!auto){g.hints++;asked=true}
    hintShown=true
    hideMemo=0
    showHint(step,guide,help||prefs.easy);sound.play('pop')
    hideMemo=t+(auto?3.4:4.1)
  }
  function action(id,amount,easy,drop=null,dragSource=null,returning=false){
    if(!gesture()||!step.actions.some(a=>a.id===id))return
    const spot=world.effect(id)
    const idx=g.index
    const result=act(g,cards,id,amount,easy,returning)
    if(!result)return
    if(result.neutral){
      keys.clear()
      showBanner(result.reason,true,2.6)
      return
    }
    clockRunning=true
    const success=result.ok
    const end=result.cardEnd
    // 글이 길어도 물건을 건네는 손동작은 원래 속도로 보인다.
    const feedback=card.original?1.68:g.kind==='rush'?.53:range(.7+card.reply.length*.062,1.24,4)
    hit={...result,index:idx,p:0,value:amount,drop,dragSource,
      elapsed:0,delay:success?(end?feedback:.205):.43}
    if(!['practice','rush'].includes(g.kind))store()
    if(book.stale)return
    document.body.classList.add(success?'success':'fail')
    document.body.classList.toggle('finishing',end)
    document.querySelectorAll('[data-key]').forEach(b=>{
      b.classList.remove('guide');b.classList.toggle('hit',b.getAttribute('data-key')===id)
      if(ep.id===10)b.toggleAttribute('data-retry',!success&&b.getAttribute('data-key')===id) /* @episode 10 */
    })
    if(success){
      sound.play(step.cue)
      if(result.perfect||g.combo%5===0)sound.play('great')
      show('deskMsg',false)
      $('points').textContent=g.points.toLocaleString('ko-KR')
      $('where').querySelector('.meta').setAttribute('data-score',$('points').textContent+'점')
      $('points').classList.remove('up');void $('points').offsetWidth;$('points').classList.add('up')
      set('chain',icon('lightning')+g.combo+' 연속')
      $('chain').classList.toggle('hot',g.combo>=3)
      $('chain').setAttribute('data-steps',String(g.combo%5))
      if(g.combo%5===0&&!reduced())$('chain').animate([{transform:'scale(.95)'},{transform:'scale(1.12)',color:'#fcffdc',offset:.4},{transform:'scale(1)'}],{duration:300})
      const done=g.at-(end?1:0),bar=/** @type {HTMLElement} */($('track').children[done].firstElementChild)
      bar.style.width=(end?100:100*g.index/card.steps.length)+'%'
      if(end){
        showBanner(card.reply,true,hit.delay+.05)
        if(g.kind!=='rush')$('deskMsg').insertAdjacentHTML('beforeend',btn('forward',icon('next'),'proceed','','다음 동작'))
      }
      if(!reduced()){
        const score=$('earned')
        const combo=g.combo%5===0
        score.hidden=false
        score.className=combo?'bonus':''
        score.textContent=(combo?g.combo+' 연속!　':result.perfect?'정확!　':'')+'+'+result.extra
        score.getAnimations().forEach(a=>a.cancel())
        score.animate([{opacity:0,transform:'translateY(5px) scale(.89)'},{opacity:1,transform:'translateY(0) scale(1.06)',offset:.14},{opacity:1,transform:'translateY(0)',offset:.62},{opacity:0,transform:'translateY(-11px)'}],{duration:combo?860:520,fill:'both'})
      }
      if(step.cue==='shutter'&&!reduced())show('flash',true)
    }else{
      attempts++;sound.play('miss')
      if(g.slip?.bias){
        lastTry=amount
        missMarker(amount)
      }
      showBanner(result.reason,false,Math.min(6,2.8+.053*result.reason.length))
      set('chain','다시!');$('chain').classList.remove('hot');$('chain').removeAttribute('data-steps')
    }
    sparks(spot,success,result.perfect,reduced())
    if(success&&ep.id===9&&step.board==='radio'&&!result.reason)$('response').querySelector('b').hidden=true
    if(success&&!end&&result.reason&&result.reason.length<=12)$('response').querySelector('b').textContent=result.perfect?'정확!':result.reason
  }
  function endReaction(){
    const was=hit
    hit=null
    show('response',false);show('flash',false)
    if(!was.ok){
      document.body.classList.remove('fail')
      document.querySelectorAll('.hit').forEach(b=>b.classList.remove('hit'))
      keys.clear()
      if(attempts>=2){
        help=true
        document.body.classList.add('assisted')
        workScreen(ep,g,cards,card,step,prefs,true)
        hint(true)
      }
      return
    }
    if(g.at>=cards.length){
      if(g.kind==='rush'&&g.elapsed<speedRound){
        rushNext(g,ep);cards=build(game.deck,g)
      }else{report();return}
    }
    updateStep()
  }
  // 이 마감표를 보는 동안만 연습 확인 표시를 보존한다. 급여·별점·원래 오답 기록에는 넣지 않는다.
  const rehearsed=new Set()
  function showDrills(){
    for(const button of document.querySelectorAll('[data-do=rehearse]')){
      if(!rehearsed.has(button.getAttribute('data-value')))continue
      button.classList.add('tried')
      const badge=button.querySelector('em')
      if(badge)badge.innerHTML=icon('check')+(button.classList.contains('redoLine')?'연습 완료':'완료')
    }
  }
  function report(){
    if(mode==='report')return
    keys.clear()
    if(g.kind==='rush'){
      const c=p.route[g.role]
      c.rush=Math.max(c.rush,g.points);store()
    }
    if(g.kind==='practice'&&returned?.drill){resumeReport(true);return}
    if(g.kind!=='practice')rehearsed.clear()
    saved=Math.floor(ep.wage/2)
    go('report')
    reportScreen(ep,p,g,cards,saved,paid)
    sound.play('finish')
  }
  function resumeReport(completed=false){
    if(!returned)return
    const old=returned
    returned=null;g=old.g;cards=old.cards;actor=g.role;paid=old.paid;saved=old.saved
    go('report')
    reportScreen(ep,p,g,cards,saved,paid)
    if(completed){
      rehearsed.add(old.drill)
      speak('연습 완료. 정산 결과는 그대로예요.')
    }
    if(old.openLog)popup('daylog')
    else showDrills()
    const container=$(old.openLog?'panel':'curtain')
    const button=container.querySelector('[data-do=rehearse][data-value="'+old.drill+'"]')
    if(button instanceof HTMLButtonElement&&(pressedByKey||old.openLog))button.focus()
  }
  function take(leave=false){
    if(mode!=='report'||book.stale)return
    if(g.kind==='practice'){
      if(returned){resumeReport();return}
      home();if(!leave)popup('album');return
    }
    if(g.kind==='rush'){
      if(leave)home()
      else {routeKind='rush';match=g.origin;startRole(g.role)}
      return
    }
    if(!paid){
      if(!settle(p,ep,g,cards,saved)){notice('이미 정산한 근무입니다.');home();return}
      paid=true;store()
    }
    if(book.stale)return
    if(g.kind==='free'){
      const goal=p.freeEarned>=p.goal
      if(goal){p.goal=p.freeEarned+300000;store()}
      if(leave){home();return}
      if(goal){home();popup('target');return}
      chooseMode('free');return
    }
    const c=p.route[g.role]
    if(c.ending&&!leave){watch(c.ending,g.role);return}
    if(leave)home()
    else {routeKind='story';quick=false;startRole(g.role)}
  }
  function rehearse(key){
    if(mode!=='report'||!g||returned)return
    const drill=redoOne(g,cards,key)
    if(!drill)return
    returned={g,cards,saved,paid,drill:key,openLog:dialog.name==='daylog'}
    g=begin(p,ep,actor,'practice',g.seed,g.shift)
    cards=[drill];paid=false;clockRunning=false
    enterWork()
    if(pressedByKey)$('prompt').focus({preventScroll:true})
  }
  function practice(role,idx,review=false){
    const m=p.route[role].marks[idx]
    if(!m&&!review)return
    const seed=review?g.seed:(m.seed||randomSeed())
    if(review) returned={g,cards,saved,paid}
    actor=role
    const next=begin(p,ep,role,'practice',seed,idx)
    const list=review?cards.filter((_,k)=>g.wrong.includes(k)):build(game.deck,next)
    if(!list.length)return
    cards=list;g=next;paid=false;enterWork()
  }
  function rest(){
    if(ep.id!==8||mode!=='work'||dialog.open)return
    keys.clear()
    beforeRest={hit,age,help,attempts,asked,hintShown}
    go('rest');breakScreen()
  }
  function returnToFloor(){
    if(mode!=='rest'||!beforeRest)return
    const prev=beforeRest;beforeRest=null
    if(g.at>=cards.length){
      if(g.kind==='rush'&&g.elapsed<speedRound){rushNext(g,ep);cards=build(game.deck,g)}
      else{report();return}
    }
    go('work');updateStep()
    if(!prev.hit||!prev.hit.ok){
      age=prev.age;attempts=prev.attempts;asked=prev.asked;hintShown=prev.hintShown
      help=prev.help||attempts>=2
      if(help){
        document.body.classList.add('assisted')
        workScreen(ep,g,cards,card,step,prefs,true)
        hint(true)
      }
    }
  }

  function postcard(value){
    const [role,which]=value.split('/')
    const record=p.route[role]
    if(!record||record.ending!=='ending'||(which==='extra'&&!reunion(p)))return
    const gift=which==='extra'?'세 사람':names[role]
    const canvas=souvenir(game,p,role,(name,progress)=>world.shot(role,record.prize,which,ep.shifts.length-1,name,progress),which)
    sound.play('shutter')
    canvas.id='memory'
    canvas.setAttribute('aria-label',ep.title+' '+gift+'의 엔딩 장면과 근무 기록')
    dialog.draw(gift+'의 기념품','<div id="printPreview"></div>'+btn('downloadMemory',icon('save')+'사진으로 저장','go wideAct',gift),'memory',dialog.name==='album'?'album':'')
    $('printPreview').append(canvas)
    sync()
  }
  function downloadMemory(name){
    const canvas=/** @type {HTMLCanvasElement} */($('memory'))
    if(!canvas)return
    canvas.toBlob(blob=>{
      if(!blob)return
      const url=URL.createObjectURL(blob)
      const link=document.createElement('a')
      link.href=url;link.download='테크권-'+ep.id+'편-'+name+'-기념품.png'
      document.body.append(link);link.click();link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),8000)
    })
  }
  function popup(name,back='',val=''){
    keys?.disarm()
    const draw=(title,body)=>dialog.draw(title,body,name,back)
    if(name==='pause'){
      if(!['work','intro','normal','ending','extra'].includes(mode))return
      draw('잠깐 쉬어 가요',pauseMenu(mode,g,book,ep)+(returned?.drill?btn('backToReport','연습을 멈추고 정산표로','wideBtn'):''))
    }else if(name==='options')draw('설정',settings(ep,prefs))
    else if(['journal','how','goals'].includes(name))draw('직업 수첩',journalTabs(name,ep,p))
    else if(name==='daylog'&&g&&cards.length){
      const day=ep.shifts[g.shift]
      const mistakes=g.kind==='practice'?[]:retries(g,cards)
      draw('오늘 이어 준 일들','<p class="brief">'+esc(day.brief)+'</p><ol class="afterList">'+cards.map((task,k)=>{
        const title=task.incident?'돌발 상황':task.critical?'마지막 인계':task.zone
        const learn=task.note==null?'':btn('read',icon('book')+'현장 노트','plainRead',String(task.note))
        const practice=mistakes.filter(row=>row.at===k).map(row=>
          btn('rehearse','<span><b>'+esc(row.title)+'</b><span>'+esc(row.body)+'</span>'+meterRecap(row.meter)+'</span><em>'+icon('replay')+'연습</em>','redoLine',row.key)
        ).join('')
        return '<li><small>'+pad(k+1)+'　'+esc(title)+(g.wrong.includes(k)?'　·　다시 해냈어요':'')+'</small><h3>'+esc(task.title)+'</h3><p>'+esc(task.reply)+'</p>'+practice+learn+'</li>'
      }).join('')+'</ol>')
      showDrills()
    }
    else if(name==='read'){
      const note=ep.notes[Number(val)]
      if(!note)return
      draw(note.name,notePage(note))
    }else if(['records','album','files'].includes(name))draw('내 기록',records(name,ep,p,book))
    else if(name==='done')draw(names[p.role]+'의 근무',
      '<p class="explainer">이야기 근무를 마쳤어요. 같은 날을 연습하거나, 새로운 일이 기다리는 무한 알바로 가요.</p>'+
      btn('free',icon('infinity')+'무한 알바','go wideAct')+btn('album','마친 날 연습하기','wideBtn')+btn('watch','진엔딩 다시 보기','wideBtn',p.role+'/ending'))
    else if(name==='free'&&!unlocked(p))draw('무한 알바',
      '<p class="explainer">이야기의 마지막 인계를 완수하고 진엔딩을 열면, 새 손님과 돌발 상황을 만나며 수입 목표에 도전할 수 있어요.</p>'+btn('start','이야기 근무로','go wideAct'))
    else if(name==='target')draw('수입 목표 달성!',
      '<p class="explainer">무한 알바 '+p.freeCount+'회로 '+coin(p.freeEarned)+'을 모았어요. 다음 목표는 직접 고를 수 있어요.</p>'+btn('free','다음 목표 정하기','go wideAct'))
    else if(name==='rush'||name==='free')draw(name==='rush'?'60초 도전':'무한 알바',boardMenu(p,name,ep))
    else if(name==='previous'){
      backups=book.history()
      backupPage=range(Number(val)||0,0,Math.max(0,Math.ceil(backups.length/5)-1))
      draw('이전 수첩 복구',backupMenu(backups,backupPage,ep))
    }
    else if(name==='erase')draw('이 작품의 기록을 지울까요?',
      '<p class="explainer">'+ep.id+'편의 진행 중인 근무와 모든 인물의 수입, 장면 기록을 초기화해요. '+(book.guest||book.temporary?'이 창에서는 초기화를 되돌릴 수 없어요. ':'')+'계속 보관하려면 먼저 파일을 내려받으세요.</p>'+btn('export','수첩 파일 보관','wideBtn')+btn('doErase','초기화하기','wideBtn caution'))
    else if(name==='transfer')draw('이 파일로 바꿀까요?',
      '<p class="explainer">'+ep.title+'　·　누적 수입 '+coin(income(staged,ep))+'<br>현재 이 작품의 근무 기록과 설정을 불러온 파일로 교체해요.</p>'+btn('replace','이 수첩으로 교체','go wideAct')+btn('up','취소','wideBtn'))
    else if(name==='leave')draw(book.guest?'일회 체험을 마칠까요?':'기록을 보관할까요?','<p class="explainer">이 창에서만 진행한 기록은 사라져요. 보관하려면 파일로 내려받으세요.</p>'+btn('export','수첩 파일 보관','wideBtn')+btn('confirmLeave','모음으로 돌아가기','go wideAct'))
    sync()
  }
  function full(){
    try{
      const a=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
      a.catch(()=>notice('전체 화면 전환을 지원하지 않는 환경이에요.'))
    }catch{notice('이 브라우저는 전체 화면을 지원하지 않아요.')}
  }
  function close(){
    dialog.close();previous=performance.now();sync()
    if(mode==='work'&&!hit)workScreen(ep,g,cards,card,step,prefs,prefs.easy||help)
    if(isFilm(mode))movieScreen(mode,movie,shotIndex,prefs.autoFilm)
  }
  function runCommand(key,v='',element=null){
    if(key==='reload'){location.reload();return}
    if(book.stale||lost)return
    sound.awaken()
    if(!['savePart','toggle','auto','mute'].includes(key))sound.play('tap')
    if(key==='close'){close();return}
    if(key==='up'){
      if(dialog.previous==='previous')popup('previous','files',String(backupPage))
      else if(dialog.previous)popup(dialog.previous)
      else close()
      return
    }
    if(key==='options'||key==='pause'){popup(key,dialog.name);return}
    if(['journal','how','goals'].includes(key)){popup(key,dialog.name==='pause'?'pause':dialog.previous==='pause'?'pause':'');return}
    if(['records','album','files','rush','free','target'].includes(key)){popup(key);return}
    if(key==='read'){popup('read',dialog.name||'',v);return}
    if(key==='daylog'){popup('daylog');return}
    if(key==='rehearse'){rehearse(v);return}
    if(key==='backToReport'&&returned?.drill){resumeReport();return}
    if(key==='memory'){postcard(v);return}
    if(key==='downloadMemory'){downloadMemory(v);return}
    if(key==='hub'){toHub();return}
    if(key==='confirmLeave'){
      leaving=true;window.dispatchEvent(new Event('series-home'))
      toHub();return
    }
    if(key==='home'){home();return}
    if(key==='full'){full();return}
    if(key==='mute'||key==='toggle'||key==='auto'){
      const prop=key==='mute'?'muted':key==='auto'?'autoFilm':v
      if(typeof prefs[prop]!=='boolean')return
      prefs[prop]=!prefs[prop]
      if(element)element.setAttribute('aria-checked',String(prefs[prop]))
      if(prop==='low'){autoLow=false;frames=0;slow=0}
      if(!prefs.muted)sound.awaken()
      if(key==='auto')movieScreen(mode,movie,shotIndex,prefs.autoFilm)
      store();sync();sound.play('tap');return
    }
    if(key==='start'||key==='quick'){chooseMode('story',key==='quick');return}
    if(key==='intro'){watch('intro',p.role,true);return}
    if(key==='choose'||key==='resumeAs'){
      if(key==='resumeAs'){routeKind='story';quick=false}
      startRole(v);return
    }
    if(key==='watch'){
      const [role,clip,day]=v.split('/')
      g=null;watch(clip,role,true,Number(day)||0);return
    }
    if(key==='extra'&&reunion(p)){watch('extra',p.role,true);return}
    if(key==='nextCut'||key==='skip'){cutNext(key==='skip');return}
    if(key==='forward'){
      if(mode==='work'&&g.kind!=='rush'&&hit?.cardEnd&&hit.elapsed>.15){endReaction();frame(0)}
      return
    }
    if(key==='hint'){
      if(dialog.open)close()
      if(hit&&!hit.ok)endReaction()
      hint();return
    }
    if(key==='rest'){rest();return}
    if(key==='backToWork'){returnToFloor();return}
    if(key==='savePart'&&mode==='report'&&!paid){
      const scroll=$('curtain').scrollTop
      saved=Number(v);reportScreen(ep,p,g,cards,saved);showDrills()
      $('curtain').scrollTop=scroll
      if(pressedByKey)/** @type {HTMLElement} */(document.querySelector('.choice[aria-pressed=true]'))?.focus()
      sound.play('paper');return
    }
    if(key==='accept'||key==='finish'){take(key==='finish');return}
    if(key==='repair'){routeKind='repair';startRole(actor);return}
    if(key==='review'&&g&&mode==='report'){practice(g.role,g.shift,true);return}
    if(key==='again'){const [r,k]=v.split('/');practice(r,Number(k));return}
    if(key==='goal'){
      p.goal=p.freeEarned+Number(v);store();popup('free');return
    }
    if(key==='launch'){
      const code=/** @type {HTMLInputElement} */($('matchcode'))?.value.trim()
      if(v==='rush'&&code&&!/^[1-9][0-9]{5}$/.test(code)){
        $('codeError').textContent='1~9로 시작하는 여섯 자리 숫자를 입력해요.'
        $('matchcode').focus();return
      }
      match=Number(code)||randomSeed();chooseMode(v,true);return
    }
    if(key==='erase'){popup('erase','files');return}
    if(key==='previous'){popup('previous','files',v);return}
    if((key==='useBackup'||key==='rawBackup')&&dialog.name==='previous'){
      const chosen=backups[Number(v)]
      if(!chosen)return
      if(key==='rawBackup')book.saveFile(chosen.raw)
      else if(chosen.copy){staged=chosen.copy;popup('transfer','previous')}
      return
    }
    if(key==='export'){book.saveFile();return}
    if(key==='import'){$('importFile').click();return}
    if(key==='doErase'||key==='replace'){
      const next=key==='replace'?staged:fresh(ep.id)
      if(!next)return
      try{
        if(book.replace(next)){
          p=book.profile;prefs=p.prefs;home()
          notice(key==='replace'?'수첩을 불러왔어요.':'처음부터 시작할 수 있어요.')
        }
      }catch(err){dialog.draw('기록을 그대로 뒀어요','<p>'+esc(err.message)+'</p>','failed','files')}
    }
  }
  function listeners(){
    document.addEventListener('click',e=>{
      const el=/** @type {Element} */(e.target).closest('[data-do]')
      if(!el)return
      if(!pressedByKey&&el instanceof HTMLButtonElement&&el.closest('#top'))el.blur()
      runCommand(el.getAttribute('data-do'),el.getAttribute('data-value')||'',el)
    })
    document.addEventListener('input',e=>{
      const input=/** @type {HTMLInputElement} */(e.target)
      if(!['fx','music'].includes(input.dataset?.level))return
      prefs[input.dataset.level]=range(Number(input.value),0,100)
      input.nextElementSibling.textContent=input.value
      sound.awaken();sync();store()
      if(dialog.name==='options'&&!book.stale&&!document.hidden)sound.preview(input.dataset.level)
    })
    document.addEventListener('change',async e=>{
      const input=/** @type {HTMLInputElement} */(e.target)
      if(input.id!=='importFile'||!input.files?.[0]||book.stale)return
      try{
        const data=await book.inspect(input.files[0])
        if(!input.isConnected||!dialog.open||dialog.name!=='files')return
        staged=data;popup('transfer','files')
      }catch(err){
        if(dialog.name==='files')dialog.draw('수첩을 확인해 주세요','<p class="explainer">'+esc(err.message)+'</p>','failed','files')
      }
    })
    document.addEventListener('fullscreenchange',()=>{stateButtons(prefs);world.invalidate()})
    document.addEventListener('pointerdown',e=>{pressedByKey=false;if(e.isPrimary)sound.awaken()},true)
    document.addEventListener('pointerover',e=>{
      const item=/** @type {Element} */(e.target).closest('.role')
      if(mode==='roles'&&item)tabRole=item.getAttribute('data-value')
    })
    document.addEventListener('focusin',e=>{
      const item=/** @type {Element} */(e.target).closest('.role')
      if(mode==='roles'&&item)tabRole=item.getAttribute('data-value')
    })
    document.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||book.stale||lost)return
      pressedByKey=true
      if(dialog.open){
        if(e.key==='Enter'&&document.activeElement?.id==='matchcode'){e.preventDefault();runCommand('launch','rush')}
        return
      }
      if(e.key==='Escape'){
        e.preventDefault()
        if(e.repeat)return
        if(mode==='roles'||mode==='final'){home();return}
        if(mode==='rest'){returnToFloor();return}
        if(mode==='work'&&keys.held){keys.disarm();return}
        if(mode==='work'||isFilm(mode))popup('pause')
        return
      }
      if(!e.repeat)sound.awaken()
      if(mode==='work'){
        if(e.code==='KeyH'&&!e.repeat){e.preventDefault();runCommand('hint');return}
        if(ep.id===8&&e.code==='KeyR'&&!e.repeat){e.preventDefault();rest();return}
        if(keys.keydown(e)){e.preventDefault();return}
        if(e.code==='Space'&&g.kind!=='rush'&&hit?.cardEnd&&hit.elapsed>.15&&!e.repeat){
          if(document.activeElement?.matches('button:not(.proceed),a,input,select,textarea'))return
          e.preventDefault();endReaction();frame(0);return
        }
      }
      if(mode==='roles'&&'123'.includes(e.key)&&e.key.length===1&&!e.repeat){
        e.preventDefault();startRole(['minjae','seoyun','jinwoo'][Number(e.key)-1]);return
      }
      if(document.activeElement?.matches('button,input,a'))return
      if(e.code==='Space'||e.key==='Enter'){
        e.preventDefault()
        if(e.repeat)return
        if(mode==='title')runCommand(e.code==='Space'?'quick':'start')
        else if(isFilm(mode))cutNext()
        else if(mode==='rest')returnToFloor()
      }
    })
    addEventListener('blur',()=>keys.disarm())
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        keys.disarm()
        if(!dialog.open&&(mode==='work'||isFilm(mode)))popup('pause')
      }
      previous=performance.now()
      sync()
    })
    addEventListener('beforeunload',e=>{
      if(!leaving&&(guestDirty||book.temporary&&p.visits)){e.preventDefault();e.returnValue=true}
    })
    // 공용 기기의 뒤로 가기 캐시에 이전 이용자의 근무 화면을 남기지 않는다.
    const shared=book.guest||book.lesson
    addEventListener('pagehide',e=>{
      sound.stopPreview()
      if(!book.stale&&!document.documentElement.style.visibility)store()
      keys.clear();sound.apply(mode,true)
      if(shared&&e.persisted)document.documentElement.style.visibility='hidden'
    })
    addEventListener('pageshow',e=>{
      if(shared&&e.persisted){leaving=true;location.reload()}
    })
    media.addEventListener?.('change',sync)
    addEventListener('resize',()=>{keys.disarm();needsDraw=true;world.invalidate()})
  }
  function updateTime(seconds){
    const rush=g.kind==='rush'
    const calm=withoutClock(card,step)
    if(clockRunning&&(rush?!calm:!hit))g.elapsed=Math.min(3.19e7,g.elapsed+seconds)
    if(!rush)return false
    const left=Math.max(0,Math.ceil(speedRound-g.elapsed))
    const clockNode=$('clock'),text=clock(left)
    if(clockNode.textContent!==text)clockNode.textContent=text
    const label=!clockRunning?'첫 조작부터':calm?'시간 멈춤':'남은 시간'
    if($('scoreTop').textContent!==label)$('scoreTop').textContent=label
    $('scores').classList.toggle('counting',clockRunning&&!calm)
    $('scores').classList.toggle('lastTen',left<=10&&clockRunning&&!calm)
    if(!left){report();return true}
    return false
  }
  function frame(dt,seconds=dt){
    const acting=isFilm(mode),isWork=mode==='work'
    t+=dt;age+=dt
    if(acting){
      const scene=movie[shotIndex],progress=range(age/scene.duration)
      $('filmBar').style.transform='scaleX('+progress+')'
      if(progress>=1&&prefs.autoFilm&&!dialog.open){cutNext();frame(0);return}
    }
    let meterValue=0
    if(isWork){
      if(updateTime(seconds)){frame(0);return}
      if(hit){
        hit.elapsed+=dt;hit.p=range(hit.elapsed/Math.min(hit.delay,1.24));meterValue=hit.value
        if(hit.elapsed>=hit.delay){endReaction();frame(0);return}
      }else{
        meterValue=keys.tick(dt,age)
        if(!hintShown&&!hit&&!keys.held&&age>(g.kind==='rush'?6:13)&&g.kind!=='free'){
          hintShown=true;hint(true)
        }
      }
    }
    if(t>hideMemo&&hideMemo){show('deskMsg',false);hideMemo=0}
    const cut=acting||mode==='final'?movie[shotIndex]:null
    const renderMode=mode==='roles'?'title':mode==='final'?lastFilm:mode
    const role=mode==='roles'?tabRole:actor
    const timed=isWork&&(step?.type==='timing'||step?.type==='hold')
    const low=step?.low??.57,high=step?.high??.88
    const inZone=timed&&meterValue>=low&&meterValue<=high
    world.draw({
      mode:renderMode,shot:cut?.shot||'',shotTime:cut?mode==='final'?1:range(age/cut.duration):0,
      t,dt,age,role,shift:cut?clipShift:g?.shift??0,free:g?.kind==='free',prize:p.route[role]?.prize??0,
      reduced:reduced(),low:dim(),openView:prefs.openView,
      card:isWork?(card.original||card):null,step:isWork?step:null,index:card?.originalIndex??(hit?hit.index:g?.index??0),
      actions:isWork?step?.actions||[]:[],meter:meterValue,held:keys.held,hit,lastTry,
      inZone,zoneCenter:(low+high)/2,assisted:help||prefs.easy,hover:keys.hover,drag:keys.drag,dragSource:keys.dragSource
    })
    needsDraw=false
  }
  function tick(now){
    requestAnimationFrame(tick)
    if(lost||book.stale||document.hidden)return
    if(expires&&now>=expires){show('snack',false);expires=0}
    const frozen=dialog.open
    if(frozen&&!needsDraw){paused=now;previous=now;return}
    const delta=previous?(now-previous)/1000:.016
    if(!needsDraw&&((['report','final','roles'].includes(mode)||reduced()&&mode!=='work'||mode==='rest')&&delta<.049||mode==='title'&&delta<.027))return
    previous=now
    const dt=frozen||paused?0:Math.min(.25,Math.max(.001,delta))
    paused=0
    if(mode==='work'&&!dim()&&dt>0&&age>.25){
      frames++;if(dt>.043)slow++
      if(frames>=90){
        if(slow>52){autoLow=true;sync()}
        slow=0;frames=0
      }
    }
    frame(dt,dt===0?0:delta)
  }
  await Promise.race([document.fonts.load('800 20px P','여름의 박자'),new Promise(resolve=>setTimeout(resolve,550))])
  world=createWorld(makeStage,()=>{
    lost=true;keys?.clear();sync()
    if(!book.stale)store()
    show('failure',true)
  },()=>{
    lost=false;show('failure',false);sync()
    if(mode==='work'||isFilm(mode))popup('pause')
  })
  keys=controls(world,gesture,action,msg=>{
    if(msg==='leverHelp'){showBanner('위로 끝까지 밀거나 아래 단추를 꾹 눌러요. 실수에 넣지 않았어요.',false);return} /* @episode 7 */
    if(msg==='start'){
      clockRunning=true
      if($('deskMsg').classList.contains('wrong')){show('deskMsg',false);hideMemo=0}
      return
    }
    if(msg==='holdHelp'&&step?.kind==='send'){showBanner('송신 키를 꾹 누르다가 초록 칸에서 떼요. 실수로 세지 않았어요.',false);return} /* @episode 9 */
    if(msg==='holdHelp'){showBanner('조금 더 누른 뒤 밝은 칸에서 떼요. 실수에 넣지 않았어요.',false);return}
    if(msg==='plateHelp'){showBanner('재료를 가운데 종이 위에 놓거나 한 번 눌러요.',false);return}
    if(msg==='dragHelp'){showBanner('화살표를 잡아 놓을 곳까지 끌거나 아래 버튼을 눌러요.',false);return}
    if(msg==='roundHelp'){showBanner('손짓 위에 동그라미를 그리거나 아래 단추를 길게 눌러요.',false,3.6);return}
    if(msg==='swipeHelp'){showBanner('끝까지 문지르거나 아래 버튼을 길게 눌러요.',false);return}
    sound.play(msg)
  })
  listeners();home()
  // 모음의 출근 버튼에서 타이틀을 한 번 더 거치지 않는다. 주소를 정리해 새로고침은 타이틀에서 시작한다.
  const hash=location.hash
  if(hash==='#rush'){
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    popup('rush')
  }else if(hash==='#play'||hash==='#quick'){
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    const savedRole=p.route[p.role]
    if(p.free&&p.last==='free')chooseMode('free')
    else if(savedRole?.work){routeKind='story';quick=hash==='#quick';startRole(p.role)}
    else if(!savedRole?.ending||ten)chooseMode('story',hash==='#quick')
    else if(savedRole.ending==='normal')chooseMode('story',true)
  }
  if(book.temporary||book.warning)notice(book.warning,6100)
  frame(0)
  show('loader',false)
  previous=performance.now()
  requestAnimationFrame(tick)
}

