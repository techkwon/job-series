/** @type {[string,number,string][]} */
export const menu=[
  ['아메리카노',3000,'#62442f'],['카페라테',3800,'#c89160'],['바닐라라테',4300,'#deb46f'],
  ['카페모카',4500,'#69423a'],['초코우유',3900,'#905c45'],['딸기라테',4600,'#e77378']
]
export const supplies={
  shot:'에스프레소',water:'물',milk:'우유',oat:'귀리 음료',vanilla:'바닐라 시럽',choco:'초코 소스',berry:'딸기청',
  ice:'얼음',heat:'데우기',foam:'우유 거품',lid:'뚜껑 닫기',finish:'받침에 놓기'
}
export const guests=['첫차 기사님','꽃집 사장님','야간조 민재','사진관 사장님','새내기 직장인','자전거 손님','서점 직원']
export const chapters=[
  ['첫차보다 먼저','해가 뜨기 전에 이 문을 여는 사람도, 그보다 먼저 버스를 준비하는 사람도 있다.','dawn','clear'],
  ['꽃집의 아침','문 앞에 놓인 작은 화분에 쪽지가 꽂혀 있다. “첫 출근 축하해요. 옆집에서.”','day','clear'],
  ['같은 컵, 다른 주문','아까부터 손님 두 분이 같은 색 컵을 보고 계신다. 주문표를 붙여 둘 자리를 정해 두자.','day','rain'],
  ['비 오는 저녁','비를 피해 들어온 손님들. 포장 뚜껑 한쪽이 들려 있고, 뒤에서는 재료를 묻는 목소리가 들린다.','evening','rain'],
  ['부탁 하나만요','오늘 근무를 마치면 카메라를 찾으러 갈 수 있다. 처음 찍고 싶은 사람이 생겼다.','dawn','clear']
]
// 자유 근무는 사진 수리 이야기와 분리하고, 손님과 시간대에 맞춰 감사의 이유를 바꾼다.
const shiftsOutsideStory=[
  ['이른 교대','첫 버스 전부터 불 켜진 가게가 늘었다. 오늘도 이웃보다 조금 먼저 문을 연다.','밤 근무자가 채워 둔 컵을 세어 본다. 오늘은 내가 다음 사람 몫을 챙길 차례다.'],
  ['햇살 드는 카운터','옆집에서 새 꽃이 왔다. 향이 섞이지 않도록 입구에 놓아야지.','햇살이 유리잔에 비친다. 투명한 잔은 자국이 더 잘 보여 하나씩 닦는다.'],
  ['우산이 늘어선 낮','우산을 접고 들어온 손님들이 줄을 섰다. 잔이 비슷할수록 번호부터 확인하자.','비 오는 낮엔 포장 주문도 몰린다. 손님과 동료가 함께 볼 수 있게 표시를 남기자.'],
  ['비 오는 저녁','불빛이 젖은 창에 번진다. 금방 나가는 손님도 잠깐 쉬어 가는 손님도 있다.','저녁 교대라 주문대가 북적인다. 오늘 있었던 일은 수첩을 펼쳐 적어 두자.'],
  ['동네가 깨는 시간','바쁜 사람에게는 짧은 한마디도 도움이 된다. 남은 일을 보고 대기를 안내하자.','매일 같은 길로 오는 손님도 주문은 달라진다. 오늘의 부탁을 먼저 듣자.']
]
export function chapterOf(j){
  const d=j.day%5,chapter=chapters[d]
  if(!j.free)return chapter
  const notes=shiftsOutsideStory[d]
  return [notes[0],notes[1+Math.floor(j.day/5)%2],chapter[2],chapter[3]]
}
const gratitude=[
 ['첫차 시간에 맞춰 주셔서 든든해요.','오늘은 쉬는 날이라 천천히 마실게요.','비 오는 날은 출발 준비도 오래 걸려요. 기다려 주셔서 고마워요.','막차 전에 한숨 돌릴 수 있겠어요.','동료도 이 가게에서 출근을 시작한대요.'],
 ['꽃시장 다녀오니 딱 한 잔이 생각났어요.','꽃다발 포장하다 잠깐 나왔어요. 잘 마실게요.','젖은 꽃 상자를 옮기느라 지쳤는데 힘이 나네요.','꽃집 셔터 내리기 전에 들르길 잘했어요.','꽃을 다듬기 전에 잠시 쉬어 갈게요.'],
 ['야간 근무를 마치면 이 맛부터 생각나요.','오늘은 아버지 가게를 돕기 전에 들렀어요.','비 맞은 상자를 옮기고 나니 한 잔이 간절했어요.','야간조 들어가기 전에 여기서 잠깐 쉴게요.','창고에서 밤을 보내고 나니 햇살이 반갑네요.'],
 ['오늘 첫 촬영에 늦지 않겠어요.','사진을 고르는 동안 곁에 둘 한 잔이에요.','빗방울 맺힌 창이 참 예쁘네요. 고마워요.','오늘 사진을 정리하면서 마실게요.','해 뜨는 장면을 찍고 들르는 길이에요.'],
 ['출근길에 기다릴 시간을 아껴 주셨네요.','점심 회의 전에 잠시 숨을 돌릴게요.','우산까지 들고 바빴는데 챙겨 주셔서 고마워요.','퇴근길에도 문을 열어 주셔서 반가워요.','사무실에 들어가기 전에 잘 마실게요.'],
 ['강변을 달리고 나니 목이 말랐어요.','자전거는 세워 두고 여기서 잠깐 쉴게요.','비가 그치면 다시 출발할게요.','길이 어두워졌네요. 천천히 돌아갈게요.','이 시간엔 강변이 한산해요. 잘 마실게요.']
]
function thanks(day,guest,index,seed){
  if((day+index+seed)%3!==0)return gratitude[guest][day%5]
  return ['출발 준비를 마치고 마실게요.','오늘 들어온 꽃을 고르며 마실게요.','다음 교대 전에 또 들를게요.','사진관 동료에게도 소개할게요.','부탁을 기억해 주셔서 고마워요.','헬멧은 잠시 벗고 쉬어 갈게요.'][guest]
}

