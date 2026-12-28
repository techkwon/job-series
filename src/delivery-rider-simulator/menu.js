import {journalIds,entries,skies} from './encounters.js'
import {icon} from './phone.js'
import {endings,price,careerGoal,money,stores,homes,equipment} from './work.js'
import {rank,earnings,balance,target} from './career.js'

const $=q=>document.querySelector(q)
const marks={
  play:'M6 4l13 8-13 8Z',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  infinite:'M12 12C7 3 2 6 2 12s5 9 10 0 10-6 10 0-5 9-10 0',
  plus:'M4 12h16M12 4v16',close:'M5 5l14 14M19 5 5 19',
  menu:'M4 5h16M4 12h16M4 19h16',wallet:'M3 6V4l15-2v4M3 6h18v15H3ZM21 11h-6v5h6m-4-2.5h1'
}
function mark(k){
  return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+marks[k]+'"/></svg>'
}
const option=(k,ico,name,amount='')=>'<button data-choice="'+k+'">'+mark(ico)+'<span>'+name+'</span><small>'+amount+'</small>'+icon('next',15)+'</button>'
const action=(k,name,cls='')=>'<button class="slab '+cls+'" data-choice="'+k+'">'+name+'</button>'
const details=(label,value)=>'<div class="fact"><span>'+label+'</span><b>'+value+'</b></div>'

