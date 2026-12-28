import {types,responseNote,cases,crewFor,routeName,lanes,loadRules,levelGoal} from './shift.js'
import {colleague} from './family.js'

// 게임의 인계 기록과 직업 노트의 취재 사례를 연결한다.
const notes={
  weight:['무거운 짐 양쪽을 잡았다. 다음 조도 누구와 어떻게 옮길지 먼저 정할 수 있게 표시를 남겼다.','safety','무게 외에 살필 것'],
  rice:['앞줄을 다 내리니 안쪽에서 밥솥 상자가 나왔다. 보이는 짐만 세면 다음 조가 일손을 맞추기 어렵겠다.','case1','설 대목에 만난 밥솥 상자'],
  water:['화물차에서 흘러내린 빗물 때문에 길을 막고 정리를 요청했다. 다음 사람이 지나갈 때까지가 우리 일이다.','safety','차량과 보행자 통로'],
  label:['송장이 흐려지자 멀쩡한 상자도 길을 잃었다. 번호를 확인해 새 송장을 받았다.','case4','옆 구역 짐을 골라내는 눈'],
  tape:['들뜬 테이프를 발견해 검수대에 맡겼다. 포장이 벌어지면 옆에 실린 짐까지 젖거나 망가질 수 있다.','case2','포장이 터진 현장'],
  mismatch:['표지가 서로 달라 검수팀과 행선지를 확인했다. 잘못 실으면 다른 동네에서 누군가 이 짐을 다시 옮겨야 한다.','case3','다시 큰 트럭을 탄 택배'],
  jam:['센서가 멈췄을 때 작업 구역 밖에서 설비 담당자를 불렀다. 멈춰 있는 기계도 누군가 다시 켤 수 있다.','automation','기계가 경고한 다음'],
  rest:['내 자리를 받아 줬다. 다음에는 내가 물을 건넬 차례다. 휴게실이 있어도 교대할 사람이 있어야 쉰다.','case7','야간에도 더웠던 현장']
}
export const topics=Object.keys(notes)
export function seen(s){
  if(!s)return []
  return [
    ...(s.helped.length?['weight']:[]),
    ...(s.unloadOrder.some(b=>b.rice)?['rice']:[]),
    ...s.fixed,...(s.rested?['rest']:[])
  ].filter(k=>topics.includes(k))
}
const briefing={
  weight:['함께 드는 짐','무거운 짐은 둘이 들었어요. 다음 조도 혼자 들지 말고 두 사람이 신호를 정해 주세요.'],
  rest:['휴식 교대','제가 쉬는 동안 동료가 맡아 줬어요. 다음 분이 쉴 때는 제가 그 자리를 지킬게요.'],
  rice:['안쪽의 밥솥','앞줄 뒤에도 큰 짐이 있었어요. 보이는 수만 세지 말고 화물칸 안쪽까지 확인해 주세요.'],
  label:['흐려진 송장','번호로 송장을 다시 받았어요. 다음 짐도 번호와 행선지를 함께 읽어 주세요.'],
  tape:['벌어진 상자','검수팀이 들뜬 테이프를 보강했어요. 다시 벌어지면 출고 전에 알려 주세요.'],
  mismatch:['서로 다른 목적지','검수팀과 대조하고 표지를 바꿨어요. 이전 표지와 섞이지 않게 봐 주세요.'],
  jam:['멈췄던 센서','담당자가 확인하고 다시 가동했어요. 또 멈추면 작업 구역 밖에서 점검을 요청해 주세요.'],
  water:['물기 있던 통로','통로를 막고 물기를 정리했어요. 다음 차가 들어오면 바닥을 다시 확인해 주세요.']
}
function practice(s){
  const tasks=[...new Set([...(s.reviewed||[]),...seen(s)])]
  if(!tasks.length)return ''
  const opts=tasks.map((key,i)=>'<option value="'+key+'">'+(i+1)+' / '+tasks.length+'　'+briefing[key][0]+'</option>').join('')
  return '<aside class="practice"><b>다음 조에게 한마디</b><select aria-label="인계 연습할 일">'+opts+'</select>'+
    '<p>어떻게 처리했고, 다음 조는 무엇을 살펴야 할까요? 짝에게 한 문장으로 말해 보세요.</p>'+
    '<details><summary>내 설명과 비교하기</summary><p></p></details></aside>'
}
// 인원·현장·송장·적재를 분리한다. 회고 선택은 근무와 보상에 다시 적용하지 않는다.
export function crewLesson(s){
  const team=crewFor(s),errors=s.crewErrors||{}
  const missing=errors.missing?'현장에는 '+(team.length-1)+'명뿐이었어요. '+errors.missing+'명으로 확인을 눌렀지만 한 명이 빠져 출차를 보류하고 '+team.at(-1)+' 씨를 불렀어요. ':''
  const count=errors.count?'모두 모인 뒤 '+errors.count+'명으로 답했어요. 이름표를 한 명씩 짚고 다시 셌어요. ':''
  return '<b>인원 확인 · '+team.length+'명</b><p>'+missing+count+team.join(' · ')+'의 이름표와 명단을 맞춘 뒤 출차했어요.</p>'
}
function reviewBoard(s){
  const boxes=s.checked.length?s.checked.map(id=>s.unloadOrder.find(b=>b.id===id)):[s.orderBox]
  const reviewed=s.reviewed||[]
  const events=reviewed.length?reviewed.map(key=>{
    const option=s.reviewReasons?.[key]
    const answer=option?'내 선택 · '+cases[key][option-1][0]+'<br>'+responseNote(s,key):briefing[key][1]
    return '<b>'+types[key][0]+'</b><p>'+answer+'<br>다음에는 '+types[key][2]+'</p>'
  }).join(''):'<b>현장 대응</b><p>'+(s.fixed.length?s.fixed.map(key=>types[key][0]+' → '+types[key][2]).join('<br>'):'무거운 짐은 양쪽에서 받치고 신호를 맞췄어요.')+'</p>'
  const exercise='<b>송장 다시 읽기</b><select aria-label="다시 읽을 송장">'+boxes.map(b=>'<option value="'+b.id+'">'+b.id+'번 · '+(s.checked.length?'다시 분류한 짐':'주문한 짐')+'</option>').join('')+'</select>'+
    '<canvas width="512" height="256" role="img"></canvas><p class="past-choice"></p>'+
    '<div class="route-drill">'+lanes.map((l,i)=>'<button style="--color:'+l.color+'" data-drill="'+i+'">'+routeName(i)+'</button>').join('')+'</div>'+
    '<p role="status"></p>'
  const goal=levelGoal(s)
  const shape=goal?'아래부터 '+goal.layers.join(' · ')+'칸. '+(goal.complete?'아래 두 단을 채웠어요.':'위에 짐을 놓지 못하는 상자는 마지막에 올릴 수 있었을까요?')+'<br>':''
  const load='<b>차에 실은 짐 '+s.stack.length+'개</b><p>'+shape+(s.loadRules?.length?s.loadRules.map(k=>loadRules[k]).join('<br>'):'폭이 넓은 짐과 바닥에 놓을 짐을 먼저 확인해요.')+
    '<br>다 실은 뒤에는 두 줄로 고정해요.</p>'
  const tabs=[['인원',Object.keys(s.crewErrors||{}).length,crewLesson(s)],['현장',reviewed.length,events],['송장',s.checked.length,exercise],['적재',s.loadMistakes,load]]
  const first=Math.max(0,tabs.findIndex(([,n])=>n>0))
  return '<aside class="revisit"><div class="review-tabs" role="group" aria-label="분야별로 다시 보기">'+tabs.map(([label,n],i)=>
    '<button data-review="'+i+'" aria-pressed="'+(first===i)+'">'+label+(n?' '+n:'')+'</button>').join('')+'</div>'+
    tabs.map(([, ,html],i)=>'<div class="review-page"'+(i===first?'':' hidden')+'>'+html+'</div>').join('')+'</aside>'
}
export function bindPractice(modal,s,draw){
  const board=modal.querySelector('.revisit')
  if(board){
    const tabs=board.querySelectorAll('[data-review]'),pages=board.querySelectorAll('.review-page')
    for(const btn of tabs)btn.onclick=()=>{
      for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab===btn))
      pages.forEach((page,i)=>{page.hidden=i!==Number(btn.dataset.review)})
    }
    const select=board.querySelector('select'),label=board.querySelector('canvas')
    const output=board.querySelector('[role=status]')
    const parcel=()=>s.unloadOrder.find(b=>b.id===Number(select.value))
    select.onchange=()=>{
      const box=parcel(),past=s.triedRoutes?.[box.id]
      const g=label.getContext('2d')
      g.textAlign='center';g.textBaseline='middle'
      draw(box)(g,512,256)
      label.setAttribute('aria-label',box.id+'번 송장 · '+routeName(box.lane)+'행')
      board.querySelector('.past-choice').textContent=past?'앞서 고른 곳 · '+past.map(routeName).join(' → '):'송장 위쪽의 글자와 지명을 대조해요.'
      output.textContent='이 짐은 어느 레인으로 보낼까요?'
    }
    for(const btn of board.querySelectorAll('[data-drill]'))btn.onclick=()=>{
      const box=parcel(),lane=Number(btn.dataset.drill)
      output.textContent=lane===box.lane?box.id+'번과 '+routeName(lane)+'행이 일치해요. 다음 조가 다시 내릴 필요가 없어요.':
        routeName(lane)+'행으로 보내면 다른 동네에서 다시 내려야 해요. 송장 첫 글자부터 다시 읽어요.'
    }
    select.onchange()
  }
  const list=modal.querySelector('.practice select')
  if(!list)return
  const example=modal.querySelector('.practice details')
  list.onchange=()=>{
    example.open=false
    example.querySelector('p').textContent='“'+briefing[list.value][1]+'”'
  }
  list.onchange()
}
export function handover(s,previous){
  const now=seen(s)
  const unlocked=new Set([...now,...previous])
  const keys=topics.filter(k=>unlocked.has(k))
  const header=s?(s.free?'자유 근무 '+(s.index+1)+'회':(s.index+1)+'일차')+' · 다시 확인한 일과 함께 처리한 일':'지금까지 모은 근무 기록이에요.'
  const cards=keys.sort((a,b)=>Number(now.includes(b))-Number(now.includes(a))).map(k=>{
    const [memo,chapter,title]=notes[k]
    const recent=s&&now.includes(k)?'<small>이번 근무</small>':''
    const person=recent?colleague(s):'동료'
    const partner=k==='weight'?person+'와 ':k==='rest'?person+'가 ':''
    const feedback=recent&&s.reviewed?.includes(k)?'<div class="field-review"><b>다시 판단한 일</b> '+(s.reviewReasons?.[k]?responseNote(s,k):briefing[k][1])+'</div>':''
    return '<section><h3>'+(k==='rice'?'트럭 안쪽의 밥솥':types[k][0])+recent+'</h3><p>'+partner+memo+'</p>'+feedback+
      '<a href="guide.html#'+chapter+'" target="_blank" rel="noopener">직업 노트 · '+title+'　↗</a></section>'
  }).join('')
  return '<div class="handover"><p>'+(keys.length?header:'동료와 함께 처리한 일이 여기에 기록됩니다.')+'</p>'+(s?reviewBoard(s)+practice(s):'')+cards+
    '<a href="guide.html#practice" target="_blank" rel="noopener">짝과 함께 인계 연습하기　↗</a></div>'
}