export const incidents=[
  ['뒤섞인 날짜표','마감 수첩','냉장·밀봉 확인 완료. 먼저 쓸 팩을 앞으로 당기거나 눌러요.','기한이 가까운 팩 놓기','두 팩의 기한을 비교해 오늘까지인 우유를 앞으로 옮겼어요. 다음 조에도 알려 둬야지.','case1'],
  ['기계 소리에 묻힌 말','손님','“아까 옆에 있던 작은 잔 말고… 저쪽에 있는 거요.” 기계 소리 때문에 잘 들리지 않아요.','컵을 나란히 보여 드리기','“맞아요. 이 잔에 주세요.” 손님이 평소 크기의 컵을 가리켰다.','case2'],
  ['손끝으로 고른 한 잔','손님','“글씨 말고 그림으로 볼 수 있을까요?”','그림 메뉴판 펼치기','그림과 이름을 같이 놓으니 원하는 음료를 가리키기 쉬워졌다.','case3'],
  ['회의 시작 전','손님','“여러 잔을 가져갈 건데 시간이 좀 걸리죠?” 뒤에도 한 잔을 주문한 손님이 계신다.','예상 순서 안내하기','단체 주문과 한 잔 손님께 순서를 안내했다. 순서를 바꾸려면 먼저 양해를 구해야지.','case4'],
  ['시럽은 어느 잔에?','손님','“두 잔을 선물할 거예요. 첫 잔에만 바닐라 시럽을, 둘째 잔엔 귀리 음료를 넣어 주세요.”','두 잔에 각각 표시','시럽을 넣을 잔과 시럽 없이 귀리 음료로 바꿀 잔을 따로 표시했다.','case5'],
  ['뚜껑 한쪽이 들렸어요','서윤','포장용 컵을 꺼내다 찌그러진 뚜껑을 발견했다.','새 뚜껑으로 교체','컵에 맞는 새 뚜껑을 골랐다. 손님이 안정적으로 받아 드는지까지 살피자.','case6'],
  ['젖은 통로','손님','“괜찮아요? 천천히 해도 돼요. 제가 기다릴게요.”','통로를 비우고 닦기','남은 물기를 닦고 마른 바닥을 확인했어요. 표지와 도구를 치운 뒤 손을 씻고 손님을 맞아요.','case7'],
  ['크림 위의 아침','손님','“혹시 라테 위에 하트도 그려 주시나요?”','하트 무늬 준비','라테 위에 작은 하트를 그리기로 했다. 커피가 식기 전에 건네야지.','case8'],
  ['먼저 확인할게요','앞 손님','“초코우유를 마시고 싶은데 우유 알레르기가 있어요. 귀리로 바꾸면 괜찮을까요?”','원재료·공용 도구 확인','도구를 함께 써서 혼입 가능성을 배제할 수 없었다. 이 잔은 만들지 않고 책임자에게 연결했다. 이제 다음 손님 차례다.','allergy']
]
export const film=[
 ['한서윤','첫차가 다니는 시간엔 누가 이 거리를 깨울까. 스물두 살, 내가 찍고 싶은 첫 사진이 생겼다.'],
 ['서윤','이번에도 셔터가 안 눌린다. 수리비는 9만 원. 카메라를 고치려면 내가 먼저 이 거리로 나가야겠다.'],
 ['서윤','첫차 정류장 앞 카페에서 다섯 번 일하기로 했다. 앞치마를 매니 손끝이 조금 떨린다.'],
 ['사진관 사장님','셔터 소리 들어 볼래요? 잘 고쳤어요. 자, 첫 장은 뭘 찍으러 가나요?'],
 ['서윤','기사님, 잠깐만요. 첫날 제게 “천천히 해도 된다”고 하셨잖아요. 오늘 그 손과 얼굴을 찍어도 될까요?'],
 ['꽃집 사장님','기사님 웃는 거 봐요! 첫 사진 축하해요, 서윤 씨. 아, 정류장 옆 식당에서 점심 일손을 구하던데 한번 가 볼래요?']
]
const order=(guest,menu,cold,toGo,oat,event,reply,quote='')=>({guest,menu,cold:!!cold,toGo:!!toGo,oat:!!oat,event,reply,quote})
const shifts=[
 [order(0,0,0,1,0,0,'고마워요. 첫차보다 먼저 문을 열어 주니 든든하네요.','따뜻한 아메리카노 한 잔 포장해 주세요. 첫차 출발 전이라서요.'),
  order(0,4,0,1,0,6,'뜨거운 커피 못 마시는 동료가 좋아하겠네. 내일 또 봐요.','동료 줄 따뜻한 초코우유도 한 잔 포장할게요.')],
 [order(1,5,1,0,0,2,'딸기 색이 꼭 오늘 들어온 라넌큘러스 같아요.','매장에서 마실 아이스 딸기라테 한 잔이요. 우유는 그대로요.'),
  order(2,1,0,0,0,1,'아버지랑 마지막 야간 근무를 마치고도 여기서 라테를 마셨어요.','따뜻한 카페라테, 아까 고른 보통 잔으로요. 일반 우유로 매장에서 마실게요.')],
 [{...order(4,2,1,1,0,4,'이 잔에는 시럽 표시가 있네요. 선물할 때 헷갈리지 않겠어요.','첫 잔은 아이스 바닐라라테로 포장해 주세요. 기본 우유요.'),pairIndex:0,syrup:0},
  {...order(4,1,1,1,1,3,'귀리로 바꾼 건 이쪽이죠? 회의에 늦지 않겠어요.','두 번째는 아이스 카페라테로 포장할게요. 시럽 없이 귀리 음료로 바꿔 주세요.'),pairIndex:1,syrup:0},
  order(3,3,0,0,0,-1,'고장 난 카메라를 가져와 봐요. 셔터부터 살펴볼게요.','따뜻한 카페모카 한 잔이요. 우유 그대로, 여기서 마실게요.')],
 [order(5,0,1,1,0,5,'뚜껑까지 확인해 줘서 고마워요. 비가 그치면 출발할게요.','아이스 아메리카노 한 잔, 가지고 갈게요.'),
  order(1,4,0,0,1,8,'따뜻한 잔을 감싸고 있으니 손이 녹네요.','귀리 음료 맛을 좋아해요. 따뜻한 초코우유를 귀리로 바꿔서 매장에서 마실게요.')],
 [order(2,1,0,0,0,7,'아버지께 보여 드리려고 하트를 사진으로 남겼어요.','따뜻한 카페라테를 기본 우유로 부탁해요. 여기 앉아 있을게요.'),
  order(1,2,0,1,1,-1,'내일 첫 꽃이 오면 먼저 보여 드릴게요.','따뜻한 바닐라라테 한 잔을 귀리 음료로 바꿔서 포장해 주세요.'),
  order(0,0,0,1,0,-1,'오늘은 내가 마지막 손님이네요. 내일도 이 시간에 정류장에서 만나요.','첫날하고 같은 따뜻한 아메리카노 한 잔, 포장 부탁해요.')]
]
export const repair=90000
export const salary=18000
export const money=n=>n.toLocaleString('ko-KR')+'원'
export const ordersInDay=d=>shifts[d].length
// 구판 자유 근무도 시드로 주문을 다시 만든다. 메뉴·옵션·다음 잔의 난수 순서를 유지하고
// 새 근무에서만 실제로 나갈 컵과 레시피에 맞는 사건을 추린다.
export function orders(day,free,seed,variant=2,legacy=false){
  if(!free)return shifts[day]
  if(variant===3){
    // 새 자유 근무는 기존 무작위 주문에 두 잔을 잇는다. 두 잔 묶음을 중간에서 자르지 않는다.
    const start=orders(day,true,seed,2,legacy)
    const next=orders(day,true,(seed^0xbad51f)>>>0,2,legacy)
    const at=next[1].pairIndex===0?1:0
    return start.concat(next.slice(at,at+2))
  }
  let state=seed
  const roll=max=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*max)}
  const count=3+roll(2)
  let first=-1
  const list=Array.from({length:count},(_,index)=>{
    const item=roll(6),cold=item===5||roll(2),guest=roll(6)
    const toGo=roll(2),oat=item!==0&&roll(3)===0
    const pool=[-1,-1,0,1,2]
    if(variant===1||first<0&&index+1<count)pool.push(3)
    if(toGo||variant===1)pool.push(5)
    pool.push(6,8)
    if(item===1&&!cold&&(!oat||variant===1))pool.push(7)
    const draw=pool[roll(pool.length)]
    // 난수 소비량과 금액은 그대로 두고, 새 근무에서 초코 소스를 쓰는 주문과만 상담을 연결한다.
    const event=!legacy&&draw===8&&item!==3&&item!==4?2:draw
    if(variant===2&&event===3)first=index
    return order(guest,item,cold,toGo,oat,event,thanks(day,guest,index,seed))
  })
  // 직업 노트 사례 4·5를 연결한다. 두 주문을 구별하되 근무당 잔 수는 늘리지 않는다.
  if(first>=0){
    const {guest,cold}=list[first],syrup=roll(2)
    for(const pairIndex of [0,1]){
      const sweet=pairIndex===syrup
      const quote=(pairIndex?'둘째 잔은 ':'첫 잔은 ')+(cold?'아이스 ':'따뜻한 ')+
        (sweet?'바닐라라테로 포장해 주세요. 기본 우유로요.':'카페라테로 포장해 주세요. 시럽 없이 귀리 음료로 바꿔 주세요.')
      const reply=pairIndex?'표시가 다르니까 누구 잔인지 알겠네요. 두 잔 모두 고맙습니다.':'첫 잔 받았어요. 다음 잔도 표시를 부탁해요.'
      list[first+pairIndex]={...order(guest,sweet?2:1,cold,true,!sweet,pairIndex?3:4,reply,quote),pairIndex,syrup}
    }
  }
  return list
}
// 기본 모드에서는 101번 첫 추출만 짚는다. 매 단계 안내는 사용자가 켤 수 있다.
export const guidedBrew=(p,j)=>p.assist||(!j?.free&&j?.day===0&&j.index===0&&j.step===0)
export const title=r=>menu[r.menu][0]
export const milkName=r=>r.menu===0?'':r.oat?'귀리 음료':'우유'
export const price=r=>menu[r.menu][1]+(r.oat?500:0)
export const specs=r=>[r.size==='small'?'작은 잔':r.size==='regular'||r.event===1?'보통 잔':'',r.cold===null?'온도 선택':r.cold?'아이스':'따뜻하게',milkName(r),r.toGo===null?'컵 선택':r.toGo?'포장':'매장'].filter(Boolean).join(' · ')
export const quote=r=>r.quote||((r.cold?'아이스 ':'따뜻한 ')+title(r)+(r.event===1?' 보통 잔으로 ':' 한 잔 ')+(r.toGo?'포장해 주세요.':'매장에서 마실게요.')+(r.menu===0?'':r.oat?' 귀리 음료로 바꿔 주세요.':' 기본 우유로 해 주세요.'))
export function stepsOf(r){
  const recipe=[]
  if(r.menu===2)recipe.push('vanilla')
  if(r.menu===3||r.menu===4)recipe.push('choco')
  if(r.menu===5)recipe.push('berry')
  if(r.menu<4)recipe.push('shot')
  recipe.push(r.cold?'ice':'heat')
  recipe.push(r.menu===0?'water':r.oat?'oat':'milk')
  if(!r.cold&&r.menu!==0&&!r.oat&&r.menu<4)recipe.push('foam')
  recipe.push(r.toGo?'lid':'finish')
  return recipe
}
// 직업 노트 사례 4의 한 잔 손님 입장에서 대기 순서를 확인한다.
// 예전 매장용 주문의 사례 6은 다음 포장용 뚜껑을 정리하는 상황으로 이어 간다.
export function eventSpeech(j,o){
  if(o.event===4&&j.free)return '“회의에 가져갈 두 잔이에요. '+(o.syrup?'둘째':'첫')+' 잔에만 바닐라 시럽을, 다른 잔엔 귀리 음료를 넣어 주세요.”'
  if(o.event===3&&o.pairIndex===1)return '“첫 잔은 받았어요. 나머지 한 잔은 얼마나 걸릴까요?” 뒤에서 한 잔 손님도 기다리고 있어요.'
  if(j.free&&o.event===3)return '“앞에 단체 주문이 있네요. 제 한 잔은 얼마나 기다려야 할까요?”'
  if(o.event===5&&!o.toGo)return '매장 손님을 맞기 전, 다음 포장용 뚜껑을 정리하다 찌그러진 것을 발견했다.'
  return incidents[o.event][2]
}
// 우유 알레르기 문의는 주문표에 없는 앞 손님의 독립된 상담이다.
// 같은 주문표를 공유하지 않는 별도 성인 인물이다.
export const counterGuest=(o,event)=>event&&o.event===8?6:o.guest
export const tickets=j=>orders(j.day,j.free,j.seed,j.variant??1,j.legacyCases)
export const current=j=>tickets(j)[j.index]
export const numberOf=j=>101+(j.day%80)*10+j.index
export function newDay(day=0,free=false,seed=Math.floor(Math.random()*4294967296),variant=2){
  return {day,free,seed,...(free&&variant>=2?{variant}:{}),barVersion:6,issues:[],noteCursor:0,noteRetries:0,labelsMoved:false,matchError:'',floorChecked:false,floorWrong:-1,floorAttempts:0,wrongCup:'',cupMistakes:0,legacyCases:false,size:'',attempts:0,noteWrong:-1,caseReady:false,caseErrors:0,failedChoice:-1,
    waitMs:0,warned:false,noClock:false,timed:0,late:0,notices:0,minutes:0,plan:0,trust:0,
    index:0,phase:!free&&day===0?'film':'prep',beat:0,menu:-1,cold:false,toGo:false,oat:false,step:0,misses:0,clean:0,perfect:0,skill:0,correct:true,review:'',reviewIndex:-1,reviewStep:-1,noteRetry:false,completed:0,earned:0,events:[],answered:false,checks:0}
}
// 새 첫날에만 서윤이 수첩과 주걱을 챙긴다. 종전 점검 기록의 비트와 구분한다.
export function openShift(j){
  if(j.phase!=='film')return false
  j.phase='prep'
  if(!j.free&&j.day===0){j.quickPrep=true;j.clean=5}
  return true
}
export function manualOpening(j){
  if(j.phase!=='prep'||!j.quickPrep)return false
  delete j.quickPrep
  j.clean=0
  return true
}
export function prepareItem(j,id){
  if(j.phase!=='prep'||![0,1,2].includes(id)||j.clean&(1<<id))return false
  j.clean|=1<<id
  if(j.quickPrep&&j.clean===7)beginOrder(j)
  return true
}
export function beginOrder(j){
  delete j.quickPrep
  j.phase=current(j).event>=0?'event':'order'
  // 따뜻한 잔과 매장 이용도 직접 선택한다. 아직 듣지 않은 항목은 비워 둔다.
  j.menu=-1;j.cold=j.toGo=null;j.oat=j.answered=false
  j.step=0;j.correct=true;j.clean=0;j.checks=0
  j.size=j.wrongCup='';j.cupMistakes=0;j.minutes=j.plan=j.attempts=0
  j.labelsMoved=j.floorChecked=false;j.floorWrong=-1;j.floorAttempts=0;j.matchError=''
  j.caseReady=false;j.failedChoice=-1;j.waitMs=0;j.warned=j.noClock=false
}
const orderFields={menu:'메뉴 이름을',cold:'온도를',oat:'우유 종류를',toGo:'매장과 포장 중 어디에 해당하는지'}
const reviewIds=[...Object.keys(orderFields),'recipe','number','case','size','cup','floor','marking']
const allowedDetail=value=>Object.hasOwn(supplies,value)||['early','replace','discard','label','cup','first','number1','number3'].includes(value)?value:''
export function mark(j,kind,detail=''){
  if(!reviewIds.includes(kind))return
  j.correct=false;j.misses++;j.review=kind
  j.reviewIndex=j.index;j.reviewStep=kind==='recipe'?j.step:-1
  const same=j.issues.find(e=>e.index===j.index&&e.kind===kind&&e.step===j.reviewStep)
  if(same){
    same.count++
    if(kind==='number'&&detail)same.detail=allowedDetail(detail)
    return
  }
  j.issues.push({index:j.index,kind,step:j.reviewStep,count:1,detail:allowedDetail(detail)})
}
// 한 잔에서 고친 항목은 덮어쓰지 않는다. 안전, 재료·인계, 용기와 순서 순으로 짚는다.
export function reviewItems(j,index=-1){
  const list=tickets(j)
  const priorities={floor:120,marking:107,number:103,oat:102,toGo:93,recipe:88,cup:86,cold:81,size:80,menu:75}
  const rank=e=>e.kind==='case'?[76,73,74,80,108,116,123,69,130][list[e.index]?.event]||60:priorities[e.kind]||0
  return j.issues.filter(e=>index===-1||e.index===index).sort((a,b)=>rank(b)-rank(a)||b.count-a.count||a.index-b.index)
}
export const noteTotal=j=>Math.min(2,Math.max(1,j.issues.length))
function recipeReason(order,steps,issue){
  const wrong=issue.detail,next=stepName(order,steps[issue.step])
  if(!next)return '주문표와 제조 순서를 다시 확인했어요.'
  if(!supplies[wrong])return next+' 단계를 확인했어요.'
  if(order.menu===0&&(wrong==='milk'||wrong==='oat'))return '아메리카노는 물로 완성해요. '+stepName(order,wrong)+' 대신 '+next+' 순서로 돌아왔어요.'
  if(order.oat&&wrong==='milk')return '귀리 음료로 바꾼 주문이에요. 우유를 멈추고 '+next+' 순서로 돌아왔어요.'
  if(order.menu!==0&&wrong==='water')return '물을 더하면 맛이 옅어져요. '+next+' 단계를 지켰어요.'
  const why=ingredientFeedback(order,issue.step,wrong,false).split('.')[0]
  return why+'. '+next+' 단계를 확인했어요.'
}
// 첫날에는 종이 전표에 해당하는 번호 버튼을 선택한다. 구판에 남지 않은 선택은 추측하지 않는다.
export function pickedNumber(j,issue){
  if(!issue||issue.kind!=='number'||compareCups(j))return null
  const delta=issue.detail==='number1'?1:issue.detail==='number3'?3:0
  return delta?numberOf(j)-j.index+issue.index+delta:null
}
export function lesson(j,e){
  const o=tickets(j)[e.index],n=numberOf(j)-j.index+e.index
  const recipe=stepsOf(o),picked=pickedNumber(j,e)
  const details={
    menu:['메뉴',title(o)+'로 정정해 다른 음료를 만들지 않았어요.'],
    toGo:['용기',o.toGo?'포장으로 정정하고 이동 중 흘리지 않게 뚜껑을 챙겼어요.':'매장용으로 정정해 씻어 쓰는 잔에 담았어요.'],
    cold:['온도',o.cold?'아이스 주문이라 얼음을 준비했어요.':'따뜻한 주문이라 '+heatName(o)+' 단계를 확인했어요.'],
    oat:['재료',o.menu===0?'아메리카노에는 물을 넣었어요.':milkName(o)+' 요청을 다시 확인했어요.'],
    recipe:['제조 순서',e.kind==='recipe'?recipeReason(o,recipe,e):''],
    number:['번호표',compareCups(j)?'두 잔의 번호표를 바꿔 붙이고 '+n+'번 주문과 재료 표시를 다시 맞췄어요.':
      (picked?picked+'번을 골랐다가 ':'다른 번호를 골랐다가 ')+'전표의 '+n+'번을 다시 보고 바로잡았어요.'],
    marking:['잔 표시','번호만 읽지 않고 잔의 재료 표시를 다시 확인해 바뀐 잔을 막았어요.'],
    cup:['잔 선택',vesselNames[cupFor(o)]+'으로 교체해 '+(o.toGo?'이동 중 새는 것을 막았어요.':'불필요한 포장 컵을 줄였어요.')],
    size:['잔 크기','손님이 직접 가리킨 보통 잔을 사용했어요.'],
    floor:['통로 재확인','가장자리 물기까지 확인하고 통로를 다시 열었어요.']
  }
  const cases=[
    ['우유 기한',e.detail==='replace'?'두 팩을 버리기 전에 기한을 대조해 쓸 수 있는 재료를 지켰어요.':'먼저 쓸 팩을 앞에 둬서 기한을 놓치지 않게 했어요.'],
    ['크기 확인','두 컵을 나란히 두자 손님이 원하는 크기를 짚었어요.'],
    ['그림 메뉴','그림을 보고 손님이 직접 음료를 골랐어요.'],
    ['대기 순서','순서를 바꾸기 전에 먼저 기다린 손님의 양해를 구했어요.'],
    ['두 잔 구분','시럽과 귀리 변경을 각 잔에 따로 표시했어요.'],
    ['뚜껑 교체','들뜬 뚜껑을 바꿔 쏟을 위험을 줄였어요.'],
    ['통로 안전','다른 손님을 우회시키고 젖은 바닥부터 정리했어요.'],
    ['하트 요청','시럽을 바꾸지 않고 거품에 무늬를 그렸어요.'],
    ['알레르기','소스와 공용 피처를 확인하고 앞 손님의 주문은 보류했어요.']
  ]
  const [subject,reason]=(e.kind==='case'?cases[o.event]:details[e.kind])||['다시 확인','주문 내용을 다시 확인했어요.']
  return {number:n,subject,reason,guest:e.kind==='case'&&o.event===8?guests[6]:guests[o.guest]}
}
export const vesselNames={mug:'머그잔',glass:'유리잔',paper:'종이컵',cold:'아이스 포장 컵'}
export const cupFor=o=>o.toGo?(o.cold?'cold':'paper'):(o.cold?'glass':'mug')
export function shelf(j){
  const names=Object.keys(vesselNames)
  const first=(j.seed+j.day+j.index)%names.length
  return names.slice(first).concat(names.slice(0,first))
}
export function checkCup(j){
  if(j.free)return j.index===0||j.index===2+(j.day%3)
  return j.day>0&&j.index===(j.day<3?0:1)
}
export function chooseCup(j,kind){
  if(j.phase!=='cup'||!Object.hasOwn(vesselNames,kind))return false
  if(kind!==cupFor(current(j))){
    const bit=1<<Object.keys(vesselNames).indexOf(kind)
    if(!(j.cupMistakes&bit)){mark(j,'cup');j.cupMistakes|=bit}
    j.wrongCup=kind
    return false
  }
  j.wrongCup='';j.phase='brew'
  return true
}
export function cupReason(j){
  const o=current(j),chosen=j.wrongCup
  if(!chosen)return '머무는 곳과 온도를 보고 컵을 골라요.'
  const disposable=['paper','cold'].includes(chosen)
  if(!o.toGo&&disposable)return '이 손님은 매장에 계세요. 씻어서 다시 쓰는 잔을 살펴요.'
  if(o.toGo&&!disposable)return '밖으로 가져갈 잔이에요. 맞는 뚜껑이 있는 컵을 찾아요.'
  return o.cold?'아이스 주문이에요. 이 매장에서 얼음을 담을 때 쓰는 잔을 찾아요.':'따뜻한 주문이에요. 이 매장에서 따뜻한 음료를 담는 잔을 찾아요.'
}

