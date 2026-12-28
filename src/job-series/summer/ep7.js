import {dice} from './dice.js'

// 매표소와 매점, 플로어를 한 근무에 모은 가상의 극장이다.
const interview='https://magazine.hankyung.com/job-joy/amp/202102163675d'
const counter='https://magazine.hankyung.com/job-joy/amp/202102187083d'
const endRoll='https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0001151639'
const floor='https://www.ohmynews.com/NWS_Web/view/at_pg.aspx?CNTN_CD=A0002186689'
const note=(name,body,tip,url=interview)=>({name,body,tip,url,source:url===interview?'한경 잡앤조이 · 영화관 근무자 인터뷰':url===counter?'한경 잡앤조이 · 영화관의 하루':url===endRoll?'오마이뉴스 · 극장 직원의 근무기':'오마이뉴스 · 영화관의 노동과 매장 관리'})

export const episode={
  id:7,edition:6,title:'엔딩 크레딧이 끝나면',location:'달빛극장',job:'영화관 스태프',
  tagline:'마지막 관객에겐 아직 영화가 끝나지 않았다.',wage:52000,
  shifts:[
    {name:'첫 검표',time:'13:00',brief:'표를 끝까지 읽고 맞는 상영관으로 안내해요. 끝난 뒤엔 다음 관객을 맞을 차례예요.',after:'같은 F열 8번을 찾던 두 손님. 표를 나란히 놓고 보니 두 분께 필요한 안내가 달랐다.'},
    {name:'팝콘이 튀는 오후',time:'14:20',brief:'문을 열기 전 매점을 맡았어요. 크기, 음료, 주문 번호까지 쟁반 하나에 담아 봐요.',after:'두 손 가득 간식을 든 손님이 고개로 인사했다. 내 손에선 아직도 고소한 냄새가 난다.'},
    {name:'다음 회차까지',time:'16:30',brief:'매표소에서 시작해 객석으로 가요. 다음 사람이 앉을 자리를 먼저 둘러보세요.',after:'손님이 알아채지 못한 일도 있었다. 의자에 쏟아진 음료를 미리 닦아 둔 일 같은 것.'},
    {name:'F열 8번의 불빛',time:'18:30',brief:'마지막 상영이에요. 자막이 끝난 뒤에 발견한 물건은 자리를 적어 다음 조에게 넘겨요.',after:'인계 수첩을 닫으려는데 작은 글씨로 내 이름이 적혀 있었다. ‘진우 씨, 이어받았어요.’'}
  ],
  notes:[
    note('표를 한 번 더 보는 이유','영화관에서는 매표와 입장 확인을 따로 맡기도 해요. 같은 F열 8번이라도 날짜나 회차, 상영관이 다르면 서로 다른 자리예요.','오늘 날짜와 회차, 관을 맞춰 봐요. 다음 회차는 입장 시간을 안내하고, 변경 요청은 매표 담당자에게 넘겨요.'),
    note('스크린 바깥의 손','근무자 이야기에는 발권과 검표, 상영 상태 점검과 뒷정리가 나와요. 달빛극장의 좌석판은 발권 절차를 짧게 옮긴 거예요.','두 분이 나란히 앉고 싶은지 먼저 듣고, 빈자리 사이에 통로가 있는지도 봐요.'),
    note('팝콘 기계 뒤편','매점 근무자는 주문도 받고 팝콘 기계와 음료 장비도 청소해요. 게임에서는 깨끗한 도구를 준비하고 정량을 맞춰 봐요.','주문을 받을 때와 내줄 때 같은 번호를 읽으면 비슷한 쟁반이 섞이지 않아요.',counter),
    note('팝콘이 바닥에 떨어지면','상영관의 팝콘 부스러기와 젖은 의자를 정리한 경험이 소개됐어요. 게임에서는 흔적을 찾고 동료와 작업을 나눠요.','젖은 곳을 먼저 알리면 다른 사람이 밟지 않고 지나갈 수 있어요.',floor),
    note('분실물 중에 태극기도?','실제 근무자는 지갑과 차 키 외에도 작은 태극기를 자주 주웠다고 해요. 같은 줄에서 두 개를 발견하는 사건은 각색했어요.','비슷한 물건일수록 발견한 상영관, 회차와 좌석을 따로 적어 인계해요.'),
    note('한 사람만 남은 객석','극장 근무기에는 자막을 다 보고 싶은 관객과 다음 회차를 준비해야 하는 직원의 마음이 함께 담겨 있어요. 마지막 관객의 이야기는 창작이에요.','입구 동료에게 상황을 먼저 알리면 기다리는 손님도 이유를 알 수 있어요.',endRoll),
    note('관객이 처음 알아챈 소리','영화가 시작되면 상영관의 온도, 소리와 화면도 확인해요. 여기서는 소리가 작은 상영관을 무전으로 알리는 일을 해 봐요.','지금 있는 관과 회차를 담당자에게 전하고, 설비는 담당자가 살필 수 있게 해요.',floor),
    note('도움이 필요한 순간','영화관 근무자는 해결하기 어려운 환불 요청을 선임에게 인계한 경험도 들려줬어요. 이 게임은 매표소 연락 절차를 단순화했어요.','무엇이 다른지 손님과 확인하고, 다음 직원이 같은 질문을 반복하지 않도록 이유를 넘겨요.')
  ]
}
const shot=(shot,speaker,line,duration=3.5)=>({shot,speaker,line,duration})
export function film({mode,prize=0}){
  if(mode==='intro')return [
    shot('dream','김진우 · 만 22세','중고 전자드럼, 아직 안 팔렸네. 이번 여름엔 내 방에서도 연습할 수 있을까?',4.1),
    shot('first','진우','대학 방학 첫날, 극장에서 일을 시작했다. 표를 찢는 소리도 묘하게 박자가 맞는다.'),
    shot('mentor','은재 선배','저기 봐요. 불이 켜져도 아직 영화를 보고 계신 분이 있어요.'),
    shot('wait','진우','저분은 자막에서 뭘 찾으시는 걸까?')
  ]
  if(mode==='normal')return [
    shot('found','은재 선배','어느 회차였죠? 같은 자리에 오늘만 여러 분이 앉으셨어요.'),
    shot('note','진우','내가 본 걸 다음 조도 알 수 있게, 수첩에 그 한 줄만 더 적어 보자.')
  ]
  return [
    shot('last','진우','마지막 손님이다. 막대걸레를 세우고 그분이 가리키는 곳을 봤다.'),
    shot('credit','마지막 관객','현장 녹음, 윤해솔. 아까 저기, 제 이름이 지나갔어요.',4.5),
    shot('voice','해솔','버스가 멈출 때 나는 작은 쇳소리가 있거든요. 그걸 녹음하러 종점에 나흘을 갔어요.',4.4),
    shot('reply','은재 선배','F열 8번에 두고 가신 차 키도 찾았대요. 다음 조가 진우 씨 기록을 보고 돌려드렸어요.',4.2),
    shot('ride','진우','집에 가는 버스에서 정류장 하나하나의 소리가 들리기 시작했다.',3.9),
    shot('note','진우','오늘 영화가 끝까지 상영된 건 이 사람들 덕분이다. 근무표 뒤에 우리 이름을 적었다.',4.3),
    shot('beat','진우',['빌린 연습 패드 위에 손을 올렸다. 오늘 들은 소리부터 기억해 볼까?','합주실을 한 시간 빌렸다. 출발할 때 나는 버스 소리부터 따라가 본다.','이만큼 모았다니. 눈을 감고 그려 본 내 전자드럼에서 극장 문이 열리는 소리가 났다.'][prize]||'오늘 우리가 함께 만든 소리를 기억해 보자.',4.3)
  ]
}

