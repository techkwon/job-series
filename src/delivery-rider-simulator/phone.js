import {skies,scenes,waitingTime,pendingAccess,pendingPickup,closestHome} from './encounters.js'
import {drawMap} from './route.js'
import {packFeedback} from './packing.js'
import {days,price,estimate,metres,time,money,fines,careerGoal,periodName,projected,homes,riderNote,loadCause} from './work.js'

import {earnings,balance,target} from './career.js'

const paths={
  left:'M18 21V12a4 4 0 0 0-4-4H4m5-5L4 8l5 5',
  right:'M6 21V12a4 4 0 0 1 4-4h10m-5-5 5 5-5 5',
  straight:'M12 21V3m-7 7 7-7 7 7',
  clear:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  rain:'M6 14a4 4 0 1 1 1-8 6 6 0 0 1 11 3 3 3 0 1 1 0 6M8 14l-2 5m7-5-3 8m8-5-1 3',
  snow:'M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3M3 7l18 10M3 17 21 7M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4m12-14-1 4 4 1',
  shop:'M3 10v11h18V10M2 10l2-7h16l2 7c-2 3-4 3-6 0-3 3-5 3-8 0-2 3-4 3-6 0M9 21v-6h6v6',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  bag:'M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 1 1 8 0v4',
  bell:'M3 18h18l-2-4v-4a7 7 0 0 0-14 0v4ZM10 21q2 2 4 0M12 2V1',
  bike:'M8 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0m14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 15L15 5h-4M15 9h-4l-3 6h6l2-4M2 9h6V4H2Z',
  check:'M3 13l6 6L21 5',
  shield:'M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6ZM8 12l3 3 5-6',
  chat:'M4 4h16v13H9l-5 4V4ZM8 9h8M8 13h4',
  camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  next:'M9 5l7 7-7 7',
  speaker:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  save:'M12 3v12l-5-5m5 5 5-5M4 16v5h16v-5'
}
export const icon=(name,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
const card=html=>'<div class="card">'+html+'</div>'
const row=(a,b,c='')=>'<div class="row '+c+'"><span>'+a+'</span><strong>'+b+'</strong></div>'
const note=t=>'<p class="note">'+t+'</p>'
const tag=t=>'<span class="tag">'+t+'</span>'
const primary=(t,k='next')=>'<button class="primary" data-do="'+k+'">'+t+'</button>'
const actions=s=>'<div class="actionrow">'+s+'</div>'
const title=s=>'<h1>'+s+'</h1>'
const chat=s=>'<p class="chat">'+s+'</p>'
const dim=s=>'<p class="dim">'+s+'</p>'
const legs=o=>'<div class="route">'+icon('shop',16)+o.shop+'<span class="dim">'+metres(o.toStore.distance)+'</span>'+icon('pin',16)+o.home+'<span class="dim">'+metres(o.toHome.distance)+'</span></div>'
function rating(r){
  const symbols=Array.from({length:5},(_,i)=>
    '<svg class="'+(i<r.score?'earned':'empty')+'" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">'+
    '<path d="M12 2 15 8.5 22 9.2 16.7 14 18.2 21.4 12 17.6 5.8 21.4 7.3 14 2 9.2 9 8.5Z"/></svg>').join('')
  const marks=[['요청',r.requestLoss],['지연',r.lateLoss],['안전',r.safetyLoss],['포장',r.careLoss]]
  const losses=marks.filter(([,n])=>n).map(([label,n])=>label+' −'+n).join('　')
  const stars='<span class="stars" data-rating="'+r.score+'" aria-label="배달 평가 5점 만점에 '+r.score+'점">'+symbols+
    '<span>'+r.score+' / 5</span></span>'
  return row(title('배달 평가'),stars,'rating')+(losses?'<div class="deductions">'+losses+'</div>':'')
}
function transport(r){
  if(!r.care)return ''
  const n=r.stamps||1
  const patch=n===1?'다음 근무에 반사 별':n===3?'반사 날개 열림':n===5?'금색 테두리 열림':n+'개 모음'
  const [title,detail]=r.care==='kept'?['안전 운송 도장 +1',patch]:
    r.care==='fixed'?[r.score?'용기 고정 · 평가 회복':'용기 고정 완료','충격으로 도장 없음']:['미점검 · 용기 밀림','도장 없음']
  return '<div class="transport '+r.care+'"><b>'+icon(r.care==='kept'?'shield':'bag',16)+' '+title+'</b><span>'+detail+'</span></div>'
}
function meter(total){
  const goal=total>=price?careerGoal:price
  const title=total>=price?'진엔딩 목표':'앨범 저금통'
  return '<div>'+row(title,money(total)+' / '+money(goal),'dim')+'<div class="meter"><i style="width:'+Math.max(0,Math.min(100,total/goal*100))+'%"></i></div></div>'
}
function wallet(book){
  const net=earnings(book),goal=target(net)
  return '<div class="goal">'+row('보유금',money(balance(book)))+'<small>누적 순수입 '+money(net)+'　/　목표 '+money(goal)+'</small><div class="meter"><i style="width:'+Math.max(0,Math.min(100,100*net/goal))+'%"></i></div></div>'
}
const ledger='<button data-do="ledger" class="ledger">수입 장부</button>'
const pay=o=>o.tip+o.premium
function ticket(j,i,compact){
  const open='<button class="offer card '+(compact?'ticket':'')+'" data-do="offer-'+i+'">'
  if(!compact)return open+row(tag(j.bakery?'포장 중':'픽업 준비 완료'),'<small>배달료</small> '+money(j.fee))+legs(j)+
    row(j.menu,'약속 시각 '+timeFor(j,j.due),'dim')+
    row('운행비 제외 예상',money(projected(j))+' '+icon('next',14),'net')+'</button>'
  const sub=j.extra?'포장 +'+money(pay(j)):j.bakery?'포장 중':'준비 완료'
  return open+'<span class="ticket-line"><span>'+j.shop+' <i>→</i> '+j.home+'</span><strong>'+money(j.fee)+'</strong></span>'+
    '<span class="ticket-line meta"><span>'+metres(j.normal)+' · 약속 '+timeFor(j,j.due)+'</span><b class="'+(j.extra?'boost':'')+'">'+sub+'</b></span></button>'
}
const timeFor=(o,m)=>time(m,o.period)
const carryNotes=[
  '떡볶이 용기는 세우고 김밥은 따로 담았어요.',
  '케이크 받침을 고정했어요. 천천히 돌아요.',
  '도시락은 수평으로, 소스 병은 세워 뒀어요.',
  '냉국수 용기를 고정하고 김밥은 따로 담았어요.',
  '유자차와 아이스티는 칸을 나눠 담았어요.',
  '단호박죽은 수평으로, 물김치는 따로 담았어요.'
]
function deliveryTimes(o){
  const promised=timeFor(o,o.due+o.extension),expected=timeFor(o,estimate(o,o.toHome.distance))
  return '<div class="delivery-times"><span>약속 시각 <b>'+promised+'</b></span><span>예상 도착 <b>'+expected+'</b></span></div>'
}
const message=[
  '오늘부터 배달 일 한다며? 집에 도착하면 점 하나만 보내 줘. 그래야 안심되지.',
  '네가 보낸 점 보고 나도 이제 저녁 먹어. 너도 꼭 챙겨 먹어!',
  '나 오늘 그 길 걸었어. 벚꽃이 다 지고 초록 잎이 났더라.',
  '네가 퇴근할 때쯤이면 자꾸 폰을 보게 돼. 오늘도 고생했어.',
  '이번 달 마지막 근무지? 이제 이틀만 자면 우리 만난다!'
]

function encounter(o,at){
  const event=scenes[o.incident]
  if(event?.at!==at)return ''
  if(o.answer){
    const result=o.incident==='gate'?(o.answer===1?'방문증 받고 지정 통로 이용':'손님이 알려 준 입구로 이동')+' · 출입 '+event.minutes[o.answer-1]+'분':event.results[o.answer-1]
    return '<div class="field-result">'+result+'</div>'
  }
  const alt=o.incident==='address'?closestHome(o,homes,o.arrivalDir):null
  const extra=alt?'<div class="new-route">'+icon('pin',16)+homes[alt.house].home+' · +'+metres(alt.plan.distance)+'<br>추가 운행비 '+money(alt.cover)+' 지원</div>':''
  if(at==='shop')return '<div class="field-card decision"><b>'+event.title+' · '+event.speaker+'</b><p>'+event.message+'</p><div class="paths">'+
    event.actions.map((action,i)=>'<button data-do="incident-'+i+'">'+action+'</button>').join('')+'</div></div>'
  return '<div class="field-card"><b>'+event.title+' · '+event.speaker+'</b><p>'+event.message+'</p>'+extra+
    event.actions.map((action,i)=>'<button data-do="incident-'+i+'">'+action+icon('next',15)+'</button>').join('')+'</div>'
}

export function makePhone(send){
  const phone=document.getElementById('phone'),app=document.querySelector('#app')
  const more=document.getElementById('moreApp')
  function scrollHint(){
    const body=app.querySelector('.appbody')
    const actions=body?.querySelector('.actionrow')
    const sticky=actions&&getComputedStyle(actions).position==='sticky'
    const last=sticky?actions.previousElementSibling:body?.lastElementChild
    const edge=sticky?actions.getBoundingClientRect().top:app.getBoundingClientRect().bottom
    more.hidden=phone.hidden||!last||last.getBoundingClientRect().bottom<=edge+3||app.scrollHeight-app.scrollTop-app.clientHeight<4
  }
  app.addEventListener('scroll',scrollHint,{passive:true})
  window.addEventListener('resize',scrollHint)
  more.onclick=()=>app.scrollBy({top:Math.max(120,app.clientHeight*.7),behavior:'smooth'})
  function hide(){
    phone.hidden=true
    app.replaceChildren()
  }
  function show(phase,{day=0,total=0,job:o,offers:list,receipt:r,method,book}){
    const offers=Array.isArray(list)?list:[]
    const period=o?.period||offers[0]?.period||'day'
    const weather=o?.weather||offers[0]?.weather||'clear'
    const sky=skies[weather]||skies.clear
    phone.hidden=false
    phone.dataset.phase=phase
    phone.classList.toggle('direct',phase==='proof'&&method==='bell')
    let text='',header='동네바퀴',label='주차 중',clock=0
    if(o)clock=o.packed?estimate(o):Math.ceil(o.dist/10)
    if(phase==='offers'){
      const compact=offers.length>2
      label=book?'무한 알바 · '+periodName[period]:'생일 D−'+days[day]
      const start=book&&book.lastHome!==-1?homes[book.lastHome].home:'강변 주차장'
      const heading=book?row(title('다음 콜'),ledger,'sum')+wallet(book):title('새 배달 요청 '+offers.length+'건')
      text=heading+'<div class="forecast">'+dim((book?(book.count+1)+'번째 배달':(day+1)+'일차')+' · '+start+' 출발')+
        '<button data-do="weather" aria-label="출발 날씨 선택">'+icon(weather,16)+sky.name+icon('next',12)+'</button></div>'+
        (offers.length?offers.map((j,i)=>ticket(j,i,compact)).join(''):note('도착한 요청이 없어요. 주차한 채 새 콜을 확인하세요.')+primary('다시 확인','retry'))+
        (book?dim('연속 안전 배달 '+book.combo+'건 · '+(3-book.combo%3)+'건 더 채우면 800원'):meter(total)+
        '<a class="smallcopy guide-link" href="guide.html" target="_blank" rel="noopener">라이더의 하루 · 직업 이야기 읽기 ↗</a>')
    }else if(phase==='detail'){
      text=row(title('배달 요청'),money(o.fee),'sum')+
        '<canvas class="route-map" width="600" height="250" aria-label="가게와 전달지까지의 추천 경로"></canvas>'+
        '<button class="card itinerary" data-do="route">'+legs(o)+'<span>전체 경로 보기 '+icon('next',16)+'</span></button>'+
        row(o.menu,'약속 시각 '+timeFor(o,o.due),'eta')+
        (sky.extra?dim(icon(weather,17)+' '+sky.advice+' (약속 +'+sky.extra+'분)'):'')+
        row('운행비 뺀 예상 수입',money(projected(o)),'net')+
        (o.extra?note(o.care[0]+' 특별 포장 후 무위반·요청 준수 시 +'+money(pay(o))):'')+
        dim('게임 벌금 · 주행 콜 '+money(fines.phone)+' / 신호 위반 '+money(fines.signal))+
        actions('<button class="secondary" data-do="back">목록</button>'+primary('콜 수락 · 길 안내','accept'))
    }else if(phase==='counter'){
      label=o.parkSignal?'주차 신호 · 픽업 대기':'픽업 대기'
      const hold=pendingPickup(o)
      const bag=n=>'<button class="card bag" data-do="bag-'+n+'" aria-describedby="shelf-msg"'+(hold?' data-hold':'')+'>'+icon('bag',22)+'<span>'+n+'번 봉투</span><span class="dim">'+(hold?'보류':'집기')+'</span></button>'
      const waiting=waitingTime(o)
      const message=waiting&&!o.ready?(o.bakery&&o.incident!=='rush'?'케이크 받침을 고정하고 있어요.':'조리가 끝나면 알려드릴게요.'):
        hold?'가게에서 할 일을 정한 뒤 봉투를 골라요.':o.ready&&waiting?'준비됐어요. 번호를 다시 보세요.':'선반과 앱의 번호를 맞춰 주세요.'
      text='<div class="order-line">'+title(o.shop+' · <mark>'+o.number+'번</mark>')+'<span>'+o.menu+'</span></div>'+encounter(o,'shop')+
        '<div id="shelf-msg" role="status"'+(waiting?'':' data-reminder')+'>'+(scenes[o.incident]?.at==='shop'?dim(message):chat(message))+'</div>'+
        '<div id="bags">'+bag(o.number+Number(o.reverse))+bag(o.number+Number(!o.reverse))+'</div>'+
        (waiting?dim('준비 시간 '+waiting+'분을 약속 시각에 더했어요.'):dim(o.care[0]))
    }else if(phase==='packed'){
      label='주문 '+o.number
      const alert=o.extension&&!o.informed?'<button class="secondary" data-do="notify">약속 변경 알리기</button>':''
      text='<div class="order-line packed-title">'+title(icon('check',22)+' '+o.number+(o.rechecked?'번 재확인':'번 인수 완료'))+'<span>'+o.menu+'</span></div>'+
        card(row(icon('pin')+' '+o.home,metres(o.toHome.distance))+deliveryTimes(o))+
        chat(o.ask)+(o.extra?
          (o.secured?note(o.repacks>=2?'배달함 정리 완료 · 여분 자재를 써서 이번 특별 수당이 없어요.':'✓ 배달함 정리 완료 · 요청을 지키고 안전하게 전달하면 +'+money(pay(o))):
            '<button class="op" data-do="secure">'+icon('bag')+'　배달함 직접 정리　'+(o.repacks>=2?'여분 소진':'+'+money(pay(o)))+'</button>'):
          note(carryNotes[o.store]))+
        (o.repacks?dim(packFeedback(o)):'')+
        (o.extension&&o.informed?dim('전송 완료 · 바뀐 약속 시각을 알렸어요.'):'')+
        dim('안전 운송 도장 · '+(weather==='clear'?'방지턱':'방지턱과 회전')+' 전에 서행')+
        actions(alert+primary(o.repacks&&!o.secured?'수당 없이 출발 · 길 안내':'픽업 완료 · 길 안내'))
    }else if(phase==='door'){
      label='주문 '+o.number
      const button=(k,key,t)=>'<button class="secondary choice" data-do="'+k+'">'+icon(key,22)+t+icon('next',16)+'</button>'
      const location=encounter(o,'door')
      text='<div class="door-title">'+title(o.home+' 도착')+'<span data-order="'+o.number+'번 · ">'+o.menu+'</span></div>'+
        (o.entry&&o.incident!=='gate'?note('단지 출입 등록 '+o.entry+'분 · 약속 시각 조정 완료'):'')+location
      if(!pendingAccess(o)&&o.shifted)text+=o.checked?
        '<div class="inspection fixed" role="status"><div><b>포장 점검 완료 · 수평 고정</b><p>봉인은 그대로예요. 충격 기록은 남아요.</p></div>'+icon('check',24)+'</div>':
        '<div class="inspection"><div><b>'+(o.bumpRisk&&o.turnRisk?'방지턱·회전 중 용기 밀림':loadCause(o)+' 용기가 밀렸어요')+'</b><p>미점검 시 평가 −1'+(o.secured&&o.repacks<2?' · 수당 제외':'')+'</p></div><button data-do="inspect" aria-label="밀린 용기 확인하고 고정하기" aria-keyshortcuts="F">용기 고정</button></div>'
      if(!pendingAccess(o))text+=chat('<b>손님 요청</b> '+o.ask)+
        button('quiet','chat','문 옆에 놓고 문자만 보내기')+
        button('ring','bell','문 옆에 놓고 벨 한 번 누르기')+
        button('bell','bag','벨 누르고 직접 건네기')
    }else if(phase==='proof'){
      const direct=method==='bell'
      label='주문 '+o.number
      text=title(direct?o.home+' · 직접 전달':'문 앞 전달')+
        (direct?chat('지금 나갈게요. 잠시만요!'):'<div class="capture"><span>'+icon('camera',24)+' 사진 촬영 중</span><img class="thumb" alt="게임 속 현관 옆에 놓인 배달 봉투"></div>'+dim(icon('camera',16)+' 배달 완료 사진 · '+o.home))+
        card(row(o.shop,o.number+'번')+dim(method==='quiet'?(weather==='clear'?'조용히 문자로 알려드려요.':'마른 받침에 놓고 문자로 알려드려요.'):direct?(o.oneHand?'한 손으로 잡기 편하게 허리 높이로 건네요.':'손님이 받으신 것을 확인해요.'):'벨 한 번으로 도착을 알려드려요.'))+
        (direct?'<p class="note">손님 요청　'+o.ask+'</p>':'')+
        actions(primary(direct&&o.method==='bell'?'인사하고 전달 완료':direct?'직접 전달 완료':icon('camera')+' 사진 전송 · 배달 완료'))
    }else if(phase==='receipt'){
      label=(day+1)+(book?'건째 정산':'일차 정산')
      const penalties=['phone','signal'].map(key=>{
        const amount=o.events.filter(e=>e.reason===key).reduce((sum,item)=>sum+item.amount,0)
        return amount?row((key==='phone'?'운전 중 콜 수락':'신호 위반')+' · 게임 벌금','− '+money(amount),'loss'):''
      }).join('')
      text=rating(r)+chat('<b class="reply-label">손님</b> '+r.response)+(r.informed?row(icon('chat',16)+' 소통 칭찬','변경된 약속 시각 미리 알림','plus'):'')+
        row('약속 '+timeFor(o,o.due+o.extension)+'　실제 도착 '+timeFor(o,estimate(o)),r.late?r.late+'분 지연':'시간 준수','dim')+
        '<div class="coach">'+transport(r)+'<div class="field-note'+(r.fine?' caution':'')+'"><b>'+icon('shield',17)+' 동료 라이더</b> '+riderNote(o,r)+'</div></div>'+
        '<div class="card money">'+row('배달료',money(o.fee))+
        (r.tip?row('특별 포장',money(r.tip),'plus'):'')+(r.premium?row('장비 수당',money(r.premium),'plus'):'')+
        (r.reimbursement?row('주소 변경 운행비 지원',money(r.reimbursement),'plus'):'')+
        (r.reward?row('연속 안전 배달',money(r.reward),'plus'):'')+
        row('운행비 · '+metres(o.dist),'− '+money(r.cost))+penalties+row(book?'이번 순수입':'오늘 남은 돈',money(r.net),'sum')+'</div>'+
        (o.repacks?note(packFeedback(o)):'')+
        (book?wallet(book):meter(total))+
        (book&&(r.goal||r.promotion||r.firstStamp)?'<div class="perks">'+(r.goal?'<p>'+money(r.goal)+' 목표 달성!</p>':'')+
          (r.promotion?'<p>'+r.promotion+' 승급</p>':'')+(r.firstStamp?'<p>'+o.shop+' 첫 도장 · 장부에서 쪽지 보기</p>':'')+'</div>':'')+
        (o.incident&&o.answer?'<button class="field-link" data-do="journal">현장 수첩 · '+(scenes[o.incident].at==='shop'?scenes[o.incident].actions[o.answer-1]:scenes[o.incident].title)+icon('next',17)+'</button>':'')+
        actions(book?ledger+primary('다음 콜 보기'):primary('근무 마치고 귀가'))
    }else if(phase==='home'){
      header='소라';label='집에 도착';clock=60+day*6
      text=title('오늘도 무사히 도착')+chat(message[day])+
        '<div class="dots" aria-label="지난 안부 '+day+'개">'+days.map((_,i)=>'<i class="'+(i<day?'done':'')+'"></i>').join('')+'</div>'+
        dim('우리만의 약속, 집에 도착하면 점 하나.')+
        actions(primary('점 하나 보내기 · '+(day===4?'선물 준비':'다음 근무')))
    }else if(phase==='gift'){
      header='하루사진관';label='생일 전날'
      text=title('사진 한 장, 빈칸 하나')+meter(total)+
        '<img class="thumb" alt="한 달 전 강변에서 찍은 두 사람">'+
        dim(total>=careerGoal?'앨범은 처음 정한 그대로. 남은 돈으로 내일도 달릴 준비를 하자.':total>=price?'첫 장에 벚꽃 사진을 붙이고, 마지막 한 칸은 비워 뒀다.':'앨범값이 조금 모자랐다. 집에 있는 종이를 엮고 사진을 붙여 직접 만들자.')+
        actions(primary(total>=price?'앨범 사기 · 14,000원':'손으로 만든 사진책 포장하기'))
    }
    phone.querySelector('time').textContent=phase==='home'||phase==='gift'?time(clock):time(clock,period)
    app.innerHTML='<div class="apphead"><span>'+icon(phase==='home'?'chat':phase==='gift'?'camera':'bike')+header+'</span><small>'+label+'</small></div><div class="appbody">'+text+'</div>'
    app.scrollTop=0
    more.hidden=true
    requestAnimationFrame(scrollHint)
    if(phase==='detail')drawMap(app.querySelector('canvas'),[o.toStore.points,o.toHome.points],o.origin[2],false,true)
    if(phase==='counter'&&waitingTime(o)&&!o.ready){
      document.getElementById('bags').inert=true
      for(const b of document.getElementById('bags').querySelectorAll('button'))b.disabled=true
    }
    if(phase==='proof')app.querySelector('button').disabled=true
    for(const b of app.querySelectorAll('button')){
      b.onclick=()=>{if(!phone.hidden&&app.contains(b)&&!b.disabled)send(phase,b.dataset.do)}
    }
  }
  return {show,hide}
}