export function confirmOrder(j){
  if(j.phase!=='order')return ''
  const o=current(j)
  if(j.menu<0)return '메뉴판에서 먼저 음료를 골라요.'
  if(j.cold===null)return '손님이 주문한 온도를 고르세요.'
  if(j.toGo===null)return '매장에서 마실지 포장할지 확인하고 컵을 골라요.'
  const error=Object.keys(orderFields).find(k=>j[k]!==o[k])
  if(error){mark(j,error);return orderFields[error]+' 다시 확인해요.'}
  if(o.event===1&&j.size!=='regular'){
    mark(j,'size')
    return '손님이 가리킨 컵 크기를 다시 확인해요.'
  }
  j.phase=checkCup(j)?'cup':'brew'
  return ''
}
export function ingredientFeedback(o,step,key,guided){
  const recipe=stepsOf(o),target=recipe[step]
  if(recipe.slice(0,step).includes(key))return stepName(o,key)+' 단계는 이미 마쳤어요. 만든 잔을 봐요.'
  if(key==='milk'&&o.menu===0)return '아메리카노에는 우유가 들어가지 않아요. 붓기 전에 멈췄어요.'
  if(key==='oat'&&o.menu===0)return '귀리는 우유 대신 써요. 이 잔에는 물을 넣어요.'
  if(key==='milk'&&o.oat)return '귀리로 바꾼 주문이에요. 우유를 붓기 전에 멈췄어요.'
  if(key==='oat'&&!o.oat)return '우유 주문이에요. 바꾸기 전에 손님께 확인해요.'
  if(key==='shot'&&o.menu>=4)return title(o)+'에는 에스프레소를 넣지 않아요. 추출을 멈췄어요.'
  if(key==='heat'&&o.cold)return '아이스 주문이에요. 뜨거운 피처는 내려놓아요.'
  if(key==='ice'&&!o.cold)return '따뜻한 음료를 주문했어요. 얼음을 넣기 전에 멈췄어요.'
  if(key==='water'&&o.menu!==0)return '물을 더하면 맛이 옅어져요. 주문표를 다시 봐요.'
  if(key==='lid'||key==='finish')return '아직 빠진 단계가 있어요. 마무리 전에 살펴요.'
  if(!recipe.includes(key)&&supplies[key])return stepName(o,key)+' 재료는 쓰지 않아요. 메뉴를 다시 봐요.'
  if(target==='heat')return '따뜻한 주문이에요. 붓기 전에 온도를 확인해요.'
  if(guided)return '지금은 '+stepName(o,target)+' 차례예요.'
  if(['berry','vanilla','choco'].includes(target))return '맛이 잘 섞이게 바닥에 먼저 담을 재료가 있어요.'
  if(target==='ice')return '아이스 주문이에요. 잔을 먼저 차갑게 준비해요.'
  return '아직 넣지 않았어요. 주문표나 순서 보기를 확인해요.'
}
export function add(j,key){
  if(j.phase!=='brew')return false
  const list=stepsOf(current(j))
  if(key!==list[j.step]){mark(j,'recipe',key);return false}
  if(++j.step===list.length)j.phase='serve'
  return true
}
// 시간을 재는 구간은 주문을 확정한 뒤의 제조와 인계뿐이다.
// 안전 확인·청소·열린 도움말은 시계 밖이다. 속도는 근무비에 들어가지 않는다.
export const peak=j=>(j.free||j.day>=2)&&!j.noClock
export const deadline=j=>(9+stepsOf(current(j)).length*3)*1000
export function spendTime(j,ms){
  if(!j||!['brew','serve'].includes(j.phase)||!peak(j)||!Number.isFinite(ms)||ms<=0)return
  j.waitMs=Math.min(3599999,j.waitMs+Math.round(ms))
}
export const workload=j=>Math.max(1,stepsOf(current(j)).length-j.step)
export const estimate=j=>Math.ceil(workload(j)/2)
export function tellWait(j,minutes,plan=estimate(j)){
  if(!peak(j)||!['brew','serve'].includes(j.phase)||j.warned||j.waitMs>=deadline(j))return false
  if(![1,2,3].includes(minutes)||![1,2,3].includes(plan))return false
  j.warned=true;j.minutes=minutes;j.plan=plan
  spendTime(j,2000)
  return true
}
// 손님에게 말한 매장 예상치(분)와 조작 목표(초)를 별도로 보존한다.
export function serviceResult(j){
  const enabled=peak(j)
  const target=deadline(j),late=enabled&&j.waitMs>=target
  const diff=enabled&&j.warned?j.minutes-j.plan:0
  const trust=!enabled?0:late?Number(j.warned&&diff===0):diff?1:2
  return {enabled,late,diff,trust,actual:Math.ceil(j.waitMs/1000),target:target/1000}
}
export const trustOf=j=>serviceResult(j).trust
export function heatName(o){
  return o.menu===0?'온수 준비':o.oat?'귀리 데우기':'우유 데우기'
}
export const stepName=(o,k)=>k==='heat'&&!o.cold?heatName(o):supplies[k]
// 직원이 먼저 잔 종류에 맞춰 알리고 손님의 반응이 뒤따른다.
export function handoffLine(j,o){
  const call=numberOf(j)+'번, '
  if(!o.cold)return call+'뜨거우니 '+(o.toGo?'홀더':'손잡이')+'를 잡아 주세요.'
  if(o.oat)return call+'귀리 음료로 바꾼 잔이에요.'
  if(o.pairIndex!==undefined)return call+'시럽 표시가 있는 잔이에요.'
  return call+(o.toGo?'뚜껑을 닫았어요. 컵을 잡아 주세요.':'차가운 유리잔이라 받침째 드릴게요.')
}
export function response(j,o){
  const {enabled,late,diff}=serviceResult(j)
  if(!enabled)return o.reply
  if(late){
    if(diff>0)return '생각보다 오래 기다렸어요. 다음엔 남은 일도 함께 알려 주세요.'
    if(diff<0)return j.minutes+'분이면 된다셔서 기다렸는데 더 늦어졌네요. 중간에 알려 주셨으면 좋겠어요.'
    if(j.warned)return '조금 늦었지만 미리 말씀해 주셔서 다음 일정을 정할 수 있었어요.'
    return '생각보다 오래 걸렸네요. 다음엔 대략 몇 분 더 걸리는지 알려 주세요.'
  }
  if(diff<0)return '안내한 '+j.minutes+'분보다 손이 많이 가는 잔이었네요. 다음에는 여유 있게 알려 주세요.'
  if(diff>0)return '안내하신 '+j.minutes+'분보다 빨랐네요. 오래 걸리는 줄 알고 돌아가려 했어요.'
  if(j.warned)return '예상 시간을 알려 주셔서 마음이 놓였어요.'
  return o.reply
}
export const compareCups=j=>j.free||j.day>0
// 다른 한 잔은 같은 시간에 동료가 맡은 비교용 견본이다. 판매·급여에는 손님 잔만 반영한다.
export function pickup(j){
  const o=current(j),number=numberOf(j),pair=o.pairIndex!==undefined
  const other=pair?number+(o.pairIndex?-1:1):number-j.index+7+(j.index%2)
  const marks=pair?['시럽','귀리']:o.menu===0?['기본','시럽']:o.menu===2?['시럽·우유','시럽·귀리']:['우유','귀리']
  const requested=Number(o.oat)
  const target=((j.seed>>>((j.index*5)%30))+j.day+j.index)%2
  const crossed=(!j.free&&!j.index||((j.seed>>>8)+j.index+j.day)%3===1)!==j.labelsMoved
  const cards=[0,1].map(i=>({
    mark:marks[i===target?requested:1-requested],
    number:(i===target)!==crossed?number:other,
    side:i?'right':'left'
  }))
  return {cards,number,mark:marks[requested],crossed,target}
}
export function swapLabels(j){
  if(j.phase!=='serve'||!compareCups(j))return false
  j.labelsMoved=!j.labelsMoved
  j.matchError=''
  return true
}
export function pickupProblem(j){
  if(j.matchError==='marking')return '그 잔의 재료 표시가 달라요. 번호표가 바뀌었을 수도 있어요.'
  if(j.matchError==='number')return '재료는 맞지만 이 번호표는 다른 잔의 것이에요. 두 표를 다시 대조해요.'
  return ''
}

