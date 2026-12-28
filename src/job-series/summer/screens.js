import {artFor} from './action-art.js'
import {brand,button as btn,icon as i,round,esc,pad,award,ident} from './icons.js'
import {unlocked,accuracy,reunion,count,results,tryAgain,clock,coin,wageLabel,playable,names,jobs,wishes,wish,pending,speedRound,tipFor,instructionFor} from './shift.js'

const titles={7:['엔딩 크레딧이','끝나면'],8:['웃는 얼굴','안쪽'],9:['무대 뒤의','주인공'],10:['100번 주문,','열두 번째 저녁']}
const roleLines={minjae:'포장 라벨을 맞추고 배달 기사님께 건네요.',seoyun:'재료를 차례로 쌓고 변경 요청을 표시해요.',jinwoo:'손님을 맞고 주문을 두 동료에게 전해요.'}
const identities={minjae:'1~3편',seoyun:'4~6편',jinwoo:'7~9편'}
const typeLabel={tap:'누르기',timing:'타이밍',hold:'길게 눌러 떼기',drag:'끌어 놓기',swipe:'문지르기'}
const glyph={tap:'hand',timing:'target',hold:'watch',drag:'drop',swipe:'swish'}
const actName={intro:'프롤로그',normal:'다시 잇는 마음',ending:'진엔딩',extra:'세 사람의 저녁'}
const $=id=>document.getElementById(id)
export const set=(id,html)=>{$(id).innerHTML=html}
export const show=(id,yes)=>{$(id).hidden=!yes}
export const speak=msg=>{$('live').textContent=msg}
const control=(a,g,s,cls='',v='')=>btn(a,i(g)+'<span>'+s+'</span>',cls,v)
function updateSound(prefs){
  const mute=document.querySelector('button[data-do="mute"]')
  if(!mute)return
  const label=prefs.muted?'소리 켜기':'소리 끄기'
  mute.setAttribute('aria-label',label);mute.setAttribute('title',label)
  mute.innerHTML=i(prefs.muted?'mute':'sound')
}
export function stateButtons(prefs){
  updateSound(prefs)
  const full=document.querySelector('button[data-do="full"]')
  if(!(full instanceof HTMLElement))return
  full.hidden=!document.fullscreenEnabled
  const label=document.fullscreenElement?'전체 화면 종료':'전체 화면'
  full.innerHTML=i(document.fullscreenElement?'exit':'fullscreen')
  full.setAttribute('aria-label',label);full.setAttribute('title',label)
}
function startLabel(c,n){
  if(c.work)return '이어서 근무'
  if(c.ending==='normal')return '인계 다시 해 보기'
  if(c.ending==='ending')return '다시 플레이'
  return c.completed&&c.completed<n?(c.completed+1)+'번째 근무 시작':'근무 시작'
}
export function titleScreen(ep,p,book){
  const ten=ep.id===10,c=p.route[p.role]
  const first=!c.work&&!c.completed
  const cue=ten?'인물 고르기':first?'이야기 시작':startLabel(c,ep.shifts.length)
  const subtitle=ten?'세 사람의 버거 가게':ep.location+'　·　'+ep.job
  const quick=first||ten?control('quick','fast','바로 근무','quick'):control('intro','card','오프닝','quick')
  const home=control('hub','grid','작품 모음','collection')
  const epMark=brand(ep.id)
  set('front',`
    <div class="shade"></div>
    <header class="navTop"><div>${home}<small class="saveTag">${book.status}</small></div><div>${round('mute','sound','소리 끄기')}${round('options','sliders','설정')}${round('full','fullscreen','전체 화면')}</div></header>
    <div class="cover">
       ${epMark}
       <h1 aria-label="${ep.title}"><span>${titles[ep.id][0]}</span><em>${titles[ep.id][1]}</em></h1>
       <p class="subline">${subtitle}</p>
       <div class="entry">${btn('start',i('play')+'<span>'+cue+'</span>','go')}${quick}</div>
       ${book.warning?'<p class="warning">'+book.warning+'</p>':''}
    </div>
    <footer class="navBottom">
      ${control('rush','watch','60초 도전','rush')}
      ${control('free','infinity',p.free?'무한 이어서':'무한 알바','endless'+(unlocked(p)?' open':'')+(unlocked(p)?'':' locked'))}
      ${control('journal','book','직업 수첩')}
      ${control('records','card','내 기록')}
      ${control('how','help','조작법','how')}
    </footer>`)
  stateButtons(p.prefs)
}
export function roleScreen(p,kind,book){
  const storage=book.guest?'일회 체험 기록은 이 창에서만 남아요.':book.temporary?'임시 기록은 이 창에서만 남아요.':book.lesson?'수업이 끝나면 기록을 내려받으세요.':'인물별로 진도가 따로 저장돼요.'
  const rush=kind==='rush',free=kind==='free'
  function row(role){
    const c=p.route[role],name=names[role]
    const tag=free?'무한 알바':rush?'최고 '+c.rush.toLocaleString('ko-KR')+'점':c.ending==='ending'?'진엔딩 완료':c.ending==='normal'?'인계 복습':c.work?'이어서 근무':c.completed?(c.completed+1)+'번째 근무':identities[role]+' 주인공'
    const src=document.querySelector('img[data-portrait="'+role+'"]')?.getAttribute('src')||'art/'+role+'.png'
    const portrait='<img src="'+src+'" alt="" width="115" height="115" draggable="false">'
    return btn('choose',portrait+'<span><small>'+tag+'</small><strong>'+name+'</strong><b>'+jobs[role]+'</b><span class="responsibility">'+roleLines[role]+'</span></span>'+i('more'),'role '+role,role)
  }
  set('curtain',`<div class="chooseCast"><div class="chooseHead">${round('home','back','타이틀로 돌아가기')}<div><small>노을버거　/　${rush?'60초 도전':free?'무한 알바':'이야기 근무'}</small>
    <h2>오늘은 누구로 일할까요?</h2></div></div>
    <p>한 명을 고르면 두 동료가 함께 일해요.</p>
    <div id="people">${playable(10).map(row).join('')}</div>
    <div class="chooseFoot">${reunion(p)?control('extra','spark','세 시점 후일담','go'):'<span>세 사람 모두 성인입니다. '+storage+'</span>'}</div></div>`)
}
export function movieScreen(mode,shots,j,auto){
  const shot=shots[j]
  const next=j===shots.length-1?mode==='intro'?'출근':'마치기':'다음'
  set('cut',`<div class="filmTop"><div>${round('pause','pause','일시 정지')}<strong>${actName[mode]}</strong><small>${pad(j+1)} / ${pad(shots.length)}</small></div>${btn('skip',(mode==='intro'?'바로 일하기':'건너뛰기')+i('fast'),'skip')}</div>
  <div class="subtitles"><div class="subBody"><div class="actor"><b>${esc(shot.speaker)}</b>${btn('auto',auto?'자동 재생':'직접 넘기기','auto','',auto?'자동 재생 끄기':'자동 재생 켜기')}</div>
    <p>${esc(shot.line)}</p><div class="filmline"><span id="filmBar"></span></div></div>
    ${btn('nextCut','<span>'+next+'</span>'+i('next'),'cutNext')}</div>`)
  speak(shot.speaker+'　'+shot.line)
}
function popcornScale(retry){ /* @episode 7 */
  const meter=$('meter') /* @episode 7 */
  meter.classList.add('deviceOnly') /* @episode 7 */
  meter.querySelector('p').textContent=retry?'주황 ◆는 지난 위치예요':'왼쪽 눈금의 밝은 칸에서 떼요' /* @episode 7 */
} /* @episode 7 */
function radioScale(retry){ /* @episode 9 */
  const meter=$('meter') /* @episode 9 */
  meter.classList.toggle('deviceOnly',!retry) /* @episode 9 */
  meter.querySelector('p').textContent=retry?'주황 표시는 지난 위치':'무전기 화면의 초록 칸에서 떼요' /* @episode 9 */
} /* @episode 9 */
export function missMarker(value){
  const meter=$('meter')
  const has=Number.isFinite(value)
  meter.classList.toggle('previous',has)
  if(has){
    meter.classList.remove('deviceOnly')
    if($('hud').dataset.scene==='fillcorn')popcornScale(true) /* @episode 7 */
    if($('hud').dataset.scene==='send')radioScale(true) /* @episode 9 */
    meter.style.setProperty('--lastTry',(value*100).toFixed(2)+'%')
  }else meter.style.removeProperty('--lastTry')
}
export function workScreen(ep,g,cards,card,step,prefs,easy){
  const repair=g.kind==='repair',rush=g.kind==='rush',free=g.kind==='free'
  const day=ep.shifts[g.shift]
  const n=card.original?'한 동작 연습':rush?'60초 도전':repair?'인계 복습':free?'무한 근무':g.kind==='practice'?'다시 해 보기':(g.shift+1)+'일 차'
  const zone=card.zone
  const total=count(cards)
  const badge=card.incident?'<span class="incident">'+i('lightning')+'돌발</span>':card.critical?'<span class="critical">'+i('flag')+'인계</span>':''
  set('leftBtns',round('pause','pause','일시 정지')+(ep.id===8?control('rest','rest','잠깐 쉬기','relief'):''))
  set('where',i(ident[ep.id],'station')+badge+'<span class="meta"><span>'+n+'</span><em>·</em><span>'+zone+'</span></span><span class="meta-title"><em>/</em>'+card.title+'</span>')
  $('where').querySelector('.meta').setAttribute('data-score',g.points.toLocaleString('ko-KR')+'점')
  const note=$('assemblyNote')
  note.hidden=!step.recipe||!step.omit
  if(!note.hidden){
    let layer=0
    const lines=step.recipe.map(item=>{
      const skip=step.omit===item,placed=!skip&&layer++<step.built.length
      return '<span class="'+(skip?'omit':placed?'done':layer===step.built.length+1?'nextLayer':'')+'">'+esc(item)+'</span>'
    })
    set('assemblyNote','<div><b>기본 순서 <em>'+esc(step.omit)+' 제외'+(step.combo?' · 패티 2장':'')+'</em></b><div>'+lines.join('')+'</div></div>')
    if(ep.id===10)note.querySelector('b').textContent=step.combo?'조립 순서 · 패티 2장':'조립 순서' /* @episode 10 */
  }
  const instruction=$('prompt')
  instruction.textContent=instructionFor(step,easy)
  // 입체 소품에 인쇄된 정보도 같은 순간에 읽을 수 있게 한다.
  if(step.clue)instruction.setAttribute('aria-label',instruction.textContent+' '+step.clue)
  else instruction.removeAttribute('aria-label')
  set('scores',`<div class="scoreBlock"><small id="scoreTop">${rush?'남은 시간':'출근 '+day.time+'　·　'+(ep.id===10?names[g.role]:ep.location)}</small><div class="numbers">${rush?'<strong id="clock">'+clock(Math.ceil(speedRound-g.elapsed))+'</strong>':''}<b id="points">${g.points.toLocaleString('ko-KR')}</b><span>점</span></div></div>${round('hint','idea','힌트 보기 (H)')}`)
  $('track').setAttribute('aria-label','업무 '+(g.at+1)+' / '+cards.length)
  set('track',cards.map((a,j)=>'<span class="'+(j<g.at?'complete':j===g.at?'current':'future')+'" style="flex:'+a.steps.length+'"><i style="width:'+(j<g.at?100:j===g.at?g.index*100/a.steps.length:0)+'%"></i></span>').join(''))
  set('taskType',i(glyph[step.type]||'hand')+(easy&&['hold','timing','swipe'].includes(step.type)?'도움 조작':typeLabel[step.type]||'누르기'))
  set('taskLabel',step.source?'<b>'+step.source.label+'</b> '+i('next')+' 놓을 곳 선택':step.type==='swipe'&&!easy?(step.mirror?'둥글게 그려요':step.kind==='strike'?'표에 줄을 그어요':'표면을 문질러요'):'')
  set('cue','<b id="chain" class="'+(g.combo>=3?'hot':'')+'" data-steps="'+(g.combo%5)+'">'+(g.combo>=2?i('lightning')+g.combo+' 연속':'')+'</b><span class="numDone">'+(rush?('일반 '+g.timedDone+'건'):(g.done+1)+' / '+total)+'</span>')
  const pictures=artFor(step)
  $('actions').classList.toggle('illustrated',!!pictures[0])
  $('actions').classList.toggle('amountKeys',!!step.amounts)
  $('actions').classList.toggle('tight',step.actions.length>2&&step.actions.some(a=>a.label.length>5))
  set('actions',step.actions.map((a,idx)=>'<button type="button" class="key" data-key="'+a.id+'" aria-keyshortcuts="'+(idx+1)+'"><kbd>'+(idx+1)+'</kbd>'+pictures[idx]+'<span>'+esc(a.label)+'</span></button>').join(''))
  $('actions').style.setProperty('--keys',step.actions.length)
  $('strip').insertBefore($('meter'),$('cue'))
  const gauge=step.type==='timing'||step.type==='hold'||step.type==='swipe'
  show('meter',gauge&&!easy)
  const previous=g.slip?.at===g.at&&g.slip?.index===g.index?tryAgain(g,cards)?.meter:card.reference
  missMarker(!easy&&gauge?previous?.value:undefined)
  $('deck').classList.toggle('gauged',gauge&&!easy)
  if(gauge){
    const swipe=step.type==='swipe'
    $('meter').classList.toggle('swipe',swipe)
    $('meter').style.setProperty('--lower',(step.low??.57)*100+'%')
    $('meter').style.setProperty('--width',((step.high??.88)-(step.low??.57))*100+'%')
    const beat=ep.id===8&&step.scene==='dance'&&step.type==='timing'
    const shutter=ep.id===8&&step.scene==='camera'&&step.type==='timing'
    const localCue=beat?'북채 끝이 북에 닿을 때!':shutter?'두 표시 사이에서 셔터!':
      ep.id===7&&step.view==='scan'?'바코드 틀 안에서 눌러요':ep.id===9&&step.kind==='send'?'무전기 표시 안에서 떼요':''
    const cueText=ep.id===9&&step.kind==='send'&&previous?.value!=null?'주황선은 지난 송신 위치예요':previous?.value==null?localCue:''
    $('meter').classList.toggle('deviceOnly',!!cueText)
    $('meter').querySelector('p').textContent=cueText||(step.mirror?'원을 그리거나 단추를 꾹 눌러요':step.kind==='strike'?'긋거나 단추를 꾹 눌러요':step.view==='lane'?'위로 밀거나 단추를 꾹 눌러요':swipe?'문지르거나 버튼을 꾹 눌러요':step.type==='hold'?(ep.id===7?'밝은 칸에서 떼요':'꾹 누르다 밝은 칸에서 떼요'):'밝은 칸에 올 때 눌러요')
    if(!easy&&!swipe&&step.actions.length===1)$('actions').firstElementChild.setAttribute('data-now',step.type==='hold'?'지금 떼요':'지금!')
    if(step.view==='fillcorn')popcornScale(previous?.value!=null) /* @episode 7 */
    if(ep.id===9&&step.kind==='send')radioScale(Number.isFinite(previous?.value)) /* @episode 9 */
  }
  if(easy&&gauge)$('taskLabel').textContent='한 번만 눌러요'
  if(step.scene==='stack')set('taskType',i('drop')+'누르거나 접시로 끌기')
  if(prefs.large)$('hud').classList.add('large')
  else $('hud').classList.remove('large')
  $('top').classList.toggle('event',!!card.incident)
  $('hud').dataset.kind=g.kind
  $('hud').dataset.scene=step.kind||step.scene||step.view||''
  $('hud').dataset.type=step.type
  $('deck').classList.remove('unlocked')
}
export function showHint(step,guide=false,easy=false){
  $('deskMsg').className='paper insight'
  const valid=step.actions.find(a=>!a.bad)
  for(const b of document.querySelectorAll('[data-key]'))b.classList.toggle('guide',guide&&b.getAttribute('data-key')===valid?.id)
  const message=easy&&['hold','timing','swipe'].includes(step.type)?'지금 한 번 눌러도 돼요. 시간은 재지 않아요.':tipFor(step)
  set('deskMsg',i('idea')+'<span>'+esc(message)+'</span>')
  show('deskMsg',true)
  speak(message+(guide&&valid?' 선택 항목 '+valid.label:''))
}
export function sparks(where,good,perfect,reduced){
  const box=$('response')
  box.hidden=!good
  if(!good)return
  const n=reduced?0:perfect?12:7
  const x=Math.max(64,Math.min(where.w-64,where.x))
  box.style.left=x+'px';box.style.top=Math.max(44,Math.min(where.h-32,where.y-18))+'px'
  box.className='positive'
  let html=''
  for(let j=0;j<n;j++){
    const r=(j%3)*12+34,a=j*2*Math.PI/n
    html+='<i style="--dx:'+Math.round(Math.cos(a)*r)+'px;--dy:'+Math.round(Math.sin(a)*r)+'px;--turn:'+(j*90)+'deg"></i>'
  }
  box.innerHTML=html+'<b>'+(perfect?i('spark')+'정확!':i('check')+'좋아요')+'</b>'
}
export function reportScreen(ep,p,g,cards,saved,paid=false){
  const rush=g.kind==='rush',repair=g.kind==='repair',free=g.kind==='free',practice=g.kind==='practice'
  const story=g.kind==='story',final=story&&g.shift===ep.shifts.length-1,recover=final&&pending(g,cards)
  const pay=story||free
  const day=ep.shifts[g.shift]
  const c=p.route[g.role]
  const note=cards[g.wrong.at(-1)]||cards.find(a=>a.critical)||cards.find(a=>a.incident)||cards.at(-1)
  const title=rush?'60초 도전 완료':repair?'마지막 인계를 마쳤어요':practice?'다시 해낸 한 장면':free?'오늘도 무사히 마감':day.name
  const head='<span>'+i(ident[ep.id])+' '+(ep.id===10?names[g.role]+' · '+jobs[g.role]:ep.location)+'</span><span>'+(rush?'기록 도전':repair?'인계 복습':practice?'복습':free?'무한 알바':(g.shift+1)+'일 차')+'</span>'
  const line=pay?'<b>'+coin(ep.wage)+'</b>':rush?'<b>'+g.points.toLocaleString('ko-KR')+'점</b>':'<b>복습 완료</b>'
  const stats=[[g.done+'회','완료'],[accuracy(g)+'%','정확도'],[g.top+'회','최장 연속'],[rush?clock(speedRound):clock(Math.round(g.elapsed)),'조작 시간']]
  const saveRow=story&&ep.id<10&&!paid?`<div class="allocation"><span>연습비로 얼마를 모을까요?</span><div>${[0,Math.floor(ep.wage/2),ep.wage].map((v,j)=>'<button class="choice" aria-pressed="'+(v===saved)+'" type="button" data-do="savePart" data-value="'+v+'">'+['생활비로','절반 저축','전액 저축'][j]+'</button>').join('')}</div>
   <small>연습 장부　${coin(c.savings+saved)}　·　${wishes[wish(ep,c.savings+saved)]} ${final?'':'예상'}</small></div>`:''
  const showGoal=free&&p.freeEarned+(paid?0:ep.wage)>=p.goal
  const progress=free?'<p class="goalLine">'+(showGoal?'목표 달성! ':'누적 수입 ')+coin(p.freeEarned+(paid?0:ep.wage))+' / '+coin(p.goal)+'</p>':''
  const next=rush?'다시 도전':practice?'기록으로':final||repair?'결말 보기':free?'다음 근무':'정산 후 다음 날로'
  const result=rush?'급여와 분리한 연습 기록이에요. 다음에도 같은 번호로 도전할 수 있어요.':recover?'마지막 인계에 놓친 부분이 있었어요. 결말을 본 후 인계만 다시 해 볼 수 있어요.':repair?'다음 조가 내용을 확인했어요. 진엔딩으로 이어집니다.':free?note.reply:day.after
  const memo=rush?'이번 기록':g.kind==='repair'||practice?'급여와 원래 기록은 그대로예요.':(paid?'수령 완료':wageLabel(ep))
  const lesson=ep.notes[note?.note]
  const rating=results(g),retry=tryAgain(g,cards)
  const reflection=retry&&!rush?'<b>'+esc(retry.title)+'</b><span>'+esc(retry.body)+'</span>':rush?'<b>다시 만날 근무 번호</b><em>'+String(g.origin||g.seed)+'</em>':'<b>'+esc(free&&lesson?lesson.name:note.title)+'</b><span>'+esc(free&&lesson?lesson.tip:note.reply)+'</span>'
  const single=retry&&!rush&&!practice
  const panel=single
    ?btn('rehearse',reflection+'<em class="againIcon">'+i('replay')+'연습</em>','reflection coaching drill',g.slip.at+'/'+g.slip.index)
    :'<div class="reflection'+(retry&&!rush?' coaching':'')+'">'+reflection+'</div>'
  set('curtain',`<section class="paperEnd" aria-label="정산 결과">
    <div class="stub"><div class="slipHead">${head}</div>
      <h2>${title}</h2>
      <div class="amount"><span>${memo}</span>${line}</div>
      <div class="reportScore">${award(rating.stars)}<span>${rush?'최고 '+c.rush.toLocaleString('ko-KR')+'점':g.points.toLocaleString('ko-KR')+'점'}</span></div>
      <p class="ratingNote">${esc(rating.caption)}${g.hints?' · 힌트 '+g.hints+'회':''}</p>
      <div class="stats">${stats.map(([n,name])=>'<span><b>'+n+'</b>'+name+'</span>').join('')}</div>
      ${saveRow}${progress}
    </div>
    <div class="word"><span class="eyebrow">${rush?'한 번 더':free?'동료가 보낸 소식':'퇴근길 한 줄'}</span>
      <p>${esc(result)}</p>
      ${panel}
      <div class="second">${!rush?control('daylog','clipboard','근무 일지','textBtn'):''}${note?.note!=null&&!rush&&!g.wrong.length?control('read','book','현장 이야기','textBtn',note.note):''}
      ${g.wrong.length&&!rush&&!practice&&!repair?control('review','replay','놓친 업무 복습','textBtn'):''}</div>
      <div class="settleBtns">${btn('accept',next+i('next'),'go')}${btn('finish',practice?'복습 마치기':pay&&!paid?'정산 후 마치기':'타이틀로','linkBtn')}</div>
    </div>
   </section>`)
}
export function finishScreen(ep,p,g,mode,replay){
  const c=p.route[g.role]
  const normal=mode==='normal',extra=mode==='extra'
  const canRepair=c.ending==='normal'&&normal
  const headline=normal?'다음 조에 남긴 한 줄':extra?'세 사람의 저녁':ep.id===10?'한 자리를 남겨 두었어요':'여름의 한 페이지'
  const prize=ep.id===10?Object.values(p.route).filter(c=>c.ending==='ending').length+' / 3명 진엔딩':wishes[c.prize]+'　·　연습비 '+coin(c.savings)
  const msg=canRepair?'인계 한 번을 더 연습하면 진엔딩이 열려요. 급여는 그대로예요.':extra?'세 사람의 시점으로 같은 저녁을 완성했어요.':normal?ep.title:'이제 무한 알바에서 내 수입 목표에 도전할 수 있어요.'
  const start=canRepair?control('repair','replay','인계 복습','go'):!extra&&reunion(p)&&!p.extra?control('extra','spark','세 시점 후일담','go'):control('free','infinity','무한 알바','go')
  set('curtain',`<section class="souvenir">
    <div class="miniMark">${i('spark')} ${extra?'후일담':normal?'일반 엔딩':'진엔딩'} ${replay?'다시 보기':''}</div><h2>${headline}</h2>
    <p>${msg}</p><small>${prize}</small>
    <div class="outroActions">${start}${!normal?control('memory','mail','기념품 보기','quick',g.role+'/'+mode):''}${ep.id===10&&!extra?control('start','person','인물 고르기','quick'):''}${btn('home','타이틀로','linkBtn')}</div>
   </section>`)
}
export function breakScreen(){
  set('curtain',`<section class="sleep"><strong>${i('rest')} 그늘에서 잠깐</strong><p>물 한 모금 마시고 충분히 쉬어요. 준비되면 하던 일로 돌아와요.</p><small>남은 시간과 연속 기록은 그대로예요.</small>${btn('backToWork','다시 일하기'+i('next'),'go')}</section>`)
}