function action(id,label,bad='',good=''){
  return bad?{id,label,bad}:{id,label,good}
}
function step(view,prompt,hint,actions,cue='tap',options={}){
  return {view,prompt,hint,cue,actions,type:'tap',...options}
}
const drag=(id,label)=>({type:'drag',source:{id,label}})
const calm={calm:true}
const hold=(seconds=1.7)=>({type:'hold',seconds,low:.59,high:.91})
const rub=(distance=136)=>({type:'swipe',distance})
function job(id,zone,title,reply,note,steps,extra={}){
  return {id,zone,title,reply,note,steps,incident:false,critical:false,...extra}
}
const hall='상영관',desk='매표소',snack='매점',gate='입장구'

function admission(show,first){
  const check=[['date',show.date],['slot',show.slot+'회'],['room',show.room+'관']]
  const fields=check.map(([key],i)=>step('ticket',
    ['영화표에서 관람 날짜를 짚어요.','이번엔 몇 회 상영인지 짚어요.','관객이 들어갈 상영관을 짚어요.'][i],
    ['맨 왼쪽 날짜 칸을 확인해요.','가운데에 회차가 적혀 있어요.','오른쪽에 적힌 관 번호를 확인해요.'][i],
    check.map(([id,label])=>action(id,label,key===id?'':'지금은 '+['관람 날짜','상영 회차','상영관'][i]+'부터 볼까요?',label+' 확인')),'paper',{field:i}))
  const doors=[1,2,3].map(n=>action('hall'+n,n+'관',n===show.room?'':'표의 오른쪽에 적힌 관 번호와 맞춰요.'))
  return job('entry',gate,first?'처음 만난 영화표':'입장 시작','표와 상영관이 맞아요. 관객이 자리를 찾았어요.',0,[
    ...(first?fields:[]),
    step('scan','검표선이 표시 구간에 올 때 찍어요.','움직이는 빛이 표의 바코드 위를 지날 때 눌러요.',[action('read','표 찍기')],'scan',{type:'timing',low:.37,high:.73,seconds:first?2.1:1.65}),
    step('doors','표를 보고 '+show.room+'관으로 안내해요.','관 번호와 같은 문으로 표를 끌어 놓아요.',doors,'slide',drag('ticket','영화표'))
  ])
}
function twins(show,r){
  const today=r.int(2)
  return job('twins',gate,'같은 좌석의 표 두 장','내일 표를 가진 손님이 매표소에서 회차를 다시 확인했어요.',7,[
    step('twins','두 장 모두 F열 8번! 내일 표를 골라요.','오늘은 '+show.date+'이에요. 한 장은 다음 날 표예요.',
      [0,1].map(i=>action('t'+i,i===today?show.date:show.next,i===today?'이 표는 오늘 날짜가 맞아요. 다른 한 장을 살펴요.':'')),'paper'),
    step('refer','내일 표로 오늘 보려는 손님, 어디로 모실까요?','예매를 바꾸려는 손님을 매표소로 안내해요.',
      [action('counter','매표소'),action('entry','입장구','아직 오늘 회차로 바뀌지 않았어요.')],'slide',{...drag('ticket','내일 표'),...calm}),
    step('scan','오늘 표 한 장만 검표선에 맞춰요.','오늘 날짜의 바코드 부분에서 스캔해요.',[action('read','오늘 표 찍기')],'scan',{type:'timing',low:.37,high:.73,seconds:1.75})
  ],{incident:true,today})
}
function sell(show,r){
  const row=r.pick(['D','E','G']),pair=r.int(2),base=pair?7:4,seat=row+base
  return job('sell',desk,'친구와 나란히','두 분이 나란히 앉을 수 있어요. 표 두 장을 함께 드렸어요.',1,[
    step('map','두 분이 원한 '+row+'열의 연석을 찾아요.','팔걸이를 사이에 둔 빈 의자 두 개를 한 묶음으로 골라요.',
      [0,1].map(i=>action('pair'+i,row+(i?7:4)+'·'+(i?8:5),i===pair?'':'이미 한 분이 앉을 자리예요. 빈 의자 두 개가 이어진 쪽을 골라요.')),'tap'),
    step('print',show.slot+'회, 종이표 두 장을 인쇄해요.','같은 회차가 적힌 발권 키를 눌러요.',
      [show.slot,show.slot+1].map(n=>action('print'+n,n+'회 발권',n===show.slot?'':'예약했던 회차와 달라요. 다시 맞춰요.')),'stamp'),
    step('rip','나온 표 두 장을 따라 문질러 떼요.','절취선을 따라 손을 움직이거나 아래 버튼을 꾹 눌러요.',[action('stubs','표 떼기')],'paper',rub())
  ],{row,pair,seat})
}
function corn(show,r){
  const big=!!r.int(2),size=big?'큰 통':'작은 통'
  const sweet=!!r.int(2),flavour=sweet?'달콤':'고소'
  const steps=[
    step('size',show.no+'번 주문, 팝콘 '+size+'을 골라요.','같은 줄무늬 통이에요. 너비와 높이를 맞춰요.',
      [action('small','작은 통',big?'주문표에는 큰 통으로 적혀 있어요.':''),action('large','큰 통',big?'':'손님은 작은 통을 골랐어요.')],'paper'),
    step('flavour',flavour+'한 맛 팝콘을 골라 담아요.','표시된 맛을 보고 국자를 통으로 옮겨요.',
      [action('salt','고소한 맛',sweet?'오늘 주문은 달콤한 맛이에요.':''),action('sweet','달콤한 맛',sweet?'':'고소한 맛을 골라요.')],'slide',drag('scoop','국자')),
    step('fillcorn',show.no+'번 '+flavour+'한 맛 · 눈금까지 담아요.','통 옆의 표시가 밝은 칸에 들어가면 손을 떼요.',[action('fill','팝콘 담기')],'pop',hold(1.6))
  ]
  return {...job('corn',snack,'갓 튀긴 팝콘','바삭한 팝콘이 담겼어요. 옆 동료가 음료표를 붙였어요.',2,steps),big,sweet}
}
function soda(show,r){
  const citrus=!!r.int(2),name=citrus?'시트러스':'콜라'
  const ice=!!r.int(2)
  return job('drink',snack,'거품 한 뼘',show.cups===2?'동료가 한 잔 더 준비했어요. 두 잔을 같이 내보내요.':'컵 위에 여유를 남겼더니 뚜껑을 닫을 때 넘치지 않아요.',2,[
    step('ice',show.no+'번, '+(ice?'얼음을 담고 시작해요.':'얼음 없이 음료를 준비해요.'),'주문표의 얼음 표시를 확인해요.',
      [action('ice','얼음 넣기',ice?'':'손님이 얼음은 빼 달라고 했어요.'),action('skip','그대로',ice?'주문하신 얼음이 빠졌어요.':'')],'pop'),
    step('spout',name+' 분출구 아래에 컵을 놓아요.','컵을 잡고 음료 이름이 적힌 곳에 옮겨 놓아요.',
      [action('cola','콜라',citrus?'시트러스 음료 주문이에요.':''),action('soda','시트러스',citrus?'':'이번 주문은 콜라예요.')],'slide',drag('cup','음료 컵')),
    step('filldrink',show.no+'번 '+name+' · 뚜껑을 닫을 만큼 남겨요.','버튼을 누르고 있다가 채우기 표시 안에서 놓아요.',[action('tap','음료 따르기')],'pour',hold(1.86)),
    step('lid','뚜껑 둘레를 문질러 닫아요.','뚜껑을 문지르거나 버튼을 꾹 누르면 꼭 맞아요.',[action('lid','뚜껑 닫기')],'stamp',rub(115))
  ],{citrus,ice})
}
function pickUp(show,r,mix){
  const hand=r.int(2)
  return job('trays',snack,mix?'옆 주문도 같은 팝콘':'주문하신 분','주문표까지 맞추고 건넸어요. 옆 손님의 간식도 지켰어요.',2,[
    step('trays',show.no+'번 주문, 음료 '+show.cups+'잔이 든 쟁반을 찾아요.','다른 쟁반에 붙은 번호표가 비슷해요. 음료 수와 끝자리까지 봐요.',
      [0,1].map(i=>action('tray'+i,(show.no+(hand===i?0:1))+'번 · '+(hand===i?show.cups:3-show.cups)+'잔',hand===i?'':'옆 주문이에요. 주문 번호와 음료 수를 같이 봐요.')),'bell'),
    step('pass',mix?'두 분의 주문이 비슷해요. '+show.no+'번에 건네요.':show.no+'번 표를 가진 손님께 쟁반을 건네요.','수령표의 번호가 같은 손님 쪽으로 쟁반을 옮겨요.',
      [0,1].map(i=>action('person'+i,(show.no+(hand===i?1:0))+'번 손님',hand===i?'그분은 한 번호 뒤예요. 표를 확인해 주세요.':'')),'slide',drag('tray','간식 쟁반'))
  ],{incident:mix,hand})
}

