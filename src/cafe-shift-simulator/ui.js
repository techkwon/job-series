import {guidedBrew,compareCups,pickup,pickupProblem,pickedNumber,reviewItems,noteTotal,lesson,floorOptions,shelf,vesselNames,cupReason,serviceResult,caseOptions,peak,handoffLine,response,stepName,deadline,counterGuest,menu,guests,incidents,eventSpeech,chapterOf,film,tickets,current,numberOf,money,price,title,specs,quote,stepsOf,supplies,repair,salary,wages,handover,accuracyPay,measurePay} from './orders.js'

const $=s=>document.querySelector(s)
const button=(a,name,id=undefined,cls='primary',extra='')=>'<button data-act="'+a+'" data-id="'+(id??'')+'" class="'+cls+'" '+extra+'>'+name+'</button>'
const link=(label,id='work')=>'<a href="guide.html#'+id+'" target="_blank" rel="noopener">'+label+' ↗</a>'
const row=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'
const sun='<svg class="sun" viewBox="0 0 96 56" aria-hidden="true"><path d="M19 39a29 29 0 0 1 58 0" fill="currentColor"/><path d="M10 43h76M23 51h50M48 1v4M26 6l4 6M70 6l-4 6M9 21l6 3m72-3-6 3" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'
const pill=(a,label,id,selected)=>button(a,label,id,'option'+(selected?' selected':''),'aria-pressed="'+selected+'"')
const milk=i=>i!==0
const format=key=>supplies[key]
const flow=['shot','water','milk','oat','vanilla','choco','berry','ice','foam']
const stamp=(n,max)=>'<span class="stamps">'+Array.from({length:max},(_,i)=>'<i class="'+(i<n?'done':'')+'"></i>').join('')+'</span>'
function cup(i,iced=false){
  const c=menu[i][2]
  return '<svg class="cup" aria-hidden="true" viewBox="0 0 64 56">'+(iced||i===5?
    '<path d="M17 11h32l-4 40H21Z" fill="'+c+'"/><path d="M35 18 42 2h9" fill="none" stroke="#214b45" stroke-width="3"/><g fill="#f8fcf3b8"><rect x="21" y="15" width="10" height="9" rx="2"/><rect x="34" y="16" width="10" height="10" rx="2"/></g><path d="M14 11h38" stroke="#654736" stroke-width="4" stroke-linecap="round"/><path d="M20 31h26l-1 14H21Z" fill="#fff4dc70"/>':
    '<path d="M44 19h5q16 0 8 12-4 6-15 5" fill="none" stroke="#175e50" stroke-width="4"/><path d="M9 20h40v9a20 16 0 0 1-40 0Z" fill="#227566"/><ellipse cx="29" cy="20" rx="20" ry="6" fill="'+c+'" stroke="#dbcbab" stroke-width="2"/><path d="M12 47q17 6 34 0" stroke="#a38568" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M22 12Q16 8 23 3M34 12Q28 8 35 3" stroke="#be764a" stroke-width="2.4" stroke-linecap="round" fill="none"/>')+'</svg>'
}
const roleIcons=[
  '<rect x="4" y="4" width="20" height="19" rx="4"/><path d="M4 14h20M8 8h12M8 23v2m12-2v2M9 18h1m8 0h1"/>',
  '<path d="M14 15v10M6 18q7-1 8 6m8-6q-7 0-8 6M14 6c6-9 10 4 4 4 9 2 1 12-4 4-4 8-13-2-4-4-7 0-1-13 4-4Z"/><circle cx="14" cy="10" r="2"/>',
  '<path d="m14 2 3.6 7.6 8.2.9-6 5.8 1.4 8L14 20.6l-7.2 3.7 1.4-8-6-5.8 8.2-.9Z"/>',
  '<path d="M3 8h6l2-4h6l2 4h6v15H3Z"/><circle cx="14" cy="15" r="5"/>',
  '<rect x="3" y="8" width="22" height="15" rx="3"/><path d="M10 8V4h8v4M3 14h22m-11-1v3"/>',
  '<circle cx="6" cy="18" r="4.5"/><circle cx="22" cy="18" r="4.5"/><path d="M6 18l6-9 4 9H6m10 0 3-9h-7m7 0-1-4h4M9 6h5"/>'
]
const guestLabel=o=>'<span class="guest"><svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+roleIcons[o.guest]+'</svg>'+guests[o.guest]+'</span>'

