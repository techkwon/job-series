import {dice} from './dice.js'

const hiring={source:'국민대 게시 · 대학생 인형탈 모집 공고',url:'https://kmumedia.kookmin.ac.kr/kmumedia/community/activities-information.do?articleNo=5914492&mode=view'}
const student={source:'알바천국 · 대학생 인형탈 근무자 인터뷰',url:'https://www.alba.co.kr/story/albastory/Detail?bidx=28298&schParam1=&schParam2='}
const field={source:'SBS · 테마파크 인형탈 연기자 인터뷰',url:'https://news.sbs.co.kr/news/endPagePrintPopup.do?news_id=N1004893506'}

export const episode={
  id:8,edition:5,title:'웃는 얼굴 안쪽',location:'바람숲 동산',job:'테마파크 마스코트',tagline:'동료와 손짓을 맞춰 공연해요',wage:58000,
  shifts:[
    {name:'처음 쓰는 얼굴',time:'10:10',brief:'탈을 쓰기 전에 길을 익혀요. 다온 씨와 손짓도 맞춰요. 손바닥을 펴면 멈춤, 돌리면 교대, 앞을 가리키면 출발이에요.',after:'밖에서는 훤히 보이던 길이 탈을 쓰니 달라졌다. 다온 씨의 손짓이 반가웠다.'},
    {name:'반쪽 하트',time:'12:20',brief:'사진을 찍고 싶은 분과 공연만 보고 싶은 분이 함께 왔어요. 일행이 대신 서명했다면 본인에게 다시 물어요.',after:'사진 밖에서 지켜보던 손님이 박수를 쳤다. “사진을 안 찍어도 오늘 공연은 기억날 것 같아요.”'},
    {name:'행진의 맨 앞',time:'16:10',brief:'관람차 아래로 행진해요. 길이 막히면 멈추고 안내 동료를 불러요.',after:'북을 두드릴 땐 박자에 맞추고, 길을 걸을 땐 동료의 발걸음에 맞췄다.'},
    {name:'두 켤레의 신발',time:'18:30',brief:'오늘은 다온 씨도 둥글북이 되는 날. 마지막 팀이 어느 줄에서 기다리는지 함께 확인해요.',after:'손을 흔드는 인형탈 아래, 노란 줄이 달린 신발이 보였다. 저건 다온 씨의 신발이다.'}
  ],
  notes:[
    {...hiring,name:'탈을 쓰기 전',body:'실제 대학생 행사 공고에선 인형탈의 크기를 고려해 지원 조건을 적었어요. 출연과 행사 보조를 함께 맡기도 해요.',tip:'게임에서는 진우가 탈을 쓰기 전 동선을 확인하고 의상과 장식을 점검해요. 내가 맡을 일과 준비물부터 알아봐요.'},
    {...field,name:'보이는 만큼만',body:'인형탈을 쓰고 퍼레이드에 나섰던 연기자는 여러 겹의 옷과 장식의 무게, 더위를 이야기했어요.',tip:'동료의 신호와 좁은 시야는 게임 연출이에요. 잠시 멈추고 서로의 뜻을 확인하면 발밑 장애물도 함께 발견할 수 있어요.'},
    {...student,name:'몸으로 건네는 인사',body:'행사 현장에서 인형탈을 쓰고 춤을 추고 물건을 나눠 준 대학생이 있어요. 사람 앞에서 표정을 대신할 동작이 필요했어요.',tip:'둥글북의 춤과 동작 표시는 창작이에요. 손을 흔들거나 허리를 숙일 때 상대에게 어떻게 보일지 떠올려 봐요.'},
    {...student,name:'사진 앞과 뒤',body:'가게와 명소를 찾아가 인형탈을 쓰고 홍보 사진을 남긴 대학생의 경험을 바탕으로 사진 무대를 만들었어요.',tip:'게임 속 신청표는 본인의 뜻을 확인하는 연습이에요. 친구의 대답으로 대신하지 않아요. 찍기 전에 마음이 바뀌어도 사진 밖에서 함께 즐길 수 있어요.'},
    {...hiring,name:'교대를 계획하는 일',body:'어느 인형탈 행사 공고에는 근무 시간과 그 안에 포함된 휴게 시간이 따로 적혀 있었어요. 공고마다 조건이 달라요.',tip:'둥글북의 교대 신호와 대기표는 게임 속 약속이에요. 남은 팀과 다음 차례를 동료에게 알려 주면 쉬는 동안에도 줄이 이어져요.'},
    {...field,name:'웃는 얼굴도 쉬어요',body:'테마파크 공연 도중 몸에 이상을 느낀 연기자의 인터뷰가 있어요. 웃는 얼굴의 탈 안에서 일하는 사람의 상태는 밖에서 보이지 않아요.',tip:'힘들면 공연을 멈추고 도움을 청해요. 상단 ‘잠깐 쉬기’는 내 기록을 그대로 두고 쉬는 기능이에요. 실제 근무 인계는 동료에게 신호를 보내요. 무대 뒤에서 충분히 쉬어요.'}
  ]
}
const line=(shot,speaker,text,duration=3.9)=>({shot,speaker,line:text,duration})
export function film({mode,prize=0}){
  if(mode==='intro')return [
    line('arrival','김진우 · 만 22세','영화관의 은재 선배가 여름 일자리를 소개해 줬다. 이번에는 내가 무대에 선다.',4.5),
    line('costume','다온','소개할게요. 우리 동산의 드러머, 둥글북! 진우 씨도 드럼 좋아한다면서요?'),
    line('inside','진우','어? 방금까지 보이던 다온 씨 손이 어디 갔지?',3.1),
    line('greeting','다온','다시 보이죠? 손짓이 안 보이면 그 자리에서 멈춰요. 제가 갈게요.',4.1)
  ]
  if(mode==='normal')return [
    line('bench','진우','탈을 벗으니, 안에서 들리지 않던 목소리가 들렸다. “저희는 다음 차례 맞죠?”'),
    line('single','다온','우선 쉬어요. 남은 팀은 제가 볼게요. 다음엔 우리, 대기표도 같이 확인해요.')
  ]
  return [
    line('bench','진우','처음 탈을 벗은 날엔 여기까지 북소리가 들리는 줄도 몰랐다.'),
    line('second','진우','어? 내가 여기 있는데… 둥글북도 저기 있네.',3.4),
    line('laces','진우','노란 끈. 아까 내 손짓을 받아 준 다온 씨다.',3.1),
    line('prints','다온','같은 포즈로 찍었는데 달라요. 아래쪽을 봐요. 신발!'),
    line('sign','진우','오늘 사진엔 우리 둘 다 나온 거네.',3.7),
    line('promise','진우',[
      '연습 패드에 처음으로 두드린 건 다온 씨와 맞췄던 그 박자였다.',
      '합주실 예약이 됐다. 다온 씨에게도 같이 가자는 문자를 보냈다.',
      '악기점에서 쳐 본 전자드럼. 첫 박자는 둥글북의 발걸음이었다.'
    ][prize]||'다온 씨와 맞췄던 박자를 잊고 싶지 않았다.',4.3),
    line('festival','다온','다음 주 동네 축제에도 올 거죠? 무대 뒤에서 일할 사람을 구한대요.')
  ]
}

