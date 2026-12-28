import {dice} from './dice.js'

// 같은 테이블을 주문받는 사람, 만드는 사람, 건네는 사람이 서로 다른 단서로 본다.
const drinks=['자몽차','라임소다','콜라']
const extras=['치즈','피클','토마토']
const crew=['진우','서윤','민재']
const positions={jinwoo:'카운터',seoyun:'조립대',minjae:'포장대'}
const day=['첫 손님','소나기','리허설','축제팀']
const art={
  아랫빵:'base',윗빵:'crown',양상추:'lettuce',패티:'patty',치즈:'cheese',피클:'pickle',토마토:'tomato',
  노을버거:'burger',치즈버거:'double',감자튀김:'fries',주스:'juice',자몽차:'juice',라임소다:'lime',콜라:'cola',
  쟁반:'tray',봉투:'bag',배달:'bag',포장:'bag',매장:'tray',버거상자:'box',음료:'cola',물티슈:'napkin',냅킨:'napkin',동전:'token',
  민재:'minjae',서윤:'seoyun',진우:'jinwoo',배달기사:'courier',손님:'guest',주방:'seoyun',포장대:'minjae',카운터:'jinwoo'
}
function card(id,zone,title,reply,note,steps){return {id,zone,title,reply,note,steps,critical:false,incident:false}}
function tagged(text,item){return {label:text,art:item||art[text]||'ticket'}}
function norm(o){return typeof o==='string'?tagged(o):o}
function source(o){return {...norm(o),id:'hand'}}
function one(scene,prompt,hint,obj,cue='tap',type='tap',options={}){
  if(scene==='wash')options={...options,clue:'실제로는 흐르는 물에 비누로 30초 이상 손을 씻어요.'+(options.clue?' '+options.clue:'')}
  return {scene,prompt,hint,cue,type,actions:[{...norm(obj),id:'a0'}],...options}
}
function clean(prompt='빵 부스러기를 쓸어 모아요',spill=false){
  return one('wipe',prompt,'천을 문질러 남은 자국까지 닦아요.','닦기','clean','swipe',{spill,calm:true,distance:160})
}
function wrap(text='포장지 양쪽을 밀어 접어요'){
  return one('wrap',text,'손으로 밀어 접거나 버튼을 눌러요.','접기','paper','swipe',{distance:142})
}
function stamp(prompt='봉인선이 맞을 때 도장을 찍어요',name='확인'){
  return one('stamp',prompt,'도장이 화살표 사이 밝은 칸에 오면 눌러요.',name,'stamp','timing',{low:.43,high:.86,seconds:1.6})
}
function ready(zone='주문표'){
  return one('print',zone+'를 꺼내요','튀어나온 종이를 눌러요.','표 뽑기','paper')
}

// 손님, 표, 도구 중 어느 정보를 다시 볼지 잘못 고른 물건에 따라 달라진다.
function mistake(scene,item,right,hint,options){
  const name=item.label
  if(scene==='gear')return (item.art==='usedGloves'?'사용한 장갑에는 세제나 이물질이 남을 수 있어요. ':'젖은 장갑은 조리 전에 바꿔요. ')+hint
  if(scene==='stack'){
    if(name===options.omit)return name+' 제외 주문이에요. 변경표를 다시 봐요.'
    if(item.art==='crown')return '윗빵으로 닫으면 아직 남은 재료를 넣을 수 없어요.'
    if(item.art==='patty'){
      const ordered=options.recipe.filter(x=>x==='패티').length
      const placed=options.built.filter(x=>x==='patty').length
      if(placed>=ordered)return '패티는 이미 '+ordered+'장 올렸어요. 한 장 더 올리면 다른 메뉴가 돼요.'
      return placed?'두 번째 패티를 올릴 순서가 아니에요. 층 사이에 빠진 재료가 있는지 살펴요.':'패티를 올릴 차례가 아니에요. 받쳐 줄 재료가 먼저예요.'
    }
    return name+' 차례가 아니에요. 순서표에서 쌓은 층 다음을 찾아요.'
  }
  if(scene==='seat'&&item.art==='reserved')return '예약표가 있어요. 사용 예정인 자리예요.'
  if(scene==='seat'&&item.art==='occupied')return '가방이 남아 있어요. 손님이 돌아오는 중일 수 있어요.'
  if(scene==='people'&&name in positionsByName)return name+' 담당은 '+positionsByName[name]+'예요. '+hint
  if(scene==='cups'&&drinks.includes(name))return name+' 잔은 손님 요청과 달라요. 주문표의 음료 이름을 봐요.'
  if(options.ticketKind==='담당')return name==='음료대'?'음료대는 컵에 채울 음료 주문을 받아요. 버거를 만드는 곳을 찾아요.':'포장대는 완성된 버거를 넘겨받아요. 먼저 재료를 쌓을 곳으로 보내요.'
  if(options.ticketKind==='변경')return name+' 표식이 붙으면 다른 재료가 빠져요. 손님의 요청과 대조해요.'
  if(['queue','bag','people','pack'].includes(scene)){
    if(name.startsWith('B-')&&!right.label.startsWith('B-'))return '배달 '+name+' 표시예요. 같은 숫자라도 받는 사람이 달라요.'
    if(name.startsWith('매장 ')&&right.label.startsWith('B-'))return name+' 손님은 매장에서 기다려요. 기사님은 앱 번호를 보여 줘요.'
    if(name==='폐기'||name==='모두 완료')return name+' 처리하면 나중에 올 손님의 표가 사라져요.'
    if(name.endsWith('대기'))return name+' 줄에 놓으면 같은 주문이 두 번 나갈 수 있어요.'
    return name+' 표와 섞이면 엉뚱한 주문이 나가요. '+hint
  }
  if(name==='결제 취소')return '결제를 취소하면 받은 금액의 승인이 풀려요. 수령이 끝난 주문을 마감해요.'
  if(name.includes('취소'))return '‘'+name+'’ 버튼을 누르면 유효한 주문이 취소돼요.'
  if(name.includes('결제')||name==='새 주문')return '‘'+name+'’ 버튼을 누르면 같은 금액이 두 번 청구될 수 있어요.'
  if(name.includes('임의'))return '손님이 원치 않는 맛이거나 먹을 수 없는 재료일 수 있어요.'
  if(name==='품절 숨김')return '기다린 손님이 다른 음료를 고를 기회를 잃어요.'
  return '‘'+name+'’ 선택은 주문과 달라요. '+hint
}
const positionsByName={진우:'카운터',서윤:'주방',민재:'포장대'}