export function wrongPickup(j,number){
  return number+'번 손님과 잔이 바뀔 수 있어요. 전표는 '+numberOf(j)+'번이에요.'
}
export function serve(j,id){
  if(j.phase!=='serve')return false
  if(compareCups(j)){
    const pair=pickup(j),card=pair.cards.find(c=>c.side===id)
    if(!card)return false
    j.matchError=card.mark!==pair.mark?'marking':card.number!==pair.number?'number':''
    if(j.matchError){mark(j,j.matchError);return false}
  }else if(id!==numberOf(j)){
    const delta=id-numberOf(j)
    mark(j,'number',delta===1?'number1':delta===3?'number3':'')
    return false
  }
  if(peak(j)){
    j.timed++;j.trust+=trustOf(j)
    if(j.waitMs>=deadline(j))j.late++
    if(j.warned)j.notices++
  }
  j.phase='reply';j.completed++;j.earned+=price(current(j));if(j.correct)j.perfect++
  return true
}
export function advance(j){
  if(j.phase!=='reply')return
  if(j.index+1===tickets(j).length){j.phase='clean';j.clean=0}
  else{j.index++;beginOrder(j)}
}
export const accuracyPay=j=>j.free?j.perfect*300:0
export const measurePay=j=>j.free?j.skill*50:0
export const wages=j=>salary+accuracyPay(j)+measurePay(j)
export const key='techkwon.firstcup.4'
export function fresh(){
  return {v:1,story:null,free:null,days:0,runs:0,money:0,total:0,best:0,events:[],menu:[],album:false,muted:false,slow:false,light:false,untimed:false,assist:false}
}
export function settle(p,j){
  if(j.noteCursor+1<noteTotal(j))return false
  if(j.phase!=='clean'||j.clean!==7||j.completed!==tickets(j).length)return false
  j.phase='report'
  if(j.free){p.runs++;p.money+=wages(j)}
  else p.days=Math.max(p.days,j.day+1)
  p.total+=j.completed;p.best=Math.max(p.best,j.perfect)
  for(const id of j.events)if(!p.events.includes(id))p.events.push(id)
  for(const o of tickets(j))if(!p.menu.includes(o.menu))p.menu.push(o.menu)
  return true
}

