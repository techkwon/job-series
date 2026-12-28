import {rushRule,coin,wageLabel,jobs,names,playable,wishes,income,unlocked,reunion,starCount,studyGoal} from './shift.js'
import {button as btn,icon as i,round,award,pad,esc} from './icons.js'

const row=(a,label,desc='',key='',symbol='more',extra='')=>btn(a,'<span><b>'+label+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</span>'+i(symbol),'menuRow '+extra,key)
const text=s=>'<p class="explainer">'+s+'</p>'
const tabs=(active,items)=>'<div class="sections">'+items.map(([a,lab])=>btn(a,lab,active===a?'chosen':'')).join('')+'</div>'
const menuTabs=[['journal','현장 이야기'],['how','조작법'],['goals','목표와 보상']]
const bookTabs=[['records','근무표'],['album','결말과 장면'],['files','저장 파일']]
const filters=ep=>ep.id===10
const safety={
 7:'마지막 관객이 나가기 전엔 청소를 기다려요. 물건을 발견하면 위치와 상영 회차를 함께 인계하세요.',
 8:'위의 ‘잠깐 쉬기’로 언제든 쉬어요. 업무 중 교대 신호는 아래 단추로 보내요. 쉬어도 점수는 그대로예요. 설정에서 시야 테두리를 끌 수 있어요.',
 9:'공연 중단과 재개는 담당자가 결정해요. 본부에서 확인한 공지를 두 곳에 전하고 답을 받아요.',
 10:'변경된 정보가 필요한 두 동료에게 알려요. 만드는 사람과 건네는 사람이 같은 주문을 보고 있는지 확인해요.'
}

export function menuDialog(onDismiss){
  const panel=/** @type {HTMLDialogElement} */(document.getElementById('panel'))
  let previous='',name='',lastFocus=null,blocked=false
  function draw(title,html,id='',back='',fixed=false){
    if(!panel.open)lastFocus=document.activeElement
    previous=back;name=id;blocked=fixed
    panel.innerHTML='<div class="menuHeader">'+(back?round('up','back','이전 화면'):'')+'<h2 id="sheetTitle">'+title+'</h2>'+(fixed?'':round('close','cross','닫기'))+'</div><div class="menuBody">'+html+'</div>'
    if(!panel.open)panel.showModal()
    const heading=document.getElementById('sheetTitle')
    heading.tabIndex=-1;heading.focus({preventScroll:true})
    panel.scrollTop=0
  }
  function close(){
    if(blocked)return
    panel.close()
    if(lastFocus instanceof HTMLElement&&lastFocus.isConnected)lastFocus.focus({preventScroll:true})
    lastFocus=null;previous='';name=''
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();if(!blocked)onDismiss()})
  panel.addEventListener('click',e=>{if(e.target===panel){
    const b=panel.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)if(!blocked)onDismiss()
  }})
  return {draw,close,get open(){return panel.open},get name(){return name},get previous(){return previous}}
}
export function pauseMenu(mode,g,book,ep){
  const work=mode==='work'
  let copy=book.status+'　·　'+ep.job
  if(work)copy=g.kind==='rush'?'도전 중에는 남은 시간도 멈춰요.':g.kind==='practice'?'복습 중에는 기본 기록이 바뀌지 않아요.':book.guest?'창을 닫으면 일회 체험 기록이 사라져요.':'마지막으로 마친 동작까지 보관해요.'
  if(book.temporary)copy=book.warning
  return text(copy)+(work&&g.kind==='story'?'<div class="brief">'+esc(ep.shifts[g.shift].brief)+'</div>':'')+(book.temporary||book.guest?row('export','수첩 파일 보관','이 창을 닫기 전에 내려받아요.','','save'):'')+btn('close',i('play')+'계속하기','go wideAct')+(work?row('hint','지금 할 일','다음 동작의 단서를 확인해요.','','idea'):'')+
  row('how','조작법과 목표','','','book')+row('options','소리와 화면','','','sliders')+
  (document.fullscreenEnabled?row('full',document.fullscreenElement?'전체 화면 종료':'전체 화면','','','fullscreen'):'')+
  row('home','타이틀로',g?.kind==='rush'?'도전 중인 점수는 저장하지 않아요.':'','','home')+row('hub','작품 모음으로','','','grid')
}
export function journalTabs(tab,ep,p){
  const nav=tabs(tab,menuTabs)
  if(tab==='how')return nav+text(ep.tagline)+
    '<dl class="keysHelp"><dt>화면 / 숫자</dt><dd>작업물이나 아래 버튼을 눌러요. 번호가 있으면 같은 숫자 키도 돼요.</dd>'+
    (ep.id===10?'<dt>버거 조립</dt><dd>재료를 한 번 누르거나 앞쪽 접시로 끌어 놓아요. 도장은 양옆 화살표, 음료는 잔 옆 체크가 신호예요.</dd>':'')+
    '<dt>끌어 놓기</dt><dd>화살표를 잡고 번호까지 끌어요. 출발점에 되돌리면 취소돼요. 아래 버튼을 눌러 목적지를 고르거나 밖으로 밀어 취소할 수도 있어요.</dd>'+
    '<dt>길게 누르기</dt><dd>버튼이나 숫자 키를 꾹 누르다 밝은 구간에 들면 떼요.</dd>'+
    '<dt>타이밍</dt><dd>표시가 밝은 구간에 들어올 때 눌러요. 한가운데면 정확 보너스가 있어요.</dd>'+
    '<dt>문지르기</dt><dd>화면 위를 쓸어요. 버튼이나 숫자 키를 꾹 눌러도 돼요.</dd>'+
    '<dt>도움말</dt><dd>H로 단서를 보고, 한 번 더 누르면 위치까지 보여요. Esc로 멈춰요. 동작이 하나일 때는 스페이스바도 돼요.</dd></dl>'+
    text('속도가 부담된다면 설정에서 ‘한 번 눌러 조작’을 켜 보세요. 모든 엔딩을 볼 수 있어요.')+row('options','조작 설정 열기','','','sliders')
  if(tab==='goals'){
    const future=filters(ep)?'같은 저녁을 세 인물의 자리에서 바라보세요. 한 명의 인계만 완수해도 진엔딩과 무한 알바가 열려요. 세 명의 진엔딩을 모으면 후일담을 볼 수 있어요.':
      '근무를 마치면 그날 번 돈을 어디에 쓸지 골라요. 각 편의 연습 장부는 따로 쌓여요. '+wishes.map((s,k)=>s+' '+(k?coin(studyGoal(ep,k))+'부터':'기본')).join(' · ')+'. 어떤 장비로든 9편에서 다 같이 연주할 수 있어요.'
    return nav+'<h3>마지막 인계</h3>'+text(safety[ep.id])+text('깃발 표시가 붙은 인계를 마치면 진엔딩이에요. 인계에서 실수했을 때는 일반 엔딩 후 해당 부분만 다시 하면 돼요.')+
      '<h3>쉬어도 지켜지는 것</h3>'+text(wageLabel(ep)+' = '+coin(ep.wage)+'입니다. 네 시간은 한 교대의 유급 시간이고, 쉬는 시간은 따로 둬요. 화면의 조작 시간은 직접 플레이한 시간이에요. 점수와 실수, 도움·교대 요청으로 급여를 깎지 않아요. 시간과 금액은 수업용 게임 설정이에요.')+
      '<h3>별을 모으는 법</h3>'+text('실수 없이 마치면 별 세 개예요. 실수가 있으면 정확도 80%부터 두 개, 그 아래는 한 개예요. 60초 도전은 별도 기준을 써요. '+rushRule)+
      '<h3>내가 정하는 다음 목표</h3>'+text(future)+text('무한 알바에서는 새 손님과 다른 사건을 만나요. 60초 도전에는 급여가 없고 안전 확인과 교대 중엔 남은 시간이 줄지 않아요.')
  }
  return nav+text('현장에서 만난 일에 표시를 남겨요. 근무 전에도 자유롭게 펼쳐 볼 수 있어요.')+
    ep.notes.map((note,k)=>row('read',note.name,p.notes.includes(k)?'근무 중 경험했어요':note.source,k,p.notes.includes(k)?'check':'more')).join('')+
    '<small class="annotation">직업과 관련된 자료를 참고한 창작 게임이에요. 등장인물은 모두 만 20세 이상이며 작업 순서는 실제 일터와 다를 수 있어요.</small>'
}
export function notePage(note){
  return '<h3>현장에서</h3>'+text(esc(note.body))+'<div class="noteCall"><b>내가 맡은 일</b>'+text(esc(note.tip))+'</div>'+
    '<a class="reference" target="_blank" rel="noopener noreferrer" href="'+esc(note.url)+'">'+esc(note.source)+' ↗</a><small class="annotation">인터넷에서 원문을 열어요. 등장인물과 게임 속 사건은 각색했어요.</small>'
}
export function settings(ep,s){
  const slide=(k,n)=>'<label class="slider">'+n+'<input type="range" min="0" max="100" data-level="'+k+'" value="'+s[k]+'"><output>'+s[k]+'</output></label>'
  const toggle=(k,n,hint='')=>'<button class="menuRow" data-do="toggle" data-value="'+k+'" type="button" role="switch" aria-checked="'+String(s[k])+'"><span><b>'+n+'</b>'+(hint?'<small>'+hint+'</small>':'')+'</span><i class="switch"></i></button>'
  return toggle('muted','소리 끄기')+slide('music','배경음악')+slide('fx','효과음')+
    toggle('easy','한 번 눌러 조작','길게 누르기, 타이밍, 문지르기를 한 번 누르기로 바꿔요.')+
    toggle('large','큰 글씨','근무 지시와 버튼을 크게 표시해요.')+
    toggle('reduced','움직임 줄이기','기기의 동작 줄이기 설정도 따라요.')+
    (ep.id===8?toggle('openView','시야 테두리 끄기','인형탈 안에서도 테두리를 숨겨요.'):'')+
    toggle('low','가벼운 그래픽','일부 그림자와 렌더링 해상도를 줄여요.')+
    toggle('autoFilm','자동으로 대사 넘기기','끄면 직접 눌러 다음 대사로 이동해요.')
}
export function backupMenu(list,page,ep){
  if(!list.length)return text('현재 기록과 다른 백업이 없습니다.')
  const first=page*5
  const entries=list.slice(first,first+5).map(({when,copy},j)=>{
    if(!copy)return row('rawBackup','손상된 원본 내려받기',when,String(first+j),'save')
    const shifts=Object.values(copy.route).reduce((sum,c)=>sum+c.completed,copy.freeCount)
    return row('useBackup',coin(income(copy,ep))+'　·　'+shifts+'회 근무',when,String(first+j),'replay')
  })
  return text('보관 시각과 누적 수입을 보고 골라요. 다음 화면에서 교체를 확인할 수 있어요.')+
    entries.join('')+(page?row('previous','더 최근 기록','',String(page-1),'back'):'')+
    (list.length>first+5?row('previous','더 오래된 기록','',String(page+1)):'')
}
export function records(tab,ep,p,book){
  const nav=tabs(tab,bookTabs)
  if(tab==='files'){
    const saved=book.guest||book.temporary?'이 창에서만 체험해요. 닫으면 기록이 사라져요.':book.lesson?'수업 모드는 이 탭에서만 진행해요. 공용 기기에 개인 기록을 남기지 않아요.':'다른 컴퓨터에서 이어 하려면 수첩 파일을 보관하세요.'
    return nav+text(saved)+(book.warning?text(book.warning):'')+
      row('export','수첩 파일 보관',ep.id+'편 근무와 설정을 내려받아요.','','save')+row('import','수첩 파일 불러오기','파일을 확인한 뒤 교체할 수 있어요.','','load')+
      '<input type="file" accept=".json,application/json" hidden id="importFile">'+(book.history().length?row('previous','이전 수첩 복구','여러 백업을 날짜와 누적 수입으로 확인해요.','','replay'):'')+row('erase','이 작품의 기록 초기화',book.guest||book.temporary?'지우면 되돌릴 수 없어요. 먼저 파일로 보관하세요.':book.lesson?'이 탭에서 수업을 마치기 전까지 복구할 수 있어요.':'이전 수첩은 이 기기에 복구용으로 남아요.','','replay','caution')
  }
  if(tab==='album')return nav+text('내가 겪은 결말을 다시 보거나 마친 날을 골라 연습해요. 급여와 진도는 그대로예요.')+
    (reunion(p)?row('extra','후일담 · 세 사람의 저녁','','','spark'):'')+(p.extra?row('memory','후일담 기념 영수증','세 사람의 근무 기록을 한 장에 담아요.',p.role+'/extra','mail'):'')+
    playable(ep.id).map(role=>{
      const c=p.route[role]
      return '<h3>'+names[role]+'의 기록</h3>'+row('watch','프롤로그',ep.title,role+'/intro','card')+
        (ep.shiftIntro?ep.shifts.slice(1,c.completed).map((day,i)=>row('watch',(i+2)+'일 차 이야기',day.name,role+'/intro/'+(i+1),'card')).join(''):'')+
        (c.ending==='normal'||c.watched.includes('normal')?row('watch','일반 엔딩','다시 잇는 마음',role+'/normal','card'):'')+
        (c.ending==='ending'?row('watch','진엔딩',ep.id===10?jobs[role]:wishes[c.prize],role+'/ending','card'):'')+
        (c.ending==='ending'?row('memory','엔딩 기념품','내가 마친 근무를 사진으로 남겨요.',role+'/ending','mail'):'')+
        c.marks.map((entry,k)=>row('again',pad(k+1)+'　'+ep.shifts[k].name,'연속 '+entry.best+'회　·　'+entry.points.toLocaleString('ko-KR')+'점',role+'/'+k,'replay')).join('')
    }).join('')
  return nav+'<div class="money"><small>'+book.status+'　/　누적 수입</small><b>'+coin(income(p,ep))+'</b><span>별 '+starCount(p)+'개　·　최장 '+p.best+'회 연속　·　무한 알바 '+p.freeCount+'회</span></div>'+
    playable(ep.id).map(role=>{
      const c=p.route[role]
      return '<h3>'+names[role]+(filters(ep)?'　·　'+jobs[role]:'　·　연습비 '+coin(c.savings))+'</h3>'+
        ep.shifts.map((s,k)=>{
          const m=c.marks[k],text=m?award(m.stars):k===c.completed?'<small>'+(c.work?'진행 중':'다음 근무')+'</small>':i('lock')
          return '<div class="logline"><b>'+pad(k+1)+'</b><span>'+s.name+'</span>'+text+'</div>'
        }).join('')+row('resumeAs',c.ending==='normal'?'인계 복습':c.ending==='ending'?'다시 플레이':'근무 이어가기','60초 도전 최고 '+c.rush.toLocaleString('ko-KR')+'점',role)
    }).join('')+(unlocked(p)?row('free','무한 알바 장부','목표 '+coin(p.goal),'','infinity'):'')
}
export function boardMenu(p,kind,ep){
  const rush=kind==='rush'
  return text(rush?'첫 조작부터 60초예요. 시간이 멈춘 안전 확인과 인계는 일반 건수에서 빼요. '+rushRule:'근무 한 번에 '+coin(ep.wage)+'을 받아요. 목표를 정하고 오늘의 배치에 도전하세요.')+
    (rush?'<label class="codeLabel">같은 상황으로 도전할 근무 번호<input type="text" inputmode="numeric" id="matchcode" placeholder="비우면 무작위" maxlength="6" autocomplete="off" pattern="[1-9][0-9]{5}"></label><small class="annotation">첫 숫자는 1~9인 여섯 자리예요. 같은 인물과 번호를 고르면 같은 일이 일어나요. 개인 최고 점수만 기록해요.</small>':
     '<div class="money"><small>누적 수입　/　목표 '+coin(p.goal)+'</small><b>'+coin(p.freeEarned)+'</b><progress max="'+p.goal+'" value="'+Math.min(p.goal,p.freeEarned)+'"></progress></div><div class="tiers">'+[100000,300000,500000,1000000].map(amount=>btn('goal','+'+amount/10000+'만','tier',String(amount))).join('')+'</div><small class="annotation">현재 수입에 더할 금액을 골라 목표를 바꿔요.</small>')+
    '<p id="codeError" role="alert"></p>'+btn('launch',(p.free&&!rush?'하던 무한 알바 이어서':filters(ep)?'인물 고르기':rush?'도전 시작':'다음 근무 시작')+i('next'),'go wideAct',kind)
}

