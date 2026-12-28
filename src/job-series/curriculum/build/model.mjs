// 시간과 자료는 한 곳에서 조합한다. 표시·인쇄·발표 화면에서 같은 차시를 사용한다.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const base=fileURLToPath(new URL('../../',import.meta.url)),input=join(base,'curriculum/content'),out=join(base,'lessons')
const read=(stem)=>JSON.parse(readFileSync(join(input,stem+'.json'),'utf8'))
const times=read('timing'),standards=read('standards')
const levels=[
 {id:'elementary',name:'초등',ages:'초등학교 5~6학년',subject:'실과',total:40,voice:'무엇을 살피고 누구를 도왔나요?',method:'한 장면을 고르고 말이나 그림으로 표현합니다.',record:'관심이 생긴 일, 닮은 내 모습, 다음에 해 볼 일'},
 {id:'middle',name:'중등',ages:'중학교',subject:'진로와 직업',total:45,voice:'함께 일하고 싶은 사람은 어떤 행동을 했나요?',method:'짝과 다른 선택을 했다면 무엇을 보고 결정했는지 서로 묻습니다.',record:'내가 찾은 근거, 동료의 의견, 다음에 조사할 질문'},
 {id:'high',name:'고등',ages:'고등학교',subject:'진로와 직업',total:50,voice:'내가 한 일은 동료와 손님에게 어떤 영향을 줬나요?',method:'누가 도움을 받고 누가 부담을 떠안는지 따져 봅니다. 다른 의견을 들은 뒤 처음 제안을 고쳐 씁니다.',record:'처음 내린 결정, 다른 의견을 듣고 고친 점, 실천할 일'}
]
const groups=[
 {id:'minjae',name:'민재의 첫 근무',owner:'민재',range:'1~3편',first:1,last:3,theme:'물건을 건네기까지',color:'#144675',accent:'#FFBE55',base:'#122941'},
 {id:'seoyun',name:'서윤이 만난 손님들',owner:'서윤',range:'4~6편',first:4,last:6,theme:'말의 뜻을 다시 묻는 일',color:'#076457',accent:'#F5B873',base:'#083F3B'},
 {id:'jinwoo',name:'진우와 무대 뒤 사람들',owner:'진우',range:'7~9편',first:7,last:9,theme:'많은 사람이 모이는 곳',color:'#613B9D',accent:'#EEC6FF',base:'#30204D'},
 {id:'together',name:'세 사람의 버거 가게',owner:'세 사람',range:'10편',first:10,last:10,theme:'열두 번째 손님의 저녁',color:'#A22B33',accent:'#FFD25F',base:'#5F1D2A'}
]
const jobs=['편의점','배달 라이더','물류센터','카페','식당 홀','연회장','영화관','테마파크','축제 진행','버거 매장']
const titles=['입대까지 100일','배달 라이더 체험','아빠의 마지막 야간 근무','새벽 한 잔','한 상의 온도','결혼식이 시작되기 전','엔딩 크레딧이 끝나면','웃는 얼굴 안쪽','무대 뒤의 주인공','100번 주문, 열두 번째 저녁']
const stops=['첫날 우유를 채운 뒤 퇴근 정산','첫 배달을 정산하고 귀가한 뒤','첫날 도서관 편지와 근무 정산','두 잔을 건네고 청소와 교대 메모를 끝낸 뒤','첫날 네 업무를 마친 정산표','첫 토요일 자리 차림을 마친 정산표','첫 검표와 객석 점검 뒤 첫날 정산','손짓으로 대기 줄을 넘긴 뒤 첫날 정산','첫날 진행표 교체와 소품 확인 뒤 정산','맡은 역할의 첫날 정산과 인계 기록']
const objects=['물건 두 개와 영수증','주문번호와 고객의 요청','운송장과 도착지','우유 기한과 전표','테이블 번호와 손님의 말','초대장과 좌석','영화표와 입장판','동료와 정한 손짓','무전과 진행표','수령 방법과 주문번호']
const tips=['이야기 첫날을 고릅니다. 매장 연습은 다른 손님 구성이며 우표를 주지 않습니다.','이동할 때는 콜을 다루지 않습니다. 안전 판단을 서두르게 하지 마세요. 금액은 게임의 가상 설정입니다.','종이 카드로만 역할을 나눕니다. 실제 짐을 들거나 운반 기구를 조작하지 않습니다.','교실에서는 화면과 종이 자료만 씁니다. 뜨거운 물이나 식재료를 준비하지 마세요.','가방은 가상 물건으로 다룹니다. 학생의 실제 소지품을 옮기지 마세요.','사진 속 자리와 종이 배치도를 활용합니다. 식기나 무거운 쟁반을 들지 않습니다.','게임 속 표와 좌석을 사용합니다. 개인의 실제 관람 기록이나 분실 경험은 공개하지 않습니다.','시야를 가리지 않습니다. 손짓은 그림으로 대신해도 됩니다. 촬영 활동에는 실제 사진을 쓰지 않습니다.','학교의 실제 비상 방송과 섞이지 않도록 종이쪽지나 작은 목소리로 전달합니다.','기기가 세 대면 한 대에 한 역할씩 맡습니다. 한 대면 한 역할을 해 보고 나머지는 주문 쪽지로 비교합니다.']
const supplies=['종이돈과 제품 이름표','메모지와 주문번호 두 장','가벼운 종이 상자와 운송장 카드','종이컵 그림과 주문표','탁자 번호와 주문 메모','좌석을 그릴 종이와 연필','관람권 두 장을 그릴 종이','손짓을 대신할 그림 카드','구역별로 나눠 줄 쪽지 두 장','접수, 조립, 포장 역할 쪽지']
const journeys=[
 [['이야기 첫날','첫 손님과 우유 진열을 마치고 퇴근한다.'],['2~3일차','둘째 날과 셋째 날에 손님이 무엇을 부탁했는지 비교한다.'],['4~5일차','5일차의 지출 선택 뒤 일과 돈의 관계를 돌아본다.']],
 [['첫 콜','정차할 곳과 전달 요청을 확인한 뒤 정산한다.'],['포장과 약속','2~3일차에 맡은 주문의 포장과 도착 약속을 비교한다.'],['마지막 배달','4~5일차 수입과 비용을 나누고 생일 선물과 진로 선택을 돌아본다.']],
 [['첫째 밤','도서관 그림책을 싣고 편지를 읽는다.'],['둘째 밤','주문한 물건을 찾고 포장할 때 살필 곳을 짚는다.'],['셋째 밤','문제가 있는 송장을 발견했을 때의 판단을 비교한다.'],['넷째 밤','함께 들거나 안전하게 놓을 순서를 설명한다.'],['다섯째 밤','첫날과 마지막 날에 동료들이 서로 어떻게 도왔는지 비교한다.']],
 [['첫 두 잔','우유와 전표를 확인하고 첫날 마감표를 읽는다.'],['어느 잔을 건넬까','2일차에 번호와 재료 표시를 따로 확인한다.'],['연속 주문','3일차의 세 잔에서 바뀐 요청을 구분한다.'],['비 오는 날','4일차에 급해도 생략하지 않을 확인을 적는다.'],['마지막 부탁','5일차 마감과 결말에서 손님과 동료가 받은 도움을 찾는다.']],
 [['첫날의 부탁','가방을 찾은 식탁의 번호를 적고 손님 두 분의 주문을 확인한다.'],['두 가지 전달','화요일과 수요일의 매장 주문과 포장 요청을 비교한다.'],['함께 마무리하기','목요일 분할 결제와 금요일의 협업을 연결해 설명한다.']],
 [['두 번의 행사','첫째와 둘째 토요일의 준비와 일행 안내를 구분한다.'],['교대와 인계','셋째와 넷째 토요일의 동료 요청과 마지막 인계를 비교한다.']],
 [['검표와 매점','1~2일차를 마치고 표와 전표가 필요한 이유를 말한다.'],['관객이 떠난 뒤','3~4일차 객석 점검과 습득물 인계를 마치고 기록을 대조한다.']],
 [['공연과 사진','1~2일차 신호와 사진 동의가 필요한 이유를 찾는다.'],['행진과 교대','3~4일차에 멈춤과 휴식이 함께 일하는 사람을 어떻게 돕는지 말한다.']],
 [['첫 공지','1~2일차의 발표 시각과 팀 이름을 대조한다.'],['비로 미룬 공연','3~4일차의 변경 내용을 나눠 전하고 두 곳의 답을 비교한다.']],
 [['진우의 카운터','진우가 주문을 받고 결제할 때 손님이 바꿔 달라고 한 내용을 적는다.'],['서윤의 조립대','서윤이 변경표와 재료를 대조하는 순간을 찾는다.'],['민재의 수령대','민재가 건넨 세트 수를 세고 한 주문이 세 사람을 어떻게 거쳤는지 설명한다.']]
]
const extendedPlay=[
 [[12,11,10],[21,18,16],[23,20,17]],
 [[17,14,12],[29,26,23],[30,28,25]],
 [[20,17,14],[21,18,15],[23,19,16],[24,21,17],[25,22,19]],
 [[18,15,12],[19,16,14],[24,21,18],[20,17,15],[24,21,18]],
 [[14,12,10],[25,22,20],[26,24,21]],
 [[28,25,22],[29,26,23]],
 [[15,13,12],[19,16,15]],
 [[15,13,12],[18,16,15]],
 [[15,12,12],[18,16,14]],
 [[26,22,21],[30,26,24],[26,23,22]]
]
const clean=t=>t.replace(/ → /g,' 다음 ')
const no=n=>String(n).padStart(2,'0')
const agendaNames=['장면 열기','조작 익히기','게임 체험','사례 판단','짝과 나누기','진로 기록']
function makeAgenda(grade,i,minutes){
 const lead=[4,4,5][i],help=[3,3,3][i],end=[4,5,5][i],balance=grade.total-lead-help-end-minutes
 const trial=Math.ceil(balance*.54)
 const amounts=[lead,help,minutes,trial,balance-trial,end]
 const fallback=amounts[3]<3||amounts[4]<3
 if(fallback){amounts[0]=2;amounts[1]=1;amounts[5]=3;const free=grade.total-minutes-6;amounts[3]=Math.ceil(free/2);amounts[4]=Math.floor(free/2)}
 let at=0
 const rows=amounts.map((m,j)=>{const start=at;at+=m;return {label:agendaNames[j],minutes:m,start,end:at}})
 assert.equal(at,grade.total);assert(rows.every(x=>x.minutes>0))
 return rows
}
const work=jobs.map((job,k)=>{
 const n=k+1,group=groups.findIndex(g=>g.last>=n)
 const time=times[k]
 assert.equal(time.n,n);assert(!/\/Volumes\//.test(JSON.stringify(time)))
 return {n,id:no(n),job,group,game:titles[k],role:groups[group].owner,stop:stops[k],supply:supplies[k],tip:tips[k],object:objects[k],time}
})
const catalog={levels,groups,standards,work,units:{}}
for(const [i,level] of levels.entries()){
 if(!existsSync(join(input,level.id+'.json'))){if(process.argv.includes('--draft'))continue;throw Error(level.name+' 원고 없음')}
 const content=read(level.id)
 assert.equal(content.length,10)
 catalog.units[level.id]=content.map((u,k)=>{
  assert.equal(u.n,k+1);const j=work[k]
  const standard=standards[level.id].find(x=>x.code===u.code)
  assert(standard,u.code)
  const phases=j.time.stages.map(x=>({...x,minutes:x.minutes[i]}))
  const playMinutes=phases.reduce((t,x)=>t+x.minutes,0)
  const agenda=makeAgenda(level,i,playMinutes)
  const long=journeys[k].map(([title,action],l)=>{
    const play=extendedPlay[k][l][i]
    return {title,action,play,agenda:makeAgenda(level,i,play)}
  })
  const note=k===0?'첫 주 다섯 날까지의 과정입니다. 100일 전체 완주는 선택입니다.':k===9?'한 기기로 세 역할을 순환하는 과정입니다. 진행이 늦으면 먼저 역할별 첫날까지만 마치고 남은 날은 선택합니다.':'읽거나 다시 해 보는 데 시간이 더 걸리면 정산표에서 멈추세요. 다음 시간에 남은 일을 이어 갑니다.'
  const g=groups[j.group]
  return {...u,standard,phases,playMinutes,agenda,long,note,slide:3+7*(u.n-g.first)}
 })
}
mkdirSync(out,{recursive:true})
const data=JSON.stringify(catalog)
assert(!/\/Users\/|\/Volumes\/|\.omx\/|127\.0\.0\.1/.test(data))
writeFileSync(join(base,'curriculum','catalog.json'),JSON.stringify(catalog,null,2)+'\n')
writeFileSync(join(out,'course.js'),'window.JobCourse='+data+';\n')
console.log('학교급',Object.keys(catalog.units),'한 차시 수업별 게임 활동 시간',Object.entries(catalog.units).map(([k,row])=>[k,row.map(u=>u.playMinutes).join(', ')]))