// 손님 안전과 인계를 우선으로 교대 사례를 고른다. 과거 기록에 잔 번호가 없을 때는
// 어느 잔을 틀렸다고 추정하지 않고, 실제로 처리한 사건에서 메모를 고른다.
export function handover(j,position=j.noteCursor){
  const issue=reviewItems(j)[position]
  if(issue)j={...j,review:issue.kind,reviewIndex:issue.index,reviewStep:issue.step}
  const list=tickets(j)
  const corrected=!!j.review&&j.reviewIndex>=0&&j.reviewIndex<list.length
  let index=corrected?j.reviewIndex:-1
  if(index<0){
    for(const e of [8,4,0,7,1,2,5,6,3]){
      index=list.findIndex(o=>o.event===e)
      if(index>=0)break
    }
  }
  index=Math.max(index,0)
  const o=list[index],name=guests[o.guest],no=numberOf(j)-j.index+index
  const order=no+'번 · '+name,summary=specs(o)
  const memo=(question,answer,distractor,clue,reason,subject=order)=>{
    const byIssue={floor:'시계 확인',marking:'가격만 비교',menu:menu[(o.menu+2)%menu.length][0],cold:'온도 지정 없음',oat:'두 종류 섞기',size:'큰 잔',toGo:'뚜껑과 받침 모두',number:(no+3)+'번'}
    const byCase=['새 팩을 먼저 열기','같은 말을 크게 반복','추천 음료 고르기','단체 주문만 확인','표시 안 한 잔','봉투로 한 번 감싸기','다음 조에만 기록','초코 무늬','도구만 교체해 접수']
    const steps=stepsOf(o)
    const third=corrected&&j.review==='cup'?Object.values(vesselNames).find(v=>v!==answer&&v!==distractor):
      corrected&&j.review==='recipe'?stepName(o,steps[(Math.max(0,j.reviewStep)+2)%steps.length]):
      corrected&&byIssue[j.review]||byCase[o.event]||menu[(o.menu+2)%menu.length][0]
    return {index,subject,question,answer,distractor,alternative:third,clue,reason}
  }
  if(corrected){
    const flip=(match,a,b)=>match?[a,b]:[b,a]
    const binary=(ask,choices,why)=>memo(ask,choices[0],choices[1],title(o)+' 주문을 다시 읽었어요.',why)
    switch(j.review){
      case 'floor':return memo('안내판을 치우기 전 어디까지 볼까요?','통로 가장자리','가운데 한 곳','물기가 퍼졌던 자리를 떠올려요.',
        '가장자리까지 말라야 다음 손님도 안심하고 걸을 수 있어요.','젖은 통로 · 마무리')
      case 'marking':return memo('비슷한 두 잔을 구분할 때 함께 볼 것은요?','번호와 재료 표시','잔을 놓은 순서','번호표가 잘못 놓인 적이 있어요.',
        no+'번은 재료 표시까지 확인해 손님의 원래 부탁을 지켰어요.')
      case 'cup':return memo('손님이 받은 잔은 어느 종류였나요?',vesselNames[cupFor(o)],vesselNames[cupFor({...o,toGo:!o.toGo})],summary,
        no+'번은 '+(o.toGo?'매장 밖에서 드실 잔이라 뚜껑이 맞는 컵을 골랐어요.':'매장에서 다시 씻어 쓸 수 있는 잔을 골랐어요.'))
      case 'size':return memo('손님이 골랐던 크기는요?','보통 잔','작은 잔','두 크기를 나란히 보여 드렸어요.',
        no+'번은 보통 잔으로 확인했어요. 들리지 않으면 실제 크기를 보여 드려요.')
      case 'menu':return memo('다시 확인해서 드린 음료는 어느 쪽인가요?',title(o),menu[(o.menu+1)%menu.length][0],summary,
        no+'번 메뉴를 되읽어 '+title(o)+'를 제대로 드렸네요. 다시 만들 일을 줄였어요.')
      case 'cold':return binary('이 손님이 원한 온도는요?',flip(o.cold,'아이스','따뜻하게'),
        no+'번 온도를 먼저 확인해서 맞는 컵을 꺼냈어요.')
      case 'oat':return o.menu===0?
        memo('에스프레소를 내린 뒤 무엇을 섞었나요?','물','우유','기본 주문으로 변경 요청이 없었어요.',
          '기본 아메리카노에는 우유를 넣지 않았어요. 추가 요청은 별도로 확인해요.'):
        binary('컵에 어떤 재료로 표시할까요?',flip(o.oat,'귀리 음료','기본 우유'),
        no+'번의 재료 표시 덕분에 동료도 바꾼 잔을 구분할 수 있어요.')
      case 'toGo':return binary('컵을 꺼내기 전 다시 확인한 내용은요?',flip(o.toGo,'포장 · 뚜껑','매장 · 받침'),
        no+'번은 '+(o.toGo?'포장이라 뚜껑을':'매장용이라 받침을')+' 준비했네요. 전달할 때도 도움이 돼요.')
      case 'number':{
        const paired=o.pairIndex!==undefined
        const other=paired?no+(o.pairIndex?-1:1):no+(index?-1:1)
        const label=o.syrup===o.pairIndex?'시럽':'귀리'
        return memo(title(o)+' 잔의 주문번호는요?',no+'번',other+'번',paired?label+' 표시를 붙인 잔이에요.':summary,
          paired?no+'번과 '+label+' 표시를 함께 봐서 한 손님의 두 잔을 구분했어요.':
          no+'번을 다시 대조해 다른 손님께 건네기 전에 알아챘어요.',name+' · 인계 기록')
      }
      case 'recipe':{
        const steps=stepsOf(o),k=Math.max(0,j.reviewStep)
        const nameAt=i=>stepName(o,steps[i])
        return memo(title(o)+'의 '+['첫','두 번째','세 번째','네 번째','다섯 번째','여섯 번째'][k]+' 단계는요?',nameAt(k),nameAt((k+1)%steps.length),
          k?nameAt(k-1)+' 다음 단계예요.':'빈 잔부터 준비했어요.',no+'번은 '+nameAt(k)+' 단계에서 바로잡았네요. 그 자리에서 고쳐 재료를 아꼈어요.')
      }
    }
  }
  switch(o.event){
    case 0:return memo('다음 근무자가 먼저 꺼낼 우유는요?','오늘까지인 팩','내일까지인 팩',
      '두 팩 모두 보관 상태를 확인했어요.','기한이 가까운 팩을 앞에 둬서 다음 조도 먼저 쓸 수 있어요.','재료 점검 · 우유')
    case 1:return memo('소리가 잘 안 들릴 때 어떻게 확인했나요?','실제 잔 보여 주기','평소 주문으로 추측',
      '기계 소리에 크기 이름이 묻혔어요.','잔을 보여 드리니 손님이 원하는 크기를 직접 짚을 수 있었어요.')
    case 2:return memo('글자가 불편한 손님께 도움이 된 것은요?','그림 메뉴판','메뉴 이름 반복',
      '손님이 메뉴 글씨를 읽기 어려워했어요.','그림과 이름을 함께 놓으면 다음 손님도 직접 고르기 쉬워요.')
    case 3:return memo('줄이 길 때 다음 조에 꼭 알릴 것은요?','주문 순서와 대기','나중 주문 먼저',
      '여러 잔 주문 뒤에 손님이 기다리고 있어요.','대기 순서를 알려 드려 손님도 다음 일정을 정할 수 있었어요.')
    case 4:{
      const oat=no+1-o.syrup
      return memo('귀리로 바꾼 잔은 몇 번인가요?',oat+'번',no+o.syrup+'번',
        (no+o.syrup)+'번은 시럽 표시가 있어요.',oat+'번에 귀리 표시를 남겨 두 잔을 바꿔 드리지 않았어요.',name+' · 두 잔')
    }
    case 5:return memo('포장용 뚜껑 한쪽이 들뜨면 어떻게 할까요?','맞는 새 뚜껑으로','들뜬 쪽만 누르기',
      '컵을 정리하다 찌그러진 뚜껑을 발견했어요.','새 뚜껑으로 바꿔 손님이 이동할 때 쏟을 걱정을 덜었어요.','포장 준비 · 뚜껑')
    case 6:return memo('물을 쏟았을 때 먼저 한 일은요?','통로 비우고 닦기','다음 주문 먼저',
      '물자국 옆으로 손님들이 지나가고 있었어요.','통로를 비우고 닦아 다음 손님도 지나갈 수 있었어요.','정리 · 젖은 바닥')
    case 7:return memo('손님이 부탁한 라테 무늬는요?','하트','나뭇잎',
      '라테에 특별한 무늬를 부탁받았어요.',j.free?'부탁을 잊지 않아 한 잔에 마음을 담을 수 있었어요.':'하트를 잊지 않아 민재 씨가 아버지께 보여 드릴 사진을 남겼어요.')
    case 8:return memo('앞 손님 주문을 어떻게 처리했나요?','보류 후 담당자 연결','귀리로만 바꿔 제공',
      '소스에 우유 성분이 있고 피처도 함께 써요.','확인한 내용을 남겨 다음 조도 같은 주문을 임의로 만들지 않게 됐어요.','앞 손님 · 알레르기 문의')
    default:return memo('해당 손님이 받은 음료는요?',title(o),menu[(o.menu+1)%menu.length][0],summary,
      no+'번 주문을 남겨 같은 음료를 찾는 손님을 도울 수 있어요.')
  }
}
export function leaveNote(profile,j,correct,index=1){
  if(j.phase!=='clean'||j.clean!==7||j.completed!==tickets(j).length)return false
  if(!correct){j.noteRetry=true;j.noteRetries|=1<<j.noteCursor;j.noteWrong=index===2?2:1;return false}
  if(j.noteCursor+1<noteTotal(j)){
    j.noteCursor++;j.noteWrong=-1
    return false
  }
  return settle(profile,j)
}

