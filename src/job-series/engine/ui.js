import {edition,chapters,beats,facts,outcomes} from './work.js'
import {meta} from './special.js'
import {gesture} from './hands.js'
import {transferable} from './transfer.js'
import {medal} from './challenge.js'
import {station,remaining,controls,finished,used,indexOfDay,reward,score,cash,isFilm,checkedItem,availableTargets,formatTime,laneChoice,atClock,canWalk,carryLimit,recheckDue,loggingPlace,quickResult} from './model.js'

const $=s=>document.querySelector(s)
const e=edition,restaurant=e.id===5
const shiftName=g=>g.free?'자유 근무 '+(g.day+1)+'회':e.days[g.day]
const ticketDate=g=>g.free?'자유 근무':(g.day+1)+'장 · '+e.days[g.day]
function guidance(a,item){
  if(a.questions&&item?.id==='request')return '가방이 놓인 자리와 일행이 함께 앉고 싶은지 생각해 봐요.'
  if(a.choice&&item?.id==='seat'&&a.seatHint)return a.seatHint
  if(a.seatSearch&&!item?.to)return '의자마다 손잡이가 달린 보라색 가방이 있는지 살펴요.'
  if(a.windows)return '입장 예정 시각을 두 운영 구간과 비교해요. 어디에도 들지 않으면 직원 확인이 필요해요.'
  if(a.chairCheck)return '금색 원을 따라가며 등받이와 통로 사이의 여유를 비교해요.'
  if(a.id==='size'&&a.portion)return '두 분이 드실 만두를 더한 뒤 접시별 견본의 개수를 세어 봐요.'
  if(a.registration&&item?.id==='location')return '점검표의 번호를 다시 떠올려요. 주방 왼쪽에서 시계 방향으로 세요.'
  if(a.linen)return '테두리 안쪽으로 금색 선이 접힌 곳을 찾아서 바깥쪽으로 당겨요.'
  if(a.lane&&item?.id==='pass')return '쟁반 양쪽 손과 카트 손잡이 사이의 여유를 보세요.'
  if(a.walk)return '전표에 적힌 손님의 옷차림이나 들고 있는 물건을 찾아요.'
  if(a.clock&&item?.id==='time')return a.clock.prompt
  const cues={scan:'주방을 위로 놓고 1번에서 오른쪽으로 돌아보세요.',glass:'컵의 입구 둘레에 자국이 있는지 빛에 비춰 봐요.',
    setting:'매트의 자수와 지금 집은 물건의 윤곽을 맞춰 보세요.',reserve:'가방 옆에서 번호가 커지는 쪽을 보세요. 8번 다음은 1번이에요.',
    pickup:'상 위의 음식과 하객의 표정을 함께 확인하세요.',signs:'카드에 찍힌 회차와 입구 시각을 비교하세요.',
    check:'포스와 주방 주문서의 식탁별 메뉴가 같은지 비교하세요.',pay:'남은 금액과 지금까지 승인한 횟수를 보세요.'}
  return cues[a.id]||'물건의 상태와 동료가 맡은 역할을 확인해요. 한 번 더 누르면 답을 볼 수 있어요.'
}
const places={
  floor:'식당 홀',table:'손님 식탁',bowls:'주문 확인',pass:'주방 전달',pickup:'포장대',ledger:'계산대',
  signs:'안내 데스크',setting:'원탁 준비',glass:'식기 확인',place:'테이블 세팅',seats:'좌석 관리',
  hall:'하객 안내',requests:'동료 호출',sorting:'퇴식대',service:'연회장 근무'
}
const settingTip={
  plate:'접시 가장자리를 잡고 매트 가운데에 놓아요. 여기가 다른 식기를 맞출 기준이에요.',
  fork:'포크는 손잡이를 잡아요. 손님이 앉아 바라볼 때 접시 왼쪽에 놓아요.',
  knife:'나이프는 손잡이를 잡고 접시 오른쪽에 놓아요. 칼날은 접시 쪽을 향해요.',
  napkin:'냅킨은 고리를 잡고 접시 위에 올려요. 부채꼴 주름이 눌리지 않게 해요.',
  glass:'입이 닿는 컵 가장자리를 피해 아래를 잡아요. 나이프 끝 쪽인 오른쪽 위에 놓아요.'
}
const symbols={
  chair:'<path d="M5 13V5q0-2 2-2h10q2 0 2 2v8M4 13h16v4H4zM6 17v4m12-4v4"/>',
  refill:'<path d="M6 3h12l-2 18H8ZM7 11q3-2 5 0t5 0"/>',
  camera:'<path d="M8 5 10 3h4l2 2h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><circle cx="12" cy="12" r="4"/>',
  start:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
  resume:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
  reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/>',
  free:'<path d="M12 12C5-2-3 19 6 18c5 0 8-12 12-12 8 0 5 20-6 6Z"/>',
  puzzles:'<path d="M4 7a2 2 0 0 1 2-2h3a3 3 0 1 1 6 0h3a2 2 0 0 1 2 2v4a3 3 0 0 0 0 6v2H4v-3a3 3 0 1 0 0-6Z"/>',
  instant:'<path d="m5 6 6 6-6 6m8-12 6 6-6 6"/>',
  diner:'<path d="M2 11h20c-1 10-19 10-20 0Zm5 10h10M7 7c2-2-2-3 0-5m5 5c2-2-2-3 0-5m5 5c2-2-2-3 0-5"/>',
  banquet:'<circle cx="8" cy="13" r="6.4"/><circle cx="16" cy="13" r="6.4"/><path d="M10 3h4l-2 3Z"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+symbols[k]+'</svg>'
const trade=icon(restaurant?'diner':'banquet')
export const btn=(act,label,id=undefined,style='gold',attrs='')=>'<button class="'+style+'" data-act="'+act+'" data-id="'+(id??'')+'" '+attrs+'>'+label+'</button>'
export const note=(id,label='취재 기록 보기')=>'<a class="source" href="guide.html#case'+id+'" target="_blank" rel="noopener">'+label+' ↗</a>'
const line=(k,v)=>'<div class="line"><span>'+k+'</span><b>'+v+'</b></div>'
const stars=n=>'<div class="stars" aria-label="별 '+n+'개">'+'★'.repeat(n)+'<i>'+'★'.repeat(3-n)+'</i></div>'
const ticket=(head,body)=>'<div class="slip"><label>'+head+'</label><p>'+body+'</p></div>'
export const choicesFor=availableTargets
// 작업대에서 발견할 수 있는 사실만 보여 주고, 정답 위치는 요청한 도움에서만 공개한다.
function evidence(a,g){
  if(a.windows)return '<div class="schedule windows" role="note" aria-label="오늘 식사 운영 시간">'+
    a.doorNames.map((label,i)=>'<span>'+label+' <b>'+a.windows[i]+'</b></span>').join('')+'</div>'
  if(a.choice&&g.done.length)return '<div class="cue" role="note"><strong>일행의 요청</strong><span>'+
    (a.partyRequest||(a.split?'“두 명은 가운데, 나머지 다섯 명은 옆 탁자에 앉을게요.”':'“일곱 명이 한 탁자에 같이 앉고 싶어요.”'))+'</span></div>'
  if(a.seatSearch&&g.done.length)return '<div class="cue" role="note"><strong>가방 주인</strong><span>“제 옆자리요? 할머니가 음식을 담으러 가셨어요.”</span></div>'
  if(a.id==='signs'||a.id==='ticket'&&!restaurant){
    const rooms=a.id==='ticket'?a.doorNames:['왼쪽 홀','오른쪽 홀']
    return '<div class="schedule" role="note" aria-label="예식 시간표"><strong>예식 시간표</strong>'+
      a.doorHours.map((hour,i)=>'<span>'+rooms[i]+' <b>'+hour+'</b></span>').join('')+'</div>'
  }
  const data=atClock(g)?['출퇴근 기록',a.clock.clue]:
    a.walk&&!laneChoice(g)?['주방 메모',a.signal]:
    a.id==='scan'?['점검표',a.table+'번　·　의자 아래 확인']:
    a.id==='water'?['호출 기록','빈 물컵을 든 손님 · 손짓 확인']:
    a.id==='parcel'?['인수 목록','방문 1묶음　／　배달 2묶음']:
    a.id==='pay'?(g.done.length?['승인 내역','첫 손님 '+cash(a.shares?.[0]??a.total/2)+' 결제 완료']:['손님 요청',a.splitRequest||'“두 명이 같은 금액으로 나눠 낼게요.”']):
    a.id==='relay'?['새 호출','테이블 '+a.need+'　·　수저 부족']:a.clue
  return data?'<div class="cue" role="note"><strong>'+data[0]+'</strong><span>'+data[1]+'</span></div>':''
}
function balance(a,g){
  return a.total-(g.done.length?(a.shares?.[0]??a.total/2):0)
}
function prompt(g,a,item,assist){
  if(a.id==='pay'&&g.done.length)return '첫 승인은 끝났어요. 두 번째 손님께 받을 잔액을 포스에서 확인해요.'
  if(a.id==='bag'&&used(g,'location'))return used(g,'cloth')?'식탁을 닦았어요. 두 분이 쓸 수저를 준비하세요.':'가방을 발견한 식탁을 기록했어요. 손님이 앉기 전에 식탁을 닦아요.'
  if(a.cleanup&&!atClock(g))return item?.id==='wipe'?'두 분이 떠나고 동료가 나머지 식기를 거뒀어요. 자국이 남은 쪽을 닦아요.':'어느 쪽 식기를 먼저 치워도 될까요? 손님이 남긴 표시를 살펴요.'
  if(a.inspection&&item?.id==='remove')return '테두리를 살피고 잔을 세척 또는 사용 칸에 직접 옮겨요.'
  if(a.inspection&&item?.id==='fresh')return a.stained?'자국이 있던 잔은 세척대로 보냈어요. 교체 잔의 가장자리도 확인해요.':'사용할 잔을 준비대에 놓아요.'
  if(a.readback&&item?.id==='confirmSize')return '“그 접시로 할게요.” 국수 한 그릇과 함께 주문하신 만두 수를 소리 내어 확인해요.'
  if(a.id==='size'&&item?.id==='confirmSize')return '“네, 만두 '+a.portion+'개로 할게요.” 손님이 고른 양을 주방에 전하세요.'
  if(loggingPlace(g))return '분실물 담당자가 가방을 받았어요. 어느 식탁에서 발견했는지 기록하세요.'
  if(a.linen&&item?.id==='tension')return '금테가 위로 말려 올라온 한 곳을 찾아 바깥으로 당겨요.'
  if(a.linen&&item?.id==='smooth')return '당긴 자락이 다른 쪽과 맞네요. 가운데 남은 주름을 쓸어 정리해요.'
  if(laneChoice(g))return a.info
  if(a.walk)return '메모 속 손님을 찾아요. 카트를 피해 안전하게 옮기세요.'
  if(atClock(g))return a.clock.prompt
  if(a.id==='setting'&&item){
    if(assist)return settingTip[item.id]
    return ({plate:'접시의 가장자리만 잡으세요. 매트의 금실 자수를 봐요.',fork:'포크의 손잡이만 잡고, 끝이 여러 갈래인 자수를 찾아요.',
      knife:'손잡이를 잡고 칼날이 접시를 향하게 놓아요.',napkin:'고리를 잡고 부채 주름이 눌리지 않게 놓아요.',glass:'입이 닿는 가장자리는 피하고, 작은 원형 자수를 찾아요.'})[item.id]
  }
  if(a.followup&&g.done.length)return a.followup
  if(a.choice&&g.done.length)return '이미 쓰는 좌석을 제외하고 일행의 요청에 맞는 곳을 안내하세요.'
  if(a.seatSearch&&g.done.length)return '손님에게 물어봤어요. 가방 주인까지 포함해 몇 자리를 사용 중으로 표시할까요?'
  return a.info
}
export function makeUI(){
  const home=$('#home'),film=$('#cinema'),panel=$('#board'),hud=$('#banner'),modal=$('#modal')
  const story=$('#storyActions'),actions=$('#choices')
  const angle=document.createElement('button')
  angle.id='inspect';angle.hidden=true
  angle.dataset.act='inspect';angle.setAttribute('aria-keyshortcuts','V')
  $('#view').appendChild(angle)
  const surveyBar=document.createElement('nav')
  surveyBar.id='survey';surveyBar.hidden=true
  surveyBar.setAttribute('aria-label','식탁 둘러보기')
  surveyBar.innerHTML=btn('pan','‹','-1','pan','aria-label="이전 식탁"')+'<b aria-live="polite"></b>'+btn('pan','›','1','pan','aria-label="다음 식탁"')
  $('#view').appendChild(surveyBar)
  const nextStep=document.createElement('div')
  nextStep.id='auto-step';nextStep.hidden=true
  nextStep.setAttribute('role','status')
  nextStep.innerHTML='<b></b><progress max="1" id="auto-progress" aria-label="다음 일까지 남은 시간"></progress>'
  $('#view').appendChild(nextStep)
  $('#world').setAttribute('role','img')
  $('#world').setAttribute('aria-live','polite')
  let previous=''
  $('.wordmark .label b').innerHTML=trade
  if(restaurant)$('#pad').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor"><path d="M50 5l-7 10h14ZM50 95l-7-10h14ZM5 50l10-7v14ZM95 50l-10-7v14Z"/></svg>')
  // 작은 화면에서는 다른 곳에 이미 있는 설명부터 줄이고, 항목을 밀어 옮길 공간은 남긴다.
  function fit(){
    if(panel.hidden)return
    panel.classList.remove('trim','tight')
    if(panel.scrollHeight>panel.clientHeight+1)panel.classList.add('trim')
    if(panel.scrollHeight>panel.clientHeight+1)panel.classList.add('tight')
  }
  window.addEventListener('resize',fit)
  function title(p,warning){
    const menu=(action,title,caption)=>btn(action,'<i>'+icon(action==='start'&&p.story?'reset':action)+'</i><b>'+title+'</b><small title="'+caption+'">'+caption+'</small><span>›</span>','','choice')
    const resume=p.story,again=p.free
    const desc=resume?(resume.phase==='ending'?'마지막 이야기':(resume.day+1)+'장 · '+chapters[resume.day].name):''
    actions.innerHTML=(resume?menu('resume','이어서 하기',desc):'')+
      menu('start',resume?'새 이야기':'이야기 시작',chapters.length+'장 · '+(restaurant?'점심 근무':'주말 예식'))+
      (resume?'':btn('instant',icon('instant')+'바로 근무','','shortcut','title="첫 장의 이야기와 안내를 건너뛰고 바로 시작해요"'))+
      menu('free',again?'자유 근무 계속':'자유 근무',p.unlocked.length?p.career+'회 완료':'첫 장 마친 후')+
      menu('puzzles','특별 근무',p.puzzle?'풀이 중 · '+p.puzzle.roll:meta.title)
    $('#book-count').textContent=p.cases.length?' '+p.cases.length+'/9':''
    $('#warning').textContent=warning;$('#warning').hidden=!warning
    $('#tools [data-act=full]').hidden=!document.fullscreenEnabled
  }
  function cinema(g,replay){
    const i=g.beat
    $('#chapter').textContent=i<=2?'첫 출근 · '+e.days[0]:i===3?chapters[g.day].name:i===8?'다음 날':'근무를 마치고'
    $('#speaker').textContent=beats[i][0];$('#line').textContent=beats[i][1]
    $('#skip').hidden=i>3
    let html=btn('next',i===2?'근무 시작':i===3?'현장으로':i===8?(replay?'사진첩으로':'이야기 마치기'):'다음　→')
    if(i===5)html=btn('choose','동료들과 한 장','1')+btn('choose','일터만 담기','0','outline')
    if(i===6||i===7)html=btn('savePhoto','사진 저장','','outline')+btn('next','다음　→')
    story.innerHTML=html
  }
  function preface(p,g,chapter){
    const terms=g.jobs[0]?.shiftTerms??g.jobs.find(task=>task.clock)?.clock.terms??e.hours
    const tasks=g.jobs.map((v,i)=>'<li><b>'+String(i+1).padStart(2,'0')+'</b>'+(v.id==='incident'?'예상 밖의 현장 연락':v.title)+'</li>').join('')
    const calendar=g.free?'':'<ol class="calendar" aria-label="출근일">'+e.days.map((name,i)=>
      '<li class="'+(g.day===i?'now':p.unlocked.includes(i)?'past':'')+'">'+(restaurant?name.slice(0,1):(i+1)+'주 토')+'</li>').join('')+'</ol>'
    return '<div class="tag">'+ticketDate(g)+'　·　'+terms.summary+'</div><h2>'+chapter.name+'</h2>'+calendar+
      ticket(chapter.who,chapter.line)+'<ol class="today'+(g.jobs.length>5?' roster':'')+'">'+tasks+'</ol>'+btn('next','오늘의 근무 시작　→')
  }
  function grade(g){
    const why=g.faults?'다시 시도 '+g.faults+'회':'실수 없이 마침'
    return '<div class="grade">'+stars(score(g))+'<b>'+why+'</b>'+
      (g.review?'':btn('corrections',g.checks.length?'복습 '+g.checks.length+'건':'다시 해 보기','','hint'))+'</div>'
  }
  function recap(g,text){
    if(g.practiced?.length){
      const total=g.checks.filter(c=>g.practiced.includes(c.index)).length
      const title=total?'복습 성공　'+total+' / '+g.checks.length+'건':'다시 해 보기 성공　'+g.practiced.length+'건'
      return '<div class="slip recovered" role="status"><b>✓ '+title+'</b><p>고쳐서 해낸 일도 배움이에요. 별과 근무비는 첫 정산을 유지해요.</p></div>'
    }
    const check=g.checks[0]
    if(!check)return ticket('퇴근 수첩',text)
    const task=g.jobs[check.index],item=checkedItem(task,check.slot)
    const correct=task.targets.find(t=>t.id===item.to)
    const actual=task.targets[check.destination]
    // 단일 목적지를 잘못 고른 경우와 순서를 놓친 경우를 구분한다.
    const next=correct&&actual&&correct!==actual?item.label+' → '+correct.label:task.title
    return '<div class="slip"><b class="retry">복습　'+next+'</b><p>'+check.error+'</p></div>'
  }
  function report(p,g,chapter){
    const last=!g.free&&g.day+1===chapters.length
    if(g.review)return '<div class="tag">복습 · '+(g.day+1)+'장</div><h2>'+chapter.name+'</h2>'+grade(g)+recap(g,chapter.after)+line('한 번에 처리한 일',g.skill+' / '+g.jobs.length)+'<p class="fine">복습은 원래의 근무 기록과 정산을 유지합니다.</p>'+btn('next','근무 수첩으로')
    return '<h2 class="settlement">'+trade+shiftName(g)+' 정산</h2>'+
      grade(g)+recap(g,chapter.after)+
      (g.revision>=2?'<div class="recap-pace">최장 '+g.longest+'회 연속　·　판단 '+formatTime(g.activeMs)+(g.helps?'　·　도움 '+g.helps+'회':'')+'</div>':'')+
      '<div class="report">'+line('한 번에 성공<span>한 일</span>',g.skill+' / '+g.jobs.length)+(g.jobs.some(task=>task.items.some(item=>item.coop))?line('협업<span>한 동작</span>',g.coops+'건'):'')+
      line('<span class="wage-name">게임 근무비</span><small>'+cash(e.hours.rate)+' × '+e.hours.minutes/60+'시간'+(g.free?' + '+cash(g.skill*300):'')+'</small>',cash(reward(g)))+line('누적 '+p.shifts+'회 근무비',cash(p.income))+'</div>'+
      '<div class="row">'+btn('title','처음으로','','outline')+btn('next',last?'마지막 이야기':g.free?'다음 근무':'다음 장으로')+'</div>'
  }
  function corrections(g){
    const ordered=g.jobs.map((a,index)=>({a,index,steps:g.checks.filter(c=>c.index===index)}))
    ordered.sort((a,b)=>Number(b.steps.length>0)-Number(a.steps.length>0))
    const intro=g.checks.length?'틀린 단계마다 첫 시도를 남겼어요. 같은 업무에서 놓친 단계는 순서대로 다시 연습해요.':'원하는 일 하나만 골라 연습할 수 있어요.'
    const rows=ordered.map(({a,index,steps})=>{
      const reason=steps.map(check=>{
        const item=checkedItem(a,check.slot),where=a.targets[check.destination]?.label
        const place=a.targets.find(t=>t.id===item.to)?.label
        const label=item.label+(where?' → '+where:'')
        const retry=place&&where&&place!==where?'<p class="right-place">다시 할 때　'+item.label+' → '+place+'</p>':''
        return '<div class="missed-step"><small>'+(check.step+1)+'단계　'+label+'</small><p>'+check.error+'</p>'+retry+'</div>'
      }).join('')
      const count=steps.length>1?' · '+steps.length+'건':''
      return '<section class="reflect">'+reason+btn('drill',(g.practiced?.includes(index)?'✓ 복습 성공 · ':'')+a.title+count+'　›',index,'outline')+'</section>'
    })
    sheet('한 가지 다시 해 보기','<p>'+intro+'</p><p class="fine">별과 근무비, 본편 진도는 그대로예요.</p>'+rows.join('')+btn('close','정산표로'))
  }
  function puzzleResult(g,a){
    return '<div class="tag">특별 근무 · '+meta.levels[g.level]+'　#'+g.roll+'</div><h2>'+a.title+'</h2>'+stars(medal(g))+
      ticket('동료와 함께 마감',a.summary)+'<div class="report">'+line('직접 마친 동작',a.progress+'회')+line('연속 성공',g.best+'회')+line('다시 확인한 횟수',g.faults+'회')+'</div>'+
      btn('random','같은 난도로 새 문제')+'<div class="row">'+btn('redo','다시 풀기','','outline')+btn('title','처음으로','','outline')+'</div>'
  }
  function work(g,selected,assist,inspect,survey,autoNext){
    const a=station(g),pending=remaining(g)
    if(finished(g)){
      if(g.special)return puzzleResult(g,a)
      const quick=quickResult(g)
      const auto=quick&&autoNext
      const proceed=btn('next',g.drill?'정산표로 돌아가기':g.index+1===g.jobs.length?'근무 마치기':'다음 일로　→')
      const result=g.drill?'✓ 복습 성공':g.tries?'↻ '+g.tries+'회 재시도':'✓ 한 번에 성공'
      const learned=restaurant?(a.id==='lunch'?'두 분이 쓸 수저 두 벌과 물컵 두 개예요. 뜨거운 그릇에서 손을 뻗지 않고도 수저를 꺼낼 수 있어요.':'주문한 음식과 수저를 확인해요. 물컵은 뜨거운 국물에 닿지 않게 두었어요.'):
        '어느 자리에 앉아도 포크는 왼쪽, 물컵은 오른쪽 위에 있어요. 옆자리 식기와 구별하기 쉬워요.'
      const response=inspect?ticket(restaurant?'손님이 보는 한 상':'여덟 자리를 같은 방향으로',learned):ticket('현장의 한마디',a.reply||'다음 차례를 준비해요.')
      return '<div class="tag completion'+(g.tries?' retried':'')+'"><b>'+result+'</b>'+a.title+'</div><h2>'+(a.outcome||outcomes[a.id]||'연락을 끝까지 확인했어요')+'</h2>'+response+
        (a.story?note(a.story,'관련 현장 이야기'):'')+
        (quick?'<div class="row next-options">'+btn('continueMode',auto?'자동 진행 끄기':'자동 진행 켜기','','outline','aria-pressed="'+auto+'"')+proceed+'</div>':proceed)
    }
    const targets=choicesFor(g,a),item=pending.find(o=>o.id===selected)
    if(recheckDue(g))return '<div class="tag">출식대 · 상태 점검</div><h2>온기를 다시 확인해요</h2>'+
      ticket('주방 동료','서두를 필요 없어요. 손님에게 건네기 전에 제가 상태를 다시 확인할게요.')+
      '<p class="fine">게임 시간 20초마다 확인해요. 별과 급여는 유지됩니다.</p>'+btn('warm','주방에 확인하고 다시 출발')
    const reveal=assist===2||!!g.special&&!!assist
    const hint=reveal?(g.special?g.tip?.target:item?.to||pending[0].id):''
    const contact=a.id==='incident'
    const prior=g.checks?.find(row=>row.index===g.index&&row.step===g.done.length)
    const issue=g.lastIssue||prior?.error
    const body=issue&&!assist?issue:prompt(g,a,item,reveal)
    const touch=matchMedia('(pointer:coarse)').matches
    const walking=canWalk(g),path=laneChoice(g)
    const time=g.revision>=2&&!g.special?'<span class="rhythm" title="판단 시간 · 연속 성공 횟수"><time id="pace" aria-label="판단 시간">'+formatTime(g.activeMs)+'</time><b>'+g.run+' 연속</b></span>':''
    const tag=g.drill?'다시 해 보기　·　연습':contact?'현장 연락　·　사례 '+a.story:g.special?'#'+g.roll+'　'+(g.chain>1?g.chain+'회 연속':meta.levels[g.level]):'<span class="station">'+trade+(places[a.mode]||e.place)+'</span>　'+(a.inspection&&!used(g,'remove')?(g.done.length?'검사 중':'검사 전'):g.done.length+' / '+a.items.length+' 완료')
    const undo=g.special?btn('backstep','↶ 되돌리기','','hint',g.past.length?'aria-keyshortcuts="U"':'disabled'):''
    const heading=loggingPlace(g)?'분실물 인계표':path?'카트 옆, 어디로 갈까요?':atClock(g)?a.clock.label+'은?':a.id==='reserve'?a.title+'<small class="seat-keys">좌석 키 1–8</small>':a.title
    const top='<div class="subhead"><span class="tag">'+tag+'</span>'+time+undo+btn('hint',assist?(reveal?'접기':'정답 보기'):'도움','','hint','aria-pressed="'+!!assist+'" aria-keyshortcuts="H"')+'</div>'+
      '<h2>'+heading+'</h2>'+evidence(a,g)+'<p class="directions'+(issue&&!assist?' issue':'')+'"'+(issue&&!assist?' role="alert"':'')+'>'+(g.special&&assist?g.tip.message:body)+'</p>'
    const plates=a.plates&&g.done.length>0,search=a.seatSearch&&!g.done.length
    const list=controls(g)
    const tasks=list.map((q,i)=>{
      const done=used(g,q.id)
      if(search)return btn('item',(i+1)+'번',q.id,'tile plate'+(hint===q.id?' suggested':''),
        'aria-label="'+q.label+(q.wait?' · 빈 의자':' · 보라색 가방')+'" aria-keyshortcuts="'+(i+1)+'"')
      if(a.chairCheck){
        const status=done?'밀어 넣음':q.wait?'등받이가 금색 선보다 원탁 쪽':'등받이가 금색 선보다 통로 쪽'
        return btn('item',(done?'✓ ':'')+(i+1)+'번',q.id,'tile plate'+(done?' done':hint===q.id?' suggested':''),
          'aria-label="'+q.label+' · '+status+'" aria-keyshortcuts="'+(i+1)+'"'+(done?' disabled':''))
      }
      if(plates){
        const status=done?'회수 완료':q.wait?'식사 중':'다 드심'
        const className='tile plate'+(done?' done':hint===q.id?' suggested':'')
        return btn('item',(done?'✓ ':'')+(i+1)+'번',q.id,className,'aria-label="'+q.label+' · '+status+'"'+(done?' disabled':''))
      }
      const k=done?'✓':a.order&&q.to?'':a.id==='reserve'?['Z','X'][i]:path?'↔':walking?'↗':a.id==='scan'||a.id==='water'?icon(q.id):String(i+1)
      const drag=!done&&q.to!==undefined
      const keyStyle=a.order&&!q.to&&!done?' class="keycap"':''
      return btn('item',(k?'<i'+keyStyle+'>'+k+'</i>':'')+'<b>'+q.label+'</b>'+(drag?'<span>↗</span>':''),q.id,
        'tile'+(done?' done':hint===q.id?' suggested':item?.id===q.id&&(!a.order||q.to)?' selected':''),
        done?'disabled':(drag?'data-drag="yes" ':'')+(a.id==='reserve'||a.order&&!q.to?'aria-keyshortcuts="'+k+'" ':'')+(q.to?'aria-pressed="'+(q.id===item?.id)+'"':''))
    }).join('')
    const left=Math.ceil((carryLimit-g.carryMs)/1000)
    const warmth=walking&&g.revision>=3?'<div class="warmth"><b>온기 점검까지</b><progress id="temperature" aria-label="남은 게임 시간" max="20" value="'+left+'"></progress><b id="heat-seconds">'+left+'초</b></div>':''
    const desk=a.id==='pay'?line('결제 잔액',cash(balance(a,g))):''
    const dest=targets.map((target,i)=>{
      const key=walking||loggingPlace(g)||a.id==='reserve'?String(i+1):'QWERTYUI'[i]
      const label=g.special&&targets.length===5?target.label.replace(/(\d+석)$/,'<span>$1</span>'):target.label
      const extra=target.observation?' · '+target.observation:a.linen?(target.id==='edge'+a.short?' · 금테가 탁자 위에 접힘':' · 금테가 아래로 내려감'):
        a.id==='size'&&a.portion&&!target.count?(target.id==='small'?' · 만두 두 개':' · 만두 네 개'):''
      return btn('target',label,target.id,'drop'+(target.id===hint?' suggested':''),(extra?'aria-label="'+target.label+extra+'" ':'')+'aria-keyshortcuts="'+key+'" title="'+target.label+' · '+key+'"')
    }).join('')
    const hand=gesture(a,pending[0].id)
    const targetLabel=a.questions&&!g.done.length?'첫 응대 방법':a.cleanup&&!atClock(g)?(item?.id==='wipe'?'닦을 곳':'식기를 거둘 자리'):a.readback&&used(g,'recommend')?'손님께 확인할 개수':a.seatSearch?'남겨 둘 자리':a.windows?'식사권 안내':a.id==='size'?'만두 견본':loggingPlace(g)?'발견한 식탁 번호':a.linen?'접힌 자락':a.inspection?'잔 상태 판정':path?'쟁반이 지나갈 길':atClock(g)?a.clock.label:a.id==='scan'?'식탁 위치':walking||['water','relay'].includes(a.id)?'식탁 번호':a.id==='pay'?'승인할 금액':
      ['calls','back','cover'].includes(a.id)?'이어서 맡을 곳':a.id==='reserve'?'원탁 좌석':
      a.id==='group'?'일행을 안내할 자리':a.id==='parcel'?'받는 사람':a.id==='setting'?'손님이 앉아서 보는 방향':'놓을 곳'
    const seating=g.done.length?((a.split?'5':'7')+'명 표를 끌거나 탁자를 직접 누르세요.'):
      a.questions?'안내대의 표시나 아래 응대 방법을 누르세요.':'일행에게 먼저 물어보세요.'
    const guide=a.id==='pay'?'카드를 금액에 끌거나 금액을 누르세요.':a.choice?seating:search?'의자를 누르거나 1~8번 중 하나를 고르세요.':a.seatSearch?'손님이 쓰고 있는 자리를 모두 세세요.':a.chairCheck?'등받이를 안쪽으로 밀거나 1~8번 중 하나를 고르세요.':a.id==='size'&&a.portion?(item?.id==='recommend'?'견본을 누르거나 손님의 주문을 견본으로 끌어요.':'요청한 수와 접시 크기를 다시 확인해요.'):survey?(touch?'양쪽 화살표로 손님을 살펴요. 홀 전체로 돌아갈 수 있어요.':'← →로 손님을 살피고 V로 홀 전체를 봐요.'):a.linen&&item?.id==='tension'?'금테를 찾아 표시를 바깥으로 밀거나 눌러요.':a.order?(loggingPlace(g)?'펜을 번호로 끌거나 식탁 번호를 눌러요.':'지금 먼저 해야 할 일을 고르세요.'):plates?'식사 중인 접시를 누르면 재시도로 기록돼요.':path?'통로를 누르거나 쟁반을 끌어 보세요.':hand?'현장 표시를 끌어 보세요. '+hand+' · 짧게 눌러도 돼요.':walking?(touch?'원형 패드로 걷거나 손님 식탁을 눌러요.':'방향키로 걷거나 1~4로 식탁을 골라요.'):a.id==='scan'?'점검표를 끌거나 식탁의 위치를 선택하세요.':a.id==='reserve'?'사람을 고른 뒤 좌석 번호를 누르세요.':a.id==='check'?'주문 쪽지를 끌거나 메뉴와 식탁을 눌러요.':targets.length?'물건을 끌거나 항목과 목적지를 차례로 누르세요.':a.sequence?'순서대로 눌러 진행해요.':'현장 표시나 아래 작업을 누르세요.'
    const answerLabel=item?.to?targets.find(d=>d.id===item.to)?.label:pending[0].label
    const explain=g.special?(assist?'강조된 위치를 눌러요.':restaurant?'아래 음식을 쟁반에 끌거나 두 곳을 차례로 눌러요.':'일행을 고르고 원탁을 누르거나 직접 끌어요.'):
      reveal?'다음 선택　→　'+answerLabel:assist?guidance(a,item):guide
    const grid=a.questions&&!g.done.length?'':'<div class="grid '+(plates||search||a.chairCheck?'plates':list.length===1?'single':'')+'">'+tasks+'</div>'
    return top+warmth+desk+grid+
      (targets.length?'<div class="destination"><label>'+targetLabel+'</label>'+
        '<div class="drops count'+targets.length+'">'+dest+'</div></div>':'')+
      '<p class="explain">'+explain+'</p>'
  }
  function render(p,g,warning,replay,selected,assist,inspect=false,survey=0){
    const screen=g?.phase||'title'
    const showing=isFilm(g)
    const complete=screen==='work'&&finished(g)
    const task=screen==='work'?station(g):null
    const plates=task?.plates&&g.done.length>0&&!complete
    const looking=restaurant&&task&&!complete&&(task.id==='water'||canWalk(g))&&!recheckDue(g)
    const canLook=looking||plates||complete&&!g.special&&(task.walk||task.id==='setting')
    surveyBar.hidden=!looking||!survey
    if(!surveyBar.hidden)surveyBar.querySelector('b').textContent=survey+'번 식탁'
    angle.hidden=!canLook
    document.body.classList.toggle('precise',!!(task?.linen&&remaining(g)[0]?.id==='tension'||task?.id==='size'&&task.portion&&!used(g,'recommend')))
    document.body.dataset.task=task?.walk?(laneChoice(g)?'passage':'serving'):task?.id||''
    if(canLook){
      angle.setAttribute('aria-pressed',String(looking?!!survey:inspect))
      angle.classList.toggle('wide-table',!!inspect&&!restaurant)
      angle.innerHTML=icon('camera')+(looking?(survey?'홀 전체':'손님 살피기'):plates?(inspect?'원래 크기':'접시 확대'):restaurant?(inspect?'손님 반응':'손님 시점'):(inspect?'내 자리':'원탁 전체'))
    }
    if(task){
      const scene=task.choice&&used(g,'request')&&task.floorDescription?task.floorDescription:
        task.cleanup&&!atClock(g)?(used(g,'dishes')?'식탁 '+(task.stainSide==='L'?'왼쪽':'오른쪽')+'에 갈색 자국이 보여요.':
        (task.clearSide==='L'?'왼쪽 손님은 다 먹었어요. 오른쪽 손님은 더 먹을게요.':'왼쪽 손님은 더 먹을게요. 오른쪽 손님은 다 먹었어요.')):
        task.linen&&used(g,'cloth')&&!used(g,'tension')?['앞','오른쪽','뒤','왼쪽'][task.short]+' 쪽 금테가 탁자 위로 말려 올라와 있음. 다른 세 쪽은 밖으로 내려온 상태':
        task.chairCheck&&!complete?'원탁 둘레에 금색 선이 있어요. 의자 번호별로 등받이와 선의 위치를 비교하세요.':
        task.id==='size'&&task.portion?'작은 접시는 만두 두 개, 중간 접시는 네 개. '+task.info:
        laneChoice(g)?(task.lane.cartSide>0?'오른쪽':'왼쪽')+'에 수거 카트가 놓인 출식대':
        task.id==='reserve'||task.id==='belong'?(task.bag+1)+'번 의자에 보라색 가방':
        task.inspection&&used(g,'rotate')&&!used(g,'remove')?(task.stained?'테두리에 갈색 자국이 남은 잔':'테두리가 깨끗한 잔'):
        task.id==='water'?task.table+'번 손님이 물컵을 들고 신호를 보냄':
        task.walk?task.table+'번 식탁에 '+task.signal:
        task.windows?task.doorNames.map((name,i)=>name+' '+task.windows[i]).join(', '):task.id==='signs'?task.eventName.map((name,i)=>task.times[i]+' '+name).join(', '):task.title
      $('#world').setAttribute('aria-label',e.name+' · '+scene)
    }else $('#world').setAttribute('aria-label',e.name+' 3D 체험')
    const runningNext=quickResult(g)&&p.autoNext
    const prompt=$('#auto-step')
    prompt.hidden=!runningNext
    if(runningNext){
      prompt.querySelector('b').textContent=(g.tries?5:3)+'초 뒤 · '+g.jobs[g.index+1].title
      $('#auto-progress').value=1
    }
    const section=screen+'/'+g?.day+'/'+g?.index+'/'+complete
    panel.classList.toggle('enter',section!==previous)
    previous=section
    document.body.classList.toggle('result',complete&&!g.special)
    document.body.dataset.screen=screen
    document.body.classList.toggle('puzzle',!!g?.special)
    document.body.classList.toggle('contact',screen==='work'&&station(g).id==='incident')
    document.body.classList.toggle('slow',p.slow)
    document.body.classList.toggle('large',p.large)
    home.hidden=!!g
    film.hidden=!showing
    panel.hidden=hud.hidden=!g||showing
    $('#pause').hidden=!g
    $('#pad').hidden=screen!=='work'||!canWalk(g)||recheckDue(g)||!!survey
    const serve=$('#serve')
    serve.hidden=true
    if(!g){title(p,warning);return}
    if(showing){cinema(g,replay);return}
    const day=indexOfDay(g),chapter=g.free?{
      name:'오늘의 '+e.place,who:e.lead,line:restaurant?'식탁과 봉투의 번호가 바뀔 수 있어요. 손님이 오늘 부탁한 일부터 다시 읽어 봐요.':'오늘의 행사 시간과 자리 배치를 확인해요. 일행에게 어떻게 앉고 싶은지도 물어보세요.',
      after:g.coops?'혼자서 다 하려 했다면 놓쳤을 일이 있었다. 동료와 서로 확인한 일은 '+g.coops+'건이었다.':'바쁜 중에도 한 번 더 확인한 덕분에 다음 사람이 이어서 맡을 수 있었다.'
    }:chapters[day]
    const label=$('#label')
    label.textContent=g.free?'자유 근무 · '+(g.day+1)+'회차':ticketDate(g)
    if(!g.free){
      const name=document.createElement('span')
      name.textContent='　'+chapter.name
      label.append(name)
    }
    $('#meter').innerHTML=(screen==='work'?g.jobs.map((_,i)=>'<i class="'+(i<g.index||i===g.index&&finished(g)?'done':i===g.index?'at':'')+'"></i>').join(''):'')+
      '<b>'+(screen==='work'?'업무 '+(g.index+1)+' / '+g.jobs.length:e.role)+'</b>'
    if(g.special){
      const a=station(g)
      $('#label').textContent=meta.title
      $('#meter').innerHTML='<progress aria-label="특별 근무 진행" max="'+a.total+'" value="'+a.progress+'"></progress><b>'+a.progress+' / '+a.total+'</b>'
    }else if(g.drill){
      $('#label').textContent='다시 해 보기'
      $('#meter').textContent='정산 유지'
    }else if(g.review)$('#label').textContent='복습 · '+chapter.name
    const prev=panel.scrollTop
    // 키보드로 선택한 단추가 교체되어도 같은 위치에서 확인하거나 다시 시도할 수 있다.
    const active=document.activeElement
    const focus=active&&active instanceof HTMLElement&&panel.contains(active)&&active.matches(':focus-visible')?active.dataset:null
    if(serve.parentElement!==$('#view'))$('#view').appendChild(serve)
    panel.innerHTML=screen==='brief'?preface(p,g,chapter):screen==='report'?report(p,g,chapter):work(g,selected,assist,inspect,survey,p.autoNext)
    if(screen==='work'&&canWalk(g)&&!recheckDue(g))panel.querySelector('.grid')?.appendChild(serve)
    panel.classList.toggle('assisted',!!assist)
    fit()
    panel.scrollTop=screen==='work'&&!finished(g)?prev:0
    if(focus?.act){
      const buttons=Array.from(panel.querySelectorAll('button[data-act]:not(:disabled)'))
      const same=buttons.find(b=>b.dataset.act===focus.act&&b.dataset.id===focus.id)
      const next=same||buttons.find(b=>['next','warm','serve'].includes(b.dataset.act))||
        buttons.find(b=>b.dataset.act==='item'&&b.dataset.id===selected)||buttons.find(b=>b.dataset.act!=='hint')
      if(next)next.focus({preventScroll:!!same})
    }
  }
  function sheet(name,html){
    modal.innerHTML='<div class="mhead"><h2 id="heading">'+name+'</h2><button data-act="close" aria-label="닫기">×</button></div><article>'+html+'</article>'
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
  }
  function puzzles(p){
    const current=p.puzzle
    const resume=current?btn('puzzleResume','계속하기 · '+meta.levels[current.level]+'　#'+current.roll):''
    const levels=meta.levels.map((level,i)=>btn('level','<span><i>'+(i+1)+'</i>'+level+'</span>'+stars(p.marks[i]),i,'problem')).join('')
    sheet(meta.title,'<div class="tag">'+meta.caption+'</div><p>'+meta.how+'</p>'+resume+
      '<h3>난도 고르기</h3><p class="fine">정확하게 놓으면 별 셋을 받아요. 도움과 되돌리기는 자유롭게 써도 돼요.</p>'+levels+
      '<label class="code">문제 번호<input id="puzzle-code" inputmode="numeric" type="text" maxlength="6" autocomplete="off" placeholder="무작위" aria-describedby="code-note"></label>'+
      '<p id="code-note" role="status" class="fine">같은 문제를 풀고 싶다면 여섯 자리 번호를 적고 위에서 같은 난도를 고르세요.</p>')
  }
  function log(p,practice=false){
    sheet('근무 수첩',line('총 근무',p.shifts+'회')+line('누적 '+p.shifts+'회 근무비',cash(p.income))+line('동료와 처리한 일',p.team+'건')+line('자유 근무 중 만난 연락',p.contacts.length+' / 9')+
      '<h3>이야기 기록</h3>'+(practice&&p.unlocked.length?'<p class="fine">완료한 장을 눌러 다시 해 보세요. 진행 중인 이야기와 급여는 그대로예요.</p>':'')+
      chapters.map((c,i)=>{
        const name=e.days[i]+'　'+c.name+(p.records[i]?' · '+formatTime(p.records[i]):'')
        return practice&&p.unlocked.includes(i)?btn('review','<span>'+name+' ↗</span>'+stars(p.stars[i]),i,'problem'):line(name,p.unlocked.includes(i)?stars(p.stars[i]):'출근 전')
      }).join('')+
      '<h3>특별 근무 · '+meta.title+'</h3>'+line('해결한 문제',p.solved+'개')+line('최고 연속 성공',p.longest+'회')+
      meta.levels.map((level,i)=>line(level,stars(p.marks[i]))).join('')+
      '<h3>현장에서 배운 일　'+p.cases.length+' / 9</h3>'+facts.map((v,i)=>line((p.contacts.includes(i+1)?'✦ ':'')+v,p.cases.includes(i+1)?note(i+1,'사례 읽기'):'아직 만나지 않음')).join('')+
      '<p class="fine">✦는 자유 근무에서 따로 맡은 현장 연락이에요. 아홉 가지를 모두 만날 때까지 다른 상황이 나와요.</p><p class="fine">각 장의 시간은 도움과 재시도 없이 마친 가장 짧은 판단 기록이에요. 일한 속도로 별점을 깎지 않아요. 실수 없이 한 장을 마치면 별 셋을 받아요. 다시 시도한 횟수가 한 번이면 별 둘, 두 번 이상이면 별 하나예요. 힌트와 교대 요청은 자유롭게 써요.</p>'+btn('close','확인'))
  }
  function settings(p,atTitle=false){
    const toggle=(k,label)=>btn('toggle','<b>'+label+'</b><span>'+(p[k]?'켬':'끔')+'</span>',k,'setting','aria-pressed="'+!!p[k]+'"')
    sheet('환경 설정',toggle('muted','모든 소리 끄기')+'<label class="volume">음량<input type="range" aria-label="음량" min="0" max="100" step="1" value="'+p.volume+'"><output>'+p.volume+'%</output></label>'+
      toggle('light','가벼운 그래픽')+toggle('slow','움직임 줄이기')+toggle('large','큰 안내 글자')+toggle('autoNext','짧은 업무 자동 진행')+(atTitle&&transferable()?btn('transfer','게임 기록 옮기기','','outline'):'')+btn('close','설정 마치기'))
  }
  function how(){
    sheet('첫 근무 안내','<h3>'+e.name+'</h3><p>'+e.motto+'. 작은 단서를 보고 직접 물건을 옮기고 동료에게 일을 넘깁니다.</p>'+
      '<h3>판단 기록</h3><p>현장 단서로 판단한 시간을 잽니다. 쉬는 시간, 동작 재생과 운반은 제외해요. 도움과 재시도 없이 마친 장의 개인 기록은 수첩에 남습니다. 시간과 도움은 별이나 근무비에 영향을 주지 않아요.</p><h3>손으로 해 보기</h3><p>물건을 고른 다음 현장 표시나 놓을 곳을 눌러요. 항목을 직접 끌어 놓아도 됩니다. 닦기 표식은 누른 채 좌우로 움직여 보세요. 잘못 골랐다면 안내를 보고 다시 해 보세요.</p>'+
      (restaurant?'<p>카트와 겹치지 않는 길을 먼저 고르세요. 쟁반을 든 날에는 방향키, WASD 또는 조이스틱으로 다가가 “건네기”를 눌러요. 식탁이나 숫자 키 1~4를 누르면 서윤이 직접 찾아갑니다. 특별 근무에서는 음식 자체를 쟁반에 끌어 놓을 수 있어요.</p>':'<p>물컵은 ‘돌려 보기’를 잡고 좌우로 밀고, 테이블보 자락은 바깥으로 당겨 보세요. 원탁의 1번은 손님이 앉아 바라보는 앞쪽입니다. 비어 보이는 자리는 사용 여부를 확인한 뒤에 안내하세요.</p>')+
      '<h3>키보드와 메뉴</h3><p>숫자 1~9로 작업을, Q W E R T Y U I 순서로 목적지를 골라요. 한글 입력 중에도 됩니다. Enter로 대사를 넘기고 작업은 Tab으로 선택한 뒤 Enter로 실행합니다. H를 한 번 누르면 단서, 다시 누르면 답을 봅니다. '+(restaurant?'운반 중에는 WASD로 걷고 숫자 1~4로 자동 이동합니다.':'손님 자리 보전은 Z와 X로 손님을, 1~8로 좌석을 고릅니다.')+' 카메라 표시가 뜨면 V로 시점을 바꿔요. 운반 전에는 손님 살피기의 양쪽 화살표로 식탁을 넘겨 보세요. Esc로 잠시 쉴 수 있어요.</p>'+
      '<p>첫 장이 끝나면 자유 근무가 열려요. 매번 새로운 현장 연락이 와요. 처음 아홉 번은 서로 다른 사례예요. 근무 수첩에서 끝낸 장을 복습할 수도 있어요. 사진에는 게임 속 가상 인물만 등장해요. 급여와 장비 조작은 게임용 설정입니다.</p><h3>특별 근무 · '+meta.title+'</h3><p>'+meta.how+' U로 한 수씩 되돌려요.</p>'+btn('close','확인'))
  }
  return {render,modal,sheet,settings,how,log,puzzles,corrections}
}