function selection(j){
  const hot=j.menu===5,hasSize=current(j).event===1
  const choices=menu.map(([name,won],i)=>button('menu',cup(i)+'<span>'+name+'<small>'+money(won)+'</small></span>',i,'item'+(j.menu===i?' selected':''),'aria-pressed="'+(j.menu===i)+'"')).join('')
  return '<div class="products">'+choices+'</div><div class="options">'+
    '<div class="pickline" role="group" aria-label="온도"><label>온도</label>'+button('temp','따뜻하게',0,'option'+(j.cold===false?' selected':''),hot?'disabled':'aria-pressed="'+(j.cold===false)+'"')+pill('temp','아이스',1,j.cold===true)+'</div>'+
    '<div class="pickline" role="group" aria-label="컵"><label>컵</label>'+pill('bag','매장',0,j.toGo===false)+pill('bag','포장',1,j.toGo===true)+'</div>'+
    (j.menu!==-1&&milk(j.menu)?'<div class="pickline" role="group" aria-label="재료"><label>재료</label>'+pill('dairy','우유',0,!j.oat)+pill('dairy','귀리 +500',1,j.oat)+'</div>':'')+
    (hasSize?'<div class="pickline" role="group" aria-label="크기"><label>크기</label>'+pill('size','작은 잔',0,j.size==='small')+pill('size','보통 잔',1,j.size==='regular')+'</div>':'')+
    '</div>'+button('pay',j.menu<0?'주문 확인':money(price(j))+'　주문 확인')
}
// 재료 서랍은 실제 도구 형태와 숫자 키를 함께 구분한다.
const icons={
  shot:'<path d="M5 9h19l-3 16H8Z" fill="#f6d397"/><path d="M8 13h13l-2 10h-9Z" fill="#764023" stroke="none"/><path d="M24 11c8-2 6 8-2 8M12 6l1-3M17 6l1-3" fill="none"/>',
  water:'<path d="M16 2C11 9 6 14 6 19a10 10 0 0 0 20 0c0-5-5-10-10-17Z" fill="#80d5ed"/><path d="M10 19q0 4 4 5" fill="none" stroke="#fff" stroke-width="2.5"/>',
  milk:'<path d="M7 11l4-6h11l4 6v17H7Z" fill="#fff9e2"/><path d="M7 11h19M11 5V3h11v2M20 11v17" fill="none"/><path d="M9 15h9v8H9Z" stroke="none" fill="#53a6b8"/>',
  oat:'<path d="M6 10l6-6h10l4 6v18H6Z" fill="#ead3a5"/><path d="M6 10h20M12 4V2h10v2M14 25l4-12M16 21l5-2m-6 3-3-5" fill="none"/>',
  vanilla:'<path d="M13 6h6v6q5 1 5 5v11H8V17q0-4 5-5Z" fill="#ffc35c"/><path d="M12 7h8M16 6V3h7l3 2" fill="none"/><path d="M9 17h14v7H9Z" fill="#fff9e3" stroke="none"/>',
  choco:'<path d="M14 8l2-6 2 6 5 3 2 17H7l2-17Z" fill="#965238"/><path d="M8 14h16M8 23h16" stroke="#ffe6b2"/><path d="M12 8h8"/>',
  berry:'<path d="M5 14C5 4 27 4 27 14q-1 8-11 15Q6 22 5 14Z" fill="#f96e6c"/><path d="M5 5l8 1 3-4 3 4 8-1-7 6-4-2-4 2Z" fill="#75b974"/><path d="M11 15v1m10-1v1m-5 4v1" stroke="#fff5af"/>',
  ice:'<path d="M4 10l12-6 12 6v13l-12 6-12-6Z" fill="#baedf5"/><path d="M4 10l12 6 12-6M16 16v13" fill="none"/><path d="M8 16v4m12-1 4-2" stroke="#fff"/>',
  foam:'<path d="M7 15C2 9 8 6 13 7q4-2 4-5 5 1 5 6c7-2 8 6 4 9L16 27Z" fill="#fffef6"/><path d="M5 15h22l-4 12H9Z" fill="#92ccc2"/><path d="M27 17q6 2-2 6" fill="none"/>'
}
const ingredientArt=k=>'<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#17423e" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'