// 정답 외에도 서로 다른 실무 판단을 제시한다. 잘못 선택한 동작은 실행 전에 보류한다.
const choices=[
 [['우유 · 오늘까지','우유 · 내일까지','두 팩 모두 교체'],
  ['앞에 놓는 날짜를 다시 살펴요.','오늘까지인 팩이 뒤에 남으면 다음 조가 놓칠 수 있어요.','상태를 확인한 두 팩 모두 기한이 남았어요. 교체하면 쓸 수 있는 재료를 버리게 돼요.']],
 [['두 컵을 놓고 가리켜 확인','들린 크기로 먼저 준비','지난번 크기로 주문 접수'],
  ['','“그 크기가 아니에요. 잘 안 들리셨나 봐요.”','“오늘은 지난번과 다른 크기로 마실래요.”']],
 [['사진과 온도를 짚어 보기','메뉴 이름을 천천히 읽기','인기 음료를 하나 추천'],
  ['','“이름을 들어도 모습이 잘 안 떠올라요.”','“추천도 좋지만 제가 직접 골라 보고 싶어요.”']],
 [['순서와 예상 대기를 안내','한 잔 손님부터 바로 처리','단체 주문을 모두 마친 뒤 응답'],
  ['','“저도 기다렸어요. 순서를 바꾸기 전에 알려 주세요.”','“기다릴 시간이 될지 먼저 알고 싶어요.”']],
 [['첫 잔에 시럽 표시','둘째 잔에 시럽 표시','같은 표시로 두 잔 묶기'],
  ['','', '“나눠 드릴 때 어느 잔인지 알 수 없어요.”']],
 [['맞는 새 뚜껑으로 교체','기존 뚜껑을 돌려 눌러 보기','종이봉투로 감싸서 고정'],
  ['','찌그러진 테두리가 또 떠요. 지금은 포장할 수 없어요.','봉투 안에서 잔이 기울면 들뜬 틈으로 샐 수 있어요.']],
 [['우회 안내 후 안전 표지 설치','음료를 먼저 건넨 뒤 정리','다음 교대 수첩에만 남기기'],
  ['','“발밑이 젖었어요. 다른 분이 지나가고 있어요.”','다음 조가 오기 전에도 손님이 지나가요. 지금 필요한 조치는 무엇일까요?']],
 [['컵에 무늬 요청 표시','하트 모양 시럽을 미리 추가','완성한 뒤에 무늬 요청 전달'],
  ['','“단맛을 더해 달라는 뜻은 아니었어요.”','거품을 다 부은 뒤에는 부탁하신 무늬를 내기 어려워요.']],
 [['보류하고 담당자에게 연결','귀리로 변경해 일반 주문 접수','우유용 피처만 교체해 접수'],
  ['','소스의 우유 성분 때문에 접수하지 않았어요.','새 피처도 소스의 우유 성분을 없애지 못해요. 이 잔은 아직 만들지 않아요.']]
]
export function caseOptions(j){
  const o=current(j),id=o.event,[labels,reasons]=choices[id]
  const fixed=id===0||id===4
  const correct=id===0?numberOf(j)%2:id===4?o.syrup:((j.seed>>>((id*3)%29))+numberOf(j))%3
  const source=i=>fixed?i:(i-correct+3)%3
  const answers=labels.map((_,i)=>labels[source(i)])
  if(id===0&&correct)answers.splice(0,2,labels[1],labels[0])
  const missed=j.failedChoice
  let feedback=missed<0?'':reasons[source(missed)]
  if(id===0&&missed>=0&&missed<2)feedback=reasons[1]
  if(id===4&&missed>=0&&missed<2)feedback='“두 잔의 표시가 바뀌었어요. 시럽을 부탁한 잔을 다시 확인해 주세요.”'
  return {answers,correct,feedback}
}
export function decideCase(j,i){
  if(j.phase!=='event'||j.answered||j.caseReady||![0,1,2].includes(i))return false
  const e=current(j).event
  if(e===8&&j.checks!==3)return false
  if(i!==caseOptions(j).correct){
    j.failedChoice=i
    if(!(j.attempts&(1<<i))){
      j.attempts|=1<<i;j.caseErrors++
      mark(j,'case',e===0&&i===2?'replace':'')
    }
    return false
  }
  j.checks=3;j.caseReady=true;j.failedChoice=-1
  return true
}
export function confirmCase(j,i){
  if(j.phase!=='event'||j.answered)return false
  if(current(j).event!==8)return decideCase(j,i)
  if(![0,1].includes(i))return false
  j.checks|=1<<i
  return true
}
// 통로 사고와 마감 청소는 서로 다른 작업이다. 접근 통제 전에는 닦기 단계로 갈 수 없다.
export function wipeArea(j,index){
  const spill=j.phase==='event'&&current(j).event===6&&j.caseReady&&!j.answered
  if(!spill&&j.phase!=='clean'||!Number.isInteger(index)||index<0||index>2||j.clean&(1<<index))return false
  j.clean|=1<<index
  return true
}
export function floorOptions(j){
  const correct=(numberOf(j)+j.seed)%3
  const side=(j.seed+j.index)%2?'오른쪽':'왼쪽'
  const opposite=side==='왼쪽'?'오른쪽':'왼쪽'
  const labels=[side+' 끝을 닦고 건조 확인','가운데만 보고 표지 치우기',opposite+' 끝을 닦고 건조 확인']
  const reasons=['','남은 물기가 가장자리에 있을 수 있어요. 아직 표지를 치우지 않아요.','고른 쪽은 말랐어요. 표지는 그대로 두고 반대쪽을 살펴요.']
  const original=i=>(i-correct+3)%3
  return {correct,side,answers:labels.map((_,i)=>labels[original(i)]),feedback:j.floorWrong<0?'':reasons[original(j.floorWrong)]}
}
export function inspectFloor(j,i){
  if(j.phase!=='event'||current(j).event!==6||!j.caseReady||j.answered||j.clean!==7||![0,1,2].includes(i))return false
  if(i!==floorOptions(j).correct){
    if(!(j.floorAttempts&(1<<i))){j.floorAttempts|=1<<i;j.caseErrors++;mark(j,'floor')}
    j.floorWrong=i
    return false
  }
  j.floorChecked=true;j.floorWrong=-1
  finishEvent(j)
  return true
}