const labels={left:'왼쪽',middle:'가운데',right:'오른쪽',both:'두 분',stop:'멈춤',swap:'교대',go:'출발',help:'도움 요청',wave:'손 흔들기',beat:'북 치기',heart:'하트',bow:'꾸벅'}
const title=id=>labels[id]||id
function pick(ids,right,bad,good){
  return ids.map(id=>id===right?{id,label:title(id),good}:{id,label:title(id),bad})
}
const only=(id,label,good)=>[{id,label,good}]
const source=(id,label)=>({id,label})
const lanes=['left','middle','right']

function costume(wear){
  return {scene:'suit',type:'drag',calm:true,wear,cue:'slide',source:source('mask','둥글북 탈'),
    prompt:wear?'점검을 마쳤어요. 진우에게 탈을 씌워요.':'다온 씨가 이어받았어요. 탈을 수건 위에 올려요.',
    clue:wear?'왼쪽에 둥글북 탈, 오른쪽에 진우가 있어요.':'진우는 오른쪽에 있고 접은 수건은 벤치 왼쪽에 있어요.',
    hint:wear?'탈을 진우 쪽으로 끌거나 아래의 착용 버튼을 눌러요.':'탈을 수건 위로 옮긴 뒤 의자에서 한숨 돌려요.',
    actions:wear?only('wear','착용','시야 확인'):only('stow','탈 내려놓기','보관 완료')}
}