function recipePanel(j,o,slow,assist,expanded,full){
  const done=stepsOf(o),next=done[j.step],end=o.toGo?'lid':'finish'
  const label=k=>stepName(o,k)
  const start=assist?Math.max(0,j.step-1):Math.max(0,j.step-2)
  const endStep=j.step+(full?2:assist?1:0)
  const list=done.slice(start,endStep).map((k,n)=>{
    const i=start+n
    return '<span class="'+(i<j.step?'past':i===j.step?'on':'')+'">'+(i<j.step?'✓ ':i===j.step?'▶ ':'→ ')+label(k)+'</span>'
  }).join('')
  const tip=key=>assist&&key===next?' tipmark':''
  // 첫 두 음료는 넓은 네 칸을 쓴다. 같은 메뉴의 우유·귀리 위치는 주문과 관계없이 같다.
  const blend=['water','water','vanilla','choco','choco','berry'][o.menu]
  const extras=['water','vanilla','choco','berry'].filter(k=>k!==blend)
  const compact=!o.cold&&(o.menu===0||o.menu===4)
  if(compact)extras.push('ice','foam')
  const ingredients=flow.map((key,i)=>button('pour','<kbd>'+(i+1)+'</kbd>'+ingredientArt(key)+format(key),key,
    'ingredient '+key+tip(key)+(extras.includes(key)?' drawer-item':''),'aria-label="'+format(key)+' 넣기" aria-keyshortcuts="'+(i+1)+'"')).join('')
  const extraNames=extras.map(k=>supplies[k]).join(', ')
  const extraHint=extras.includes('ice')?'시럽·얼음':!extras.includes('water')?'시럽·청':extras.includes('vanilla')?'물·시럽':'물·소스'
  const tray=button('tray',expanded?'접기':extraHint+'+','','option tray-toggle',
    'aria-controls="all-ingredients" data-extra="'+extraHint+'" title="'+extraNames+'" aria-expanded="'+expanded+'" aria-label="'+(expanded?'기본 재료로 접기':'추가 재료 펼치기 · '+extraNames)+'"')
  let instruction=slow?'탭은 자동 · 정량 준비 완료 뒤에 놓으면 도장':'탭은 자동 · 초록에 놓으면 정량 도장'
  if(!slow&&!assist&&!j.free&&j.day===0&&j.index===0){
    if(j.step===1)instruction='따뜻하게 주문했어요. 붓기 전에 무엇을 준비할까요?'
    if(j.step===2)instruction='피처를 컵 가운데에 잠깐 맞추면 정량 도장!'
    if(next===end)instruction='포장 주문이에요. 컵을 누르거나 도구를 끌어 놓아요.'
  }
  if(assist&&next==='heat'&&!slow)instruction=label('heat')+' 버튼을 위로 밀거나 눌러요.'
  if(assist&&next===end)instruction=(o.toGo?'뚜껑':'받침')+'을 컵에 끌어 놓거나 컵을 눌러요.'
  const peek=button('recipe',assist?'만드는 법':'순서 보기','','peek')
  const burner=button('pour','<kbd>0</kbd>'+label('heat'),'heat','option tool heat'+tip('heat'),'aria-keyshortcuts="0"')
  const finish=button('pour','<kbd>F</kbd>'+format(end),end,'option tool finish-key'+tip(end),'aria-keyshortcuts="F Enter"')
  return '<div class="ticket">'+row(numberOf(j)+'번',title(o))+'<b>'+specs(o)+'</b>'+
    '<div class="path" aria-label="'+(full?'현재와 다음 작업':assist?'첫 추출':'최근 완료 단계')+'">'+(list||'<span>빈 잔 · 스스로 만들기</span>')+'</div></div>'+
    '<div id="all-ingredients" class="ingredients'+(compact?' compact':'')+(expanded?' expanded':'')+'">'+ingredients+'</div><div class="tools">'+burner+finish+peek+tray+'</div>'+
    '<p class="instruction"><span>'+instruction+'</span></p>'
}
// 직업 노트 사례 2·3. 주문을 받을 때 실제로 보여 준 잔의 이름과 온도를 함께 읽을 수 있다.
function samples(o){
  if(o.event===1)return '<div class="samples sizes">'+['작은 잔','보통 잔'].map(text=>
    '<span>'+cup(o.menu,o.cold)+text+'</span>').join('')+'</div>'
  const options=[5,1,0]
  if(!options.includes(o.menu))options[1]=o.menu
  return '<div class="samples pictures">'+options.map(i=>{
    const cold=i===o.menu?o.cold:i!==1
    return '<span>'+cup(i,cold)+'<small>'+(cold?'아이스':'따뜻하게')+'</small>'+menu[i][0]+'</span>'
  }).join('')+'</div>'
}
function pairLabel(o,index){
  return index===o.syrup?'시럽':'귀리'
}
function preparation(j,d){
  const done=i=>!!(j.clean&1<<i)
  const step=(i,name)=>button('prep',(done(i)?'✓　':'')+name,i,'prep'+(done(i)?' checked':''),done(i)?'disabled':'')
  const evening=j.free||d[2]==='evening'
  const thought=done(1)?'우유 두 팩 모두 냉장 기록이 있고 포장도 멀쩡해.':done(0)?'수첩에 우유 두 팩이 있다고 적혀 있네. 무엇부터 확인할까?':d[1]
  const choices=[button('prep','냉장·밀봉 확인',1,'option'),button('date-only','기한만 확인','','option')]
  if((j.seed+j.day)%2)choices.reverse()
  const milk=done(1)?step(1,'두 팩 냉장·밀봉 확인'):
    '<div class="prep-milk" role="group" aria-label="우유 두 팩 점검" tabindex="-1">'+choices.join('')+'</div>'
  if(j.quickPrep)return '<h2>첫 손님이 오기 전에</h2><p class="thought" role="status"><b>서윤</b> 수첩을 읽고 주걱도 챙겼어. 우유 두 팩은 무엇부터 확인할까?</p>'+
    milk+button('manual-prep','수첩과 주걱도 직접 준비하기','','manual-start')
  return '<h2>'+(evening?'교대 전 확인':'문을 열기 전에')+'</h2><p class="thought" role="status"><b>서윤</b> '+thought+'</p>'+
    step(0,'전날 교대 수첩 읽기')+milk+step(2,'얼음주걱 세척 확인')+
    button('begin',evening?'주문 받기　→':'영업 시작　→','','primary',j.clean!==7?'disabled':'')
}
function cleanAreas(j,spill){
  const names=spill?['왼쪽 물기','안쪽 물기','오른쪽 물기']:['왼쪽 얼룩','잔 자국','오른쪽 얼룩']
  const remaining=names.filter((_,i)=>!(j.clean&1<<i))
  const note=spill?'손님을 우회시키고 표지를 세웠어요. 물기를 찾아 닦아요.':'바닥과 다른 행주로 흘린 커피와 잔 자국을 닦아요.'
  const update=remaining.length===1?remaining[0]+'만 남았어요. '+(spill?'표지는 그대로 두세요.':'깨끗한 면으로 마무리해요.'):
    (spill?'통로를 계속 막아 두고 남은 물기를 살펴요.':'닦은 곳에 다시 묻지 않게 행주를 접어 새 면을 써요.')
  const controls=names.map((name,i)=>{
    const done=!!(j.clean&1<<i)
    return button(done?'wiped':'wipe',(done?'✓ ':'')+name,i,'option'+(done?' checked':''),done?'disabled':'aria-label="'+name+' 닦기"')
  }).join('')
  return '<h2>'+(spill?'통로 통제 중':'다음 근무자를 위해')+'</h2><p role="status">'+(j.clean?update:note)+'</p>'+
    row(spill?'닦은 곳':'작업대 정리',3-remaining.length+' / 3')+
    '<div class="zones" role="group" aria-label="닦을 곳 선택">'+controls+'</div>'
}
function eventPrompt(j,o){
  const [topic,,, ,answer,id]=incidents[o.event],e=o.event
  if(j.answered){
    let visual=''
    if(e===1||e===2)visual=samples(o)
    if(e===7)visual='<div class="samples">'+cup(1)+'<strong>♡</strong></div>'
    const result=e===4?'첫 잔은 '+pairLabel(o,0)+', 둘째 잔은 '+pairLabel(o,1)+' 표시를 붙여요.':answer
    return '<h2>'+topic+'</h2>'+visual+'<p class="answer">'+result+'</p><p>'+link('관련 직업 사례 읽기',id)+'</p>'+
      button('event',j.completed?'다음 주문으로　→':'첫 주문 받기　→')
  }
  if(e===6&&j.caseReady){
    if(j.clean!==7)return cleanAreas(j,true)
    const result=floorOptions(j)
    return '<h2>통로를 열기 전에</h2><span class="sr-hint">바닥 관찰. '+result.side+' 가장자리의 물방울이 빛을 반사해요.</span>'+
      (result.feedback?'<p class="consequence" role="status">'+result.feedback+'</p>':'<p>타일을 살펴요. 물기가 남은 곳을 누르거나 아래에서 고르세요.</p>')+
      '<div class="decisions">'+result.answers.map((text,i)=>button('dry',text,i,'option decision'+(j.floorAttempts&(1<<i)?' rejected':''))).join('')+'</div>'
  }
  const {answers,feedback}=caseOptions(j)
  let prompt=e===6?'<p class="thought"><b>서윤</b> 물컵을 치우다가 내가 통로에 물을 쏟았어. 손님이 지나가기 전에 뭘 먼저 할까?</p>':
    e===0||e===4?'<p>'+eventSpeech(j,o)+'</p>':''
  if(e===8){
    prompt='<div class="pair">'+['원재료표 읽기','도구 기록 읽기'].map((label,i)=>{
      const seen=!!(j.checks&(1<<i))
      return button('check',(seen?'✓ ':'')+label,i,'option'+(seen?' selected':''),seen?'disabled':'')
    }).join('')+'</div><p class="clue">'+
      ((j.checks&1)?'초코 소스에 우유 성분이 있어요. ':'')+
      ((j.checks&2)?'피처는 우유와 공용이에요.':'')+'</p>'
    if(j.checks!==3)return '<h2>'+topic+'</h2><p>두 기록을 모두 읽고 응답해요.</p>'+prompt
  }
  const mistake=j.failedChoice>=0
  const label=mistake?'다시 판단해요':e===0||e===4?'표시 확인':'현장 판단'
  const controls=answers.map((text,i)=>button(e===8?'safety':'check',text,i,
    'option decision'+(j.attempts&(1<<i)?' rejected':''))).join('')
  return '<h2>'+topic+'<small>'+label+'</small></h2>'+prompt+
    (mistake?'<p role="status" class="consequence">'+feedback+'</p>':'')+
    '<div class="decisions">'+controls+'</div>'
}
function chooseVessel(j,o){
  const list=shelf(j)
  return '<h2>잔 고르기'+guestLabel(o)+'<small>'+numberOf(j)+'번</small></h2>'+
    '<div class="ticket">'+row(title(o),specs(o))+'</div>'+
    '<p role="status" class="'+(j.wrongCup?'consequence':'vessel-guide')+'">'+cupReason(j)+'</p>'+
    '<div class="products vessel-options">'+list.map((k,i)=>button('cup','<kbd>'+(i+1)+'</kbd>'+vesselNames[k],k,
      'option'+(j.wrongCup===k?' rejected':''),'aria-keyshortcuts="'+(i+1)+'"')).join('')+'</div>'+
    '<p class="shelf-help">선반의 잔이나 번호를 눌러요. 시간 측정은 제조부터예요.</p>'
}
function receipt(j,o){
  if(o.pairIndex===1)return (numberOf(j)-1)+'번은 '+pairLabel(o,0)+', '+numberOf(j)+'번은 '+pairLabel(o,1)+'. 한 손님이 받은 두 잔을 구분했어요.'
  if(!j.free&&j.day===4&&o.guest===0)return '첫날 101번과 같은 따뜻한 아메리카노예요. 첫 손님이 오늘은 마지막 손님이네요.'
  if(!j.free&&j.day===0&&j.index===1)return '기사님 몫은 아메리카노, 동료 몫은 초코우유. 두 잔의 번호를 나눠 불렀어요.'
  if(o.cold&&!o.toGo)return '유리잔에 담아 받침째 건넸어요. 다음 손님을 위해 회수한 잔을 씻어야 해요.'
  if(o.oat)return '귀리 표시를 보고 손님도 자기 잔을 바로 알아봤어요.'
  if(o.event===7)return '약속한 하트를 그렸어요. 손님에겐 사진으로 간직할 한 잔이에요.'
  if(o.toGo&&!o.cold)return '종이컵을 잡을 때 손이 덜 뜨겁도록 홀더를 끼웠어요.'
  if(o.toGo)return '뚜껑을 확인한 뒤 번호와 메뉴를 함께 불러 드렸어요.'
  return '주문하신 '+title(o)+'를 받침에 올려 두 손으로 건넸어요.'
}
function comparison(j,o){
  const plan=pickup(j)
  const controls=plan.cards.map(({side,number,mark},i)=>{
    const where=i?'오른쪽':'왼쪽'
    const rejected=j.matchError==='number'?i===plan.target:j.matchError==='marking'&&i!==plan.target
    return button('serve','<kbd>'+(i+1)+'</kbd>'+where+' 잔',side,'option'+(rejected?' rejected':''),
      'aria-label="'+where+' '+mark+' 표시 · '+number+'번 전달" aria-keyshortcuts="'+(i+1)+'"')
  })
  const problem=pickupProblem(j)
  return '<h2>두 잔 대조'+guestLabel(o)+'</h2>'+
   '<div class="ticket check-ticket">'+row('주문표 · '+plan.number+'번',title(o))+row(specs(o),'표시 · '+plan.mark)+'</div>'+
   '<p class="match-note'+(problem?' consequence':'')+'" role="status">'+
   (problem||'한 잔은 견본이에요. 번호가 다르면 표를 다른 잔으로 끌어 바꿔요.')+'</p>'+
   '<div class="match-actions">'+button('swap','<kbd>X</kbd>번호표 맞바꾸기','','outline','aria-keyshortcuts="X"')+
   '<div class="pair">'+controls.join('')+'</div></div>'
}
function saleSlip(j,o,count){
  const line=row(numberOf(j)+'번 · '+title(o)+' · '+j.completed+'/'+count+'잔',money(price(o)))
  return '<div class="sale-slip"><div class="slip-top">'+sun+' 새벽 한 잔<span>주문 영수증</span></div>'+
    '<div class="slip-line">'+cup(o.menu,o.cold)+line+'</div>'+
    '<div class="slip-spec">'+specs(o)+'</div>'+
    '<div class="slip-total"><span>오늘 매장 매출</span><b>'+money(j.earned)+'</b></div></div>'
}
function correctionSummary(j,o){
  const rows=reviewItems(j,j.index)
  if(!rows.length)return '<p>'+receipt(j,o)+'</p>'
  const top=rows.slice(0,2).map(e=>{
    const line=lesson(j,e)
    return '<div><b>'+line.subject+'</b><span>'+line.reason+'</span></div>'
  }).join('')
  return '<div class="learning">'+top+'</div>'
}