function radio(show,r,raised){
  const type=raised?'작은 소리':'흐린 화면'
  const channels=r.shuffle(['입장','매점','영사'])
  return job('radio',hall,type+' 신고','영사 담당자가 확인 중이에요. 입구에도 진행 상황을 전했어요.',6,[
    step('radio',type+' 신고가 왔어요. 누구에게 연결할까요?','상영 장비는 영사 담당자가 확인할 수 있게 해요.',
      channels.map((n,i)=>action('ch'+i,n+' 담당',n==='영사'?'':'상영 장비를 다루는 영사 담당을 찾아요.')),'radio',calm),
    step('announce',show.room+'관 '+show.slot+'회 위치표를 무전기에 보내요.','상영관과 회차가 모두 맞는 줄을 눌러요.',
      r.shuffle([show.slot,show.slot+1]).map((n,i)=>action('msg'+i,show.room+'관 '+n+'회',n===show.slot?'':'상영관은 맞지만 회차가 달라요.')),'radio',calm),
    step('notify','영사 담당의 접수 답신을 입구에 전해요.','접수 쪽지를 입구 팀으로 옮겨요.',
      [action('gate','입구 팀'),action('desk','매점 팀','기다리는 관객이 있는 입구로 전해요.')],'bell',{...calm,...drag('message','접수 쪽지')})
  ],{incident:true,channels})
}
function delay(incident){
  return job('delay',hall,'아직 남은 자막','입구 동료가 관객들에게 다음 입장 시간을 안내했어요.',5,[
    step('radio','다음 손님들이 줄을 섰어요. 어느 팀을 부를까요?','다음 관객을 맞을 동료가 상황을 알아야 해요.',
      [action('ch0','매점 담당','다음 관객을 맞을 동료에게 알려요.'),action('ch1','입장 담당'),action('ch2','영사 담당','상영 장비는 잘 작동하고 있어요.')],'radio',calm),
    step('announce','아직 한 분이 보고 있어요. 입구에 보낼 신호는?','입장을 잠시 멈추고 관객이 나갈 시간을 드려요.',
      [action('msg0','입장 시작','아직 마지막 자막을 보는 분이 있어요.'),action('msg1','잠시 대기')],'radio',calm),
    step('last','남은 한 분과 마지막 자막을 함께 봐요.','장비는 잠시 내려두고 스크린을 눌러요.',[action('screen','자막 보기')],'tap',calm)
  ],{incident,channels:['매점','입장','영사']})
}
function floorCare(show,r,spill){
  const seat=r.int(3)
  const verb=spill?'음료가 묻은':'팝콘이 쏟아진'
  const spot=action('seat'+seat,'F열 '+(seat+7)+'번')
  const steps=[
    step('find','퇴장 완료! '+verb+' 자리를 찾아요.','F열 '+(seat+7)+'번 좌판을 봐요.',
      [0,1,2].map(i=>i===seat?spot:action('seat'+i,'F열 '+(i+7)+'번','여긴 깨끗해요. 좌판을 다시 살펴요.')),'tap'),
    ...(spill?[step('mark','다른 동료도 알 수 있게 젖은 곳에 표시해요.','표지판을 F열 '+(seat+7)+'번에 놓아요.',
      [0,1,2].map(i=>i===seat?spot:action('seat'+i,'F열 '+(i+7)+'번','젖은 자리에 표시해야 동료가 알아요.')),'slide',{...drag('sign','정리 중'),...calm})]:[]),
    step('clean',spill?'천으로 젖은 좌판을 닦아요.':'남은 팝콘을 솔로 쓸어 담아요.','흔적이 사라질 때까지 문지르거나 버튼을 꾹 눌러요.',[action('broom',spill?'좌판 닦기':'솔로 쓸기')],'clean',rub(170)),
    step('clear',spill?'동료와 좌판이 마른 걸 확인해요.':'좌판을 올려 틈 안쪽도 살펴요.','청소한 좌석을 한 번 더 짚어요.',[action('check',spill?'건조 확인':'틈새 확인')],'tap',calm)
  ]
  return job(spill?'wet':'sweep',hall,spill?'의자에 쏟아진 음료':'불이 켜진 F열',spill?'다음 손님이 젖은 자리에 앉지 않아도 돼요.':'다음 회차에도 깨끗한 자리를 쓸 수 있어요.',3,steps,{seat,spill,incident:spill,room:show.room})
}
function flags(r){
  const left=!!r.int(2)
  const seats=left?[7,9]:[9,7]
  const steps=seats.map((n,j)=>step('flags',(j?'남은':'첫 번째')+' 태극기를 F열 '+n+'번 봉투에 넣어요.','깃발을 발견한 좌석 번호에 맞는 봉투로 옮겨요.',
    [7,9].map(k=>action('bag'+k,'F열 '+k+'번',n===k?'':'같은 모양이어도 발견한 자리는 달라요.')),'paper',{...drag('flag','태극기'),...calm,seat:n}))
  steps.push(step('return','봉투 두 개를 함께 분실물 담당자에게 넘겨요.','주운 물건은 좌석 기록과 함께 담당자에게 건네요.',
    [action('staff','분실물 담당'),action('guest','먼저 온 손님','그 손님의 물건인지 담당자가 먼저 확인해요.')],'slide',{...drag('bags','봉투 두 개'),...calm}))
  return job('flags',hall,'같은 깃발이 두 개','담당자가 좌석별로 나눈 두 봉투를 확인했어요.',4,steps,{incident:true,left})
}
function property(show,r,critical){
  const seat=critical?8:7+r.int(3)
  const slots=r.shuffle([show.slot,1+show.slot])
  const tag='F열 '+seat+'번'
  return job('key',hall,'비어 있는 의자의 차 키','다음 조가 자리를 읽어 줬어요. 물건을 돌려줄 단서가 남았어요.',4,[
    step('key','모두 떠난 뒤 남은 차 키를 찾아요.','의자 사이를 살펴봐요. '+tag+'에 작은 고리가 보여요.',
      [7,8,9].map(n=>action('key'+n,'F열 '+n+'번',n===seat?'':'좌석과 팔걸이 사이를 살펴요.')),'tap',calm),
    step('record','발견한 '+tag+' 자리에 표시해요.','그 좌석에서 일어난 손님을 찾을 단서예요.',
      [7,8,9].map(n=>action('seat'+n,'F열 '+n+'번',n===seat?'':'차 키가 있던 자리는 '+tag+'이에요.')),'stamp',calm),
    step('slot',show.room+'관 '+show.slot+'회 기록에 키를 붙여요.','상영관이 같아도 회차가 바뀌면 다른 손님이 앉아요.',
      slots.map((n,i)=>action('slot'+i,show.room+'관 '+n+'회',n===show.slot?'':'상영표 위쪽에 표시된 회차를 대조해요.')),'paper',{...calm,...drag('key','차 키')}),
    step('return','봉투와 기록을 분실물 담당자에게 건네요.','찾아 주려면 담당자가 본인 물건인지 확인할 수 있게 해요.',
      [action('staff','분실물 담당'),action('guest','먼저 온 손님','누구의 물건인지는 담당자가 확인해요.')],'slide',{...calm,...drag('bags','인계 봉투')}),
    step('confirm','다음 조의 답신에서 좌석을 맞춰 봐요.','기록한 '+tag+'을 되짚어 주는 답신을 눌러요.',
      r.shuffle([seat,seat===9?7:seat+1]).map((n,i)=>action('confirm'+i,'F열 '+n+'번',n===seat?'':'응답에 적힌 자리가 달라요. 기록과 대조해요.')),'bell',calm)
  ],{critical,seat,slots,tag})
}
const planLine=show=>show.date+' · '+show.slot+'회 · '+show.room+'관'

