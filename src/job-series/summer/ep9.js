import {dice} from './dice.js'

// 가상 축제의 야간 진행 보조. 실제 고용 공고와 업무 소개, 우천 보도를 구분한다.
const hire={source:'거창문화재단 · 연극제 단기인력 모집',url:'https://www.theteams.kr/recruit/wanted/3495682'}
const roles={source:'전주세계소리축제 · 자원봉사 분야별 업무',url:'https://www.sorifestival.com/soriangel/?menu=201'}
const rainStory={source:'매일경제 · 우천 공지가 어긋난 현장',url:'https://www.mk.co.kr/news/all/12179212'}
export const episode={
  id:9,edition:5,title:'무대 뒤의 주인공',location:'물결 여름축제',job:'축제 진행 스태프',
  tagline:'무전 한 번에 다음 무대가 열려요',wage:60000,
  shifts:[
    {name:'처음 잡은 무전기',time:'16:00',brief:'진행팀 다은이에요. 오늘은 무전기부터 챙겨요. 한 팀이 준비하는 동안 우리가 다음 무대를 이어요.',
      after:'관객석에서는 드럼 소리가 제일 컸다. 무대 옆에 오니 그 전에 주고받는 목소리가 들린다.'},
    {name:'한 글자 차이',time:'17:30',brief:'두 팀이 비슷한 이름을 써요. 대기실 번호와 소품까지 맞아야 무대에서 기다리지 않아요.',
      after:'“막대 두 개요? 그게 없으면 우리 공연도 못 해요.” 드러머가 진우에게 손을 흔들었다.'},
    {name:'비가 쏟아진 오후',time:'18:00',brief:'본부가 야외 진행을 잠시 멈췄어요. 천막 안에서 본부의 다음 공지와 두 곳의 답을 확인해요.',
      after:'천막 아래서 함께 비를 피하던 두 팀이 서로 인사를 나눴다. 진우도 다음 합주에 오라는 초대를 받았다.'},
    {name:'오늘의 마지막 순서',time:'19:30',brief:'마지막 팀이 올 때까지 한 번 더 연결해요. 두 곳의 답을 받은 뒤 다음 조가 쓸 기록도 남겨요.',
      after:'대기실과 안내대에서 같은 시각을 불러 줬다. 무전기를 내려놓자 길 건너 마트 불빛이 보인다.'}
  ],
  notes:[
    {name:'무전기 너머에 있는 사람',body:'축제 현장에는 공연 진행팀과 무대감독 등 역할이 나뉘어 있어요. 게임의 채널 번호와 무전 문구는 창작이에요.',
      tip:'어디서 온 연락인지 먼저 확인해요. 공연 시작이나 중단은 담당자의 결정을 기다려요.',...hire},
    {name:'진행표를 바꾸는 순간',body:'운영본부에서는 현장 요청을 파악하고 각 구역에 전해요. 이 게임에서는 인쇄한 시각과 공연 시각을 나눠 표시했어요.',
      tip:'나중에 받은 종이가 오래된 버전일 수도 있어요. 발행 시각과 내용을 함께 확인해요.',...roles},
    {name:'소품의 마지막 몇 걸음',body:'공연 전환을 도울 때는 담당자의 안내에 따라 필요한 물품을 옮겨요. 진우가 다루는 소품은 모두 가벼운 악기예요.',
      tip:'누가 받을 물건인지 확인해요. 전기와 무대 구조물은 전문 담당자에게 맡겨요.',...roles},
    {name:'같은 이름처럼 들린다면',body:'무대 뒤에서는 출연자 안내와 대기 공간 정돈도 맡아요. 밤산책과 밤의 산책은 이 게임에서 만든 가상 팀이에요.',
      tip:'한 가지 단서만 믿지 말고 팀 이름과 대기실 번호를 짝지어 읽어요.',...roles},
    {name:'비가 올 때 달라지는 일',body:'비가 내린 축제에서 안내 방송과 온라인 공지 시점이 달라 관객이 혼란을 겪었어요. 게임의 20분 연기는 각색이에요.',
      tip:'먼저 확인된 내용만 전해요. 새 공지가 오면 이전 문구를 지우고 안내대에도 알려요.',...rainStory},
    {name:'다음 조의 첫 5분',body:'현장에는 공연장 물품을 관리하는 역할이 있어요. 게임 속 반납함과 인수증은 다음 조가 묻기 전에 기록을 남기는 연습이에요.',
      tip:'보이지 않는 물건은 수령 기록부터 찾아요. 못 찾았다면 확인을 요청해요.',...roles},
    {name:'나를 대신해 줄 사람',body:'공고에 따라 공연 진행, 자원봉사 관리, 행사장 정리 등 맡는 일이 달라요. 게임 속 교대 방식은 한 가지 예시예요.',
      tip:'자리를 비울 때 현재 진행 상황과 남은 일을 짧게 전달해요. 동료의 답을 듣고 쉬러 가요.',...hire},
    {name:'무대의 첫 박자',body:'공연 전환 때 진행을 돕는 사람은 무대 담당자와 호흡을 맞춰요. 응원 박자를 보내는 손팻말은 게임용 연출이에요.',
      tip:'무대팀에서 허락한 뒤 연습 동작을 맞춰요. 시작 시각을 혼자서 바꾸지 않아요.',...roles},
    {name:'한 사람의 저녁',body:'대기실 운영에는 간식과 식사 준비를 돕는 일도 있어요. 제때 자리를 뜨기 어려운 스태프에게 한 봉투를 남기는 사건은 이 게임의 이야기예요.',
      tip:'식사를 받을 위치와 수령자를 확인해요. 잠시 자리를 비운 사람도 수량에 포함해요.',...roles},
    {name:'끊긴 말은 다시 듣기',body:'운영본부는 여러 구역에 현장 소식을 전달해요. 무전 도중 숫자가 들리지 않는 상황은 게임 속 각색이에요.',
      tip:'잘 못 들은 숫자를 추측하지 않아요. 다시 들은 시각을 상대에게 읽어 줘요.',...roles}
  ]
}