function fit(r,legacy){
  const patch=r.pick(['star','leaf','sun'])
  const names={star:'별',leaf:'나뭇잎',sun:'해'}
  const badges=r.shuffle(['star','leaf','sun'])
  return {
    id:'fit',title:'둥글북을 깨워요',zone:'의상실',note:0,patch,badges,
    reply:legacy?'앞이 잘 보여요. 오늘 맡은 인형탈도 찾았어요.':'탈 안에서는 옆이 잘 안 보여요. 다온 씨가 보이는 곳에서 손짓을 맞춰요.',
    steps:[
      {scene:'lens',type:'swipe',distance:132,cue:'clean',prompt:'둥글북의 얼굴을 닦아 시야를 확보해요.',hint:'얼굴 쪽을 문지르거나 닦기 버튼을 누르고 있어요.',actions:only('cloth','닦기','시야 확인!')},
      {scene:'badge',type:'tap',cue:'stamp',target:patch,prompt:'오늘 팀 표식과 같은 장식을 골라요.',clue:'오늘 팀 표식은 '+names[patch]+' 모양이에요.',hint:'가슴에 붙일 '+names[patch]+' 장식을 눌러요.',
        actions:badges.map(id=>({id,label:names[id],...(patch===id?{good:'우리 팀 장식!'}:{bad:'다른 팀 장식이에요. '+names[patch]+' 모양을 찾아요.'})}))},
      {scene:'pin',type:'drag',cue:'pop',source:source('patch',names[patch]),prompt:'밖을 볼 수 있게 장식을 붙여요.',clue:'위는 얼굴 부분, 아래는 가슴 띠예요.',hint:'얼굴이 가려지지 않게 가슴 띠에 붙여요.',
        actions:[{id:'waist',label:'가슴 띠',good:'단단히 고정!'},{id:'face',label:'얼굴',bad:'여기는 밖을 보는 곳이에요. 아래 띠에 붙여요.'}]},
      ...(legacy?[]:[costume(true)])
    ]
  }
}
function signals(r,first,legacy){
  const order=first?['stop','swap','go']:r.shuffle(['stop','swap'])
  if(!first)order.push('go')
  const captions={stop:'다온 씨가 손바닥을 펴 보여요.',swap:'다온 씨가 손을 둥글게 돌려요.',go:'다온 씨가 앞으로 길을 가리켜요.'}
  const hints={stop:'손바닥을 펴면 멈춰요. 빨간 멈춤 표지를 골라요.',swap:'손을 돌리면 교대할 차례예요. 도는 화살표를 골라요.',go:'앞을 가리키면 출발해요. 한 방향으로 난 화살표를 골라요.'}
  const fieldTest=!first&&!legacy
  const prompts={stop:'다온 씨의 손바닥과 첫 표지는 무슨 뜻일까요?',swap:'다온 씨와 같은 신호로 답해요.',go:'길이 비었어요. 다온 씨가 보낸 신호에 답해요.'}
  const situations={
    stop:['lost','손님들 뒤로 손짓이 가려졌어요. 어떻게 할까요?','두 손님이 지나가며 다온 씨의 손이 보이지 않아요.','안내 동료의 신호가 보이지 않을 때는 먼저 멈춰요.'],
    swap:['heat','탈 안이 덥고 땀이 눈에 들어와요. 어떤 신호를 보낼까요?','다온 씨가 수건과 물병을 들고 기다려요.','먼저 멈추고, 다온 씨에게 맡길 차례라고 알려요.'],
    go:['clear','손님들이 지나갔어요. 다온 씨의 손을 확인해요.','빈 길 쪽으로 다온 씨가 팔을 뻗었어요.','길이 빈 것을 확인하고 출발 손짓에 답해요.']
  }
  return {id:'signals',title:fieldTest?'탈 안에서 내린 결정':'우리만의 신호',zone:'연습 마당',note:1,
    reply:fieldTest?'급할 때도 손짓을 확인해요. 다온 씨가 가까이서 살펴줄 거예요.':'다온 씨가 내 답을 보고 고개를 끄덕였어요.',
    steps:order.map(target=>{
      const [situation,question,clue,tip]=situations[target]
      const actions=pick(['stop','swap','go'],target,fieldTest?tip:hints[target],title(target)+' 확인')
      if(!legacy&&target!=='stop')Object.assign(actions[0],{neutral:true,bad:target==='swap'?'안전하게 멈췄어요. 이제 동료에게 차례를 맡겨요.':'그대로 쉬어도 돼요. 손이 보이면 신호에 답해요.'})
      const mirror=first&&!legacy&&target==='swap'
      return {scene:'signals',lesson:first&&(legacy||target==='stop'),calm:fieldTest,type:mirror?'swipe':'tap',
        ...(mirror?{mirror,distance:114}:{}),cue:'radio',target,situation:fieldTest?situation:'',
        prompt:fieldTest?question:legacy?'다온 씨가 보낸 손짓은 무슨 뜻일까요?':prompts[target],
        clue:fieldTest?clue:captions[target],hint:fieldTest?tip:mirror?'교대 원판에서 어느 쪽으로든 원을 그려요. 아래 단추나 숫자 2를 길게 눌러도 돼요.':hints[target],actions}
    })}
}
function route(r,plain,length,legacy){
  const road=Array.from({length},()=>r.pick(lanes))
  if(road.every(id=>id===road[0]))road[1]=road[0]==='right'?'left':'right'
  const closed=plain?-1:1+lanes.indexOf(road[0])%(length-2)
  const choices=plain?lanes:[...lanes,'stop']
  const steps=road.map((lane,i)=>{
    if(legacy)return {scene:'route',type:'tap',target:lane,cue:'step',prompt:'별이 켜진 발판으로 한 걸음씩 걸어요.',
      clue:title(lane)+' 발판에 별이 켜졌어요.',hint:'별 아래에 있는 발판을 확인해요.',actions:pick(lanes,lane,'손님이 다닐 곳이에요. 별이 켜진 발판으로 가요.',i===road.length-1?'도착!':'한 걸음!')}
    const halt=closed===i
    if(halt)road[i]=road[i-1]
    else if(lane===road[i-1])road[i]=lanes[(lanes.indexOf(lane)+1+i%2)%lanes.length]
    const target=halt?'stop':road[i]
    const blocked=i%2?['guest','rope','cone']:['cone','guest','rope']
    const paths=lanes.map(id=>id===target?'open':blocked.shift())
    const tags={guest:'손님',rope:'안내 줄',cone:'안전 표지',open:'빈 길'}
    const repeat=plain?'손님과 표지가 없는 길을 찾아요.':'세 길을 살펴요. 모두 막히면 멈춰요.'
    const rehearsal=['손님과 안전 표지를 피해 어디로 갈까요?','안내 줄이 보여요. 어느 길이 비었나요?','마지막 한 걸음이에요. 지나갈 수 있는 곳은요?']
    const reason={guest:'손님이 앞을 지나가고 있어요. 통로를 비워 드려요.',rope:'안내 줄로 막힌 곳이에요. 다른 통로도 봐요.',cone:'주황색 안전 표지가 앞에 있어요. 그쪽은 비워 둬요.'}
    const cue=paths.map((kind,j)=>title(lanes[j])+'에 '+tags[kind]).join(', ')+'.'
    const walked=i-Number(closed>=0&&closed<i)
    return {scene:'route',type:'tap',target,paths,walked,cue:halt?'radio':'step',clue:cue,
      prompt:plain?rehearsal[i]:'다음 한 걸음은요? 모두 막히면 멈춰요.',
      hint:repeat+' '+(halt?'지금은 안전하게 지날 곳이 없어요.':title(target)+' 길이 비었어요.'),
      actions:choices.map((id,k)=>id===target?{id,label:title(id),good:halt?'멈춤 확인':i===length-1?'도착!':'한 걸음!'}:
        id==='stop'?{id,label:title(id),neutral:true,bad:'안전하게 멈췄어요. 천천히 통로를 다시 살펴요.'}:
        {id,label:title(id),bad:reason[paths[k]]})}
  })
  return {id:plain?'walk':'parade',zone:plain?'준비 산책로':'퍼레이드 길',title:plain?'미리 걷는 길':'둥글북 행진',note:plain?0:1,road,plain,
    reply:plain?'탈을 쓰기 전에 돌아올 길까지 걸어 봤어요.':'손님이 지나갈 때까지 기다렸어요. 다온 씨도 손을 흔드네요.',steps}
}
const danceCue={
  wave:'양옆에서 손님들이 한 손을 들고 반겨요.',
  beat:'북채가 내려오고 북 테두리가 밝아져요.',
  heart:'손님들이 양쪽에서 하트를 들고 있어요.',
  bow:'다온 씨가 관객을 향해 허리를 숙여요.'
}
function choreo(r,shift,free,legacy){
  const long=shift>1||free
  const moves=shift===0&&!free?['wave','beat','heart','bow']:['wave',...r.shuffle(long?['beat','heart','wave','beat']:['heart','beat']),'bow']
  // 처음 이틀은 예행연습이다. 원래 섞기에 쓴 난수를 보존해 촬영·교대 배치가 달라지지 않게 한다.
  const medley=long&&!legacy
  if(medley){
    const echo=(free?moves[1]==='heart':shift===3)?'heart':'beat'
    moves.splice(1,4,echo,echo==='beat'?'heart':'beat',echo,'wave')
  }
  const row=['wave','beat','heart','bow']
  const hints={wave:'장갑을 고르면 양쪽 손님도 인사를 받아 줘요.',beat:'북채 끝이 북에 닿아 테두리가 켜지면 북채를 눌러요.',heart:'하트를 꾹 누르다가 표시 안에서 손을 떼요.',bow:'발밑의 모자를 누르면 고개를 숙여요.'}
  const prompts={wave:'방금 만난 손님들의 인사에 답해요.',beat:'북채 끝이 내려오는 순간을 맞춰요.',heart:'손님의 포즈를 따라 해요. 밝은 칸에서 놓아요.',bow:'마지막 인사예요. 다온 씨와 함께 인사해요.'}
  const steps=moves.map((target,i)=>{
    const phrase=medley&&i>0&&i<4?i-1:null
    const encore=medley&&i===4
    const type=target==='beat'?'timing':target==='heart'?'hold':encore?'swipe':'tap'
    const hint=encore?'무대의 장갑을 좌우로 쓸거나 손 흔들기 버튼을 꾹 눌러요.':hints[target]
    let prompt=prompts[target]
    if(phrase!=null){
      const turn=['첫 박','둘째 박','셋째 박'][phrase]
      prompt=turn+' · '+(target==='beat'?'북채가 닿을 때 눌러요.':'손님처럼 하트! 밝은 칸에서 떼요.')
    }else if(encore)prompt='세 박을 맞췄어요! 장갑을 좌우로 쓸어 답해요.'
    return {scene:'dance',type,phrase,encore,...(encore?{distance:113}:{}),
      cue:target==='beat'?'beat':target==='heart'?'pop':target==='bow'?'cheer':'slide',
      target,prompt,hint,clue:danceCue[target],
      low:target==='heart'?.49:.53,high:long?.83:.91,seconds:phrase!=null?(target==='heart'?1.13:1.235):long?1.39:1.66,
      actions:pick(row,target,hint,i===moves.length-1?'인사까지!':'짝짝!')}
  })
  return {id:'dance',title:medley?'다 같이 세 박자':'한 박자씩, 다 같이',zone:'둥글 무대',note:2,
    reply:medley?'맞춘 박자에 손님들도 답해 줬어요. 다온 씨와 함께 꾸벅!':'마지막 인사까지 맞췄어요. 관객이 따라 해요!',
    refrain:medley?moves.slice(1,4):null,steps}
}
function shot(r,heart=false,legacy=false,reserve=false){
  const target=r.pick(['left','right'])
  const no=target==='left'?'right':'left'
  const yes=heart?'both':target
  const choices=legacy?['left','right']:['left','both','right']
  const replies=['left','right'].map(id=>heart||id===target?'찍을래요':'구경할게요')
  const ask={scene:'invite',type:'tap',calm:true,target:yes,cue:'bell',replies,
    prompt:'사진을 찍겠다고 한 손님을 모두 초대해요.',
    clue:'왼쪽 손님은 “'+replies[0]+'”, 오른쪽 손님은 “'+replies[1]+'”라고 답했어요.',
    hint:'말풍선을 읽고 촬영에 동의한 분만 모두 골라요.',
    actions:pick(choices,yes,heart?'두 분 모두 촬영을 원해요. 함께 설 자리를 마련해요.':'구경하겠다는 손님은 사진 밖에 자리를 남겨요.','촬영 동의 확인')}
  const boundary={scene:'boundary',type:'drag',target:no,calm:true,source:source('rail','관람선'),cue:'slide',
    prompt:'구경하는 손님 앞에 관람선을 놓아 주세요.',
    clue:title(no)+' 손님은 관람을, '+title(target)+' 손님은 촬영을 원했어요.',
    hint:'사진에 나오지 않을 분 쪽으로 관람선을 끌어 두세요. 말풍선을 다시 봐요.',
    actions:pick(['left','right'],no,'그쪽은 촬영을 원하는 분이에요. 구경하는 분이 틀 밖에서 볼 자리를 마련해요.','관람 자리 확인!')}
  const focus={scene:'camera',type:'swipe',distance:123,cue:'slide',
    prompt:'삼각대 앞에 섰어요. 리모컨으로 초점을 맞춰요.',
    clue:'구경하는 분은 울타리 뒤에 있어요. 둥글북 장갑에는 빨간 단추가 달린 리모컨이 있어요.',
    hint:'초점 다이얼을 문지르거나 아래 단추를 꾹 눌러요. 찍을 분만 틀에 들어왔는지 봐요.',
    actions:only('focus','초점 맞추기','초점 고정')}
  const red=r.int(2)
  const shutter={scene:'camera',type:'timing',cue:'shutter',low:.38,high:.64,seconds:1.9,prompt:(red?'하트가':'별이')+' 두 표시 사이에 오면 리모컨으로 찰칵!',hint:'삼각대 카메라의 두 표시 사이에 '+(red?'하트가':'별이')+' 오면 리모컨 셔터를 눌러요.',actions:only('snap','셔터','한 장 완성!')}
  const left=target==='left'
  const align={scene:'join',target,type:'tap',cue:'pop',prompt:'낮게 든 하트 조각부터 들어 올려요.',clue:title(target)+' 손님이 조각을 더 낮게 들었어요.',hint:'손님이 든 하트의 뾰족한 끝을 비교해요.',
    actions:pick(['left','right'],target,'더 낮은 하트 조각을 먼저 맞춰요.','한쪽 완성!')}
  const finish={scene:'join',target:no,type:'swipe',cue:'slide',distance:110,prompt:'삼각대 앞에서 반쪽 하트의 두 끝을 이어요.',hint:title(no)+' 손님의 하트 조각을 문질러요.',actions:only(no,'하트 잇기','우리 셋의 하트!')}
  return {id:heart?'heart':'photo',title:heart?'하트가 반쪽':'손님과 한 컷',zone:'기념사진 무대',note:3,incident:heart,heart,left,red,
    reply:heart?'세 사람이 만든 하트 하나가 사진에 담겼어요.':'구경하던 손님이 사진 밖에서 박수로 답했어요.',
    steps:heart?[...(legacy?[]:[ask]),align,finish,shutter]:[ask,...(reserve?[boundary]:[]),focus,shutter]}
}
function obstacle(r,object,legacy){
  const bag=object==='bag'
  const name=bag?'가방':'풍선 다발'
  const lane=r.pick(['left','right'])
  const stop={scene:'path',type:'tap',calm:true,target:'stop',cue:'radio',prompt:'앞길에 물건이 있어요. 첫 신호는요?',
    clue:title(lane)+'에 '+name+'이 있어요.',hint:'발을 멈추고 손바닥 표시를 눌러요.',actions:pick(['stop','go'],'stop','지금은 멈춰야 해요. 통로가 비었는지 살펴요.','멈춤!')}
  const help={scene:'path',type:'tap',calm:true,target:'help',cue:'radio',prompt:'발을 멈췄어요. 길이 막혔을 때 다음 행동은요?',clue:'통로에 '+name+'이 남아 있어요.',hint:'길을 혼자 치우러 가지 말고 도움을 요청해요.',actions:legacy?only('help','도움 요청','동료가 왔어요'):pick(['help','go'],'help','아직 통로에 물건이 있어요. 동료와 함께 길을 확인해요.','동료가 왔어요')}
  const go={scene:'path',type:'tap',calm:true,target:'go',cue:'step',prompt:'길이 비었어요. 다온 씨의 신호에 답해요.',clue:'다온 씨가 앞으로 길을 가리켜요.',hint:'동료가 보낸 화살표에 똑같이 답해요.',actions:pick(['swap','go'],'go','길을 정리했어요. 진행 방향을 확인해요.','답신 확인!')}
  return {id:object,title:bag?'발밑의 가방':'풀려난 풍선',zone:'퍼레이드 길',incident:true,note:1,object,lane,reply:'함께 길을 확인하니 다음 팀도 지나갈 수 있어요.',steps:[stop,help,go]}
}
function waitList(r,last,legacy,scenario){
  const a=1+r.int(8),b=a+1,count=2+r.int(5)
  const ticket=r.int(2)?a:b
  const arrivals=[a,b].map(n=>({id:'line'+n,label:n+'번 줄',...(n===ticket?{good:'순서 확인!'}:{bad:'다른 줄의 대기표예요. 번호를 다시 확인해요.'})}))
  const pause={scene:'signals',type:'tap',target:'swap',cue:'radio',calm:true,situation:'handoff',
    prompt:last?'마지막 대기 줄을 다온 씨에게 맡기려면요?':'다온 씨가 물과 수건을 챙겨 왔어요. 다음 차례를 맡기려면요?',
    clue:'다온 씨가 물병과 수건을 들고 교대에 대비하고 있어요.',
    hint:'도는 화살표가 교대 신호예요.',actions:pick(['swap','go'],'swap','도는 화살표로 교대를 요청해요. 무리하지 않아요.','교대 요청!')}
  const transfer={scene:'queue',type:'drag',source:source('ticket',ticket+'번 줄'),cue:'paper',prompt:'대기표를 같은 번호의 꽂이에 넣어요.',clue:'대기표에는 '+ticket+'번 줄이라고 적혀 있어요.',hint:'표 번호와 선반의 줄 번호를 맞춰요.',actions:arrivals}
  const countIds=r.int(2)?[count+1,count]:[count,count+1]
  const countStep={scene:'queue',type:'tap',cue:'stamp',prompt:'꽂아 둔 표를 보고 남은 팀 수를 알려요.',clue:'대기표에 '+ticket+'번 줄, 남은 '+count+'팀이라고 적혀 있어요.',hint:'꽂아 둔 표의 ‘남은’ 뒤에 적힌 숫자를 확인해요.',
    actions:countIds.map(n=>({id:'count'+n,label:n+'팀',...(n===count?{good:'인계 완료!'}:{bad:'대기표에서 남은 팀 수를 다시 봐요.'})}))}
  // 후반에는 두 숫자를 함께 복창한다. 기존 저장의 위치와 재도전 기록을 위해
  // 두 선택지의 ID, 정답 순서, 입력 방식은 원래의 팀 수 확인과 같다.
  if(!legacy&&scenario!=null){
    const wrongLine=scenario===1,wrongTeams=scenario===3
    const line=wrongLine?(a===ticket?b:a):ticket,teams=wrongTeams?count+1:count
    const matches=line===ticket&&teams===count
    const details=ticket+'번 줄, '+count+'팀'
    const reason=wrongLine?'팀 수는 맞지만 다른 줄이에요. '+details+'으로 바로잡아요.':
      wrongTeams?'줄은 맞지만 한 팀 더 세었어요. '+details+'이 남았어요.':'줄 번호와 팀 수가 모두 맞아요. '+details+'이에요.'
    Object.assign(countStep,{
      review:{line,teams},prompt:'다온 씨가 읽은 줄 번호와 팀 수가 맞나요?',
      clue:'대기표에는 '+details+'. 다온 씨가 “'+line+'번 줄에 '+teams+'팀 맞죠?”라고 물어요.',
      hint:'꽂힌 표와 말풍선을 비교해요. 두 숫자가 모두 같을 때만 맞다고 답해요.',
      actions:countIds.map(n=>({id:'count'+n,label:(n===count)===matches?'맞아요':'고칠게요',
        ...(n===count?{good:details+'!'}:{bad:reason})}))
    })
  }
  const rest={scene:'shade',type:'tap',calm:true,cue:'step',prompt:'“제가 이어받았어요!” 이제 그늘에서 쉬어요.',hint:'의자에 앉아 잠시 쉬어요.',actions:only('bench','쉬기','잠깐 쉬어 가요')}
  return {id:'relay',title:last?'다온 씨의 차례':'시원한 교대',zone:'교대소',note:last?4:5,critical:last,
    ticket,count,lines:[a,b],countIds,reply:ticket+'번 줄 '+count+'팀, 동료가 이어받았어요. 충분히 쉬어요.',steps:[pause,transfer,countStep,...(legacy?[]:[costume(false)]),rest]}
}
function extra(r){
  const next=1+r.int(4)
  const orders=r.shuffle([next,next+1])
  const move={scene:'queue',type:'drag',source:source('ticket','촬영 신청'),cue:'paper',prompt:'“한 컷만 더!” 신청표에 적힌 줄로 안내해요.',clue:'사진 신청표에는 '+next+'번 줄이라고 적혀 있어요.',
    hint:'다음 차례로 약속한 '+next+'번 줄에 신청표를 꽂아요.',actions:orders.map(n=>({id:'line'+n,label:n+'번 줄',...(n===next?{good:'다음 차례 예약!'}:{bad:'다른 줄이에요. 예약한 번호에 표를 꽂아요.'})}))}
  const ready={scene:'signals',type:'tap',cue:'radio',target:'swap',situation:'ticket',prompt:'다온 씨에게 다음 촬영 줄을 맡기려면요?',clue:'다온 씨가 대기표를 받으러 왔어요.',hint:'도는 화살표를 눌러요.',actions:pick(['go','swap'],'swap','다음 공연자에게 차례를 넘겨요.','다음 팀 출발!')}
  return {id:'extra',title:'한 컷만 더',zone:'사진 대기 줄',note:4,incident:true,ticket:next,count:1,lines:orders,reply:'다음 순서의 동료가 촬영 신청을 받았어요.',steps:[move,ready]}
}
function substitute(r,legacy){
  const target=r.pick(['wave','bow','heart'])
  const requests={wave:'반기는 손님에게 빈손으로 답해요.',bow:'다온 씨와 빈손으로 끝인사를 해요.',heart:'빈손으로 손님의 포즈를 따라 해요.'}
  const swap={scene:'dance',type:'tap',cue:'bell',target,prompt:'북채는 내려놨어요. '+requests[target],clue:danceCue[target],
    hint:'북채가 필요 없는 약속된 동작은 '+title(target)+'예요.',actions:pick(['wave','heart','bow'],target,'손님과 동료의 손짓을 한 번 더 확인해요.', '동작 연결!')}
  const check={scene:'signals',type:'tap',calm:true,target:'help',cue:'radio',situation:'mallet',prompt:'북채 끝장식이 빠졌어요. 먼저 어떻게 할까요?',clue:'다온 씨가 북채와 빠진 장식을 따로 들고 있어요.',hint:'북채 사용을 멈추고 다온 씨에게 점검을 요청해요.',
    actions:legacy?only('help','도움 요청','점검 접수'):[{id:'go',label:'계속 사용',bad:'다른 부품도 느슨할 수 있어요. 사용을 멈추고 점검을 요청해요.'},{id:'help',label:'점검 요청',good:'점검 접수'}]}
  return {id:'stick',title:'망가진 북채',zone:'둥글 무대',note:0,incident:true,reply:'다온 씨가 다음 공연에 쓸 새 북채를 준비해 줬어요.',steps:legacy?[swap,check]:[check,swap]}
}
function dayCards({shift,seed,free=false,legacy=false,edition=episode.edition}){
  // 종전 수첩의 단계와 동작 번호는 보존하고 새 후기 근무에서만 관람선을 배치한다.
  const reserve=!legacy&&edition>=3&&(free||shift>=2)
  const r=dice(seed)
  const difficulty=free?2+r.int(2):shift
  const count=free?4+r.int(3):3+(shift>1?2:0)
  const dance=choreo(r,difficulty,free,legacy)
  const handoff=waitList(r,!free&&shift===episode.shifts.length-1,legacy,free||shift>=2?(seed+shift)%4:null)
  const line=r.int(2)
  const stop=obstacle(r,line?'bag':'balloons',legacy)
  if(free){
    const event=r.pick([()=>shot(r,true,legacy),()=>substitute(r,legacy),()=>extra(r)])
    return [r.int(2)?fit(r,legacy):signals(r,false,legacy),route(r,false,count,legacy),stop,dance,event(),shot(r,false,legacy,reserve),handoff]
  }
  if(shift===0)return [route(r,true,count,legacy),fit(r,legacy),signals(r,true,legacy),dance,r.int(2)?shot(r,true,legacy):substitute(r,legacy),handoff]
  if(shift===1)return [fit(r,legacy),signals(r,false,legacy),dance,shot(r,true,legacy),shot(r,false,legacy),r.int(2)?extra(r):substitute(r,legacy),handoff]
  if(shift===2)return [signals(r,false,legacy),route(r,false,count,legacy),stop,dance,shot(r,false,legacy,reserve),handoff]
  return [route(r,false,count,legacy),stop,dance,shot(r,false,legacy,reserve),extra(r),handoff]
}