export function makeMenu(profile,select){
  const lobby=$('#lobby'),choices=$('#choices'),sheet=$('#sheet')
  function choose(e){
    const button=e.target.closest('[data-choice]')
    if(!button||button.disabled)return
    select(button.dataset.choice)
  }
  choices.onclick=sheet.onclick=choose
  $('#how').onclick=()=>select('how')
  $('#pause').onclick=()=>select('pause')
  $('#music').onclick=()=>select('music')
  function title(){
    lobby.hidden=false
    const {campaign:c,book:b,seen}=profile
    const saved=c?option('continue','play','이어서 하기',c.day===5?'생일 전날':(c.day+1)+'일차 · '+money(c.total)):''
    choices.innerHTML=saved+option('new',c?'plus':'play',c?'새 이야기':'이야기 시작','다섯 번의 근무')+
      (b?option('endless','infinite','무한 알바',b.count+'건 · '+money(balance(b))):option('locked','lock','무한 알바','진엔딩 후 해금'))+
      option('collection','book','엔딩 수첩',Object.keys(seen).length+' / 3')
    choices.querySelector(b&&!c?'[data-choice=endless]':'button').classList.add('hot')
    choices.onfocusin=e=>{const current=e.target.closest('button');if(current)highlight(current)}
  }
  function highlight(current){
    for(const b of choices.querySelectorAll('button'))b.classList.toggle('hot',b===current)
  }
  choices.onpointerover=e=>{const b=e.target.closest('button');if(b&&e.pointerType==='mouse')highlight(b)}
  function keys(event){
    if(sheet.open||lobby.hidden)return false
    const opts=Array.from(choices.querySelectorAll('button'))
    const active=choices.querySelector('.hot')
    if(event.key==='ArrowUp'||event.key==='ArrowDown'){
      const delta=event.key==='ArrowUp'?-1:1
      opts[(opts.indexOf(active)+delta+opts.length)%opts.length].focus()
    }else if(['Enter',' '].includes(event.key)&&document.activeElement===document.body&&!event.repeat)active.click()
    else return false
    event.preventDefault()
    return true
  }
  function modal(heading,body){
    sheet.innerHTML='<div class="sheethead"><h2 id="sheetTitle">'+heading+'</h2><button class="cross" aria-label="닫기" data-choice="close">'+mark('close')+'</button></div><div class="sheetbody">'+body+'</div>'
    if(!sheet.open)sheet.showModal()
    sheet.scrollTop=0
  }
  function weather(){
    const choices=['auto',...Object.keys(skies)].map(id=>{
      const current=profile.climate===id
      return action('sky-'+id,(current?'✓　':'')+(id==='auto'?'자동 · 날씨가 바뀌어요':skies[id].name),current?'selected':'soft')
    }).join('')
    modal('출발 날씨','<p>자동 모드에서는 다섯 번의 근무에 맑음과 비, 눈이 모두 찾아와요.</p>'+choices+
      '<p class="aside">비나 눈이 오면 앞차와의 간격이 늘어나고 속도가 낮아져요. 더 걸리는 시간은 미리 도착 예상에 반영해요. 날씨 선택은 다음에 바꿀 때까지 유지돼요.</p>')
  }
  function fieldNotes(selected=''){
    const order=journalIds.includes(selected)?[selected,...journalIds.filter(id=>id!==selected)]:journalIds
    const pages=order.map(id=>{
      const e=entries[id],seen=Object.hasOwn(profile.journal,id)
      const link='guide.html#case-'+(e.ref.codePointAt(0)-0x245f)
      const line=seen?e.results[profile.journal[id]-1]||e.message:''
      return '<div class="casefile '+(seen?'found':'')+'"><b>'+e.ref+'　'+(seen?e.title:e.at==='shop'?'가게에서 만날 이야기':e.at==='road'?'도로에서 만날 이야기':'도착지에서 만날 이야기')+'</b>'+
        (seen?'<p>'+line+'</p><a href="'+link+'" target="_blank" rel="noopener">이야기의 출처 ↗</a>':'')+'</div>'
    }).join('')
    modal('현장 수첩　'+Object.keys(profile.journal).length+' / '+journalIds.length,
      '<p><b>안전 운송 도장 '+profile.smooth+'개 · 용기 고정 '+profile.repairs+'건</b></p><p>턱과 젖은 길 회전 전에 서행하고 충격과 위반 없이 마치면 도장이 쌓여요. 1·3·5개에 배달함 반사 무늬가 바뀝니다. 이미 흔들린 용기를 고정하면 배달 평가를 지킬 수 있어요. 점검 시간은 약속 시각에 영향을 주지 않아요.</p>'+
      '<a href="guide.html#cases" target="_blank" rel="noopener">기사 속 같은 번호의 사연 읽기 ↗</a>'+pages+action('close','닫기'))
  }
  function collection(){
    modal('엔딩 수첩',action('journal','현장 수첩　'+Object.keys(profile.journal).length+' / '+journalIds.length+'　→','soft')+'<p>다섯 번의 근무를 마치고 선물을 준비하기 전까지 모은 돈으로 이야기가 달라져요.</p>'+
      Object.keys(endings).map((k,i)=>{
        const got=k in profile.seen
        const condition=['14,000원 미만','14,000원 이상 16,000원 미만','16,000원 이상'][i]
        return '<div class="endingCard '+(got?'got':'')+'"><span class="stamp">'+(got?'✓':'0'+(i+1))+'</span><div><small>'+(i===2?'진엔딩 · ':'')+condition+'</small><h3>'+(got?endings[k]:['직접 만든 선물','둘이 고른 사진','다음 달의 약속'][i])+'</h3></div>'+
          (got?action('replay-'+k,'다시 보기','soft'):mark('lock'))+'</div>'
      }).join('')+
      '<p class="aside">가게마다 맡기는 특별한 부탁이 있어요. 안전하게 운행하고 전달 방법까지 지키면 추가 수당을 받아요.</p>')
  }
  function how(){
    modal('첫 근무 안내',
      '<h3>정차한 뒤 휴대폰으로</h3><p>약속 시각은 손님과 정한 기준이고 예상 도착은 현재 길로 계산한 시각이에요. 가게와 손님 두 구간을 확인하세요. 가게에서 두 가지 제안이 오면 먼저 방법을 고르세요. 주문번호가 맞아도 직원 확인을 대신할 수 없어요. 조치가 끝나면 선반이나 목록에서 번호를 대조하세요. 포장이 늦어지면 손님께 미리 알릴 수 있어요.</p>'+
      '<h3>특별 포장</h3><p>포장된 음식은 끌어 놓거나 음식과 칸을 차례로 누르세요. 키보드에서는 숫자 1·2·3으로 왼쪽부터 음식을 고르고 Q·W·E로 칸을 선택할 수 있어요. 첫 실수는 고쳐서 특별 수당을 지킬 수 있어요. 다시 틀리면 여분을 다 써서 그 주문의 특별 수당이 없어요. 기본 배달료는 그대로예요.</p><h3>스쿠터와 길 안내</h3>'+details('출발','↑ 또는 W')+details('서행 켜기 · 끄기','C')+details('핸들에서 추가 콜 넘기기','X')+details('정지','↓ · S · 스페이스')+details('다음 교차로 회전 예약 · 취소','← → 또는 A D')+details('일시정지 · 메뉴','Esc')+
      '<p>직진할 길이 있으면 그대로 가요. 회전을 예약하면 방향지시등이 켜져요. 도착 구간에는 오른쪽 화살표로 주차 신호를 켜고 길 가장자리로 부드럽게 들어갈 수 있어요. 길이 끝나면 교차로 앞에서 방향을 골라요. 초록 선은 추천 길, 주황 점은 목적지, 노란 줄은 방지턱이에요.</p><p>서행 버튼이나 C를 한 번 누르면 서행을 유지해요. 길게 누르면 더 감속하고, 떼도 서행이에요. 완전히 멈추려면 정지를 눌러요. 주택가 방지턱 앞이나 비·눈이 올 때 꺾기 전에는 서행하세요. 서행으로 충격을 막으면 현장 수첩에 안전 운송 도장이 찍혀요. 도착하면 밀봉한 채로 용기를 왼쪽 받침까지 끌어 주세요. 용기나 고정 버튼을 누르거나 F 키를 써도 돼요. 점검은 도장 없이 포장 평가와 수당을 지켜요. 서행과 보행자 대기는 도착 시간에 영향이 없어요.</p>'+
      '<p>운전 중 추가 콜은 그대로 두거나 핸들로 넘겨요. 운전 중 수락하면 1,000원, 빨간불에 출발을 시도하면 1,500원의 게임 벌금이 있어요. 위반 한 건마다 배달 평가가 한 칸 내려가요. 같은 신호에서 반복해 누르면 한 번만 반영해요. 위반한 뒤에는 초록불을 확인하고 다시 출발하세요.</p>'+
      '<h3>동네의 날씨와 사건</h3><p>콜을 고를 때 날씨 표시를 누르면 자동·맑음·비·눈을 고를 수 있어요. 교차로에 차가 남아 있으면 적색이 유지돼요. 빗길과 눈길에서는 스쿠터가 속도를 줄이고 앞차와 간격을 더 둬요. 신호와 앞차를 기다려도 별점이 내려가지 않아요.</p><p>새 주소 요청은 주차한 뒤 가상 지원센터를 통해 확인하세요. 배달을 마치면 메뉴의 현장 수첩에 이야기가 남아요.</p>'+
      '<h3>한 달 뒤에는</h3><p>저금통에 '+money(price)+'이 모이면 사진 앨범을 사요. '+money(careerGoal)+' 이상이면 생일 뒤 민재의 다음 아침까지 이어져요.</p>'+
      '<p class="aside">같은 기기와 브라우저에 자동 저장돼요. 이야기를 새로 시작해도 수집한 엔딩과 무한 알바 장부는 남아요.</p>')
  }
  function pause(mode,phase,warning=''){
    modal('잠깐 쉬어가기',
      '<p>'+(mode==='endless'?'무한 알바 · '+rank(profile.book):'이야기 · 생일까지 한 달')+'</p>'+
      action('close','계속하기')+
      (phase==='offers'?action('weather','출발 날씨','soft'):'')+
      action('journal','현장 수첩','soft')+
      (mode==='endless'?action('stats','수입 장부 보기','soft'):'')+
      action('audio',profile.muted?'소리 켜기':'소리 끄기','soft')+
      action('title','시작 화면으로','soft')+
      '<p class="aside">'+(warning||(['pickup','drop'].includes(phase)?'다시 시작하면 안전하게 멈춘 상태로 이어집니다.':'완료한 주문은 자동 저장됩니다.'))+'</p>')
  }
  function ledger(b,tab='stats',canBuy=false){
    const net=earnings(b),goal=target(net)
    const tabs=['stats','kit','locals'].map((k,i)=>action(k,['정산 내역','장비점','단골 도장'][i],k===tab?'selected':'soft')).join('')
    let html='<div class="bank"><div><small>'+rank(b)+'　·　'+b.count+'건 완료</small><h3>'+money(balance(b))+'</h3></div><span>보유금</span></div>'+
      '<div class="tabs">'+tabs+'</div>'
    if(tab==='stats'){
      html+='<h3>다음 순수입 목표　'+money(goal)+'</h3>'+
        '<progress max="'+goal+'" value="'+Math.max(0,net)+'"></progress>'+
        details('누적 순수입',money(net))+details('배달료 합계',money(b.fees))+details('추가 수당',money(b.extras))+
        details('운행비 / 게임 벌금',money(b.cost)+' / '+money(b.fines))+
        details('시작 자금 / 장비 구입비',money(b.capital)+' / '+money(b.spent))+
        details('누적 거리 / 평균 별점',(b.distance/1000).toFixed(2)+'km / '+(b.count?'★ '+(b.stars/b.count).toFixed(1):'—'))+
        details('연속 무위반·요청 준수',b.combo+'건 · 최고 '+b.best+'건')+
        '<p class="aside">세 건 연속 무위반으로 요청을 지키고 흔들린 포장도 점검할 때마다 800원을 더 받아요. 보유금은 시작 자금에 순수입을 더하고 장비값을 뺀 금액이에요.</p>'
      if(b.history.length)html+='<h3>최근 배달</h3>'+b.history.map(h=>details(stores[h.store].shop+' → '+homes[h.house].home,money(h.net))).join('')
    }else if(tab==='kit'){
      html+='<p>장비가 있으면 해당 가게의 특별 포장 수당이 올라요. 장비는 계속 사용할 수 있어요.</p>'
      for(const [i,e] of equipment.entries()){
        const owned=b.kit.includes(i)
        html+='<div class="gear"><h3>'+e.name+'</h3><p>'+e.uses+'　·　건당 +'+money(e.bonus)+'</p>'+
          (owned?'<b>장착 완료 ✓</b>':!canBuy?'<small>콜 목록에서 구입 가능</small>':balance(b)<e.cost?'<small>'+money(e.cost-balance(b))+' 더 모으면 구입 가능</small>':action('buy-'+i,money(e.cost)+'에 구입'))+'</div>'
      }
    }else{
      html+='<p>가게별 첫 무위반·요청 준수 배달에 사장님의 쪽지가 도착해요.</p><div class="locals">'
      const notes=['김밥이 따뜻한 손에 닿았대요.','초가 하나도 안 기울었어요!','점심시간을 지켜 줬네요.','큰길로 돌아와 줘서 고마워요.','다음에는 우리 차 한잔하고 가요.','어르신이 잘 드셨대요.']
      b.stamps.forEach((n,i)=>{
        html+='<div class="local '+(n?'inked':'')+'"><b>'+stores[i].shop+'</b><small>'+(n?n+'번의 인연':'아직 받지 못한 도장')+'</small><p>'+(n?notes[i]:'· · ·')+'</p></div>'
      })
      html+='</div>'
    }
    modal('수입 장부',html+action('close',canBuy?'다시 콜 보기':'돌아가기'))
  }
  return {title,keys,modal,how,collection,pause,ledger,action,sheet,weather,fieldNotes}
}