// 입장해도 되는 표와 한 항목만 다른 표를 나란히 놓는다. 날짜만 보고 통과시킬 수 없다.
function doubleBooking(show,r,kind){
  const field=['date','slot','room'][kind],valid=r.int(2)
  const exception={...show,[field]:[show.next,show.slot+1,show.room%3+1][kind]}
  const pair=valid?[exception,show]:[show,exception]
  const issue=['관람일','회차','상영관'][kind]
  const facts='현재 상영 '+planLine(show)+'입니다. 1번 표 '+planLine(pair[0])+', 2번 표 '+planLine(pair[1])+'.'
  const labels=[exception.date,exception.slot+'회',exception.room+'관']
  const help='위쪽 상영표와 아래 표의 세 칸을 차례로 비교해요.'
  const route=kind===1?[
    action('later','다음 회차 안내'),
    action('entry','지금 입장','같은 자리의 앞 회차가 아직 끝나지 않았어요.')
  ]:kind===2?[
    action('otherHall',exception.room+'관 안내'),
    action('stay',show.room+'관 입장','날짜와 회차가 같아도 표에 적힌 관으로 가야 해요.')
  ]:[
    action('counter','예매 확인'),
    action('entry','지금 입장','다른 '+issue+' 표예요. 매표소에 변경 가능 여부부터 물어봐요.')
  ]
  return job('twins',gate,'같은 좌석, 다른 표',[
    '내일 표를 가진 손님이 매표소에서 날짜를 다시 확인했어요.',
    '다음 회차 손님께 입장이 시작될 때 다시 불러 드리기로 했어요.',
    '두 분 모두 같은 좌석 번호였지만 서로 다른 관에서 영화를 봐요.'
  ][kind],7,[
    step('twins','현재 상영표와 다른 표를 찾아요.','같은 F열 8번이에요. 날짜, 회차, 관을 하나씩 읽어요.',
      pair.map((ticket,i)=>action('t'+i,(i+1)+'번 표',ticket===show?'이 표는 세 칸이 모두 맞아요. 다른 한 장을 살펴요.':'')),'paper',{...calm,clue:facts}),
    step('ticket','상영표와 다른 칸을 직접 짚어요.',help,
      ['date','slot','room'].map((name,i)=>action(name,labels[i],name===field?'':labels[i]+' 표시는 지금 상영과 같아요. 나머지 두 칸을 살펴요.')),
      'tap',{...calm,inspect:true,field:kind,clue:'상영표 '+planLine(show)+'. 손님 표 '+planLine(exception)+'.'}),
    step('refer','이 표를 가진 손님을 어떻게 도울까요?',
      kind===2?'표의 관 번호를 따라요.':kind===1?'다음 회차의 입장 순서를 기다려요.':'날짜 변경은 매표 담당자에게 확인해요.',
      r.shuffle(route),'slide',{...drag('ticket','확인할 표'),...calm,clue:'현재 '+planLine(show)+'. 손님 표 '+planLine(exception)+'.'}),
    step('scan','남은 한 장을 검표해요.','검표선이 청록색 틀 안에 들어올 때 눌러요.',
      [action('read','검표')],'scan',{type:'timing',low:.37,high:.73,seconds:1.75})
  ],{incident:true,today:valid,exception})
}

// 앞서 접수한 내용과 다른 번호로 답신이 올 수 있다. 결과가 어긋났을 때에만 정정 절차가 한 단계 늘어난다.
function verifyReply(r,record,other,target,wrong,call='다음 조'){
  const discrepancy=!!r.int(2),note=discrepancy?other:record
  // 단독 복습에도 원표와 마지막 수신값이 함께 남아야 한다. 정정 송신 전까지 답신은 바뀌지 않는다.
  const packing=call==='포장대'
  const clue=(packing?'손님 표 ':'신고 위치 ')+record+'. '+call+' 답신 '+note+'.'
  const check={expected:record,received:note}
  const pair=step('announce',packing?'이대로 손님께 내드려도 될까요?':'영사 팀이 찾은 상영이 맞나요?',
    packing?'수령 번호와 음료 수를 모두 비교해요.':'같은 관에서도 하루에 여러 회차를 상영해요.',
    r.shuffle([action('ack',packing?'포장 승인':'점검 진행',discrepancy?wrong:''),
      action('repeat','정정 준비',discrepancy?'':'두 줄이 일치해요. 다시 보내면 준비가 늦어져요.')]),
    'radio',{...calm,readout:'기록   '+record+'|답신   '+note,clue,check})
  if(!discrepancy)return [pair]
  return [pair,step('announce',packing?'포장대에 다시 보낼 주문은?':'영사 팀에 신고 위치를 다시 보내요.',
    packing?'손님이 맡긴 원래 주문이 기준이에요.':'제보가 들어온 회차를 기준으로 삼아요.',
    r.shuffle([action('fixed',record),action('copied',other,wrong)]),
    'radio',{...calm,readout:target+'   '+record+'|답신   '+note,clue,check,correcting:true})]
}