// 4판은 일행이 대신 서명한 표를 먼저 돌려준다. 표의 작성자와 최종 촬영 의사는
// 서로 독립이다. 신호, 동선, 의뢰의 난수 순서는 이전 수첩과 맞춘다.
function preparePhoto(card,seed,shift,free,studio){
  const pair=card.heart
  const check=(Math.floor(seed/7)+shift)%2
  const names=['선아','유림']
  const forms=names.map((name,i)=>{
    const camera=pair||card.left===(i===0)
    return {name,signature:!pair&&i===check?names[1-i]:name,camera,
      revised:!camera&&(shift===3||free)}
  })
  const verify={scene:'consult',type:'drag',calm:true,cue:'paper',target:check?'right':'left',
    source:source('form','확인표'),
    prompt:'이름과 서명이 다른 분께 확인표를 건네요.',
    clue:forms.map((v,i)=>(i?'오른쪽':'왼쪽')+' 이름 '+v.name+', 서명 '+v.signature).join('. ')+'.',
    hint:'일행이 대신 결정할 수 없어요. 이름과 서명이 다른 분이 직접 선택하도록 표를 건네요.',
    actions:pick(['left','right'],check?'right':'left','그분은 직접 서명했어요. 옆 사람의 뜻까지 대신할 수는 없어요.','본인 확인!')}
  const changed=forms.some(f=>f.revised)
  const invite={scene:'invite',type:'tap',calm:true,cue:'bell',target:pair?'both':card.left?'left':'right',
    prompt:changed?'취소선은 빼고 촬영에 동의한 분만 초대해요.':'카메라 칸에 표시한 분만 초대해요.',
    clue:forms.map((v,i)=>(i?'오른쪽':'왼쪽')+' 손님의 표는 '+(v.revised?'촬영 취소, ':'')+(v.camera?'카메라':'관람')+' 칸에 체크').join('. ')+'.',
    hint:'카메라는 촬영, 눈은 관람이에요. 각자 마지막에 체크한 칸을 봐요.',
    actions:['left','both','right'].map(id=>{
      const left=id!=='right',right=id!=='left'
      if(left===forms[0].camera&&right===forms[1].camera)return {id,label:title(id),good:'촬영 의사 확인'}
      const missed=pair?'두 분 모두 촬영을 선택했어요. 한 분을 빠뜨렸어요.':changed?
        '촬영 동의를 거둔 분은 틀 밖에서 관람하도록 해요.':
        '눈 모양을 고른 분은 관람만 원해요. 그분 자리를 사진 밖에 남겨요.'
      return {id,label:title(id),bad:missed}
    })}
  const rest=card.steps.slice(1)
  const boundary=rest.find(s=>s.scene==='boundary')
  if(boundary)boundary.hint='눈 모양에 체크한 손님이 사진 밖에서 보도록 관람선을 놓아요.'
  if(!studio||pair)return {...card,forms,steps:pair?[invite,...rest]:[verify,invite,...rest]}

  // 서명이 틀린 손님과 촬영할 손님은 서로 다를 수 있다. 위치를 기억해 똑같이 누르지 않게
  // 초대권은 표의 이름을 읽고 고른다. 기존 셔터와 다음 근무의 난수는 소모하지 않는다.
  const tickets=dice(seed+101*shift+17).shuffle(['seona','both','yurim'])
  const owner=['seona','yurim']
  const name=i=>forms[i].name+' 씨'
  verify.prompt='이름과 서명이 다른 분께 표를 돌려드려요.'
  verify.actions.forEach((a,i)=>{a.label=name(i)})
  invite.prompt=changed?'취소선을 살펴보고 초대권을 골라요.':'카메라에 표시한 분의 초대권을 골라요.'
  invite.clue=forms.map(v=>v.name+' 씨는 '+(v.revised?'촬영 취소 후 ':'')+(v.camera?'촬영':'관람')+' 선택').join('. ')+'.'
  invite.target=owner[card.left?0:1]
  invite.actions=tickets.map(id=>{
    const i=owner.indexOf(id)
    const choice=invite.actions[i===0?0:i===1?2:1]
    return {...choice,id,label:i<0?'두 분':name(i)}
  })
  const viewer=card.left?1:0
  const rope={scene:'boundary',type:'swipe',cue:'slide',distance:124,target:'belt',viewer,calm:true,
    prompt:name(viewer)+' 앞의 관람선을 펼쳐요.',
    clue:name(viewer)+'는 관람을 선택했어요. 기둥 사이에 줄을 걸 자리가 있어요.',
    hint:'눈 표시를 고른 분이 화면 밖에서 볼 수 있게 줄을 문지르거나 단추를 꾹 눌러요.',
    actions:only('belt','관람선 펼치기','관람 자리 확인!')}
  const focus={scene:'focusRing',type:'hold',cue:'slide',low:.48,high:.836,seconds:1.58,target:'focus',
    prompt:'초점 단추를 누르다 두 고리가 맞으면 떼요.',
    clue:'초록 고리가 가운데 렌즈에 포개지면 불이 켜져요.',
    hint:'초점 단추를 누르고 있다가 카메라의 고리와 아래 밝은 칸이 맞을 때 떼요.',
    actions:only('focus','초점 고정','초점 고정!')}
  return {...card,forms,tickets,steps:[verify,invite,...(boundary?[rope]:[]),focus,rest.at(-1)]}
}
function fieldwork(card,seed,shift,free,studio){
  if(card.id==='photo'||card.id==='heart')return preparePhoto(card,seed,shift,free,studio)
  for(const [i,step] of card.steps.entries()){
    if(step.scene==='route'&&(i>0||!card.plain)){
      Object.assign(step,{type:'drag',source:source('foot','신발'),
        prompt:card.plain?'신발을 빈 길의 발판으로 옮겨요.':'신발을 옮겨요. 모두 막히면 멈춰요.'})
    }else if(step.situation==='handoff'||step.target==='go'&&(step.scene==='signals'||step.scene==='path')){
      Object.assign(step,{type:'drag',source:source('glove','장갑'),
        prompt:step.target==='go'?'길을 살핀 뒤 장갑으로 다온 씨에게 답해요.':'다온 씨에게 차례를 맡길 신호로 장갑을 옮겨요.'})
    }else if(step.scene==='queue'&&step.type==='tap'){
      Object.assign(step,{type:'drag',source:source('stamp','도장'),
        prompt:step.review?'줄과 팀 수를 대조하고 답에 도장을 찍어요.':'남은 팀 수를 확인하고 도장을 찍어요.'})
    }
  }
  return card
}

export function deck(opts){
  const cards=dayCards(opts)
  // 오늘 고른 팀 표시가 다음 무대와 사진에도 이어진다.
  const fit=cards.find(c=>c.id==='fit')
  const emblem=fit?.patch||['star','sun','leaf'][opts.seed%3]
  const version=opts.legacy?1:opts.edition??episode.edition
  return cards.map(c=>({...(version>=4?fieldwork(c,opts.seed,opts.shift,opts.free,version>=5):c),emblem}))
}