const shot=(shot,speaker,line,duration=3.9)=>({shot,speaker,line,duration})
export function film({mode,prize=0}){
  if(mode==='intro')return [
    shot('river','진우','그날, 마트 유리창에 축제 전구가 비쳤다. 나는 길 건너 무대 옆에 있었다.',4.4),
    shot('drummer','진우','꽃집 사장님과 첫차 기사님도 무대에 섰다. 나도 저기 앉아 첫 박자를 쳐 보고 싶었다.',4.7),
    shot('handover','다은','진우 씨, 이거 받아요. 여기서 무대까지 우리 목소리가 닿아요.',4.3),
    shot('firstCall','진우','손에 들어온 건 무전기였다. “진행팀 진우, 잘 들립니다!”',3.7)
  ]
  if(mode==='normal')return [
    shot('yellow','다은','마지막 공지를 두 곳에 다시 보냈어요. 어디까지 전달됐는지 함께 짚어 볼까요?',4.5),
    shot('firstCall','진우','내 쪽 송신등만 봤네. 이번에는 저쪽에서 온 답까지 들어야지.',3.9)
  ]
  const reward=[
    ['pad','연습 패드 위에 스틱을 올렸다. 오늘은 내 박자에 맞춰 친구들이 들어온다.'],
    ['studio','여럿이 들어갈 합주실을 빌렸다. 이번엔 내가 첫 박자를 주기로 했다.'],
    ['electric','드디어 내 방에 중고 전자드럼을 들였다. 오늘은 동료들도 불렀다.']
  ][prize]||['pad','연습 패드에 첫 박자를 새긴다.']
  return [
    shot('credits','다은','오늘의 마지막 순서입니다. 이 무대를 준비한 분들의 이름을 불러 볼게요.',4.2),
    shot('wire','진우','무대가 어두워지자, 골목 끝까지 매달린 전구가 하나씩 보였다.',3.7),
    shot('checkout','진우','어제 켜진 전구, 여기서도 보여? 드럼은 오늘도 멀리서만 봤네.',4.2),
    shot('answer','민재','너 오늘도 저 무대에 있었잖아.',3.4),
    shot('lid','진우','컵 뚜껑을 두드렸다. 하나, 둘. 오늘 무전기 너머로 들리던 박자다.',3.9),
    shot(reward[0],'진우',reward[1],4.5),
    shot('ensemble','다은','진행팀 다은, 준비 끝. 진우야, 네가 시작해!',4.7)
  ]
}

// 각 동작은 실제로 보여 줄 장치와 그 위의 단서를 함께 담는다.
// 답은 한 번만 생성하고 화면과 판정이 같은 순서를 본다.
const button=(id,label,good='')=>({id,label,good})
const move=(board,kind,prompt,hint,actions,other={})=>({
  board,kind,prompt,hint,actions,type:'tap',cue:'tap',...other
})
const card=(id,zone,title,reply,note,steps,other={})=>({
  id,zone,title,reply,note,steps,incident:false,critical:false,team:'',...other
})
const marks=(labels,answer,miss)=>labels.map(([id,label])=>id===answer?button(id,label):{id,label,bad:miss})
const clock=minutes=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
const places=[['lounge','대기실'],['office','본부'],['gate','안내대']]
const points=['대기실','본부','안내대']
const purpose={lounge:'무대에 오를 팀',gate:'관객을 맞는 스태프'}
const duty={lounge:'출연팀이 대기해요.',office:'축제 전체 일정을 정해요.',gate:'관객의 문의를 받아요.'}
function route(where,label,prompt,more={}){
  const toAudience=where==='gate'
  const dispatch=/^\d\d:\d\d$/.test(label)
  const hint=dispatch?(toAudience?'공연을 기다리는 관객에게 소식을 건네는 곳을 찾아요.':'출연진이 무대에 오르기 전 머무는 곳을 찾아요.'):
    '메모를 받을 사람과 구역 이름을 대조해요.'
  const missing=toAudience?'관객은 변경된 시각을 듣지 못해요.':'출연팀이 제때 준비하지 못해요.'
  const actions=places.map(([id,name])=>{
    if(id===where)return button(id,name)
    const result=dispatch?(id==='office'?'이미 결정한 곳에 돌려보내면 전달이 멈춰요.':missing):
      label.includes('식사')?'다른 조에 주면 기다린 동료가 식사를 놓쳐요.':
      label==='퇴장로'?'나가는 관객에게 길을 알려 줄 사람이 필요해요.':'대신 맡을 동료가 남은 일을 알 수 없어요.'
    return {id,label:name,bad:name+'에서는 '+duty[id]+' '+result}
  })
  return move('map','route',prompt,hint,actions,{type:'drag',source:{id:'ticket',label},cue:'slide',address:label,...more})
}
const dial=(number,first,legacy)=>{
  const directory=[1,2,3].map(k=>points[(k-number+4)%3])
  const reason=first?{
    대기실:'출연팀이 쉬는 곳이에요. 시험 교신은 축제 전체를 맡은 곳과 해요.',
    안내대:'관객의 질문을 받는 곳이에요. 통신을 점검할 때는 전체 진행을 맡은 곳을 찾아요.'
  }:{대기실:'출연팀이 기다리는 곳이에요. 통신 점검은 전체 일정을 맡은 곳과 해요.',안내대:'관객을 안내하는 곳이에요. 시험 교신은 축제 전체를 맡은 곳과 해요.'}
  return move('radio','dial',first?'축제 전체를 맡은 곳에 시험 교신을 해요.':'축제 전체를 맡은 곳과 무전을 점검해요.',
    first?'연락망에서 시험 교신을 받을 본부를 찾아요.':'연락망에서 본부가 쓰는 채널을 찾아요. 무전이 잘 들리는지 확인할 거예요.',
    directory.map((place,i)=>{
      const label=legacy?(i+1)+'번':place
      return place==='본부'?button('ch'+(i+1),label):{id:'ch'+(i+1),label,bad:reason[place]}
    }),
    {cue:'radio',banner:'오늘의 연락망',radioNote:first?'첫 연락':'오늘의 점검',screen:first?'시험 통신':'음성 점검',directory,
      clue:directory.map((name,i)=>'CH 0'+(i+1)+' '+name).join(', ')})
}
const transmit=(message,calm=false,practice=false)=>move('radio','send',calm?'송신 키를 한 번 눌러 전해요.':'송신 키를 누르고 초록 칸에서 떼요.',calm?'인계 내용을 보고 송신 키를 눌러요.':'흰 선 두 개 사이에 바늘이 오면 손을 떼요.',
  [button('send','송신','수신 중')],{type:calm?'tap':'hold',cue:'radio',calm,seconds:1.55,low:practice?.47:.52,high:practice?.93:.81,banner:'진행팀 발신',screen:message})