// 한 받침에 네 세트까지 놓는다. 일부만 전달할 때에는 마지막 한 세트를 포함하지 않는다.
export function mealGroups(count){
  const n=Math.ceil(count/4)
  return Array.from({length:n},(_,i)=>Math.floor(count/n)+(i<count%n?1:0))
}

export function orders({shift=0,seed=1,role='jinwoo',free=false,legacy=false,edition=6}){
  const r=dice(seed)
  const peak=!free&&shift===3, prep=!free&&shift===2, later=peak||prep||free&&r.int(2)===1
  const kitchen=!legacy&&edition>=4
  const readBack=!legacy&&edition>=5
  const change=free||shift>0
  const num=peak?100:prep?72:free?10+r.int(89):[21,36][shift]
  const numeral=String(num), ticket=numeral+'번', order='B-'+num
  const rain=shift===1||free&&r.int(4)===0
  const table='매장 '+num, outside='포장 '+num
  const here=later||!change||r.int(2)===0
  const product=(!change||peak)?'노을버거':r.pick(['치즈버거','노을버거'])
  const drink=peak?'콜라':change?r.pick(drinks):'자몽차'
  const omit=peak?'피클':r.pick(['피클','토마토'])
  const count=peak?12:prep?6:free?r.int(6)+3:2
  const [first,left]=legacy?(peak?['19:00','19:20']:['16:30','16:45']):
    [['11:15','11:30'],['12:45','13:00'],['16:30','16:45'],['19:00','19:20']][shift]
  const zone=positions[role], hand=role==='jinwoo'?'서윤':role==='minjae'?'진우':'민재'
  const others=crew.filter(x=>x!==({jinwoo:'진우',seoyun:'서윤',minjae:'민재'})[role])

  // 아이템의 위치는 섞어 두지만 손님이 요청한 내용은 해당 교대 내내 보존한다.
  function choose(scene,prompt,hint,correct,distractors,cue='tap',options={}){
    const right=norm(correct)
    const items=r.shuffle([right,...distractors.map(norm)])
    const amounts=!legacy&&scene==='pos'&&items.every(x=>/^\d+(?:개|명|세트)/.test(x.label))
    if(amounts)items.sort((a,b)=>parseInt(a.label)-parseInt(b.label))
    const actions=items.map((item,i)=>item===right?{...item,id:'a'+i}:{...item,id:'a'+i,bad:mistake(scene,item,right,hint,options)})
    return {scene,prompt,hint,type:'tap',cue,actions,amounts,...options}
  }
  function move(scene,object,prompt,hint,to,other,cue='slide'){
    return choose(scene,prompt,hint,to,other,cue,{type:'drag',source:source(object)})
  }
  function key(prompt,hint,correct,...others){
    return choose('pos',prompt,hint,correct,others,'scan')
  }
  function confirm(person,object,prompt){
    const labels=crew.filter(v=>v!==person&&others.includes(v)).slice(0,1)
    const clue=[person,...labels].map(name=>name+' '+positionsByName[name]).join(', ')
    return {...move('people',object,prompt,'주방은 서윤, 포장대는 민재, 카운터는 진우가 맡아요.',person,labels,'bell'),clue}
  }
  function counterDone(who,memo=''){
    return one('reply',who+'의 답신을 열어 확인해요.','전달한 번호와 수령 내역을 확인해요.',who+' 확인','radio','tap',{from:who,calm:true,memo})
  }
  function match(code,other,heading='주문표를 맞춰요'){
    return choose('queue',change&&!legacy?heading:heading+' · '+code,'숫자뿐 아니라 매장·포장·배달 표시까지 맞춰요.',code,other,'scan',
      legacy?{}:{request:code,clue:'주문 쪽지에는 '+code+' 표시가 있어요.'})
  }
  function firstSlip(){
    // 기존 두 장의 추첨은 그대로 소비해 다음 재료, 돌발 주문과 같은 난수 흐름을 보존한다.
    const prior=match(table,[order],'매장 주문 찾기')
    if(legacy)return prior
    if(edition<6)return {...prior,prompt:'안에서 드시는 손님의 표를 찾아요.',request:'21번 · 홀에서 식사',clue:'21번 손님은 안에서 먹고 갈 거래요.'}
    const choices=prior.actions.slice()
    choices.splice(dice(seed+7381).int(3),0,{id:'a2',label:'매장 12',art:'ticket',bad:'받는 곳은 맞지만 12번은 다른 손님이에요. 번호의 두 자리 순서를 봐요.'})
    return {...prior,checkSlip:true,request:'21번 · 쟁반 요청',prompt:'번호와 받는 방법이 맞는 표를 골라요.',
      clue:'손님 쪽지. 21번, 쟁반에 담아 주세요. 매장의 식탁에서 드실 거래요.',
      hint:'숫자 두 자리와 쟁반 그림을 함께 확인해요.',
      actions:choices.map((item,i)=>item.label===order?
        {...item,id:'a'+i,bad:'21은 맞지만 B가 붙은 표는 배달이에요. 기사님이 가져갈 주문은 따로 둬요.'}:
        {...item,id:'a'+i})}
  }
  function cup(){
    const options=drinks.filter(n=>n!==drink)
    return [
      choose('cups',!legacy?'주문 쪽지를 보고 음료를 골라요.':drink+' 컵을 받침대에 올려요','주문한 음료는 '+drink+'예요.',drink,options,'tap',
        legacy?{}:{request:ticket+' '+drink,clue:'고객 음료 '+drink}),
      one('pour',drink+' 잔을 목표선까지 채워요','잔의 밝은 칸에 체크가 켜지면 손을 떼요.',drink,'pour','hold',
        {low:.58,high:.9,seconds:1.65,flavor:art[drink]}),
      move('pack',drink,'완성된 잔을 '+ticket+' 자리에 놓아요','주문번호가 '+ticket+'인 받침을 확인해요.',
        tagged(ticket,'tray'),[tagged((num+1)+'번','tray')])
    ]
  }
  function wash(afterCleaning=false){
    const prompt=readBack&&afterCleaning?'청소 장갑을 벗고 손을 씻어 말려요.':'손을 씻고 물기를 닦아요'
    return one('wash',prompt,'다른 일을 마친 뒤 깨끗하게 다시 준비해요.','손 씻기','clean','swipe',{distance:138,calm:true})
  }
  function cleanStart(){
    // 첫 두 근무에서 익힌 세 단계를 후기 단체 주문에서는 한 번의 쓸기로 이어 간다.
    if(kitchen&&later)return card('protect','조립대','조립 전 준비','손을 씻고 말린 뒤 새 장갑으로 바꿨어요. 조립을 시작해요.',7,[
      one('wash','손 씻기 → 물기 닦기 → 새 장갑까지 이어요.',
        '마지막 준비까지 한 번에 쓸거나 단추를 눌러요.','조리 준비','clean','swipe',{
          freshKit:true,distance:193,calm:true,clue:'손을 씻고 말린 뒤 새 식품용 장갑을 껴요.'})
    ])
    const task={...wash(),prompt:'주문표를 내려놓고 다시 손을 씻어요.',washOnly:true}
    const dry=one('wash','종이타월로 손의 물기를 닦아요.','손가락 사이까지 닦고 나서 장갑을 골라요.','물기 닦기','paper','swipe',{distance:110,calm:true,drying:true})
    return card('protect','조립대','조립 직전 손 씻기','씻고 말린 손에 새 식품용 장갑을 꼈어요. 이제 조립을 시작해요.',kitchen?7:4,[
      task,dry,choose('gear','식재료를 만질 준비가 된 장갑은?',
        '기구를 다룬 뒤 손을 씻고 새 장갑을 껴요.',tagged('새 장갑','freshGloves'),
        [tagged('청소용','usedGloves'),tagged('젖은 장갑','wetGloves')],'paper',{calm:true,clue:'청소용 고무장갑, 새 식품용 장갑, 물기가 남은 장갑 중 한 쌍을 골라요.'})
    ])
  }
  let assembled=[]
  function stack(custom,combo=false){
    const layers=['아랫빵','양상추','패티']
    if(product==='치즈버거')layers.push('치즈')
    const recipe=[...layers,'토마토','피클',...(combo?['패티']:[]),'윗빵']
    layers.push(...recipe.slice(layers.length).filter(x=>!custom||x!==omit))
    assembled=layers.map(item=>art[item])
    return layers.map((item,i)=>{
      const distractors=r.shuffle([...extras,'패티','양상추','윗빵'].filter(n=>n!==item)).slice(0,2)
      if(custom&&i>=3&&!distractors.includes(omit))distractors[1]=omit
      const prompt=i===0?'아랫빵을 펴고 시작해요':item==='윗빵'?(custom?omit+' 빼고 윗빵으로 닫아요':'윗빵을 얹어 완성해요'):
        item==='패티'&&combo&&i>2?'두 장 주문 · 패티를 한 장 더 올려요':item+' 올리기'
      const task=!custom?prompt:i===0?'첫 재료를 조립지에 놓아요.':item==='윗빵'?'뺄 재료를 확인하고 마지막 층을 덮어요.':'다음 재료를 올려요 · '+(i+1)+'단계'
      const clue=product+(custom?' · '+omit+' 빼기':'')+'. 기본 순서 '+recipe.join(', ')+'. 지금까지 '+i+'층.'
      return choose('stack',task,custom?'변경표는 '+omit+' 빼기예요. 지금은 '+item+' 차례예요.':'다음 층에 '+item+' 재료를 놓아요.',
        item,distractors,item==='패티'?'sizzle':'pop',{built:layers.slice(0,i).map(x=>art[x]),menu:product,omit:custom?omit:'',recipe,combo,clue})
    })
  }
  function receive(total=1){
    const tasks=[
      key('“'+(change&&product==='치즈버거'?'치즈를 넣은 버거':product)+' 세트로 주세요.”','손님이 말씀하신 버거를 찍어요.',product,product==='노을버거'?'치즈버거':'노을버거','감자튀김'),
      {...key('손님이 주문한 세트 수량을 입력해요.','한 사람에 한 세트씩, 주문 화면의 요청을 확인해요.',total+'개',(total+1)+'개',(total>1?total-1:3)+'개'),
        register:total+'명 · 한 세트씩',clue:'손님 '+total+'명, 한 사람에 한 세트씩 주문했어요.'},
      key('“음료는 '+drink+'로 주세요.”','주문한 음료는 '+drink+'예요.',drink,...drinks.filter(x=>x!==drink)),
      key(here?'“여기서 먹고 갈게요.”':'“가져갈게요. 포장 부탁해요.”','매장에서 먹으면 쟁반, 가져가면 포장이에요.',here?'매장':'포장',here?'포장':'매장','배달'),
      ready(ticket+' 주문표')
    ]
    if(readBack){
      // 손님이 말한 특징과 주문 기기의 상품명을 대조한다.
      const cheese=product==='치즈버거'
      Object.assign(tasks[0],{
        prompt:cheese?'“치즈 한 장 들어간 세트로 주세요.”':'“치즈 없이 기본 버거 세트로 주세요.”',
        register:cheese?'치즈 추가 요청':'기본 세트 요청',
        clue:'기본 메뉴는 노을버거, 치즈가 든 메뉴는 치즈버거예요. 감자튀김은 곁들임이에요.'
      })
      for(const a of tasks[0].actions)if(a.bad){
        a.bad=a.label==='감자튀김'?'감자튀김은 곁들이는 메뉴예요. 먼저 세트의 버거를 골라요.':
          cheese?'이 버거에는 치즈가 들어가지 않아요. 손님의 추가 요청을 확인해요.':'치즈가 들어간 메뉴예요. 손님이 원한 기본 세트를 찾아요.'
      }
      const tea=drink==='자몽차',lime=drink==='라임소다'
      Object.assign(tasks[2],{
        prompt:tea?'“탄산 말고 차로 바꿔 주세요.”':lime?'“과일 향이 나는 탄산으로 바꿔 주세요.”':'“음료는 바꾸지 말고 기본으로요.”',
        register:'기본 음료 · 콜라',
        clue:'기본 음료는 콜라, 과일 탄산은 라임소다, 탄산 없는 차는 자몽차예요.'
      })
      for(const a of tasks[2].actions)if(a.bad){
        a.bad=tea?a.label+'에는 탄산이 있어요. 손님은 탄산 없는 차를 원해요.':lime?
          a.label==='자몽차'?'차에는 탄산이 없어요. 과일 향과 탄산을 모두 확인해요.':'기본 음료 대신 과일 향이 나는 탄산을 찾고 계세요.':
          a.label+'는 변경 음료예요. 단말기의 기본 음료를 확인해요.'
      }
    }
    if(!legacy){
      for(const choice of tasks[1].actions)if(choice.bad){
        const value=parseInt(choice.label)
        choice.bad='손님은 '+total+'명인데 '+value+'세트를 찍었어요. '+(value>total?'더 결제될 수 있어요.':'모두 받기에는 부족해요.')
      }
      if(edition>=3)Object.assign(tasks[3],{
        type:'drag',source:{id:'bill',label:'주문표',art:'ticket'},
        clue:'손님이 요청한 식사 방식에 맞춰 주문표를 끌어 놓거나 단추를 눌러요.'
      })
      Object.assign(tasks[4],{type:'swipe',distance:102,prompt:'출력한 주문표를 잡아당겨요.',hint:'인쇄된 종이를 쓸어 올리거나 버튼을 길게 눌러요.'})
    }
    return tasks
  }
  function split(){
    // 주방에서는 주문을 다시 받지 않고 먼저 만들 수량과 변경표를 대조한다.
    if(!legacy&&role==='seoyun')return [
      match(table,[order,'매장 '+(num-1)],'카운터에서 온 조리표'),
      key('총 '+count+'세트 · 한 분만 나중에 와요','먼저 오는 분들의 것만 준비해요.',(count-1)+'개',count+'개','1개'),
      move('queue',tagged(omit+' 제외','tag'),'한참 뒤 만들 버거에 변경표를 붙여요',
        '나중에 오는 손님의 버거 한 개예요.',left+' 1개',[first+' '+(count-1)+'개'],'stamp'),
      stamp('표식과 밝은 칸이 겹치면 확인해요','주방 확인')
    ]
    return [
      match(table,[order,'매장 '+(num-1)],'먼저 결제한 표'),
      key('한 명은 나중에 · '+count+'개 중 먼저 줄 수량 입력','전체 '+count+'개에서 마지막 한 개를 남겨요.',(count-1)+'개',count+'개',(count-2)+'개'),
      move('queue',tagged('1개 남김','ticket'),'한 개만 '+left+' 수령 칸으로','손님이 동의한 두 번째 시각은 '+left+'예요.',left,[first]),
      move('queue',tagged(omit+' 빼기','tag'),'늦게 받는 한 개에 '+omit+' 빼기 표시','먼저 나갈 주문은 기본이에요.',left+' 1개',[first+' '+(count-1)+'개'],'stamp')
    ]
  }
  // 동료에게 다시 읽어 달라고 한 시간과 제외 재료를 맞춰 본다.
  function crossCheck(person){
    const expected=left+' · '+omit+' 제외'
    const alt=omit==='피클'?'토마토':'피클'
    const reply=r.pick([expected,first+' · '+omit+' 제외',left+' · '+alt+' 제외'])
    const changed=expected!==reply
    const hint=changed?(reply.slice(0,5)===left?'수령 시각은 맞지만 뺄 재료가 달라요.':'예정보다 먼저 만들면 마지막 손님은 식은 버거를 받아요.'):
      '수령 시각과 제외 재료가 모두 일치해요.'
    const ok=tagged(readBack&&role==='seoyun'?'내용 일치':'인계 완료','ticket'),fix=tagged('정정 전송','ticket')
    const step=choose('pos','손님 요청과 '+person+'의 답신이 맞나요?',hint,changed?fix:ok,[changed?ok:fix],'radio',
      {calm:true,comparison:{expected,reply,person},clue:'요청 '+expected+'. '+person+' 답신 '+reply+'.'})
    step.actions.find(a=>a.bad).bad=hint
    return step
  }
  function pass(critical=false){
    const who=role==='seoyun'?'민재':role==='minjae'?'서윤':'주방'
    const memo=left+' 한 개 · '+omit+' 빼기'
    const steps=role==='jinwoo'?[
      confirm('서윤',omit+' 빼기','버거 재료 변경을 주방에 알려요'),
      confirm('민재',left+' 1개','포장대에 수령 시간을 알려요'),
      key('동료에게 늦는 수량과 시간을 확인해요','약속한 시각과 남은 수량을 같이 확인해요.',left+' 1개',first+' 1개',left+' '+count+'개'),
      counterDone('민재',memo)
    ]:role==='seoyun'?[
      move('pack',tagged(omit+' 빼기','tag'),'변경 표식을 '+ticket+' 버거에 붙여요','매장에서 늦게 받는 한 세트예요.',tagged(table,'box'),[tagged(order,'box')],'stamp'),
      confirm('민재',tagged(ticket,'box'),'마지막 버거를 포장 담당에게 건네요'),
      counterDone(who,memo)
    ]:[
      match(left+' 1개',[first+' 1개',left+' '+count+'개'],'남은 주문 확인'),
      confirm('서윤',left+' 1개','남은 한 개를 주방에 확인해요'),
      counterDone(who,memo)
    ]
    if(!legacy){
      const check=crossCheck(role==='jinwoo'?'민재':who)
      // 답신을 확인한 뒤에 실물을 전달한다. 구판은 진행 중인 단계 번호와 응답을 지킨다.
      steps.splice(readBack&&role==='seoyun'?1:steps.length-1,0,check)
    }
    return {...card('pass',zone,'한 번 더 읽어 줘요',role==='jinwoo'?'주방도 포장대도 한 개를 남겼어요.':role==='seoyun'?'민재가 변경 표시를 보고 고개를 끄덕여요.':'“한 개 남았어. '+omit+' 빼고 만들게!”',6,steps),critical}
  }
  function seats(busy=false){
    const n=change?3+r.int(3):2
    return [
      choose('seat',change?'손님이 떠난 빈자리를 찾아 정돈해요':'비어 있는 '+n+'번 자리를 정돈해요','소지품이 남은 자리는 동료에게 사용 여부를 확인해요.',
        tagged(n+'번','clear'),[tagged((n+1)+'번','occupied'),tagged((n-1)+'번','reserved')],'tap',{calm:true}),
      clean('이용이 끝난 '+n+'번 식탁을 닦아요',busy),
      move('seat',tagged('자리표','tag'),'준비된 '+n+'번에 새 자리표를 놓아요','방금 정돈한 '+n+'번 자리예요.',
        tagged(n+'번','clear'),[tagged((n+1)+'번','occupied'),tagged((n-1)+'번','reserved')]),
      ...legacy?[]:[wash()]
    ]
  }
  function packItems(target,other,objects){
    return objects.map((object,i)=>({...move('pack',object,object+' · '+target+'에 담아요','두 표의 번호와 종류를 함께 맞춰요.',
      tagged(target,target.startsWith('매장')?'tray':'bag'),[tagged(other,other.startsWith('매장')?'tray':'bag')]),
      packed:objects.slice(0,i).map(x=>art[x])}))
  }
  function pack(){
    const target=here?table:outside, other=here?order:table
    return card('pack','포장대','한 세트를 채워요','세 가지가 모두 모였어요.',5,[
      match(target,[other,'매장 '+(num+1)],'준비된 주문 찾기'),
      ...packItems(target,other,[product,'감자튀김',drink]),
      stamp('라벨이 가운데 오면 확인 도장을 찍어요',ticket)
    ])
  }
  function present(st){
    if(legacy)return st
    const facts=st.actions.map((a,i)=>{
      const side=i?'오른쪽':'왼쪽'
      a.claim=a.label
      a.label=side
      return side+' '+a.claim
    })
    st.clue='내가 든 표 '+st.source.label+'. '+facts.join(', ')
    return st
  }
  function handoff(to,via,other){
    const label=via===order?'배달기사':'손님'
    const plate=tagged(via,via===table?'tray':'bag')
    if(via===table)plate.sets=later?count-1:1
    const instruction=plate.sets>1?'묶음 수량을 세고 주문표를 건네요.':'받을 분의 표와 번호 앞글자까지 맞춰요.'
    const result=present(move('people',plate,legacy?to:instruction,'상대가 보여 준 전체 번호를 확인해요.',
      tagged(via,art[label]),[tagged(other,art[label==='손님'?'배달기사':'손님'])],'bell'))
    if(plate.sets>1){
      result.source.label=via+' ×'+plate.sets
      const lots=mealGroups(plate.sets)
      result.clue='준비된 묶음은 '+lots.join('세트, ')+'세트. 먼저 드릴 '+plate.sets+'세트의 주문표예요. '+(result.clue||'')
    }
    return result
  }
  function dispatch(){
    const firstSet=later?count-1:1
    return card('handoff','수령대','숫자는 같아도','기사님도 손님도 자기 몫을 받았어요.',3,[
      choose('bag','기사님 화면은 '+order+' · 봉투를 골라요','B가 붙은 배달 주문이에요.',tagged(order,'bag'),[tagged(table,'tray'),tagged('B-'+(num+1),'bag')],'scan'),
      handoff('앱 번호가 '+order+'인 기사님에게 전달',order,table),
      handoff(later?'매장 '+ticket+' · '+firstSet+'세트를 먼저 드려요':'매장 '+ticket+' 손님께 쟁반 전달',table,order),
      key('방금 매장에 나간 수량만 기록해요','지금 건넨 '+firstSet+'세트만 표시해요.',firstSet+(legacy?'개 전달':'세트 전달'),(firstSet+1)+(legacy?'개 전달':'세트 전달'),'배달 취소')
    ])
  }
  function finish(){
    return card('last','수령대','열두 번째 손님','다른 열한 명이 손을 흔들어요.',5,[
      choose('bag','19:20 · 피클 뺀 100번 표식을 찾아요','번호와 변경사항 두 가지를 대조해요.',tagged('100 피클×','box'),[tagged('101 피클×','box'),tagged('100 기본','box')],'scan'),
      present(move('people',tagged(table,'tray'),'기다린 한 세트, 누구의 주문일까요?','방금 오신 손님의 번호는 매장 100번이에요.',tagged(table,'guest'),[tagged('매장 101','regular')],'bell')),
      key('열한 개와 하나 · 받은 수량만 마감해요','먼저 받은 열한 명과 지금 받은 한 명을 합쳐요.','12개 완료','11개 완료','한 번 더 결제')
    ])
  }

  function randomEvent(event,offset=3){
    const switched=r.pick(drinks.filter(x=>x!==drink))
    const roll=String(num+offset)
    // 별도 주문 건만 품절이다. 원주문을 나중에 포장해도 앞뒤가 맞아야 한다.
    const sold=drinks.find(x=>x!==drink&&x!==switched)
    const ask='“'+sold+' 대신 '+switched+'로 할게요.”'
    const recipient=legacy?hand:role==='minjae'?'진우':'민재'
    const incidents={
      rush:()=>card('rush',zone,'청소하다 울린 주문 벨','먼저 주문을 맡아 준 동료 덕에 정리를 끝냈어요.',4,[
        {...confirm(hand,'다음 주문','청소 중 주문이 왔어요. '+hand+'에게 인계해요'),calm:true},
        clean('남은 소스를 마저 닦아요',true),wash(true)
      ]),
      shower:()=>card('shower','수령대','갑자기 쏟아진 비','바뀐 봉투에도 처음 번호가 붙었어요.',3,[
        match('매장 '+roll,['매장 '+(num+offset+1),'B-'+roll],'비가 와서 포장할 주문'),
        move('pack',tagged(roll+'번','box'),'손님 요청대로 '+roll+'번을 포장해요','배달이 아니라 직접 가져갈 주문이에요.',tagged('포장 '+roll,'bag'),[tagged('B-'+roll,'bag')]),
        confirm(hand,'포장 '+roll,'바뀐 표를 '+hand+'에게 넘겨요')
      ]),
      replace:()=>card('replace',zone,roll+'번 · '+sold+' 품절',switched+' 한 잔을 '+recipient+'에게 넘겼어요. 손님은 다시 결제할 필요가 없어요.',0,[
        ...legacy?[]:[key(roll+'번 · '+sold+' 품절. 먼저 할 일은?',
          '고를 수 있는 음료를 안내하고 손님의 답을 들어요.','변경 동의','임의 교체','품절 숨김')],
        choose('cups',ask,'합의한 새 음료는 '+switched+'예요.',switched,drinks.filter(x=>x!==switched),'scan',{calm:true}),
        key('기존 '+roll+'번 주문에 변경을 기록해요','새 결제 없이 원래 주문을 열어요.',roll+'번 수정',(num+offset+1)+'번 수정','신규 결제'),
        ...legacy?[]:[one('pour',roll+'번 · '+switched+' 한 잔을 채워요','밝은 칸에 도달하면 손을 떼요.',switched,'pour','hold',
          {low:.58,high:.9,seconds:1.65,flavor:art[switched]})],
        confirm(recipient,switched,roll+'번 대체 음료를 '+positionsByName[recipient]+' 담당에게 건네요')
      ]),
      relief:()=>card('relief',zone,'손목을 잠깐 쉬어요','동료에게 맡긴 진행 상황이 그대로 남아 있어요.',6,[
        {...confirm(hand,roll+'번',roll+'번을 '+(change?positionsByName[hand]+' 담당':hand)+'에게 넘겨요'),calm:true},
        counterDone(hand,'내가 맡을게. 쉬고 와!'),
        one('rest','내 물병을 들고 잠시 쉬어요','준비되면 누르세요. 휴식은 기록에 영향을 주지 않아요.','쉬어 가기','pop','tap',{calm:true}),
        ...legacy?[]:[wash()]
      ]),
      torn:()=>card('torn','출력대','희미해진 숫자 하나','오래된 표를 치우니 같은 주문이 두 번 들어가지 않아요.',3,[
        key('인계 메모 속 '+roll+'번 표를 다시 인쇄해요','새 주문을 만들지 말고 기존 번호로 출력해요.',roll+'번 출력',(num+offset+1)+'번 출력','새 주문'),
        ready('기존 번호의 재출력표'),
        move('queue',tagged('흐린 표','ticket'),'흐린 표를 폐기 칸으로 옮겨요','같은 주문이 두 번 나가면 안 돼요.','폐기',['조립 대기','전달 대기'])
      ]),
      seat:()=>card('seatEvent','창가 홀','잠깐 비운 자리','가방이 있던 자리로 주인이 돌아왔어요.',2,seats(true))
    }
    const item=incidents[event]()
    if(!legacy&&role==='seoyun'&&item.steps.at(-1).scene!=='wash')item.steps.push(wash())
    return {...item,incident:true,number:roll,...(event==='replace'?{sold:art[sold],flavor:art[switched]}:{})}
  }

  const drinksCard=()=>card('drinks','음료대',ticket+' 음료 주문','컵이 놓인 번호를 보고 동료가 받아 갔어요.',0,cup())
  const working=()=>card('wash',zone,'작업대를 비워요','다음 사람도 도구를 바로 꺼낼 수 있어요.',4,[
    clean(),wash(true),ready()
  ])
  const seating=()=>card('seating','창가 홀','다음 손님이 올 자리','다녀간 자리와 잠시 비운 자리를 구별했어요.',2,seats(rain))
  const arrivals=()=>card('ticket','카운터',day[shift]+' 주문','주방 화면에 방금 받은 주문이 떠요.',0,receive(later?count:1))
  const divide=()=>card('split',zone,peak?'열한 개와 하나':prep?'다섯 개와 하나':'나중에 올 한 사람','늦는 분의 몫이 주문표에 남아 있어요.',5,split())
  const create=(custom=false,combo=false)=>card('tower','조립대',combo?'패티 두 장 · '+omit+' 제외':custom?omit+' 없는 한 개':product+' 한 개',custom?'요청하신 재료는 빼고 완성했어요.':'순서대로 올리니 쌓인 버거가 가지런해요.',1,stack(custom,combo))
  const setAside=()=>card('change','주방 화면','변경된 버거 찾기',omit+' 없는 표만 따로 남겼어요.',5,[
    match(here||legacy?table:outside,[order,'매장 '+(num+1)],'변경 요청을 찾으세요'),
    choose('queue','손님이 빼 달라고 한 재료의 표식을 골라요.','주방 메모의 제외 요청과 같은 이름을 찾아요.',omit,extras.filter(v=>v!==omit),'paper',
      {request:omit+' 제외',clue:'손님 요청. '+omit+'만 빼 주세요.',ticketKind:'변경'}),
    move('queue',tagged(omit+' 빼기','tag'),'변경한 표를 주문 '+num+'에 붙여요','숫자 앞 글자까지 확인해요.',here||legacy?table:outside,[order],'stamp')
  ])
  const wrapping=(custom=false)=>card('wrap','조립대','따뜻할 때 감싸요','주문표가 보이는 쪽으로 상자를 놓았어요.',5,[
    wrap(),
    move('pack',tagged(custom?omit+' 빼기':'기본','tag'),'표식을 '+ticket+' 상자에 붙여요','포장대에서 구별할 수 있도록 번호를 맞춰요.',tagged(ticket,'box'),[tagged((num+2)+'번','box')],'stamp'),
    confirm('민재',tagged(ticket,'box'),'완성된 상자를 포장 담당에게 건네요')
  ])
  const bagSort=()=>card('sort','포장대','봉투와 쟁반','배달 줄과 매장 줄이 나란히 준비됐어요.',3,[
    move('pack',tagged(order,'box'),'B로 시작하는 주문은 배달 봉투로','배달용 봉투 앞에 B가 적혀 있어요.',tagged(order,'bag'),[tagged(table,'tray')]),
    move('pack',tagged(table,'box'),'매장 '+ticket+' 버거는 쟁반으로','매장에서 먹는 분은 쟁반에 받아 가세요.',tagged(table,'tray'),[tagged(order,'bag')]),
    stamp('배달 봉투에 봉인 표시를 붙여요',order)
  ])
  const orderCheck=()=>card('check','카운터','마지막 번호가 닫힐 때','수령한 손님이 고개를 끄덕여요.',6,[
    match(here?table:outside,[order,'매장 '+(num+2)],'수령표 확인'),
    key('수령이 끝난 '+ticket+' 표를 닫아요','주문 취소나 재결제 없이 수령 완료를 눌러요.',ticket+' 완료','결제 취소',(num+1)+'번 완료'),
    one('print','손님이 요청한 영수증을 건네요','다음 손님과 번호가 섞이지 않게 살펴요.','영수증','paper')
  ])
  const team=()=>card('team',zone,'다음 사람에게','주문을 시작할 동료에게 요청이 닿았어요.',6,[
    confirm(hand,numeral+'번','주문표를 '+hand+'에게 전달해요'),
    counterDone(hand,ticket+' 주문 받았어!'),
    clean('사용을 마친 작업대를 정돈해요')
  ])
  let cards=[]
  if(role==='seoyun'){
    cards.push(working())
    if(later){
      cards.push(divide())
      cards.push(card('rushTray','조립대',first+' · 기본 먼저','다른 동료와 나누어 먼저 나갈 수량을 준비했어요.',1,[
        key('먼저 나갈 기본 버거 수를 입력해요','한 명은 나중에 와요.',(count-1)+'개',count+'개','1개'),
        ...legacy?[]:cleanStart().steps,
        wrap('먼저 나가는 동료 몫까지 나눠 접어요'),
        key(left+' 수령 한 개를 다시 열어요','나중에 올 손님의 시간을 살펴요.',left+' 1개',first+' 1개',first+' '+(count-1)+'개')
      ]))
      cards.push(create(true))
      if(peak||!legacy)cards.push(card('readyLast','조립대',left+' 수령 · 마지막 하나','내용을 열어 보지 않아도 바뀐 버거를 찾을 수 있어요.',5,
        [wrap(),stamp('원 안에 '+omit+' 제외 표시를 찍어요',omit+' 빼기')]))
      cards.push(pass(peak))
    }else{
      if(change)cards.push(setAside())
      else cards.push(card('pick','주방 화면','첫 주문을 열어요','첫 버거를 만들 재료가 준비됐어요.',1,[
        firstSlip(),
        kitchen?choose('queue','조리표를 담당 작업대에 꽂아요.','버거 재료를 쌓는 사람이 이 표를 기다려요.','조립대',['음료대','포장대'],'paper',
          {type:'drag',source:source(tagged(product,'tag')),ticketKind:'담당',clue:'조리표에는 '+product+' 한 개라고 적혔어요.'}):
          choose('queue','기본 순서에서 맨 아래 재료의 이름표를 찾아요.','평평한 아랫빵부터 조립해요.','아랫빵',['윗빵','패티'],'paper',{ticketKind:'재료'}),
        one('stamp','주문표가 오면 접수 도장을 찍어요','도장이 화살표 사이 밝은 칸에 오면 눌러요.','접수','slide','timing',{low:.28,high:.87,seconds:1.9})
      ]))
      cards.push(create(change,free&&r.int(2)===1),wrapping(change))
      if(free)cards.push(drinksCard())
    }
  }else if(role==='minjae'){
    if(later){
      cards.push(bagSort(),card('mark','포장대',ticket+' 수량을 나눠요','한 세트는 주방에서 기다려요.',5,[
        key('지금 받을 인원 · '+count+'명 중 한 명 늦어요','한 분 빼고 먼저 준비해요.',(count-1)+'명',count+'명',(count+1)+'명'),
        move('queue',tagged('마지막 한 명','ticket'),'늦는 한 명은 '+left+' 표로','지금 완료하면 남은 한 세트가 화면에서 사라져요.',left,[first,'모두 완료']),
        stamp('지금 나갈 묶음에 매장 도장','매장 '+num)
      ]),dispatch(),pass(peak))
      if(peak)cards.push(finish())
    }else{
      cards.push(drinksCard(),pack())
      if(!here)cards.push(card('pickup','수령대','가져가실 한 봉투','비를 피하는 동안 포장이 끝났어요.',5,[
        match(outside,[order,table],'가져갈 봉투 찾기'),
        handoff('포장 '+ticket+' 손님께 봉투를 건네요',outside,order),
        stamp('포장 수령 기록에 표시해요','전달 완료')
      ]))
      else cards.push(dispatch())
      cards.push(team())
      if(free&&(here||legacy))cards.splice(1,0,bagSort())
    }
  }else{
    if(later){
      cards.push(seating(),arrivals(),divide(),pass(peak))
      if(peak)cards.push(card('chair','창가 홀','늦는 사람의 자리','열한 사람이 빈 의자 쪽을 바라봅니다.',2,[
        move('seat',tagged('100번','tag'),'열두 번째 빈 의자에 자리표를 놓아요','가방이 없는 12번 자리가 비어 있어요.',tagged('12번','clear'),[tagged('11번','occupied'),tagged('10번','reserved')]),
        match('19:20 1개',['19:00 1개','19:20 12개'],'남은 수량 확인'),
        key('방금 마지막 분도 받았어요. 전달 수량 마감','열한 분에 지금 온 손님 한 명을 더해요.','12개 완료','11개 완료','한 번 더 결제')
      ]))
    }else{
      cards.push(arrivals(),drinksCard(),seating(),orderCheck())
      if(free)cards.push(team())
    }
  }
  // 처음 손에 익힌 뒤 돌발 사건을 만난다. 마지막 인계와 수령은 끊지 않는다.
  const pool=r.shuffle(['rush','shower','replace','relief','torn',...(role==='jinwoo'?[]:['seat'])])
  if(shift===1&&!free){pool.splice(pool.indexOf('shower'),1);pool.unshift('shower')}
  if(legacy){
    const slot=peak?1:1+r.int(Math.max(1,cards.length-2))
    cards.splice(slot,0,randomEvent(pool[0]))
    if(free||prep)cards.splice(cards.length-1,0,randomEvent(pool[1]))
  }else{
    // 인계 중에는 호출로 끊지 않는다. 조립대는 버거를 닫고 나서 손을 비운다.
    const after=role==='seoyun'?(later?'split':'wrap'):role==='jinwoo'?(later?'ticket':'drinks'):(later?'sort':'drinks')
    const slot=cards.findIndex(c=>c.id===after)+1
    cards.splice(slot,0,randomEvent(pool[0]))
    if(free||prep){
      const handoff=cards.findIndex(c=>c.id==='pass')
      const next=handoff<0?Math.max(slot+1,cards.length-1):handoff
      cards.splice(next,0,randomEvent(pool[1],6))
    }
  }
  if(!legacy&&role==='seoyun')cards.splice(cards.findIndex(c=>c.id==='tower'),0,cleanStart())
  if(!legacy)for(const duty of cards){
    const j=duty.steps.findIndex(s=>s.scene==='pour')
    if(j<0)continue
    const step=duty.steps[j]
    duty.steps.splice(j+1,0,one('pour','지금 채운 잔에 뚜껑을 밀착해요.',
      '컵이 쏟아지지 않도록 테두리를 따라 쓸어요.','뚜껑 닫기','paper','swipe',{lid:true,flavor:step.flavor,distance:128}))
  }
  return cards.map(c=>({...c,num:c.number||num,flavor:c.flavor||art[drink],meal:art[product],
    assembled:['wrap','readyLast'].includes(c.id)?assembled:null}))
}