// 한 교대에서 똑같은 답신 대조가 매 업무마다 반복되지 않도록, 상영관·좌석·보관소는
// 각각 불이 켜진 상태, 동료의 검수, 손님의 말에 맞춰 조치한다. 난수 소비와 기존 선택 위치는 보존한다.
function signalDecision(show,r,issue,observe){
  const changed=!!r.int(2)
  const subject=issue?'자막 상태':changed&&!observe?'변경 전 표시':'입구 표시'
  const value=issue?(changed?'여전히 끊김':'정상 복구'):(changed?'입장 시작':'입장 대기')
  const reason=issue?'자막이 계속 끊기면 영사 팀에 한 번 더 알려요.':'요청을 보낸 뒤에도 입구 표시는 꼭 확인해요. 한 분이 아직 보고 계세요.'
  const choice=step('signal',issue?'자막을 다시 본 손님의 말에 답해요.':observe?'현재 입구 표시와 객석 상황을 비교해요.':changed?'대기 요청이 아직 입구에 반영되지 않았어요.':'한 분이 남아 있어요. 입구 불빛을 살펴요.',
    issue?'손님이 자막을 다시 읽을 수 있는지 살펴요.':'입구 표시가 아직 남은 관객을 배려하는지 살펴요.',
    r.shuffle([action('ack',issue?'복구 알림':'표시 유지',changed?reason:''),action('repeat',issue?'재점검 요청':'표시 변경',changed?'':issue?'손님이 자막이 돌아왔다고 했어요.':'입구에 이미 대기 표시가 켜져 있어요.')]),
    'radio',{...calm,readout:subject+'|'+value,clue:(observe&&!issue?'자막 상영 중, 관객 한 명. ':'')+subject+' '+value+'.',issue,changed})
  if(!changed)return [choice]
  const place=show.room+'관'
  return [choice,step('signal',issue?'다시 확인할 곳을 전해요.':'기다리는 줄에 보낼 안내를 골라요.',reason,
    r.shuffle([action('fixed',issue?place+' 화면':'잠시 대기'),action('copied',issue?place+' 음향':'입장 가능',issue?'끊긴 것은 자막이에요. 화면 점검을 요청해요.':reason)]),
    'radio',{...calm,readout:place+' 현장|'+(issue?'자막 끊김':'자막 상영 중'),clue:place+(issue?' 자막이 끊겨요.':' 자막 상영 중입니다.'),issue,changed,correcting:true})]
}

function seatNotice(show,r,wet){
  const changed=!!r.int(2)
  const current=wet!==changed?'사용 보류':'사용 가능'
  const fact=wet?'물기 남음':'건조 확인'
  const reason=wet?'물기가 남은 자리는 사용을 보류해야 해요.':'동료도 건조를 확인했어요. 다음 관객이 앉을 수 있어요.'
  const inspect=step('reopen','좌석에 놓인 표지를 어떻게 할까요?','동료가 확인한 물기와 표지를 함께 살펴요.',
    r.shuffle([action('ack','그대로 두기',changed?reason:''),action('repeat','뒤집기',changed?'':'표지가 이미 재점검 상태와 맞아요.')]),'paper',
    {...calm,readout:fact+'|'+current,clue:'동료 확인 '+fact+'. 좌석 표지 '+current+'.',wet,changed,sign:true})
  if(!changed)return [inspect]
  return [inspect,step('reopen','다음 회차를 준비할 입구에도 알려요.',reason,
    r.shuffle([action('fixed',wet?'배정 보류':'배정 가능'),action('copied',wet?'배정 가능':'배정 보류',reason)]),'radio',
    {...calm,readout:show.room+'관|'+fact,clue:show.room+'관 '+fact+'.',wet})]
}

function claimTicket(order,r,tag){
  const missing=!!r.int(2)
  const fact=missing?'회차를 잊었어요':order.slot+'회 관람'
  const ask=step('claim','손님이 보여 준 정보로 충분할까요?',
    '같은 자리에도 하루에 여러 명이 앉아요. 언제 봤는지도 확인했나요?',
    r.shuffle([action('ack','담당자 연결',missing?'같은 자리도 회차별로 주인이 달라요. 회차를 더 확인해요.':''),
      action('repeat','회차 여쭙기',missing?'':'이미 회차를 알려 주셨어요. 담당자에게 본인 확인을 부탁해요.')]),'paper',
    {...calm,readout:tag+'|'+fact,clue:'손님이 말한 자리 '+tag+'. '+fact+'.',missing})
  if(!missing)return [ask]
  return [ask,step('claim','어느 자료로 회차를 확인할까요?','물건을 먼저 보여 주면 본인 확인이 어려워져요.',
    r.shuffle([action('fixed','예매 내역'),action('copied','타인 명단','다른 사람의 기록을 보여 주지 않아요. 손님의 예매 내역을 확인해요.')]),
    'paper',{...calm,readout:tag+'|회차 미확인',clue:'손님이 회차를 기억하지 못해요.',missing,correcting:true})]
}

function holdDoors(show,r,observe){
  const crew=r.shuffle(['입장','매점','영사'])
  const issue=!!r.int(2)
  const department=issue?'영사':'입장'
  const report=issue?'자막이 끊겨요':'대기 줄이 길어요'
  const letter=issue?'화면 이상':'입장 대기',other=issue?'정상 상영':'입장 시작'
  const why=issue?'자막이 제대로 나오는지 영사 담당자에게 확인을 요청해요.':'마지막 자막을 보고 계신 분이 있어요.'
  return job('delay',hall,'아직 남은 자막',issue?'영사 팀이 자막을 복구해 마지막 손님도 끝까지 볼 수 있었어요.':'대기하던 관객에게 상황을 알리고, 마지막 관객의 시간을 지켰어요.',5,[
    step('radio','현장 연락을 듣고 담당 팀을 골라요.',issue?'화면을 맡은 담당자에게 확인을 요청해요.':'대기 줄을 맡은 사람에게 먼저 알려요.',
      crew.map(n=>action('crew-'+n,n+' 담당',n===department?'':issue?why:'입장 시각이 바뀌면 대기 줄을 맡은 동료가 알아야 해요.')),
      'radio',{...calm,readout:'현장 연락|'+report,clue:report+'.'}),
    step('signal','객석 보고를 읽고 신호를 보내요.',why,
      r.shuffle([action('wrong',other,why),action('right',letter)]),
      'radio',{...calm,issue,readout:issue?'관객 제보|자막이 안 보여요':'자막 상영 중|남은 관객 1명',clue:issue?'관객 제보. 자막이 안 보여요.':'자막 상영 중. 남은 관객 한 명.'}),
    ...signalDecision(show,r,issue,observe),
    step('last',issue?'자막이 돌아왔어요. 함께 봐요.':'마지막 관객과 함께 자막을 봐요.','스크린에 지나가는 이름을 살펴요.',[action('screen','자막 보기')],'tap',calm)
  ],{channels:crew})
}

function cleanupCheck(show,r,seat){
  const wet=!!r.int(2),fact=wet?'좌판에 물기':'건조 확인'
  return job('reopen',hall,'다음 회차 준비','안내대가 좌석 상태를 받아 다음 관객에게 설명했어요.',3,[
    step('reopen','동료가 보낸 좌석 상태를 보고 판단해요.','물기가 남은 자리는 충분히 마른 뒤에 사용해요.',
      r.shuffle([action('pause','사용 보류',wet?'':'동료가 이미 건조를 확인했어요.'),action('open','준비 완료',wet?'다음 손님이 젖은 자리에 앉지 않도록 사용을 보류해요.':'')]),
      'radio',{...calm,wet,readout:'동료의 재점검|'+fact,clue:'동료가 F열 '+(7+seat)+'번을 재점검했어요. '+fact+'.'}),
    ...seatNotice(show,r,wet)
  ],{incident:wet,seat})
}