const ack=(who,text,calm=false)=>move('radio','ack','답을 보낸 구역을 확인해 기록해요.','무전기를 쥐고 말하는 사람의 명패를 봐요. '+who+'의 회신이에요.',
  places.map(([id,label])=>label===who?button(id,label):{id,label,
    bad:label+'에서는 '+duty[id]+' 이번에 무전기를 든 사람의 명패를 다시 봐요.'}),
  {cue:'bell',calm,banner:who+' 회신',screen:text,clue:who+' 회신. '+text})
const press=(name,heading,screen)=>move('field','check',heading,'아래 수신 키로 공지 내용을 들어요.',
  [button('listen','수신')],{calm:true,cue:'radio',banner:name,screen})
function radioTest(r,first=false,legacy=false){
  const c=1+r.int(3)
  return card('test',first?'무전 연습':'개장 점검',first?'내 목소리가 닿을까':'오늘의 통신 점검',first?'“진우 씨, 잘 들려요.” 첫 교신 성공!':'“진행팀, 수신 양호.” 바뀐 채널에서도 본부와 연결됐어요.',0,[
    dial(c,first,legacy),transmit('진우 · 시험 통신',false,true),ack('본부','음성 양호')
  ])
}
function sheet(r,when,name,wet=false,posted=false,trained=false){
  const labels=['v1','v2'].map((id,k)=>({id,issue:clock(when-45+k*8),time:clock(when+(k?0:wet?-20:trained&&when%2===1?10:-10)),current:!!k}))
  const pages=r.shuffle(labels),latest=labels[1],old=labels[0]
  const picks=(ans,bad)=>pages.map(o=>o.id===ans?button(o.id,o.issue+' 발행'):{id:o.id,label:o.issue+' 발행',bad})
  return card('update','진행 본부','시간표가 두 장이에요','최신본에 도장이 찍혔어요. 이전 공지에는 취소선이 남았어요.',1,[
    move('sheet','find',trained?'이번 무대에 사용할 진행표를 찾아요.':'발행 시각이 더 늦은 진행표를 집어요.','공연 시각과 발행 시각을 구별해요. 가장 나중에 발행한 표를 써요.',picks(latest.id,'발행과 공연은 다른 시각이에요. 위쪽의 발행 시각을 봐요.'),{cue:'paper',clue:pages.map(s=>s.issue+' 발행, '+s.time+' 공연').join('. ')}),
    move('sheet','strike','이전 진행표에 취소선을 그어요.',old.issue+' 발행본의 줄을 가로질러 쓸어요.',picks(old.id,'최신본에 줄을 그으면 관객이 예전 시각에 모여요. 발행 시각을 대조해요.'),{type:'swipe',cue:'clean',distance:125}),
    move('sheet','stamp','최신본에 확인 도장을 찍어요.',latest.issue+' 발행본 위에 도장을 눌러요.',picks(latest.id,'취소선이 있는 표에 도장을 찍으면 두 공지가 동시에 살아나요.'),{cue:'stamp'}),
    ...(posted?[]:[route('lounge',latest.time,'먼저 출연진에게 바뀐 시각을 알려요.'),
          route('gate',latest.time,'관객을 맞는 곳에도 알려요.',{sent:'lounge'})])
  ],{pages,team:name,wet})
}
function callBand(r,similar=false,legacy=false){
  const names=similar?['밤산책','밤의 산책']:r.pick([['여름별','유성우'],['파도선','물수제비'],['호숫가','강바람']])
  const i=r.int(2),rooms=r.shuffle([1,2]),room=rooms[i]+'호',name=names[i]
  // 번호를 정렬할 때 명패·팀·정답도 함께 옮긴다. 구판 진행 기록은 당시의 배치를 따른다.
  const order=legacy?[0,1]:[0,1].sort((a,b)=>rooms[a]-rooms[b])
  const roomsChoice=order.map(j=>['room'+rooms[j],rooms[j]+'호'])
  const labels=order.map(j=>['team'+j,names[j]])
  const signs=order.map(j=>rooms[j]+'호 '+names[j]).join(', ')
  return card(similar?'alike':'call','대기실',similar?'딱 한 글자 차이':'다음 팀을 불러요',
    name+' “'+room+'에서 출발합니다!”',3,[
      move('radio','room','‘'+name+'’ 팀의 대기실을 찾아요.',room+' 버튼으로 연결해요.',
        marks(roomsChoice,'room'+rooms[i],'다른 대기실이에요. 방 번호와 팀 이름을 맞춰요.'),
        {cue:'radio',banner:'다음 무대',screen:name,clue:signs}),
      move('radio','band',room+'의 명패를 읽고 팀을 호출해요.',room+' 대기팀 ‘'+name+'’ 버튼을 눌러요.',
        marks(labels,'team'+i,'이름을 끝까지 읽어 봐요. 다른 팀이 나올 뻔했어요.'),
        {cue:'radio',banner:'대기실 '+room,screen:name,clue:signs}),
      transmit('무대 옆 집결',false,legacy),
      ack('대기실',name+' 출발')
    ],{incident:similar,team:name,room})
}
// 같은 곳을 두 번 누르지 않는다. 문에 적힌 이름과 현장에서 돌아온 말을 따로 대조한다.
function checkCall(task,reply){
  const roomNames=task.steps[1].actions.map(a=>a.label)
  const {room,team}=task
  const heard=reply.pick(roomNames)
  const same=team===heard
  task.roomNames=roomNames
  task.steps[1]=move('radio','band','다음 팀은 ‘'+team+'’. 회신표의 이름이 맞나요?',
    '한 글자라도 다르면 담당자에게 이름을 정정하고 집결을 알려요.',[
      same?button('invite','호출 진행','이름 일치'):{id:'invite',label:'호출 진행',bad:'이대로 부르면 다른 팀이 무대에 가요. 두 이름을 끝까지 대조해요.'},
      same?{id:'clarify',label:'이름 정정',bad:'같은 팀을 다시 확인하느라 출발이 늦어져요. 두 이름을 다시 읽어요.'}:button('clarify','이름 정정','팀명 정정')
    ],{type:'drag',source:{id:'reply',label:'회신표'},cue:'paper',banner:room+' 회신',screen:heard,
      clue:'다음 순서 '+team+'. '+room+' 회신표의 이름은 '+heard+'.'})
  task.steps[2].screen=team+' · 무대 옆 집결'
}
function readBack(place,time,says){
  const same=time===says
  return move('radio','readback','확정 시각은 '+time+'입니다. 답도 같나요?',
    '회신은 '+says+'입니다. 다른 시각이면 다시 전해요.',
    [same?button('record','기록',place+' 확인'):{id:'record',label:'기록',bad:'예전 시각을 기록하면 관객과 연주자가 서로 기다리게 돼요.'},
     !same?button('correct','정정'):{id:'correct',label:'정정',bad:'이미 같은 시각이에요. 확인된 답을 그대로 기록해요.'}],
    {calm:true,cue:'radio',banner:place+' 복창',screen:says,confirmed:time,clue:place+'에서 '+says+'에 시작한다고 답했어요.'})
}
// 회신에서 꼭 옮길 내용만 받아 적는다. 말풍선의 용어와 장부의 용어가 다르더라도 의미를 대조한다.
function logMessage(r,place,says,correct,others,prompt,tip,confirmed=''){
  const options=r.shuffle([correct,...others])
  return move('radio','message',prompt,tip,options.map((title,i)=>{
    const id='msg'+i
    return title===correct?button(id,title,'기록했어요'):{id,label:title,bad:'‘'+title+'’ 항목으로 남기면 다음 조가 다르게 이해해요. '+tip}
  }),{calm:true,cue:'bell',banner:place+' 회신',screen:says,clue:place+'에서 온 회신. '+says,confirmed})
}
// 이 시점까지 전달한 구역과 실제로 정정한 구역을 구별한다. 두 정보가 모두 맞는 기록을 남긴다.
function recordCorrection(task){
  const receipt=task.steps.find(s=>s.kind==='message')
  const site=receipt.banner.split(' ')[0],gate=site==='안내대'
  const other=gate?'대기실':'안내대'
  const old=task.steps[2].prior
  const quote=gate?'관객 안내문을 고쳤어요.':'출연팀에 다시 알렸어요.'
  const heard=task.steps.slice(0,task.steps.indexOf(receipt)).some(s=>s.kind==='route'&&s.actions.some(a=>a.label===other&&!a.bad))
  const wrongRecord=heard?other+'에서는 처음부터 맞게 들었어요. 다시 알린 곳을 찾아요.':
    other+'에는 아직 전하지 않았어요. 방금 정정한 구역부터 기록해요.'
  let chooseOther=true
  const entries=receipt.actions.map(a=>{
    const wrongSite=a.bad&&chooseOther
    if(wrongSite)chooseOther=false
    const place=wrongSite?other:site,time=a.bad&&!wrongSite?old:receipt.confirmed
    const item={id:a.id,label:place+' '+time,site:place,time}
    if(!a.bad)return {...item,good:'정정 기록'}
    return {...item,bad:wrongSite?wrongRecord:
      '연기 전 시각이 남았어요. 원래 시각에 지연된 시간을 더해요.'}
  })
  Object.assign(receipt,{board:'log',type:'drag',cue:'stamp',source:{id:'seal',label:'확인 도장'},
    screen:quote,prior:old,banner:'정정 후 회신',actions:entries,
    prompt:'어느 구역에 몇 시로 정정했나요? 도장을 옮겨요.',
    hint:'관객에게 알리는 곳은 안내대, 출연팀이 기다리는 곳은 대기실이에요. 20분 늦춘 시각과 함께 확인해요.',
    clue:'연기 전 '+old+', 20분 연기. 정정한 곳의 답신. '+quote})
}
function delay(r,when,legacy=false,recording=false){
  const before=clock(when),after=clock(when+20)
  const times=r.shuffle([['first',before],['later',after],['other',clock(when+10)]])
  const rumor=times[0][0]==='other'?'이제 시작한대요':'오늘 취소래요'
  const official='다음 지시까지 대기'
  const receiver=recording?r.int(2):0
  function responses(place,mismatch){
    if(legacy)return place==='대기실'?[ack(place,after+' 확인',true)]:[]
    if(!mismatch)return [readBack(place,after,after)]
    const final=recording?logMessage(r,place,after+' 확인',after,[before,clock(when+10)],
      '정정된 회신을 보고 인계할 시각을 적어요.','마지막으로 확인한 시각을 기록해요.',after):ack(place,after+' 확인',true)
    return [readBack(place,after,before),transmit('정정 · '+after,true),final]
  }
  return card('shower','천막 안','엇갈리는 소식','“두 곳 모두 '+after+' 확인!” 비를 피한 관객도 소식을 들었어요.',4,[
    press('본부 긴급','천막 안에서 운영 본부의 연락을 받아요.','우천 긴급 연락'),
    move('field','wait','누구의 말을 따라 무엇을 전할까요?','운영 본부가 결정해요. 기다리라는 지시는 일시 보류예요.',
      [{id:'cancel',label:'취소',bad:'본부는 취소를 결정하지 않았어요. 관객이 공연을 놓칠 수 있어요.'},
        button('wait','보류','본부 확인'),
        {id:'resume',label:'재개',bad:'본부의 재개 안내가 없어요. 출연진이 잘못 나갈 수 있어요.'}],
      {cue:'radio',calm:true,banner:'현장 제보와 공지',screen:'엇갈리는 소식',official,rumor,clue:'관객의 말 '+rumor+'. 운영 본부 공지 '+official+'.'}),
    move('radio','time','본부가 알린 새 공연 시각을 골라요.','기존 시각에 본부가 알린 20분을 더해요.',
      times.map(([id,label])=>id==='later'?button(id,label):{id,label,bad:id==='first'?
        label+' → 연기 전 시각이에요. 관객이 일찍 모일 수 있어요.':
        '10분만 더했어요. 본부가 알린 연기 시간을 다시 확인해요.'}),
      {cue:'radio',calm:true,banner:'본부 · 20분 연기',prior:before,screen:'기존 '+before,clue:'기존 공연 시각 '+before+'. 20분 연기'}),
    route('gate',after,'기다리는 관객 쪽에 먼저 알려요.',{calm:true,board:'field'}),
    ...responses('안내대',receiver===0),
    route('lounge',after,'지도에서 출연팀이 기다리는 곳에 시간표를 꽂아요.',{calm:true,sent:'gate',board:'map',posting:true}),
    ...responses('대기실',receiver===1)
  ],{incident:true,wet:true})
}
function rest(r){
  const place=r.pick(['대기실','안내대'])
  return card('relief','교대 지점','쉬고 와요, 이번엔 내가','동료가 자리를 맡았어요. 진우도 시원한 물을 한 잔 마셨어요.',6,[
    route(places[points.indexOf(place)][0],'인계 메모',place+'에 남은 일을 전해요.',{calm:true,board:'field'}),
    ack(place,'인계 완료',true),
    move('table','water','물병을 들어 잠시 쉬어요.','마개가 있는 하늘색 물병을 들어요.',
      marks([['bell','손종'],['bottle','물병'],['egg','셰이커']],'bottle','잠깐 쉬어도 돼요. 물병을 집어 보세요.'),{calm:true,cue:'pour'})
  ],{incident:true})
}

