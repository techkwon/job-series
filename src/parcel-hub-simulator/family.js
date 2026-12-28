// 주문·배치 데이터와 이야기의 재생 위치를 분리해 예전 근무도 그대로 이어간다.
export const opening=[
  ['민재','소라한테 선물한 벚꽃 사진을 한 장 더 뽑았다. 우리 집 앨범을 펼치자 낡은 사진이 툭 떨어졌다.'],
  ['민재','사진 뒤에 ‘우리 야간조’라고 적혀 있네. 아빠, 근데 아빠는 왜 여기 없어?'],
  ['아빠','내가 찍었으니까. 저기 맨 끝에 손 흔드는 사람 보이지? 나한테 일 가르쳐 준 형이야.'],
  ['아빠','여기서 밤을 보낸 게 벌써 25년이네. 이제 딱 다섯 밤만 더 나가면 퇴직이야.'],
  ['민재','그날 밤, 별빛 물류센터 야간 단기 근무에 지원했다. 아빠가 매일 밤 나가서 무슨 일을 했는지, 이번엔 옆에서 보고 싶었다.']
]
export const afterFour=[
  ['민재','새벽 다섯 시 반. 앉아서 신발 끈을 풀다가 나도 모르게 손목을 감싸 쥐었다.'],
  ['아빠','많이 뻐근하지? 이건 아빠가 쓰던 거야. 오늘은 좀 쉬자. 내일도 아프면 나가기 전에 꼭 얘기하고.'],
  ['민재','이거, 내가 어릴 때부터 아빠 서랍에 있던 거네. 아빠는 이 일을 어떻게 25년이나 했어?'],
  ['아빠','힘들었지. 그래도 문 열고 들어오면 네가 운동화 끈 매다가 “아빠 왔다!” 하고 고개를 들었잖아. 그게 그렇게 좋더라.'],
  ['민재','난 아빠가 맨날 낮잠만 자는 줄 알았는데… 아빠, 내일은 나랑 같이 집에 가자.']
]
export const homeLines=[...opening,...afterFour]
export const homeBeat=[0,1,2,3,3,4,5,6,6,6]
export const starts=[
  '첫차에 그림책을 실어야 해요. 아침마다 도서관에서 낭독 모임을 여는 분이 다음 권을 기다리신대요.',
  '노란 우비 두 벌이에요. 쌍둥이 선생님이 비 오기 전에 같이 입고 나가시려면 두 벌 다 있어야 해요.',
  '저 안쪽 짐은 혼자 들지 말고 준호 씨를 불러요. 다음엔 민재 씨가 도와주면 되니까.',
  '오늘은 꽃집으로 보낼 머그컵과 곰 인형이에요. 완충재 챙기고, 손목 불편하면 꼭 말해 줘요.',
  '민재야, 오늘은 아빠 옆에서 일하자. 저 라디오가 수선집에 가야 한대. 마지막 상자는 우리 둘이 들자.'
]
export const replies=[
  '이것만 옮기면 되는 줄 알았는데, 벌써 어깨가 묵직하네. 아빠는 밤마다 이 문으로 들어왔구나.',
  '트럭이 떠나면 쉴 수 있을 줄 알았어. 그새 다음 차가 들어오네. 두 벌, 꼭 두 벌이야.',
  '처음엔 동료 부르는 게 미안했는데… 나도 누군가에게 손을 내밀 수 있겠다.',
  '이따 집에 가면 아빠한테 물어보고 싶은 게 있어. 어떻게 매일 이 일을 해 왔는지.',
  '응. 어제 푹 쉬었어. 무리하지 않을게. 수선집 사장님이 새벽마다 혼자 일하신다던데, 라디오 소리 들으면 좋아하시겠다.'
]
export const walks=[
  ['민재','아빠, 오늘은 내가 아빠 퇴근길에 같이 가 보고 싶어.'],
  ['아빠','이 골목 끝에서 빵 냄새가 나면 네가 일어날 시간이었어. 그때부턴 걸음이 저절로 빨라지더라.'],
  ['민재','오늘은 천천히 가자. 우리 둘이 같이 아침 먹을 때까지, 아직 시간 많아.']
]
export const mentors=[
  ['신입','죄송해요. 이 상자, 저 혼자서는 못 들겠어요.'],
  ['민재','왜 미안해요? 잘 불렀어요. 제가 반대편을 잡을게요. 하나, 둘.'],
  ['민재','아빠가 내게 가르쳐 준 첫 번째 일. 무거우면 부르고, 누가 부르면 곁에 서는 것.']
]
export const cuts=[
  [0,'민재','우리가 첫차에 실어 보낸 상자들이 다섯 통의 편지가 되어 돌아왔다.'],
  [4,'아빠','다들 편지 밑에 서 봐. 마지막으로 한 장 찍어 줄게.'],
  [8,'민재','아빠, 오늘은 아빠도 들어가.'],
  [11.6,'아빠','그럼 너는?'],
  [13.65,'민재','나도 같이 찍어야지.'],
  [16.45,'준호','민재 씨, 여기 자리 비워 놨어요. 하나, 둘… 셋!'],
  [19.3,'민재','아빠가 25년을 일한 곳에서, 처음으로 아빠가 있는 단체사진을 찍었다.']
]
export const endings=['아빠의 퇴근길','함께 찍은 첫 사진','새로운 야간조']
export const isLastShift=s=>!s.free&&!s.challenge&&s.index===4
export const colleague=s=>isLastShift(s)?'아빠':'준호 씨'
export const lastBox=s=>isLastShift(s)&&s.phase==='load'&&s.queue.length===1
// 공동 운반 중에는 벨트와 구동음을 모두 멈춘다. 내린 짐은 손을 떼고 나서 출발한다.
export function conveyorRunning(move){
  if(!move)return false
  if(move.kind==='scan'||move.kind==='sort')return true
  if(move.kind!=='unload'&&move.kind!=='load')return false
  const paired=move.point.box.kind==='heavy'||lastBox(move.before)
  return move.kind==='load'?!move.directDrop&&!paired&&move.f<.23:move.f>(paired?.91:.72)
}
export function familyRecord(p,saved){
  const endingsSeen=[0,1,2].filter(i=>p.letters.length===5&&Array.isArray(saved?.seen)&&saved.seen.includes(i))
  const data={seen:endingsSeen,scene:'',step:0}
  const job=p.story
  if(!job||!Number.isInteger(saved?.step)||saved.step<0)return data
  const {scene,step}=saved
  const home=scene==='home'&&((job.index===0&&job.phase==='unload'&&step<opening.length)||
    (job.index===3&&job.phase==='result'&&step>=opening.length&&step<homeLines.length))
  const last=job.index===4&&job.phase==='end'&&(
    (['decision','end','compare'].includes(scene)&&step===0)||
    (scene==='walk'&&step<walks.length)||(scene==='mentor'&&step<mentors.length&&endingsSeen.includes(1)))
  return home||last?{...data,scene,step}:data
}