function passOn(j){
  const memo=handover(j)
  const choice=text=>{
    const item=menu.findIndex(row=>row[0]===text)
    return (item>=0?cup(item):'')+text
  }
  const answers=[memo.answer,memo.distractor,memo.alternative].map((text,i)=>
    button(i?'inspect':'settle',choice(text),i,'option'+(j.noteWrong===i?' rejected':'')))
  const shift=(j.seed+j.day+memo.index+j.noteCursor)%3
  answers.push(...answers.splice(0,shift))
  const total=noteTotal(j),again=j.noteWrong>=0
  return '<h2>교대 수첩 남기기<small>'+(j.noteCursor+1)+' / '+total+'건</small></h2><p class="memo-question">'+memo.question+'</p>'+
    '<div class="note-detail'+(again?'':' sr-hint')+'"><b>'+memo.subject+'</b><span>'+memo.clue+'</span></div>'+
    '<div class="pair note-actions">'+answers.join('')+'</div>'+
    '<p class="handover-tip" role="status">'+(again?'선택한 내용과 수첩이 달라요. 단서를 다시 짚어 봐요.':total>j.noteCursor+1?'첫 메모를 남기고 다음 확인으로 넘어가요.':'맞는 메모를 남기면 오늘 근무가 끝나요.')+'</p>'
}
function report(j){
  const memo=handover(j,0)
  const names=Array.from({length:noteTotal(j)},(_,i)=>handover(j,i).answer).join(' · ')
  const review=j.issues.length?button('reviews','수정 기록 '+j.issues.length+'건','','review-open'):''
  const count=(label,n,unit)=>'<div><span>'+label+'</span><b>'+n+unit+'</b></div>'
  const bonus='정확도 +'+money(accuracyPay(j))+' · 정량 +'+money(measurePay(j))
  const record=(j.timed?'신뢰 ★'+j.trust+'/'+(2*j.timed)+' · 제때 '+(j.timed-j.late)+'/'+j.timed+'잔':'시간 제한 없음')+' · 수정 '+j.misses+'회 (응대 '+j.caseErrors+')'
  return '<h2>오늘의 마감표</h2><div class="pace-result">'+record+'</div>'+
    '<div class="tally">'+count('완성',j.completed,'잔')+count('한 번에 성공',j.perfect,'잔')+count('정량 도장',j.skill,'개')+'</div>'+
    '<div class="outcome report-notes"><div><small>'+(j.noteRetry?'재확인':'교대')+' · '+memo.subject+'</small><b>'+names+'</b></div>'+review+'</div>'+
    '<div class="payroll">'+row('매장 매출',money(j.earned))+row('내 근무비 · 게임 금액',money(wages(j)))+'</div>'+
    (j.free?'<p class="bonus">기본 '+money(salary)+'<br>'+bonus+'</p>':
      '<div class="savings"><span>카메라 수리비</span><b>'+money((j.day+1)*salary)+' / '+money(repair)+'</b>'+stamp(j.day+1,5)+'</div>')+
    '<div class="report-actions">'+button('continue',j.free?'다음 자유 근무':j.day===4?'카메라 찾으러 가기':'다음 근무　→')+button('title','시작 화면','','outline')+'</div>'
}