const propNames={sticks:'드럼 스틱',ring:'탬버린',egg:'셰이커',bell:'손종'}
const colours=['산호','민트','보라']
function props(r,itemCount,avoid='',readOrder=itemCount>1){
  const items=r.shuffle(Object.keys(propNames)).slice(0,3)
  if(avoid){
    const found=items.indexOf(avoid)
    if(found<0)items[1]=avoid
  }
  const order=itemCount===1&&avoid?[avoid]:r.shuffle(items).slice(0,itemCount)
  const target=r.int(3),dest=colours[target]
  const shapes={sticks:'나무 막대 한 쌍',ring:'쇠판 달린 둥근 틀',egg:'줄무늬 달걀 모양',bell:'손잡이 달린 금빛 종'}
  const rows=order.map((item,i)=>[itemCount===1?'소품':i?'다음':'먼저',shapes[item]])
  rows.push(['상자',dest+'색 · '+(target+1)+'번'])
  const request=done=>readOrder?{slip:{title:'무대팀 요청서',rows,done},
    clue:'무대팀 요청서. '+rows.map(([tag,text],j)=>tag+' '+text+(j<done?' 준비 완료':'')).join('. ')}:{}
  const steps=order.map((item,i)=>move('table','prop',
    readOrder?(i?'요청서에서 남은 소품을 찾아요.':'요청서의 첫 소품을 찾아요.'):(i?'다음 요청':'무대팀 요청')+' · '+propNames[item]+' 집기',
    {sticks:'나란히 놓인 나무 막대 두 개예요.',ring:'동그란 테두리에 작은 쇳조각이 달렸어요.',egg:'손잡이가 달린 달걀 모양이에요.',bell:'금빛 종에 나무 손잡이가 달렸어요.'}[item],
    items.map(id=>id===item?button(id,propNames[id]):{id,label:propNames[id],bad:readOrder?
      order[i+1]===id?'다음 차례예요. 순서를 맞춰요.':'무대팀이 요청한 모양과 달라요.':
      '요청 목록에 적힌 ‘'+propNames[item]+'’ 표시를 찾아요.'}).filter(a=>!order.slice(0,i).includes(a.id)),
    {chosen:order.slice(0,i),cue:item==='bell'?'bell':'beat',...request(i)}))
  steps.push(move('table','pack',readOrder?'요청서대로 상자 색과 번호를 맞춰요.':dest+'색 상자에 소품을 담아요.',dest+'색 '+(target+1)+'번 상자예요.',
    marks(colours.map((label,i)=>['case'+i,label+' '+(i+1)]),'case'+target,readOrder?'옆 팀 상자예요. 색과 번호를 봐요.':'옆 팀의 상자예요. 번호와 색을 더 확인해요.'),
    {source:{id:'parcel',label:'소품'},type:'drag',cue:'slide',...request(order.length)}))
  steps.push(move('table','close','상자 잠금쇠를 내려 고정해요.','손잡이를 따라 한 뼘 정도 문질러요.',
    [button('latch','잠금쇠')],{type:'swipe',distance:110,cue:'stamp'}))
  steps.push(move('board','release','무대팀의 전환 완료 신호를 받아요.','큰 동그라미가 있는 확인등을 눌러요.',
    [button('ready','신호 확인')],{cue:'bell',calm:true,banner:'무대팀 확인',screen:'전환 완료'}))
  return card('props','소품대','소품 인계','무대팀이 '+dest+'색 상자를 받았어요. 다음 팀 준비 끝!',2,steps,{items,order,target})
}
function pulse(r,count,free){
  const sides=['왼쪽','가운데','오른쪽']
  const cues=Array.from({length:count},()=>r.int(3))
  const steps=cues.map((n,i)=>{
    const low=free?r.pick([.39,.52,.6]):.48
    return move('board','cue',(i+1)+'번째 박자 · 불이 켜진 팻말을 들어요.',
      '빛이 목표 구간 안에 올 때 '+(n+1)+'번을 눌러요.',
      marks(sides.map((label,i)=>['lamp'+i,label]),'lamp'+n,'무대팀이 켠 표시등과 같은 짝을 들어요.'),
      {type:'timing',seconds:free?1.26+r.float()*.9:1.85-i*.1,low,high:Math.min(.95,low+(free?.31:.39)),cue:'beat',lamp:n,clue:sides[n]+' 표시등이 켜졌어요.',banner:'리허설 · '+(i+1)+' / '+count,screen:'응원 연습'})
  })
  steps.push(move('board','applause','모두 함께 마지막 별을 흔들어요!','별을 좌우로 쓸어 관객과 마지막 동작을 맞춰요.',
    [button('star','별 흔들기')],{type:'swipe',distance:185,cue:'cheer',banner:'다 같이',screen:'마지막 별'}))
  return card('clap','관객석 앞','응원단과 한 박자','드러머가 이쪽을 보고 웃었어요. 손팻말이 객석 끝까지 이어졌어요.',7,steps)
}
function missing(r){
  const dest=r.int(3),name=colours[dest]+' '+(dest+1)
  return card('missing','반납대','상자가 하나 비어요','본부가 먼저 받았대요. 실물 두 개와 인수증 한 장, 모두 맞아요.',5,[
    move('table','absent','세 칸 중 비어 있는 곳을 찾아요.',name+' 칸이 비었어요. 그대로 표시해요.',
      marks(colours.map((c,i)=>['case'+i,c+' '+(i+1)]),'case'+dest,'그 칸에는 상자가 있어요. 빈 칸 번호를 확인해요.'),{cue:'paper'}),
    move('radio','receipt',name+' 상자의 인수증을 찾아요.','이전 조가 남긴 '+name+' 기록을 열어요.',
      marks(colours.map((c,i)=>['case'+i,c+' '+(i+1)]),'case'+dest,'다른 상자의 메모예요. 빈 칸 번호를 다시 살펴요.'),
      {cue:'scan',banner:'이전 조 메모',screen:name+' 상자'}),
    ack('본부',name+' 받음',true)
  ],{incident:true,target:dest})
}
function supper(r,readOrder=false){
  const number=r.pick([12,16,21,24])
  const codes=r.shuffle([number-1,number,number+1])
  const i=r.pick([0,2]),where=points[i]
  const labels=codes.map(n=>['bag'+n,n+'번'])
  // 같은 위치끼리 누르거나 늘 가운데 줄만 읽으면 풀리지 않도록 수령표와 진열 순서를 나눈다.
  const ledger=i===0?[codes[1],codes[2],codes[0]]:[codes[2],codes[0],codes[1]]
  const rows=ledger.map(n=>[n+'번',n===number?'동료 전달':'본인 수령'])
  const role=i===0?'출연팀을 맞는':'관객 문의를 받는'
  const ticket=readOrder?{slip:{title:'식사 수령표',rows,done:0},
    clue:'식사 수령표. '+rows.map(row=>row.join(' ')).join('. ')}:{}
  const notice=readOrder?{hint:i===0?'출연팀은 대기실에서 기다려요.':'관객은 안내대에서 길을 물어요.',
    clue:'대기실은 출연팀, 본부는 일정, 안내대는 관객 문의를 맡아요.'}:{}
  const notify=route(places[i][0],number+'번 식사',readOrder?role+' 동료에게 메모를 건네요.':where+'에 수령 메모를 건네요.',{calm:true,board:'field',...notice})
  if(readOrder){
    for(const a of notify.actions)if(a.bad)a.bad=a.id==='office'?'본부는 공연 일정을 맡아요.':a.id==='lounge'?'대기실은 출연팀을 맞아요.':'안내대는 관객을 맞아요.'
  }
  return card('supper','휴게 천막','한 사람의 저녁',
    '“제 것도 남겨 두셨네요.” 마지막 근무자에게서 답이 왔어요.',8,[
      move('table','supper',readOrder?'근무 중인 동료에게 가져다줄 봉투를 찾아요.':'교대가 늦는 '+number+'번의 식사 봉투를 찾아요.',
        readOrder?'동료 전달 칸의 번호를 봐요.':'봉투에 붙은 '+number+'번 수령표를 확인해요.',
        marks(labels,'bag'+number,readOrder?'본인이 찾을 식사는 남겨 둬요.':'다른 사람이 받을 식사예요. 수령표 번호를 다시 맞춰요.'),{cue:'paper',calm:true,...ticket}),
      notify,
      ack(where,number+'번 수령',true)
    ],{incident:true,codes})
}
function interference(r,show,legacy=false){
  const offsets=[25,15,5]
  const times=offsets.map(minutes=>clock(show-minutes))
  const latest=r.pick(times)
  const options=r.shuffle(times).map((time,k)=>['hour'+k,time])
  const correct=options.find(pair=>pair[1]===latest)[0]
  const prior=clock(show),partial=latest.slice(0,3)+'?'+latest.at(-1)
  const lead=offsets[times.indexOf(latest)]
  const clue='처음 들은 시각 '+partial+'. 공연은 '+prior+', 점검은 공연 '+lead+'분 전이에요.'
  const choices=options.map(([id,label])=>{
    if(id===correct)return button(id,label)
    const difference=offsets[times.indexOf(label)]
    return {id,label,bad:'그건 '+difference+'분 전이에요. '+lead+'분을 빼 보세요.'}
  })
  return card('noise','무전 지점','끊긴 무전 한마디',
    '“맞아요. '+latest+'입니다.” 미처 못 들은 한 자리까지 확인했어요.',9,[
      move('radio','check','몇 시인지 잘 안 들려요. 다시 말해 달라고 해요.','빈칸을 추측하지 않고 한 번 더 들어요.',
        [button('repeat','다시 요청')],{cue:'radio',banner:'점검 시각',screen:partial,prior,partial,clue:'잡음 때문에 점검 시각 한 자리가 안 들려요. '+partial,calm:true}),
      move('radio','time','처음 들은 숫자와 맞춰 봐요. 점검은 몇 시죠?',prior+'에서 '+lead+'분을 빼고 처음 들은 숫자와 맞춰요.',
        choices,{cue:'scan',banner:'공연 '+prior,screen:lead+'분 전 점검',prior,partial,lead,calm:true,clue}),
      transmit('점검 '+latest,false,legacy)
    ],{incident:true})
}
function transfer(r,when,critical,legacy=false){
  const text=clock(when),placesOrder=r.shuffle([0,2])
  const misheard=critical&&!legacy?r.int(2):-1
  const steps=[press('본부 확정','최종 공연 시각을 수신해요.',text+' 시작')]
  for(const [n,i] of placesOrder.entries()){
    const dest=places[i][0],name=points[i]
    steps.push(route(dest,text,purpose[dest]+'에게 최종 시각을 전해요.',{board:'field',sent:n?places[placesOrder[0]][0]:''}))
    if(!legacy){
      // 마지막 인계에는 한 쪽만 이전 시각을 읽는다. 어느 쪽인지는 근무마다 다르다.
      const mismatch=critical?n===misheard:r.int(3)===0
      const heard=mismatch?clock(when-10):text
      steps.push(readBack(name,text,heard))
      if(mismatch)steps.push(transmit('정정 · '+text,critical),ack(name,text+' 확인',critical))
    }else steps.push(ack(name,text+' 확인'))
  }
  return card('handoff','진행 본부','두 곳의 시계를 맞춰요',
    '대기실과 안내대 모두 '+text+'! 관객과 연주자가 동시에 만났어요.',1,steps,{critical})
}
function returnRadio(r){
  const target=r.int(3),no=target+1
  return card('close','반납대','오늘의 마지막 교신','“내일은 제가 불러 드릴게요.” 후임자가 메모를 받았어요.',5,[
    route('gate','퇴장로','퇴장로 표식을 안내대에 전달해요.',{calm:true,board:'field'}),
    ack('안내대','퇴장 확인',true),
    transmit('다음 조 인계',true,true),
    move('table','return','무전기 '+no+'번을 같은 번호에 꽂아요.','번호가 '+no+'인 충전대를 찾아요.',
      marks([0,1,2].map(i=>['dock'+i,(i+1)+'번']),'dock'+target,'다른 조가 찾을 수 있게 각자 번호에 꽂아요.'),
      {type:'drag',source:{id:'radio',label:'무전기 '+no},cue:'stamp',calm:true})
  ],{target})
}