function receiptReview(order,r){
  const no=order.no,kind=r.int(2),qty=order.cups
  const expected=no+'번 '+qty+'잔',wrong=kind?(no+1)+'번 '+qty+'잔':no+'번 '+(3-qty)+'잔'
  const reason=kind?'번호가 다르면 다른 손님의 주문이 나가요. 손님 표의 번호를 확인해요.':
    qty===2?'두 잔 중 한 잔이 빠졌어요. 포장대에 원래 수량을 다시 보내요.':'한 잔을 더 만들게 돼요. 포장대에 원래 수량을 다시 보내요.'
  return job('receipt',snack,'다시 내민 주문표','포장대와 내역을 대조했어요. 같은 주문을 두 번 만들지 않아도 돼요.',2,[
    step('receipt','손님이 같은 주문표를 또 보여 줘요.','손에 든 표와 준비 내역을 먼저 대조해요.',
      r.shuffle([action('check','내역 대조'),action('again','한 번 더 제조','같은 번호가 이미 접수됐어요. 두 번 제조하면 다른 손님의 준비도 늦어져요.')]),
      'paper',{...calm,readout:expected+'|준비 중',clue:expected+' 준비 중.'}),
    ...verifyReply(r,expected,wrong,'주문 전표',reason,'포장대').map(s=>({...s,view:'receipt'}))
  ])
}

// 첫 손님에게만, 표의 두 항목을 읽고 현재 줄의 입장판과 직접 대조해 보게 한다.
function checkQueue(card,order){
  const {room,slot}=order
  const kind=order.no%3
  const line={room:kind===1?room%3+1:room,slot:kind===0?slot-1:slot}
  const lineText=line.room+'관 '+line.slot+'회'
  const reason=[
    '같은 관의 앞 회차가 입장 중이에요. 지금 들여보내면 자리가 겹쳐요.',
    '같은 회차여도 관이 달라요. 표와 맞는 입장 줄로 모셔요.',
    '표의 관과 회차가 모두 맞아요. 손님을 더 기다리게 할 필요가 없어요.'
  ][kind]
  const labels=['회차 대기','줄 재안내','지금 검표']
  // 이어 하는 교대의 오답 기록을 보전하도록 선택 ID와 채점 위치는 그대로 둔다.
  const [welcome,read,field]=card.steps
  // 예매한 날과 실제 관람일을 구별한 뒤 손님이 잘못 읽은 회차를 확인한다.
  welcome.view='admit'
  welcome.prompt='“어제 예매했어요.” 오늘 입장할 기준은?'
  welcome.hint='표를 산 날과 영화를 보는 날은 다를 수 있어요.'
  welcome.clue='오늘 '+order.date+'. 영화표 '+planLine(order)+'.'
  welcome.actions=welcome.actions.map((a,i)=>action(a.id,['관람일','예매일','결제일'][i],
    i?['','표를 미리 사 둘 수 있어요. 실제로 영화를 보는 날은 언제일까요?',
      '돈을 낸 날에는 영화가 아직 시작하지 않았을 수도 있어요. 상영 날짜를 찾아요.'][i]:''))
  const quoted=order.no%2?slot+1:slot-1
  read.quote=room+'관 '+quoted+'회'
  read.prompt='“'+read.quote+' 맞죠?” 표와 다른 칸을 짚어요.'
  read.clue='손님 말씀 '+read.quote+'. 영화표 '+planLine(order)+'.'
  read.hint='관이 같아도 한 자리의 주인은 회차마다 달라져요.'
  read.cue='tap'
  field.cue='stamp'
  field.view='admit'
  field.prompt='지금 이 줄에서 검표해도 될까요?'
  field.clue='입장 중 '+lineText+'. 손님 표 '+planLine(order)+'.'
  field.hint='표와 입장판의 관·회차를 둘 다 살펴요.'
  field.queue=line
  field.actions=field.actions.map((a,i)=>action(a.id,labels[(kind+i+1)%3],a.bad?reason:''))
  const scan=card.steps[3]
  scan.prompt=['이제 '+slot+'회 입장이에요. 표를 찍어요.',room+'관 줄에 도착했어요. 표를 찍어요.','검표선이 틀 안에 올 때 눌러요.'][kind]
  scan.clue='입장 중 '+room+'관 '+slot+'회. 손님 표 '+planLine(order)+'.'
  card.reply=['회차가 바뀔 때까지 기다린 덕분에 같은 자리의 두 손님이 마주치지 않았어요.',
    '맞는 입장 줄로 모셔서 손님이 영화가 시작되기 전에 자리를 찾았어요.',card.reply][kind]
}

// 먼저 준비한 컵에 얼음이 든 경우가 있다. 얼음 제거 요청에는 공용 통에 되붓지 않고 새 컵을 쓴다.
function prepareCup(step,requested,prepared){
  const match=prepared===requested
  Object.assign(step,drag('prep','준비한 컵'),{
    prepared,cue:'slide',
    prompt:'준비한 컵을 전표에 맞는 곳으로 옮겨요.',
    clue:step.clue+(prepared?' 준비한 컵에 얼음이 있어요.':' 준비한 컵이 비어 있어요.'),
    hint:'컵 안과 전표를 비교해요. 컵에 담긴 얼음은 공용 통에 되붓지 않아요.',
    actions:[
      action('ice','얼음 추가',requested&&!prepared?'':prepared?'더 담으면 음료가 들어갈 자리가 줄어요. 컵과 전표를 다시 봐요.':'전표에서 손님이 얼음을 원했는지 살펴요.'),
      action('skip','그대로',match?'':prepared?'컵에 든 얼음이 녹아 음료가 묽어져요. 전표와 맞는지 살펴요.':'비어 있는 컵이에요. 전표에서 요청한 얼음이 있는지 살펴요.'),
      action('fresh','새 빈 컵',prepared&&!requested?'':prepared?'전표에 맞게 준비된 얼음까지 버리게 돼요.':'이미 비어 있는 컵이에요. 전표를 보고 불필요한 컵 낭비를 줄여요.')
    ]
  })
}