export function makeUI(){
  const board=$('#board'),voice=$('#voice'),titleEl=$('#title'),modal=$('#modal'),cinema=$('#cinema')
  const rush=$('#rush'),countdown=$('#countdown'),announce=$('#announce')
  let allFor=null
  function tray(j){
    const open=allFor!==j
    allFor=open?j:null
    const control=board.querySelector('[data-act=tray]')
    board.querySelector('#all-ingredients').classList.toggle('expanded',open)
    control.setAttribute('aria-expanded',String(open))
    control.setAttribute('aria-label',open?'기본 재료로 접기':'추가 재료 펼치기 · '+control.title)
    control.textContent=open?'접기':control.dataset.extra+'+'
  }
  function pace(j,force=false){
    if(rush.hidden)return
    const gap=deadline(j)-j.waitMs,remaining=Math.ceil(Math.abs(gap)/1000)
    const late=gap<=0
    const clock=(late?'목표 초과 ':'게임 시간 ')+remaining+'초'
    if(!force&&countdown.textContent===clock)return
    countdown.textContent=clock
    rush.classList.toggle('urgent',gap<=6000)
    rush.classList.toggle('late',late)
    announce.disabled=j.warned||late
    announce.textContent=j.warned?(j.minutes?j.minutes+'분 안내':'안내 완료'):late?'침착하게':$('#estimate').hidden?'대기 안내':'접기'
  }
  function recipe(j){
    const o=current(j),steps=stepsOf(o)
    const list=steps.map((k,i)=>'<li class="'+(i<j.step?'made':i===j.step?'now':'')+'">'+
      stepName(o,k)+(i<j.step?'　✓':i===j.step?'　지금':'')+'</li>').join('')
    const method=o.cold?'얼음은 시럽이나 소스 뒤에, 찬 음료를 붓기 전에 넣어요.':
      o.menu===0?'추출 후 온수를 준비해 한 잔 분량을 부어요.':
      '피처에서 '+(o.oat?'귀리 음료':'우유')+'를 데워요. 뜨거운 피처와 찬 음료용 도구를 구분해요.'
    sheet(title(o)+' · 우리 매장 순서','<p>'+specs(o)+'</p><ol class="recipe-steps">'+list+'</ol><p>'+method+'</p>'+
      '<p>순서를 보는 동안 시계가 멈춰요. 환경 설정에서 항상 안내를 켤 수 있어요.</p>'+button('close','제조대로 돌아가기'))
  }
  $('.brand i').innerHTML=sun
  function showTitle(p,warning){
    const choice=(a,label,desc,ic)=>button(a,'<i>'+ic+'</i><b>'+label+'</b><small>'+desc+'</small><em>›</em>','','choice')
    const d=p.story,f=p.free
    $('#choices').innerHTML=(d?choice('resume','이어서 하기',(d.day+1)+'일차','▶'):'')+
      choice('start',d?'새 이야기':'이야기 시작','다섯 번의 출근',d?'＋':'▶')+
      choice('free',f?'자유 근무 계속':'자유 근무',p.days||p.album?p.runs+'회 완료':'첫날 마감 후','∞')+
      choice('diary','근무 수첩',p.events.length+' / 9','✦')+
      (warning?'<p class="warning">'+warning+'</p>':'')
  }
  function story(j,replay){
    $('#skip').hidden=j.phase!=='film'
    $('#dialogue b').textContent=film[j.beat][0]
    $('#dialogue p').textContent=film[j.beat][1]
    const last=j.beat===5
    $('#storyActions').innerHTML=(last?button('download','사진 저장','','outline'):'')+
      button('next',last?(replay?'사진첩으로':'다음 이야기'):j.beat===2?'앞치마 매기':j.beat===3?'촬영 허락 구하기':'다음　→')
  }
  function render(p,j,screen,warning='',replay=false,slow=p.slow){
    document.body.dataset.screen=screen
    document.body.classList.toggle('slow',slow)
    const home=screen==='title',movie=screen==='film'||screen==='ending'
    titleEl.hidden=!home;cinema.hidden=!movie
    board.hidden=$('#hud').hidden=home||movie
    voice.hidden=rush.hidden=true
    $('#shelf').hidden=screen!=='cup'
    $('#handoff').hidden=screen!=='serve'||!compareCups(j)
    document.body.classList.toggle('spill',screen==='event'&&current(j).event===6)
    document.body.classList.toggle('matching',screen==='serve'&&compareCups(j))
    document.body.classList.toggle('notebook',!!j&&screen==='clean'&&j.clean===7)
    if(home){showTitle(p,warning);return}
    if(movie){story(j,replay);return}
    const o=current(j),list=tickets(j),d=chapterOf(j)
    const say=(name,speech)=>{
      voice.hidden=false;voice.innerHTML='<b>'+name+'</b><span>'+speech+'</span>'
    }
    const phase=j.phase
    const assist=guidedBrew(p,j)
    if(phase!=='brew')allFor=null
    if(['brew','serve'].includes(phase)&&peak(j)&&!slow&&!p.untimed){
      rush.hidden=false
      $('#queue').textContent='피크 · 대기 '+(list.length-j.completed)+'잔'
      countdown.textContent=''
      pace(j)
    }
    const tag=(j.free?'자유 '+(j.day+1)+'회':j.day+1+'일차')+' · '+d[0]
    $('#progress').innerHTML='<b>'+tag+'</b>'+stamp(j.completed,list.length)
    $('#goal').textContent=j.free?'누적 '+money(p.money):'수리비 '+money((j.day+Number(phase==='report'))*salary)
    let html=''
    if(phase==='prep'){
      html=preparation(j,d)
    }else if(phase==='event'){
      const [,who]=incidents[o.event]
      const name=who==='손님'||o.event===8?guests[counterGuest(o,true)]:who
      if(![0,4].includes(o.event)){
        const approved=['','이 크기예요. 맞아요!','그림을 보니 고르기 쉽네요.','그 정도면 기다릴 수 있어요.','','포장 전에 잘 살펴 주셨네요.','급하게 안 해도 괜찮아요.','기대돼요. 고마워요.','무엇이 들어가는지 확인해 줘서 고마워요.']
        if(j.answered)say(guests[counterGuest(o,true)],approved[o.event])
        else if(o.event!==6||!j.caseReady)say(name,eventSpeech(j,o))
      }
      html=eventPrompt(j,o)
    }else if(phase==='order'){
      say((o.event===8?'다음 손님 · ':'')+guests[o.guest],quote(o))
      html='<h2>주문 접수 '+guestLabel(o)+'<small>'+numberOf(j)+'번</small></h2>'+selection(j)
    }else if(phase==='cup'){
      html=chooseVessel(j,o)
    }else if(phase==='brew'){
      html='<h2>음료 제조 '+guestLabel(o)+'<small>'+(j.step+1)+' / '+stepsOf(o).length+'단계</small></h2>'+recipePanel(j,o,slow,assist,allFor===j,p.assist)
    }else if(phase==='serve'){
      if(compareCups(j))html=comparison(j,o)
      else{
        const no=numberOf(j),keys=[no,no+1,no+3],shift=no%3
        const wrong=pickedNumber(j,j.issues.find(e=>e.kind==='number'&&e.index===j.index))
        html='<h2>주문표 대조'+guestLabel(o)+'</h2><div class="ticket">'+row(title(o),specs(o))+'</div>'+
          '<p class="call-guide"><span>전표를 같은 번호에 끌어 놓거나 번호를 눌러요.</span></p>'+
          '<span class="sr-hint">카운터 종이 전표 · '+no+'번</span>'+
          '<div class="numbers">'+keys.slice(shift).concat(keys.slice(0,shift)).map(i=>button('serve',i+'번',i,'option'+(wrong===i?' rejected':''),wrong===i?'aria-label="'+i+'번, 다시 확인"':'')).join('')+'</div>'
      }
    }else if(phase==='reply'){
      say(guests[o.guest],response(j,o))
      const result=serviceResult(j)
      const headline=result.late?'기다리게 했어요':result.diff?'안내를 돌아봐요':'잘 받았어요!'
      const forecast=j.warned&&j.minutes?'<span>손님 안내 '+j.minutes+'분 · 작업량 '+j.plan+'분'+(result.diff?' · '+(result.diff>0?'과대':'과소'):' · 일치')+'</span>':''
      const elapsed='게임 '+result.actual+'초 / 목표 '+result.target+'초'+(result.late?' · 지연':' · 제때')
      const timing=result.enabled?'<div class="timing'+(result.diff||result.late?' delayed':'')+'"><span>'+elapsed+' · 신뢰 ★'+result.trust+'/2</span>'+forecast+'</div>':''
      const repeated=j.completed<list.length&&o.guest===list[j.completed].guest
      const next=j.completed===list.length?'마감 정리하기':repeated?'다음 주문　→':'다음 손님　→'
      const changed=reviewItems(j,j.index)
      html='<h2>'+headline+' '+guestLabel(o)+'</h2>'+
        '<p class="handoff-line"><b>서윤</b> “'+handoffLine(j,o)+'”</p>'+timing+
        saleSlip(j,o,list.length)+
        correctionSummary(j,o)+'<div class="report-actions">'+(changed.length?button('reviews','수정 기록 '+j.issues.length+'건','','outline'):'')+
        button('next',next)+'</div>'
    }else if(phase==='clean'){
      html=j.clean===7?passOn(j):cleanAreas(j,false)
    }else{
      say('다음 조에서 온 쪽지',handover(j,0).reason)
      html=report(j)
    }
    board.innerHTML='<div class="eyebrow">'+(j.free?'자유 근무':d[2]==='dawn'?'아침 근무':d[2]==='day'?'낮 근무':'저녁 근무')+'　·　'+(d[3]==='rain'?'비':'맑음')+'</div>'+html
    board.scrollTop=0
  }
  function sheet(title,content){
    modal.innerHTML='<div class="modal-top"><h2 id="modalHeading">'+title+'</h2><button data-act="close" aria-label="닫기">×</button></div><article>'+content+'</article>'
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
  }
  function settings(p){
    sheet('환경 설정',button('mute','배경음악과 효과음　'+(p.muted?'꺼짐':'켜짐'),'','outline')+
      button('slow','움직임 줄이기　'+(p.slow?'켜짐':'꺼짐'),'','outline')+button('light','가벼운 그래픽　'+(p.light?'켜짐':'꺼짐'),'','outline')+
      button('assist','항상 순서 안내　'+(p.assist?'켜짐':'꺼짐'),'','outline')+
      button('untimed','여유 모드 · 시계 끄기　'+(p.untimed?'켜짐':'꺼짐'),'','outline')+
      '<p class="muted">맨 처음 추출 동작을 짚어 드려요. 다음부터는 직접 고르세요. 3일차부터 제조·전달에만 목표 시간이 있어요. 여유 모드와 움직임 줄이기에서는 시간을 재지 않아요.</p>'+button('close','설정 마치기'))
  }
  function help(){
    sheet('첫 근무 안내','<p>다섯 번의 근무로 카메라 수리비를 모아요. 서윤은 성인 대학생이고 금액은 모두 게임 속 설정이에요.</p>'+
      '<h3>주문부터 전달까지</h3><p>메뉴판에서 이름, 온도, 컵, 재료를 맞춰요. 매장별 레시피가 다를 수 있어요. 첫 추출은 버튼을 짚어 드려요. 그다음부터는 주문표와 방금 마친 작업을 보고 다음 도구를 고르세요. 순서 보기를 누르면 시계가 멈춰요. 작은 화면에서 ‘시럽·얼음 +’처럼 재료 이름에 +가 붙은 단추를 누르면 아홉 재료를 모두 볼 수 있어요. 따뜻한 아메리카노는 온수 준비, 라테는 요청에 맞게 우유 데우기나 귀리 데우기를 거쳐요. 잔 고르기에서 매장용은 머그나 유리잔, 포장은 뚜껑이 맞는 컵을 골라요.</p>'+
      '<h3>두 잔 대조</h3><p>2일차와 자유 근무에는 비교용 견본이 놓여요. 잔에 붙은 재료와 따로 놓인 번호표를 함께 비교하세요. 잘못 놓였을 때는 한 잔에서 옆 잔으로 끌거나 번호표 맞바꾸기(X)로 두 번호표를 교환하고 왼쪽(1)이나 오른쪽(2)을 고릅니다. 급여에는 손님 잔 하나만 반영돼요.</p>'+
      '<h3>정량 도장</h3><p>물이나 우유, 귀리 음료를 컵 중앙에 잠깐 맞추고 놓으면 정량 도장을 받아요. 재료를 누르거나 컵 안에 끌어 놓으면 자동으로 계량해요. 마지막에 컵을 누르면 뚜껑을 닫거나 받침을 놓아요. 길게 눌러 초록 구간에서 놓으면 도장을 받아요. 움직임 줄이기에서는 ‘정량 준비 완료’가 뜬 뒤 놓아요. 시간이 지나도 주문은 사라지지 않아요.</p>'+
      '<h3>피크 시간</h3><p>3일차부터 제조와 전달에만 목표 시간이 있어요. 늦을 것 같으면 대기 안내에서 예상 시간을 고르세요. 남은 두 단계마다 약 1분으로 봐요. 안내는 게임 시간 2초가 걸려요. 제때 전달하면 신뢰 별 두 개, 부정확한 안내는 한 개가 줄어요. 늦어도 알맞게 안내하면 한 개를 지켜요. 급여와 주문은 그대로예요. 여유 모드에서는 시계를 꺼요.</p>'+
      '<h3>조작</h3><p>마우스나 터치로 진행해요. 숫자 1~6은 메뉴, 1~9는 재료, 0은 데우기예요. 데우기 버튼은 위로 밀어 손잡이를 열 수도 있어요. 숫자 키를 길게 눌러도 정량을 잴 수 있어요. 마지막 단계는 Enter 또는 F로 마쳐요. 다음 동작을 미리 한 번 누르면 자동 계량으로 이어져요. 전표는 같은 번호로 끌어 놓거나 번호를 눌러요. 잔 고르기는 1~4, A는 대기 안내, Esc는 메뉴입니다.</p>'+link('직업 노트로 읽기')+button('close','확인'))
  }
  function reviews(j){
    const list=reviewItems(j)
    const entries=list.map((e,i)=>{
      const line=lesson(j,e)
      return '<section class="page"><b>'+line.number+'번 · '+line.guest+' · '+line.subject+(e.count>1?' ×'+e.count:'')+
        '</b><p>'+line.reason+'</p>'+(i<2?'<span class="record-pin">교대 우선 확인</span>':'')+'</section>'
    })
    sheet('오늘의 수정 기록','<p>손님 안전과 정확한 인계를 먼저 짚어요. 같은 단계에서 반복한 실수는 묶어 뒀어요.</p>'+entries.join('')+button('close','확인'))
  }
  function diary(p,j){
    const events=new Set([...p.events,...(j?.events||[])])
    sheet('근무 수첩',row('전달한 잔',p.total+'잔')+row('정확하게 만든 최고 기록',p.best+'잔')+row('자유 근무 누적',money(p.money))+
      '<h3>배운 음료 · '+p.menu.length+'/6</h3><div class="drinks-list">'+menu.map(([n],i)=>'<p>'+cup(i)+(p.menu.includes(i)?n:'아직 배우는 중')+'</p>').join('')+'</div><h3>손님과 나의 이야기</h3>'+
      incidents.map(([name,,,,memo,id],i)=>events.has(i)?'<section class="page"><b>'+name+'</b><p>'+memo+'</p>'+link(i===8?'재료와 공용 도구 안내':'관련 취재 기록 보기',id)+'</section>':row(String(i+1).padStart(2,'0'),'근무 중 발견해 보세요')).join('')+
      button('close','닫기'))
  }
  return {render,sheet,reviews,help,settings,diary,modal,button,recipe,pace,tray}
}
export {flow}