function shifts({shift,seed,free,legacy=false,edition=3}){
  const recording=!legacy&&edition>=3
  const r=dice(seed),last=shift===3
  const time=[16*60+50,18*60+5,18*60+40,20*60+10][shift]+(free?5*r.int(5):0)
  if(free){
    const events=r.shuffle([()=>delay(r,time,legacy,recording),()=>callBand(r,true,legacy),()=>missing(r),()=>rest(r),()=>supper(r,true),scheduled=>interference(r,scheduled,legacy)])
    const next=r.pick(['오늘의 밤','모래 바다','달무리','저녁놀'])
    const plans=[sheet(r,legacy?time-10:time,next,false,false,!legacy),radioTest(r,false,legacy),callBand(r,false,legacy)]
    // 두 번째 사건에서는 앞서 공지한 시간을 쓴다. 근무표를 뽑는 순서는 구판과 같다.
    const start=r.pick(plans),first=events[0](time)
    const current=first.id==='shower'?time+20:time
    const work=[start,first,props(r,1+r.int(2),'',true),pulse(r,2+r.int(3),true)]
    const second=events[1](current)
    const finalTime=second.id==='shower'?time+20:current
    work.push(second,transfer(r,legacy?time+50:finalTime,false,legacy))
    if(last)work.push(returnRadio(r))
    return work
  }
  if(shift===0){
    const band=callBand(r,false,legacy)
    return [radioTest(r,true,legacy),sheet(r,time,band.team),r.pick([rest,missing,interference])(r,time,legacy),band,props(r,1),pulse(r,2,false)]
  }
  if(shift===1){
    const band=callBand(r,true,legacy)
    return [sheet(r,time,band.team,false,false,!legacy),band,props(r,1,'sticks'),r.pick([supper,missing,rest])(r),pulse(r,3,false),returnRadio(r)]
  }
  if(shift===2){
    const band=callBand(r,false,legacy)
    const rainy=[radioTest(r,false,legacy),delay(r,time,legacy,recording),sheet(r,time+20,band.team,true,!legacy,!legacy),r.pick([rest,interference,missing])(r,time+20,legacy),
      legacy?transfer(r,time+20,false,true):props(r,2)]
    return rainy.map(c=>({...c,wet:true}))
  }
  return [callBand(r,false,legacy),props(r,2),r.pick([()=>supper(r,true),interference,missing])(r,time,legacy),transfer(r,time,true,legacy),pulse(r,4,false),returnRadio(r)]
}