// 날짜와 기존 배치는 보존한다. 개정 교대에서만 두 번째 난수열로 대조 과제와 선택 순서를 만든다.
function revised(jobs,order,shift,free,r,edition){
  const kind=free||shift%3===0?r.int(3):shift
  const audit=doubleBooking(order,r,kind)
  const wrong=jobs.findIndex(c=>c.id==='twins')
  if(wrong>=0)jobs[wrong]=audit
  else jobs.splice(1+jobs.findIndex(c=>c.id==='entry'),0,audit)
  for(const [i,c] of jobs.entries()){
    const [a,b]=c.steps
    if(c.id==='entry'){
      const door=c.steps.at(-1)
      door.prompt='영화표를 보고 들어갈 문을 찾아요.'
      door.clue='영화표의 관 번호는 '+order.room+'관입니다.'
      const risk=[
        '다른 날도 같은 자리를 팔아요. 오늘 쓸 수 있는 표인지 확인해요.',
        '회차가 다르면 앞 손님 자리에 앉을 수 있어요. 상영 순서를 확인해요.',
        '관을 잘못 안내하면 상영 중에 자리를 옮겨야 해요. 문 번호를 확인해요.'
      ]
      for(const t of c.steps)if(t.view==='ticket'){
        t.clue='영화표 '+planLine(order)+'.'
        for(const item of t.actions)if(item.bad)item.bad=risk[t.field]
      }
      const scan=c.steps.at(-2)
      scan.hint='검표선이 청록색 틀 안에 들어올 때 눌러요.'
      if(a.view==='ticket')checkQueue(c,order)
    }else if(c.id==='sell'){
      a.clue=c.row+'열의 '+(c.pair?'4번':'8번')+'은 이미 예매됐어요.'
      b.prompt='발권기 위 예약과 같은 회차를 출력해요.'
      b.actions=r.shuffle(b.actions);b.clue='예약 '+order.room+'관 '+order.slot+'회.'
    }else if(c.id==='delay'){
      jobs[i]={...holdDoors(order,r,edition>=6),incident:c.incident}
    }else if(c.id==='corn'){
      const fact=(c.big?'큰 통':'작은 통')+' · '+(c.sweet?'달콤':'고소')+'한 맛'
      a.prompt='주문 전표에 맞는 팝콘 통을 골라요.'
      b.prompt='같은 전표에서 주문한 맛을 찾아요.'
      a.clue=b.clue='주문 '+order.no+'번 '+fact+'.'
      if(edition>=4){
        a.actions.find(o=>o.bad).bad='통이 다르면 주문한 양을 맞추기 어려워요. 전표의 크기를 봐요.'
        b.actions.find(o=>o.bad).bad='맛이 섞이면 다시 담아야 해요. 전표와 팝콘 통의 맛을 맞춰요.'
        b.hint='주문 번호 옆의 맛과 국자를 넣을 통의 이름을 비교해요.'
        c.reply=order.no+'번 팝콘을 눈금에 맞춰 담았어요.'+(jobs[i+1]?.id==='drink'?' 이제 음료 전표를 봐요.':'')
      }
      if(edition>=3){
        const fill=c.steps[2]
        fill.prompt=order.no+'번 · 레버를 누르다 눈금에 맞춰 놓아요.'
        fill.hint=edition>=6?'적으면 주문한 양이 모자라고 넘치면 쏟아져요. 흰 바늘이 빗금 안에 오면 놓아요.':'왼손으로 통을 받치고, 표시가 청록색 칸 안에 오면 레버를 놓아요.'
        fill.clue=a.clue+' 레버는 기계 오른쪽에 있어요.'+(edition>=6?' 왼쪽 빗금은 목표량, 주황 마름모는 지난 양이에요.':'')
      }
    }else if(c.id==='drink'){
      if(edition>=4){
        a.actions.find(o=>o.bad).bad='얼음에 따라 음료를 채울 공간이 달라져요. 붓기 전에 전표를 봐요.'
        b.actions.find(o=>o.bad).bad='음료가 섞이면 새로 준비해야 해요. 전표와 분출구 이름을 맞춰요.'
      }
      a.prompt='전표를 보고 얼음을 넣을지 정해요.'
      b.prompt='주문한 음료 쪽으로 컵을 옮겨요.'
      a.clue=b.clue='주문 '+order.no+'번 '+(c.citrus?'시트러스':'콜라')+', '+(c.ice?'얼음 추가.':'얼음 없이.')
      if(edition>=6)prepareCup(a,c.ice,(order.no+order.room+order.slot)%2===0)
    }else if(c.id==='trays'){
      a.prompt='전표와 번호·음료 수가 맞는 쟁반은?'
      a.clue='전표 '+order.no+'번 음료 '+order.cups+'잔.'
      c.receiver=r.int(2)
      b.prompt='쟁반과 같은 번호표를 든 손님에게 건네요.'
      b.clue='쟁반은 '+order.no+'번이에요.'
      b.actions=[0,1].map(n=>action('person'+n,(order.no+(n===c.receiver?0:1))+'번 손님',n===c.receiver?'':'수령표의 번호가 쟁반과 달라요. 두 번호를 맞춰요.'))
    }else if(c.id==='radio'){
      const sound=c.title.startsWith('작은')
      const report=sound?'대사가 안 들려요':'화면이 흐려요'
      a.prompt='이 관객의 불편은 어느 팀이 맡을까요?'
      a.readout='관객 제보|'+report
      a.clue='관객이 말했어요. '+report+'.'
      a.hint='매점·입장·상영 중 어느 분야의 장비인지 생각해요.'
      for(const option of a.actions)if(option.bad)option.bad=sound?'스피커 점검은 영사 팀에 맡겨요. 객석에서 직접 장비를 만지지 않아요.':'스크린이 흐리면 입장 안내만으로 해결되지 않아요. 영사 팀에 점검을 요청해요.'
      const record=order.room+'관 '+order.slot+'회'
      b.prompt='신고한 위치와 같은 줄을 골라 전송해요.'
      b.clue='신고 위치 '+record+'.';b.readout='신고 위치|'+record
      const msg=c.steps[2]
      msg.actions=r.shuffle([action('gate','입구 팀'),action('snack','매점 팀','다음 관객을 맞을 동료에게 상황을 전해요.')])
      msg.prompt='다음 입장을 맡은 동료에게 답신을 전해요.'
      msg.clue='영사 팀이 신고를 접수했어요. 다가올 관객을 기다리는 곳으로 알려요.'
      c.steps.splice(2,0,...verifyReply(r,record,order.room+'관 '+(order.slot+1)+'회','신고한 곳','회차를 잘못 전하면 다른 관객이 기다리게 돼요.','영사 팀'))
    }else if(c.id==='key'||c.id==='flags'){
      const pass=c.steps.find(s=>s.view==='return')
      c.staff=r.int(2)
      if(c.staff)pass.actions.reverse()
      pass.prompt=(c.id==='key'?'“제 차 키예요.”':'“제 깃발이에요.”')+' 누구에게 맡길까요?'
      pass.clue='습득물은 본인 확인 뒤 돌려줘야 해요.'
      if(c.id==='key'){
        const where=['왼쪽','가운데','오른쪽'][c.seat-7]
        a.hint='팔걸이 옆 금속 고리를 찾고 의자 번호를 기억해요.'
        a.clue='F열 7번부터 9번 중 '+where+' 의자에 금속 고리가 있어요.'
        b.prompt='차 키를 주운 좌석을 수첩에 적어요.'
        b.hint='세 의자의 순서와 열쇠가 놓인 위치를 되짚어요.'
        b.clue='F열 왼쪽부터 7, 8, 9번. 열쇠는 '+where+' 의자에 있었어요.'
        b.sketch=true
        for(const choice of b.actions)if(choice.bad)choice.bad='잘못 적으면 다른 손님 물건과 섞여요. 키는 '+where+' 의자에서 찾았어요.'
        c.steps[2].prompt='차 키를 기록과 같은 회차에 붙여요.'
        c.steps[2].clue='습득 기록 '+order.room+'관 '+order.slot+'회.'
        c.steps[4].prompt='다음 조에서 되읽은 자리 중 맞는 것은?'
        c.steps[4].hint='인계한 열쇠를 어느 의자에서 찾았는지 되짚어요.'
        c.steps[4].clue=b.clue
        c.steps[4].sketch=true
      }
    }else if(c.id==='wet'||c.id==='sweep'){
      a.hint='세 좌판 위에 색이나 모양이 다른 곳을 찾아요.'
      a.clue='F열 '+(c.seat+7)+'번에 '+(c.spill?'음료가 묻었어요.':'팝콘이 있어요.')
      if(c.spill){
        b.hint='음료가 묻은 곳과 같은 번호에 표지를 놓아요.'
        b.clue=a.clue
        c.steps.at(-1).prompt='마른 종이를 대고 동료에게 재확인을 부탁해요.'
        c.reply='닦은 뒤에도 물기가 남는지 옆 동료가 한 번 더 살펴봐요.'
      }
    }
  }
  if(jobs.some(c=>c.id==='trays'))jobs.splice(jobs.findIndex(c=>c.id==='trays'),0,receiptReview(order,r))
  const wetIndex=jobs.findIndex(c=>c.id==='wet')
  if(wetIndex>=0){
    const wet=jobs[wetIndex],report=cleanupCheck(order,r,wet.seat)
    // 천을 걷은 자리의 남은 자국과 동료의 재점검이 같은 상태를 가리킨다.
    if(edition>=5){
      wet.residual=report.incident
      const inspect=report.steps[0]
      inspect.prompt='동료와 종이를 확인해요. 자리를 내줄까요?'
      inspect.hint='좌판의 물기가 마른 종이에 배었는지 살펴요.'
      inspect.clue+=wet.residual?' 종이에 자국이 남았어요.':' 종이가 깨끗해요.'
      if(edition>=6){
        inspect.observe=true
        inspect.prompt='동료가 내민 종이를 보고 자리를 내줄지 정해요.'
        inspect.readout='흡수지 점검|F열 '+(wet.seat+7)+'번'
        inspect.clue='동료가 F열 '+(wet.seat+7)+'번에 댄 종이'+(wet.residual?' 가운데 갈색 자국이 있어요.':'가 깨끗해요.')
      }
      for(const choice of inspect.actions)if(choice.bad)choice.bad=wet.residual?
        '종이에 밴 물기가 다음 손님의 옷에도 묻을 수 있어요.':'종이가 깨끗하고 동료도 마른 걸 확인했어요. 빈자리를 기다리는 손님이 있어요.'
    }
    jobs.splice(wetIndex+1,0,report)
  }
  if((shift>=2||free)&&jobs.some(c=>c.id==='key')){
    const lost=jobs.find(c=>c.id==='key')
    const claim=claimTicket(order,r,lost.tag)
    lost.steps.push(...claim)
    lost.reply=claim.length>1?'손님이 예매 내역을 찾아 주셨어요. 담당자가 회차와 좌석을 확인해요.':'담당자가 손님이 말한 회차와 좌석을 받아 본인 확인을 이어 가요.'
  }
}
// 새 교대에서만 바뀌는 입장 순서다. 다른 업무의 난수 소비와 기존 오답의 키 위치를 건드리지 않는다.
function entryBriefing(gate,order,r,edition){
  const {room,slot}=order
  const destination=room+'관으로 안내했어요.'
  gate.reply=destination+' 문이 열리면 손님이 안전하게 지나가도록 길을 비워요.'
  if(!gate.steps[2]?.queue)return
  const [welcome,read,decision]=gate.steps
  welcome.actions=r.shuffle(welcome.actions)
  decision.actions=r.shuffle(decision.actions)
  if(edition>=4){
    Object.assign(welcome,drag('booking','손님 표'))
    welcome.prompt='“어제 예매했어요.” 입장 기준에 표를 놓아요.'
    welcome.hint='손님 표를 알맞은 날짜 키로 끌어요. 산 날과 보는 날은 다를 수 있어요.'
    welcome.clue='표를 집어 확인할 날짜 키로 옮기거나 해당 번호를 눌러요. '+welcome.clue
  }
  // 손님은 관이나 회차 하나를 잘못 읽을 수 있다. 인쇄된 칸의 좌우 순서는 바뀌지 않는다.
  if(r.int(2)){
    read.field=2
    read.quote=(room%3+1)+'관 '+slot+'회'
    read.prompt='“'+read.quote+' 맞죠?” 표와 다른 칸을 짚어요.'
    read.clue='손님 말씀 '+read.quote+'. 영화표 '+planLine(order)+'.'
    read.hint='같은 회차라도 관이 다르면 다른 문으로 들어가요.'
    read.actions=read.actions.map(a=>action(a.id,a.label,a.id==='room'?'':'회차는 맞아요. 다른 관으로 가면 같은 번호의 자리에 엉뚱한 손님이 앉게 돼요.'))
  }
  if(edition>=5){
    // 날짜를 또 고른 실수와, 관·회차를 혼동한 실수의 이유를 구분한다.
    read.actions.find(a=>a.id==='date').bad='날짜는 방금 확인했어요. 손님이 말한 두 숫자를 표와 맞춰 봐요.'
    decision.view='lane'
    Object.assign(decision,rub(77))
    decision.prompt='표와 입장판을 비교하고 안내 레버를 밀어요.'
    decision.hint='관이 같으면 회차도 봐요. 레버는 위로 밀고, 번호 키나 아래 단추는 꾹 눌러요.'
    const wrongRoom=decision.queue.room!==room,early=decision.queue.slot!==slot
    const consequence={
      '회차 대기':wrongRoom?'여기서 다음 회차를 기다려도 다른 상영관이에요. 입장 줄의 관 번호를 봐요.':'이미 이 회차를 받고 있어요. 기다리면 첫 장면을 놓칠 수 있어요.',
      '줄 재안내':early?'관은 맞아요. 앞 회차 손님이 먼저 같은 자리를 써요.':'맞는 관 앞까지 온 손님을 다른 줄로 보내면 입장이 늦어져요.',
      '지금 검표':wrongRoom?'다른 관의 좌석으로 가면 상영 중에 다시 자리를 옮겨야 해요.':'앞 회차가 아직 입장 중이에요. 자리가 겹치면 두 분 모두 기다려야 해요.'
    }
    decision.actions=decision.actions.map(a=>action(a.id,a.label,a.bad?consequence[a.label]:'',a.label+' 확인'))
  }
  decision.checkedField=read.field
  if(decision.queue.slot!==slot)gate.reply='앞 회차가 끝나길 기다렸다가 '+destination
  if(decision.queue.room!==room)gate.reply='표에 맞는 줄을 다시 확인하고 '+destination
}
export function deck({shift,seed,free,legacy=false,edition=episode.edition}){
  const r=dice(seed)
  const day=free?2+r.int(26):11+shift
  const show={date:'7월 '+day+'일',next:'7월 '+(day+1)+'일',room:1+r.int(3),slot:free?2+r.int(5):2+shift,no:21+r.int(58)}
  const first=shift===0&&!free,last=shift===3&&!free
  const movies=r.pick(['밤의 정류장','도착할 바다','석양으로'])
  const order={...show,movie:last?'밤의 정류장':movies,cups:1+show.no%2}
  const sellTickets=()=>sell(order,r),check=()=>admission(order,first)
  const screen=()=>r.int(2)?twins(order,r):radio(order,r,!!r.int(2))
  const snackBar=(mix=false)=>{
    const box=corn(order,r),cup=soda(order,r),delivery=pickUp(order,r,mix)
    return [box,cup,{...delivery,sweet:box.sweet,big:box.big}]
  }
  const incident=r.int(4)
  let jobs
  if(first)jobs=[check(),sellTickets(),screen(),delay(false),floorCare(order,r,false)]
  else if(shift===1&&!free)jobs=[...snackBar(true),check(),screen(),floorCare(order,r,false)]
  else if(shift===2&&!free)jobs=[sellTickets(),check(),screen(),floorCare(order,r,true),property(order,r,false)]
  else if(last)jobs=[sellTickets(),...snackBar(),check(),r.int(2)?radio(order,r,!!r.int(2)):twins(order,r),delay(false),property(order,r,true)]
  else{
    const before=incident===0?[sellTickets(),...snackBar(true)]:r.int(2)?[sellTickets()]:snackBar()
    jobs=[...before,check(),...(incident!==0?[screen()]:[]),delay(incident===1),floorCare(order,r,incident===2),incident===3||incident===0?flags(r):property(order,r,false)]
  }
  // 실제 분실물 인터뷰에 나온 작은 깃발을 무작위 사건으로 섞는다.
  if(!free&&shift!==2&&incident===3){
    const i=jobs.findIndex(c=>c.id==='radio'||c.id==='twins')
    if(i>=0)jobs.splice(i,1)
    jobs.splice(jobs.length-(last?1:0),0,flags(r))
  }
  if(!legacy){
    revised(jobs,order,shift,free,dice(seed+71237+shift*71),edition)
    if(edition>=3)entryBriefing(jobs.find(c=>c.id==='entry'),order,dice(seed^0x7d351),edition)
  }
  return jobs.map(c=>({...c,show:order}))
}