export function finishEvent(j){
  if(j.phase!=='event')return
  const id=current(j).event
  if(j.answered){j.phase='order';return}
  if(!j.caseReady||id===6&&(j.clean!==7||!j.floorChecked)||id===8&&j.checks!==3)return
  j.answered=true
  if(!j.events.includes(id))j.events.push(id)
}

const n=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max
const ensure=ok=>{if(!ok)throw Error('진행 기록을 읽을 수 없어요.')}
function restoreJob(raw,free){
  ensure(raw&&raw.free===free&&n(raw.day,free?99999999:4)&&n(raw.seed,4294967295))
  ensure(raw.variant===undefined||free&&[2,3].includes(raw.variant))
  ensure(raw.barVersion===undefined||[2,3,4,5,6].includes(raw.barVersion))
  const j=newDay(raw.day,free,raw.seed,raw.variant??1)
  j.legacyCases=(raw.barVersion??1)<3||raw.legacyCases===true
  const list=tickets(j)
  const phases=['film','prep','event','order','cup','brew','serve','reply','clean','report','ending']
  ensure(phases.includes(raw.phase)&&n(raw.index,list.length-1))
  const order=list[raw.index],path=stepsOf(order),phase=raw.phase
  // 이전 판에서 이미 부은 온수·우유는 다시 붓지 않도록 새 준비 단계를 건너뛴다.
  if(raw.barVersion===undefined){
    const heat=path.indexOf('heat')
    if(heat>=0&&raw.step>heat)raw={...raw,step:raw.step+1}
    if(raw.review==='recipe'&&n(raw.reviewIndex,list.length-1)){
      const previous=stepsOf(list[raw.reviewIndex]).indexOf('heat')
      if(previous>=0&&raw.reviewStep>=previous)raw={...raw,reviewStep:raw.reviewStep+1}
    }
  }
  ensure(!free||!['film','ending'].includes(phase))
  ensure(n(raw.beat,5)&&n(raw.clean,7)&&n(raw.step,path.length))
  if(phase==='film')ensure(j.day===0&&raw.beat<=2)
  if(phase==='ending')ensure(j.day===4&&raw.beat>=3)
  if(phase==='cup')ensure(raw.step===0&&checkCup({...j,index:raw.index}))
  if(phase==='brew')ensure(raw.step<path.length)
  if(phase==='serve'||phase==='reply')ensure(raw.step===path.length)
  if(phase==='event')ensure(order.event>=0)
  ensure([-1,0,1,2,3,4,5].includes(raw.menu))
  const open=phase==='order'||phase==='event'
  for(const k of ['cold','toGo'])ensure(typeof raw[k]==='boolean'||open&&raw[k]===null)
  for(const k of ['oat','correct','answered'])ensure(typeof raw[k]==='boolean')
  const done=raw.index+Number(['reply','clean','report','ending'].includes(phase))
  if(['clean','report','ending'].includes(phase))ensure(done===list.length)
  if(['film','prep'].includes(phase))ensure(raw.index===0)
  if(['cup','brew','serve','reply','clean','report','ending'].includes(phase)){
    for(const k of ['menu','cold','oat','toGo'])ensure(order[k]===raw[k])
  }
  ensure(raw.completed===done&&raw.earned===list.slice(0,done).reduce((a,r)=>a+price(r),0))
  ensure(n(raw.perfect,done)&&n(raw.skill,30)&&n(raw.misses))
  ensure(Array.isArray(raw.events)&&raw.events.every(v=>n(v,incidents.length-1)))
  if(raw.checks===undefined)raw={...raw,checks:0}
  ensure(n(raw.checks,3))
  for(const k of Object.keys(j))if(Object.hasOwn(raw,k))j[k]=raw[k]
  j.legacyCases=(raw.barVersion??1)<3||raw.legacyCases===true
  j.barVersion=6
  if(raw.quickPrep===true&&phase==='prep'&&!j.free&&j.day===0&&j.clean===5)Object.assign(j,{quickPrep:true})
  j.wrongCup=Object.hasOwn(vesselNames,raw.wrongCup)?raw.wrongCup:''
  j.cupMistakes=n(raw.cupMistakes,15)?raw.cupMistakes:0
  j.size=order.event!==1?'':(raw.barVersion??1)<3&&['brew','serve','reply','clean','report','ending'].includes(phase)?'regular':
    ['regular','small'].includes(raw.size)?raw.size:''
  j.minutes=n(raw.minutes,3)?raw.minutes:0;j.plan=n(raw.plan,3)?raw.plan:0
  j.noteWrong=[1,2].includes(raw.noteWrong)?raw.noteWrong:-1
  j.attempts=n(raw.attempts,7)?raw.attempts:0
  j.caseReady=raw.caseReady===true||raw.answered||phase==='event'&&order.event===6&&raw.clean>0
  j.failedChoice=!j.caseReady&&(raw.barVersion??1)>=3&&[0,1,2].includes(raw.failedChoice)?raw.failedChoice:-1
  j.caseErrors=n(raw.caseErrors,raw.misses)?raw.caseErrors:0
  j.waitMs=n(raw.waitMs,3599999)?raw.waitMs:0
  j.warned=raw.warned===true;j.noClock=raw.noClock===true
  j.timed=n(raw.timed,done)?raw.timed:0
  j.trust=n(raw.trust,2*j.timed)?raw.trust:0
  j.late=n(raw.late,j.timed)?raw.late:0
  j.notices=n(raw.notices,j.timed)?raw.notices:0
  j.review=reviewIds.includes(raw.review)?raw.review:''
  j.reviewIndex=j.review&&n(raw.reviewIndex,j.index)?raw.reviewIndex:-1
  j.reviewStep=j.review==='recipe'&&j.reviewIndex>=0&&n(raw.reviewStep,stepsOf(list[j.reviewIndex]).length-1)?raw.reviewStep:-1
  j.issues=[]
  let available=j.misses
  if(raw.barVersion>=5&&Array.isArray(raw.issues))for(const item of raw.issues.slice(0,108)){
    if(!item||!n(item.index,j.index)||!reviewIds.includes(item.kind)||!available)continue
    const step=item.kind==='recipe'&&n(item.step,stepsOf(list[item.index]).length-1)?item.step:-1
    const count=n(item.count,available)&&item.count?item.count:1
    j.issues.push({index:item.index,kind:item.kind,step,count,detail:allowedDetail(item.detail)})
    available-=count
  }
  if((raw.barVersion??1)<5&&j.reviewIndex>=0&&j.review&&j.misses>0){
    j.issues.push({index:j.reviewIndex,kind:j.review,step:j.reviewStep,count:1,detail:''})
  }
  j.floorChecked=raw.floorChecked===true||((raw.barVersion??1)<5&&order.event===6&&j.clean===7)
  j.floorWrong=n(raw.floorWrong,2)?raw.floorWrong:-1
  j.floorAttempts=n(raw.floorAttempts,7)?raw.floorAttempts:0
  j.labelsMoved=raw.labelsMoved===true
  j.matchError=['number','marking'].includes(raw.matchError)?raw.matchError:''
  j.noteCursor=n(raw.noteCursor,noteTotal(j)-1)?raw.noteCursor:0
  j.noteRetries=n(raw.noteRetries,3)?raw.noteRetries:raw.noteRetry?1:0
  j.noteRetry=raw.noteRetry===true
  j.events=[...new Set(raw.events)]
  // 세 자국은 사라졌는데 응답만 빠진 이전 중간 기록을 살린다.
  if(phase==='event'&&order.event===6&&j.clean===7&&!j.answered)finishEvent(j)
  return j
}
export function decode(data){
  ensure(data.v===1)
  const p=fresh(),bad=[]
  for(const f of ['days','total','best','runs','money']){
    ensure(n(data[f],f==='days'?5:undefined));p[f]=data[f]
  }
  for(const f of ['album','muted','slow','light','untimed','assist'])p[f]=data[f]===true
  for(const f of ['events','menu'])p[f]=[...new Set(Array.isArray(data[f])?data[f].filter(i=>n(i,f==='events'?incidents.length-1:menu.length-1)):[])]
  for(const f of ['story','free'])if(data[f]){
    try{p[f]=restoreJob(data[f],f==='free')}catch{bad.push(f)}
  }
  return {p,bad}
}