// 새 수첩에서는 엄지가 같은 구역을 기계적으로 누르는 대신 들은 내용을 구분해 기록한다.
export function deck(options){
  const route=shifts(options)
  if(options.legacy||options.edition===2)return route
  const record=dice(options.seed+49003),replyNames=dice(options.seed^0x269cd)
  for(const task of route){
    if(task.id==='shower'&&(options.edition??episode.edition)>=5)recordCorrection(task)
    const index=task.steps.findIndex(s=>s.kind==='ack')
    if(index<0)continue
    const reply=task.steps[index]
    const site=reply.banner.split(' ')[0]
    if(task.id==='call'||task.id==='alike'){
      if((options.edition??episode.edition)>=4)checkCall(task,replyNames)
      task.steps[index]=logMessage(record,site,task.team+' 출발','이동 중',['공연 중','입장 완료'],
        '대기실의 회신을 듣고 팀의 상태를 기록해요.','방을 나섰지만 아직 무대에 닿지 않았어요.')
    }else if(task.id==='relief'){
      task.steps[index]=logMessage(record,site,'제가 맡았어요','교대 완료',['응답 없음','대기 요청'],
        '동료의 답에 맞는 인계 기록을 골라요.','동료가 직접 맡겠다고 답했어요.')
    }else if(task.id==='supper'){
      task.steps[index]=logMessage(record,site,reply.screen,'수령 완료',['미수령','반납'],
        '식사 봉투를 어디까지 전달했나요?','수령자가 받았다는 연락을 확인해요.')
    }else if(task.id==='close'){
      task.steps[index]=logMessage(record,site,'모두 나갔어요','퇴장 완료',['입장 중','안내 필요'],
        '안내대의 마지막 연락을 교대 일지에 남겨요.','퇴장로에 손님이 남았는지 확인해요.')
    }
  }
  return route
}
