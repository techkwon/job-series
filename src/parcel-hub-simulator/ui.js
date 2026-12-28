import {lanes,routeName,products,stories,kinds,codes,rackName,task,currentBox,types,report,money,destinationsFor,loadOrder,queueReason,levelGoal,testLevel,loadRules,responses,responseNote,departureAction,crewFor} from './shift.js'
import {homeLines,opening,walks,mentors,starts,replies,cuts,endings,isLastShift,lastBox,colleague} from './family.js'
import {waybill} from './carton.js'
import {oldPicture} from './family-home.js'
import {handover,topics,bindPractice,crewLesson} from './handover.js'
import {transferPanel} from './transfer.js'
import {icon,settings,collection,stepIcons} from './collection.js'
import {puzzle,stages,stars} from './challenge.js'
import {badges} from './progress.js'
import {rank} from './profile.js'
import {nearby,nextItem,quantities} from './trolley.js'
const $=s=>document.querySelector(s)
const menuBtn=(key,symbol,name,small)=>'<button data-act="'+key+'"><i>'+icon(symbol)+'</i><span>'+name+'</span><small>'+small+'</small>'+icon('arrow')+'</button>'
const button=(a,name,i=undefined,cls='primary')=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+(i??'')+'">'+name+'</button>'
const row=(a,b,extra='')=>'<div class="line '+extra+'"><span>'+a+'</span><strong>'+b+'</strong></div>'
const badge=s=>'<span class="badge">'+s+'</span>'
const note=s=>'<small>'+s+'</small>'
const locations=['도서관 사서','돌봄교실 선생님','체육관 코치','꽃집 사장님','수선집 사장님']
const thanks=[
  '이 책, 다 읽고 옆 사람에게 또 건넸어요. 새벽에 책을 건네준 분께도 고맙다고 전해 주세요.',
  '우비가 한 벌만 왔으면 한 사람이 젖을 뻔했어요. 두 벌 다 챙겨 줘서 고마워요.',
  '새 공으로 실컷 뛰었어요. 돌아가는 길엔 같이 온 우비 덕에 비도 피했네요.',
  '컵을 꺼내니 사이사이에 완충재가 있더라고요. 깨진 곳 하나 없이 첫 손님을 맞았어요.',
  '라디오를 켜면 작업실에 한 사람이 더 있는 것 같아요. 밤새 짐을 옮긴 분들도 이제 푹 쉬세요.'
]
const phases=['unload','pick','pack','sort','load']
const labels=['하차','집품','포장','분류','상차']
const clockTimes=['22:00','23:30','00:30','02:00','04:00','05:00']
const tiny=b=>(b.star?'★ ':'')+b.id+' · '+(b.kind==='plain'?b.w+'칸':kinds[b.kind])
function loadKeys(options,hint=''){
  return options.map((option,i)=>button('column',String(i+1),i,
    'key'+(option.why?' blocked':' valid')+(hint?.includes((i+1)+'열')?' recommended':''))).join('')
}
function loadingLesson(s){
  const items=s.stack.slice(s.fixedCount||0)
  const heavy=items.find(p=>p.box.kind==='heavy')
  const fragile=items.find(p=>p.box.kind==='fragile')
  let text='짐의 폭에 맞춰 고른 높이의 받침을 만들었어요.'
  if(heavy)text='무거운 '+heavy.box.id+'번은 함께 들어 '+(heavy.x+1)+'열 바닥에 놓고, 다른 짐이 눌리지 않게 했어요.'
  else if(fragile)text='깨지기 쉬운 '+fragile.box.id+'번 위를 비워 내용물을 지켰어요.'
  if(s.loadMistakes)text=s.loadRules?.length
    ?s.loadRules.map(key=>loadRules[key]).join('<br>')
    :'받침 높이와 남은 폭을 먼저 확인해요.'
  const goal=levelGoal(s)
  if(goal)text=(goal.complete?'1·2단에 네 칸씩 채웠어요.':'실은 모양은 아래부터 '+goal.layers.join(' · ')+'칸이에요.')+' '+text
  const title=(s.loadMistakes?'오늘 익힌 적재 규칙':'✓ 정확 적재')+(goal?.complete?'　★ 두 단 완성':'')
  return '<aside class="load-lesson'+(s.loadMistakes?' review':'')+'"><b>'+title+'</b><span>'+text+'</span></aside>'
}
function quantity(order,picked){
  return [...new Set(order)].map(i=>codes[i]+' '+products[i].name+' '+picked.filter(x=>x===i).length+'/'+order.filter(x=>x===i).length).join('　')
}
export function makeUI(){
  let currentProfile
  const walk=$('#walk'),take=$('#take'),locator=$('#locator')
  $('#preferences').innerHTML=icon('options')
  for(const el of document.querySelectorAll('[data-act="menu"]'))el.innerHTML=icon('pause')+' 메뉴'
  const title=$('#title'),desk=$('#desk'),cinema=$('#cinema'),result=$('#result'),modal=$('#modal')
  const hud=$('#hud'),view=$('#view'),choices=$('#choices')
  const notices=[$('#tip'),$('#placementTip'),$('#motionLabel')]
  function sizeQueue(){
    const row=$('#box-list')
    if(!row)return
    const count=row.childElementCount
    const cap=Math.max(4,Math.floor((desk.clientWidth-24)/67))
    const slots=count<=cap||desk.clientWidth>=540?count:Math.ceil(count/2)
    row.style.setProperty('--slots',String(slots))
    row.style.maxWidth=(slots*132)+'px'
    row.classList.toggle('compact',desk.clientWidth<slots*85+24)
    row.classList.toggle('split',slots<count)
  }
  function fit(){
    sizeQueue()
    view.style.top=(hud.hidden?0:$('header').offsetHeight)+'px'
    view.style.bottom=(hud.hidden?0:desk.offsetHeight)+'px'
  }
  new ResizeObserver(fit).observe(desk)
  window.addEventListener('resize',fit)
  function main(save,warning){
    const c=save.story,f=save.free
    $('#achieve').innerHTML=icon('pin')+'<span>훈장</span> '+rank(save)+' / 10'
    const detail=job=>save.family.scene==='home'?(job.index===0?'낡은 사진':'집으로') :job.phase==='result'?'정산 확인':job.phase==='end'?'마지막 이야기':(job.index+1)+'일차 · '+(labels[phases.indexOf(job.phase)]||'인계')
    choices.innerHTML=(c?menuBtn('resume','play','이어서 하기',detail(c)):'')+
      menuBtn('start',c?'replay':'play',c?'새 이야기':'이야기 시작','다섯 번의 밤')+
      menuBtn('free',!save.count?'lock':'endless',f?'자유 근무 계속':'자유 근무',!save.count?'첫 근무 후 해금':f?.phase==='result'?'정산 확인':save.freeCount+'회 완료')+
      menuBtn('puzzles','box','상차 도전','★ '+(save.scores||[]).reduce((a,b)=>a+b,0))+
      menuBtn('album','letter','편지함',save.letters.length+' / 5')+
      (warning?'<div id="alert">'+warning+'</div>':'')
    choices.querySelector('button').classList.add('hot')
    $('#audio').innerHTML=icon('speaker')+(save.muted?'소리 꺼짐':'소리 켜짐')
  }
  function highlight(e){
    const b=e.target.closest('button')
    if(b)for(const c of choices.children)c.classList.toggle('hot',c===b)
  }
  choices.onfocusin=highlight
  choices.onpointerover=e=>{if(e.pointerType==='mouse')highlight(e)}
  let moment=-1
  const advance=label=>button('next',label+'　→')
  const download=()=>button('photo',icon('camera')+' 사진 저장','','secondary')
  function say(name,text,actions,chapter=''){
    $('#chapter').hidden=!chapter
    $('#chapter').textContent=chapter
    $('#speaker').textContent=name
    $('#speech').textContent=text
    $('#continue').innerHTML=actions
  }
  function finale(t){
    let m=0
    while(m+1<cuts.length&&Number(cuts[m+1][0])<=t)m++
    if(moment===m)return
    moment=m
    const [,who,line]=cuts[m],done=m===cuts.length-1
    say(who,line,done?download()+advance('두 장의 사진'):button('pose','기념사진으로　›','','secondary'))
    if(done&&t<19.75&&!document.body.classList.contains('reduced')){
      const flash=$('#snapflash')
      flash.hidden=false;flash.onanimationend=()=>flash.hidden=true
    }
  }
  function comparison(picture){
    const album=$('#familyAlbum')
    album.innerHTML='<figure><figcaption>그날　·　아빠가 찍은 사진</figcaption></figure><figure><figcaption>오늘　·　아빠와 찍은 사진</figcaption></figure>'
    album.firstElementChild.prepend(oldPicture())
    album.lastElementChild.prepend(picture)
  }
  function delivery(s,replay,followUp=false){
    const i=s.index%5
    const id='★ '+s.orderBox.id+'번'
    const note=followUp?id+' · '+routeName(s.orderBox.lane)+'행':s.story.place
    say(locations[i],followUp?thanks[i]:s.story.mail,
      button('thanks',followUp?'다시 보기':id+' 답장','','secondary')+advance(replay?'편지함으로':'정산 보기'),note)
    $('#continue [data-act=thanks]').setAttribute('aria-pressed',String(followUp))
  }
  function story(screen,s,replay,step=0){
    moment=-1;$('#snapflash').hidden=true
    if(screen==='end'){finale(0);return}
    if(screen==='home'){
      const [who,text]=homeLines[step]
      const last=step===opening.length-1||step===homeLines.length-1
      const label=last?(replay?'편지함으로':step<opening.length?'첫 출근':'마지막 출근'):'다음'
      say(who,text,advance(label),step<opening.length?'퇴직까지 다섯 밤':'네 번째 아침')
      return
    }
    if(screen==='decision'){
      say('아빠','민재야, 오늘이 아빠 마지막 퇴근이네. 같이 갈까? 아, 그전에 야간조 사진 한 장 찍어 줘야겠다.',
        button('ending','아빠와 걸어가기',0,'secondary')+button('ending','사진기 받아 들기',1),'다섯 번째 아침')
      return
    }
    if(screen==='compare'){
      say('민재','내가 잠든 25년의 밤 동안 아버지는 누군가의 아침을 준비하고 계셨다. 그리고 그 아침에는 언제나 내가 있었다.',
        download()+advance('편지함')+button('career','1년 뒤　›'))
      return
    }
    if(screen==='walk'||screen==='mentor'){
      const lines=screen==='walk'?walks:mentors
      const [who,line]=lines[step]
      say(who,line,advance(step===lines.length-1?'편지함으로':screen==='mentor'&&step===0?'손 내밀기':'다음'),screen==='walk'?'아빠의 퇴근길':'1년 뒤 · 새로운 야간조')
      return
    }
    if(screen==='mail'){delivery(s,replay);return}
    if(screen==='leave'){
      say('민재',isLastShift(s)?'아빠가 마지막으로 짐을 실은 차가 멀어진다. 수선집 라디오는 저 안에 있다.':'마지막 짐까지 확인했어요. 이제 다음 동네 동료들이 이어받을 차례예요.',
        advance(s.free?'정산 보기':'도착한 곳 보기'),'오전 5시 · 출차')
      return
    }
    const first=screen==='intro'
    say(first?(isLastShift(s)?'아빠':'다온 선배'):'민재',first?starts[s.index]:replies[s.index],advance(first?'다음':'근무 시작'),(s.index+1)+'일차 · '+s.story.name)
  }
  function starRow(n){
    return '<div class="star-row" aria-label="별 '+n+'개">'+[1,2,3].map(i=>'<i class="'+(i<=n?'on':'')+'">'+icon('medal')+'</i>').join('')+'</div>'
  }
  function silhouette(job){
    const colors={plain:'#e5b47e',heavy:'#87b7d5',fragile:'#ed8167'}
    const cells=Array.from({length:12},(_,i)=>'<rect x="'+(7+i%4*16)+'" y="'+(5+Math.floor(i/4)*11)+'" width="14" height="9" fill="#436477" rx="1"/>').join('')
    const stack=job.stack.map(({box,x,y})=>'<rect x="'+(7+x*16)+'" y="'+(27-y*11)+'" width="'+(box.w*16-2)+'" height="9" fill="'+colors[box.kind]+'" rx="1"/>').join('')
    let right=''
    for(const [i,b] of job.queue.entries()){
      const x=78+(i%3)*23,y=5+Math.floor(i/3)*11
      right+='<rect x="'+x+'" y="'+y+'" width="'+(b.w*10)+'" height="9" rx="1.5" fill="'+colors[b.kind]+'"/><path d="M'+(x+b.w*5)+' '+y+'v3" stroke="#fff4d4" stroke-width="2"/>'
    }
    return '<svg class="load-preview" aria-hidden="true" viewBox="0 0 150 42"><rect x="3" y="1" width="70" height="39" rx="4" fill="#1d394c"/>'+cells+stack+right+'</svg>'
  }
  function challenges(p){
    const total=p.scores.reduce((a,b)=>a+b,0)
    const levels=stages.map((stage,i)=>{
      const job=p.puzzles[i]
      const caption=job?'이어 하기':p.scores[i]?'다시 도전':(i<4?'기초':i<8?'응용':'숙련')
      return '<button data-act="level" data-id="'+i+'" class="stage '+(job?'open':p.scores[i]?'cleared':'')+'">'+
        '<span>'+String(i+1).padStart(2,'0')+'<small>'+caption+'</small></span><b>'+stage.title+'</b>'+silhouette(job||puzzle(i))+starRow(p.scores[i])+'</button>'
    }).join('')
    sheet('상차 도전','<div class="ladder"><div class="ladder-total">화물칸을 채워요 <b>★ '+total+' / 36</b></div>'+
      '<p>짐을 모두 실으면 별 하나, 힌트 없이 한 개 더! 배치 실수와 되돌리기를 기준 안으로 줄이면 마지막 별을 받아요. 동료를 불러도 괜찮아요.</p>'+
      '<div class="level-list">'+levels+'</div>'+note('각 단계의 진행과 최고 별점이 따로 저장됩니다. 근무비와 편지에는 영향을 주지 않아요.')+'</div>')
  }
  function score(s,p){
    const mistakes=s.loadMistakes+s.undos
    result.innerHTML='<div id="receipt" class="challenge-result">'+badge('상차 도전　'+(s.index+1)+' / '+stages.length)+
      '<h2>'+stages[s.index].title+'</h2>'+starRow(stars(s))+
      row('상차 완료',s.stack.length+'개')+row('힌트 사용',s.hints+'회')+
      row('실수와 되돌리기',mistakes+'회 · 목표 '+stages[s.index].par+'회 이하')+
      row('이 단계 최고 기록','★ '+p.scores[s.index]+' / 3')+
      '<p>모은 별　'+p.scores.reduce((a,b)=>a+b,0)+' / 36</p>'+
      '<div class="receipt-next">'+loadingLesson(s)+(s.crewErrors?'<aside class="load-lesson review">'+crewLesson(s)+'</aside>':'')+
      '<div class="receipt-buttons">'+button('more',s.index===stages.length-1?'도전 목록':'다음 단계')+
      button('repeat','다시 쌓기','','secondary')+'</div>'+(s.index===stages.length-1?'':button('puzzles','단계 선택','','secondary'))+'</div></div>'
    result.scrollTop=0
  }
  function reportView(s,p){
    if(s.challenge){score(s,p);return}
    const r=report(s)
    const end=s.index===4&&!s.free
    const retry=s.checked.length>0
    const scanTip=retry?'<div class="scan-review"><b>송장</b>'+s.checked.map(id=>{
      const b=s.unloadOrder.find(parcel=>parcel.id===id)
      return '<span>'+id+'번은 '+routeName(b.lane)+'행</span>'
    }).join('')+'</div>':''
    const pins=p.newPins?.[s.free?'free':'story']||[]
    const earned=badges(p.history).filter(b=>pins.includes(b.id))
    const pinLine=earned.length?'<button id="unlocked" data-act="collection">'+icon('pin')+'<span>도전 달성 · '+earned[0].title+(earned.length>1?' 외 '+(earned.length-1)+'개':'')+'</span>›</button>':''
    result.scrollTop=0
    result.innerHTML='<div id="receipt"><div class="shift-line">'+badge(s.free?'자유 근무 · '+(s.index+1)+'회':(s.index+1)+'일차 · '+s.story.name)+
      '<span class="sent">야간조 22시~05시</span></div>'+
      '<h2>'+s.story.place+'행 첫차 출발</h2>'+
      '<div class="tally"><span>분류 <b>'+r.sorted+'개</b></span><span>상차 <b>'+r.loaded+'개</b></span><span>한 번에 분류 <b>'+(r.sorted-r.mistakes)+'/'+r.sorted+'</b></span></div>'+
      '<button data-act="journal" class="line joblog"><span>협업 '+r.helped+'건 · 안전·검수 재판단 <b>'+r.reconsidered+'건</b></span><strong>인계 수첩 ›</strong></button>'+
      (s.crewErrors?'<div class="crew-review">인원 확인 '+Object.keys(s.crewErrors).length+'건 포함 · 보상 차감 없음</div>':'')+
      row('게임 보상 · 실제 임금과 별개',money(r.base))+row(retry?'정확 분류 수당 · 재확인 '+r.mistakes+'건':'정확 분류 수당',money(r.bonus))+scanTip+
      row('이번 미션',money(r.total),'sum')+
      '<p>누적 '+money(p.total)+'　·　총 '+p.count+'회 근무</p>'+
      '<div class="receipt-next">'+loadingLesson(s)+pinLine+'<div class="receipt-buttons">'+button('more',s.free?'다음 트럭 받기':end?'마지막 이야기':!s.free&&s.index===3?'집으로':'다음 근무로')+
      button('title','시작 화면','','secondary')+'</div></div></div>'
  }
  function mapPosition(cart,job){
    const i=nearby(cart),btn=locator.querySelector('.dot')
    if(!btn)return
    locator.classList.toggle('opposite',cart.x<-.94)
    btn.style.left=(50+cart.x*1.82)+'%'
    btn.style.top=(50+cart.z*7.05)+'%'
    btn.style.rotate=(Math.PI-cart.yaw)+'rad'
    const location=locator.querySelector('.aisle')
    const section=i>=0?codes[i]+' 앞':Math.abs(cart.x)<1?'중앙 통로':cart.x<0?'가 쪽 통로':'나 쪽 통로'
    const marker=location.querySelector('b')
    if(marker.textContent!==section)marker.textContent=section
    location.style.setProperty('--depth',(50-cart.z*8.16).toFixed(1)+'%')
    if(take.dataset.rack===String(i))return
    for(const el of locator.querySelectorAll('.waypoint')){
      const here=Number(el.dataset.id)===i
      el.classList.toggle('near',here)
      if(here)el.setAttribute('aria-current','location')
      else el.removeAttribute('aria-current')
    }
    take.hidden=i<0
    take.dataset.rack=i
    if(i>=0){
      const label=quantities(job)[i]?' 담기':' 확인'
      take.textContent=products[i].name+label
      take.setAttribute('aria-label',rackName(i)+label)
    }
  }
  function tracker(s){
    const remain=quantities(s)
    locator.innerHTML='<b>선반 위치</b><div id="plan">'+[2,5,1,4,0,3].map(i=>button('sku','<span>'+codes[i]+'</span><small>'+products[i].name+'</small>',i,'waypoint'+(remain[i]?' needed':'')+(nextItem(s)===i?' next-stop':''))).join('')+
      '<i class="dot"></i></div><div class="aisle"><b></b>입구<span></span>안쪽</div>'
    take.hidden=true;take.dataset.rack=''
    for(const b of locator.querySelectorAll('button')){
      const i=Number(b.dataset.id)
      b.setAttribute('aria-label',rackName(i)+' 선반으로 이동')
      b.setAttribute('aria-keyshortcuts',String(i+1))
      b.style.setProperty('--rack',i)
    }
  }
  function challengeProgress(s){
    $('#steps').innerHTML='<b class="target-stars">★</b> 힌트 '+s.hints+'회　·　실수·되돌리기 '+(s.undos+s.loadMistakes)+' / '+stages[s.index].par
  }
  function work(s,hint='',hintLevel=0){
    const direct=s.phase==='pick'&&currentProfile?.prefs?.direct
    walk.hidden=!direct
    document.body.dataset.phase=s.phase
    document.body.classList.toggle('walking',!!direct)
    if(direct)tracker(s)
    const step=s.phase==='dispatch'?4:phases.indexOf(s.phase)
    if(s.challenge)challengeProgress(s)
    else $('#steps').innerHTML=labels.map((label,i)=>'<span class="step '+(i===step?'current':i<step?'past':'')+'"'+(i===step?' aria-current="step"':'')+'><i>'+(i<step?'✓':i+1)+'</i>'+label+'</span>').join('')
    const b=currentBox(s),event=task(s)
    const goal=s.phase==='load'&&event!=='rest'?levelGoal(s):null
    if(goal){
      const status=goal.complete?'★ 두 단 완성':'두 단 '+goal.count+' / 8칸'
      $('#steps').innerHTML='<button class="blueprint" data-act="loadPlan" aria-keyshortcuts="P" aria-label="상차 배치도 · 선택 과제 '+status+'"><b>'+status+'</b> 배치도 ›</button>'
    }
    let prompt='',detail='',actions='',count='',trays='',place='03번 도크',waitingFor=''
    let fraction=0
    function tally(done,total){
      fraction=done/total
      return done+' / '+total
    }
    if(s.phase==='unload'){
      const n=s.unloadOrder.length
      count=tally(n,n+s.inbound.length+(s.reserve?.length||0))
      prompt=b?tiny(b)+'　'+routeName(b.lane):'표시된 상자를 벨트로 옮겨요'
      detail=b?'벨트를 누르거나 그 위로 끌어 놓아요.':'위에 짐이 없는 상자부터 끌거나, 상자와 벨트를 차례로 눌러요.'
      if(!b&&s.inbound[0].box.rice){
        prompt='안쪽에 밥솥 상자가 더 있어요'
        detail='앞줄이 비니 뒤쪽 짐이 보여요. 상자를 누르고 준호 씨와 함께 내려요.'
      }
      if(!event&&b?.kind==='heavy')detail=colleague(s)+'와 양쪽을 잡고 벨트에 내려요.'
      actions=b?button('belt','벨트에 놓기')+button('cancel','다시 선택','','secondary'):button('suggest','꺼낼 상자 표시','','secondary')
    }else if(s.phase==='pick'){
      place='집품대 · '+s.story.place
      count=tally(s.picked.length,s.story.order.length)
      prompt=quantity(s.story.order,s.picked)
      if(direct){
        place='주문서 · '+s.story.place
        detail='선반 번호를 누르면 이동해요. 직접 움직일 때는 방향키나 왼쪽 조이스틱을 쓰세요.'
        actions=button('switch','한눈에 선반','','secondary')+button('find','위치 안내','','accent')
      }else{
        detail='선반에서 주문한 상품을 눌러 바구니에 담아요.'
        actions=button('switch',icon('cart')+' 카트 이동','','secondary')+button('find','위치 확인','','secondary')
      }
    }else if(s.phase==='pack'){
      place='포장대 · '+s.story.place
      count=s.picked.length+'개'
      fraction=s.padding?.5:0
      prompt=s.picked.map(i=>products[i].name).join(' · ')
      detail=s.orderBox.kind==='fragile'&&!s.padding?'깨지는 물건이 있어요. 상자를 눌러 완충재를 먼저 넣어요.':
        (s.padding?'완충재를 채웠어요. ':'')+'상자를 오른쪽으로 쓸거나 밀봉 버튼을 눌러요.'
      actions=(!s.padding?button('wrap','완충재 넣기','',s.orderBox.kind==='fragile'?'accent':'secondary'):'')+button('seal','밀봉 · 송장 붙이기')
    }else if(s.phase==='sort'){
      place=s.streak>=3?'고속 스캔 · '+s.streak+'개 연속 정확':s.streak?'연속 정확 '+s.streak+' / 3 · 고속 스캔까지':'자동 스캐너'
      count=tally(s.scanIndex,s.unloadOrder.length)
      const first=!s.free&&s.index===0&&s.scanIndex===0
      prompt=b.id+'번　'+(b.star?'★ ':'')+'송장 읽기'
      detail=first?'송장 위의 글자와 지명이 행선지예요. 같은 전광판을 고르세요.':
        '상자를 눌러 확대해요. 같은 전광판을 누르거나 그쪽으로 짐을 끌어요.'
      actions=lanes.map((l,i)=>'<button class="key route" style="--color:'+l.color+'" data-act="lane" data-id="'+(i??'')+'"><kbd>'+(i+1)+'</kbd>'+l.code+' '+l.name+'</button>').join('')
    }else if(s.phase==='load'){
      place=routeName(s.story.lane)+'행 · 출고 도크'
      count=tally(s.stack.length,s.shipment.length)
      fraction=s.stack.length/(s.shipment.length+2)
      prompt=(b.star?'★ ':'')+b.id+'번 · '+b.w+'칸'+(b.kind==='plain'?'':' · '+kinds[b.kind])
      detail=hint||(b.w===2?'두 칸을 나란히 써요. 왼쪽 열부터 놓아요.':
        b.kind==='fragile'?'깨지기 쉬운 짐이에요. 위를 비워 둬요.':'상자를 원하는 열로 끌거나 번호를 눌러요.')
      const options=destinationsFor(s)
      const order=event==='rest'?null:loadOrder(s)
      const blocked=order&&options.every(p=>p.why)
      const waiting=order?.waiting||[]
      const cards=s.queue.map(q=>{
        const paused=waiting.includes(q.id),ready=blocked&&order.first===q.id
        const tag=paused?'잠시 대기':ready?'먼저 싣기':q.w+'칸'+(q.kind==='plain'?'':q.kind==='heavy'?'·함께':'·맨위')
        const marker=(q.star?'★':'')+q.id+'번'
        return '<button data-act="select" data-id="'+q.id+'" class="slip '+q.kind+' '+(q.w===2?'wide ':'')+(paused?'waiting ':ready?'ready ':'')+(b.id===q.id?'chosen':'')+
          '" aria-pressed="'+(b.id===q.id)+'" aria-label="'+marker+' · '+q.w+'칸 · '+kinds[q.kind]+(paused||ready?' · '+tag:'')+'"><b>'+marker+'</b><span>'+tag+'</span></button>'
      }).join('')
      trays='<div id="box-list" role="group" aria-label="남은 짐 전체">'+cards+'</div>'
      if(s.challenge){
        place='도전 '+(s.index+1)+' · '+stages[s.index].title
        detail=hint||stages[s.index].brief
      }
      if(!event&&b.kind==='heavy'&&!hint&&!s.challenge){
        const open=options.flatMap((p,i)=>p.why?[]:[i+1])
        detail=colleague(s)+'와 함께 받쳤어요. '+open.join('·')+'열에서 시작해요.'
      }
      if(goal&&!hint&&!event){
        if(!goal.reachable)detail='적재는 계속할 수 있어요. 두 단에 다시 도전하려면 되돌려요.'
        else if(goal.complete)detail='두 단을 채웠어요. 마지막 짐의 폭과 위쪽 표시를 확인해요.'
        else if(b.kind==='fragile')detail='이 짐 위는 비워야 해요. 배치도에서 밑에 둘 짐을 비교해요.'
        else{
          const level=goal.layers[0]<4?0:1
          detail=(level+1)+'단에 '+(4-goal.layers[level])+'칸 남았어요. '+(b.w===2?'두 칸의 높이를 맞춰요.':'다음 짐의 받침을 만들어 보세요.')
        }
      }
      if(waiting.length&&!hint&&order.first&&(blocked||order.first===b.id)){
        const wait=blocked?b:s.queue.find(q=>q.id===waiting[0])
        waitingFor=queueReason(s,wait)+' '+order.first+'번부터 '+(blocked?'골라요.':'실어요.')
        detail=waitingFor
      }
      actions=loadKeys(options,hint)+
        button('suggest',hintLevel===1?'보기':'힌트','','secondary')+(s.stack.length>(s.fixedCount||0)?button('undo','되돌리기','','secondary'):'')
    }else{
      const checks=s.dispatchCheck||0
      count=checks===2?'완료':checks+' / 2'
      fraction=(s.stack.length+checks)/(s.shipment.length+2)
      place=routeName(s.story.lane)+'행 · 출차 전 확인'
      actions=button('undo','되돌리기','','secondary')
      if(departureAction(s)==='strap'){
        prompt='① 화물 고정'
        detail=s.stack.length+'개를 다 실었어요. 차가 움직일 때 짐이 쏠리지 않도록 두 줄로 고정해요.'
        actions+=button('strap','고정띠 걸기')
      }else if(departureAction(s)==='headcount'){
        place='집결 확인 · 이번 근무 명단'
        prompt=crewFor(s).join(' · ')
        detail='이름표를 눌러 명단과 맞춰요. 빠진 사람이 있으면 보류·호출을 눌러요.'
        actions='<button data-act="undo" class="secondary recount-undo" aria-label="적재 되돌리기">↶</button>'+
          [2,3,4].map(n=>button('headcount',n+'명',n,'key')).join('')+button('regroup','보류·호출','','recall')
      }else{
        prompt='고정띠 2줄 · '+crewFor(s).length+'명 확인'
        detail='모두 안전한 곳에 있어요. '+routeName(s.story.lane)+'행 차량의 출차를 인계해요.'
        actions+=button('dispatch','인계 · 출차')
      }
    }
    if(s.phase==='sort'&&s.scanIndex===0)place='분류대 · 집품한 짐은 ★ 표시'
    if(event){
      const [name,tip,act]=types[event]
      prompt=name+(event==='weight'?'　·　'+(b.rice?'밥솥 ':'')+b.id+'번':'')
      detail=tip
      actions=button('helpTask',act,'','accent')
    }
    const options=responses(s)
    const review=options.length&&s.reviewed?.includes(event)
    if(options.length){
      place=review?'처리 보류 · 다시 판단해요':'현장 판단 · 어떻게 할까요?'
      if(review)detail=responseNote(s,event)
      actions=options.map((option,i)=>button(option.reason?'answer':'helpTask','<kbd>'+(i+1)+'</kbd>'+option.label,i,
        'decision'+(review&&option.code===s.reviewReasons?.[event]?' rejected':''))).join('')
    }
    if(event==='weight'){
      const who=colleague(s)
      const call=button('helpTask',isLastShift(s)?'아빠 부르기':'동료 호출','','secondary')
      if(s.phase==='unload'){
        detail='벨트로 끌면 '+who+'와 신호를 맞춰 함께 내려요.'
        actions=button('belt','함께 내리기','','accent')+call+button('cancel','다시 선택','','secondary')
      }else{
        detail='열을 고르면 '+who+'와 함께 바닥에 실어요.'
        actions=loadKeys(destinationsFor(s),hint)+call
      }
    }
    if(event==='rest'){
      trays=''
      place=colleague(s)+' · 교대 요청'
      detail=isLastShift(s)?'민재야, 여긴 아빠가 맡을게. 물 마시고 와.':'여긴 제가 맡을게요. 물 한 모금 마시고 와요.'
    }
    if(lastBox(s)){
      place='아빠와 함께 · 마지막 상자'
      if(!event)detail='“민재야, 반대쪽은 아빠가 잡았다.” 두 사람이 함께 실을 칸을 골라요.'
    }
    if(hintLevel)detail=hint
    const rejected=s.phase==='sort'&&!event&&s.checked.includes(b.id)
    if(rejected){
      place=s.routeRetry?'분류 보류 · 송장 해설':'분류 보류 · 같은 상자를 다시 확인'
      prompt=b.id+'번　송장 확대'
      detail=s.routeRetry?b.id+'번은 '+routeName(b.lane)+'행이에요. 같은 글자와 지명을 찾아요.':
        '아직 보내지 않았어요. 돋보기로 송장 윗줄을 다시 읽어 보세요.'
    }
    const time=clockTimes[s.phase==='dispatch'?5:step]
    if(!s.challenge&&!options.length&&!event)place=time+' · '+place
    const remaining=s.phase==='load'&&event!=='rest'?'남은 짐 '+s.queue.length+'개 · '+s.queue.reduce((n,q)=>n+q.w,0)+'칸':''
    $('#stageMeter').style.transform='scaleX('+(s.challenge?fraction:(step+fraction)/phases.length)+')'
    $('#progress').innerHTML='<small>'+(s.challenge?'도전 '+(s.index+1):s.free?'자유 근무':(s.index+1)+'일차')+'</small>'+count
    desk.classList.remove('clearing')
    desk.classList.toggle('rejected-lane',rejected)
    desk.classList.toggle('counting',departureAction(s)==='headcount')
    desk.classList.toggle('incident',!!event)
    desk.classList.toggle('joint',event==='weight')
    desk.classList.toggle('handoff',event==='rest')
    desk.classList.toggle('choice',!!options.length)
    desk.classList.toggle('reconsider',!!review)
    desk.classList.toggle('rhythm',s.phase==='sort'&&!event&&s.streak>=3)
    const cue=s.phase==='unload'?(b?'벨트에 끌거나 놓기를 눌러요.':'위에 짐이 없는 상자부터 내려요.'):
      s.phase==='pick'?(direct?'지도 번호 또는 조이스틱으로 이동해요.':'주문과 같은 상품을 눌러요.'):
      s.phase==='pack'?(s.orderBox.kind==='fragile'&&!s.padding?'깨지는 물건은 완충재부터 넣어요.':'상자를 오른쪽으로 쓸어 밀봉해요.'):
      s.phase==='sort'?(rejected?(s.routeRetry?routeName(b.lane)+'행과 맞춰요.':'돋보기로 윗줄을 다시 읽어요.'):'송장을 보고 선택 · 돋보기로 확대'):
      s.phase==='load'?(waitingFor||hint||(goal?'배치도에서 짐과 열을 비교해요.':'두 칸은 왼쪽 시작 열을 눌러요.')):
      ['짐이 쏠리지 않게 띠를 걸어요.','명단과 다르면 보류·호출','짐과 인원을 확인했어요.'][s.dispatchCheck||0]
    $('#workStatus').textContent=labels[step]+' '+count+'. '+place+' '+remaining+'. '+prompt+'. '+detail
    if(remaining)place+='<span class="remaining">'+remaining+'</span>'
    if(departureAction(s)==='headcount'){
      prompt='<span id="roster">'+crewFor(s).map(name=>'<span data-name="'+name+'">'+name+'</span>').join('')+'</span>'
    }
    if(s.phase==='pick'&&prompt.includes('　')){
      prompt=prompt.split('　').map(line=>{
        const space=line.indexOf(' ')
        return '<span class="order-item"><small>'+line.slice(0,space)+'</small>'+line.slice(space+1)+'</span>'
      }).join('')
    }
    if(s.phase==='pack')prompt='<button class="read-label" data-act="inspect" aria-keyshortcuts="I" aria-label="'+prompt+' · 포장 지시서 확인">'+prompt+' <small>지시서 보기</small></button>'
    if(b&&(!event||event==='weight'))prompt='<button class="read-label" data-act="inspect" aria-keyshortcuts="I" aria-label="'+(rejected?b.id+'번':prompt)+' · 송장 확대">'+prompt+
      '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 6v8M6 10h8"/></svg></button>'
    const dockLabel=b&&(!event||event==='weight')&&['load','unload','sort'].includes(s.phase)
    const ticket=dockLabel?'<button class="wide-slip" data-act="inspect" aria-label="'+b.id+'번 송장 크게 보기"><canvas width="512" height="256" aria-hidden="true"></canvas></button>':''
    const dockNote=(s.phase==='load'||s.phase==='unload')&&(!event||event==='weight')
    const guidance='<p>'+detail+'</p>'+(event?'':'<small class="quick-cue">'+cue+'</small>')
    desk.innerHTML=ticket+'<div id="trays">'+trays+'</div><div class="desk-inner"><div id="brief"><div class="eyebrow">'+icon(stepIcons[step])+' '+place+'</div><h2>'+prompt+'</h2>'+
      (dockNote?'<div id="dockNote">'+guidance+'</div>':guidance)+'</div><div id="actions">'+actions+'</div></div>'
    // 위치 안내는 하단 설명 한 자리를 공유한다. 운반 중에도 벨트의 정지 표시가 보인다.
    ;(dockNote?$('#dockNote'):view).append(...notices)
    const guide=desk.querySelector('[data-act=suggest]')
    if(guide&&s.phase==='load'){
      guide.setAttribute('aria-keyshortcuts','H')
      guide.setAttribute('aria-label',hintLevel===1?'두 번째 힌트 · 놓을 짐과 열 보기':'상차 힌트 · 판단 기준 보기')
      guide.classList.toggle('show-place',hintLevel===1)
    }
    if(dockLabel)drawWaybill(desk.querySelector('.wide-slip canvas'),b)
    for(const key of desk.querySelectorAll('.decision,.route'))key.setAttribute('aria-keyshortcuts',String(Number(key.dataset.id)+1))
    if(rejected&&s.routeRetry){
      const help=desk.querySelector('.route[data-id="'+b.lane+'"]')
      help.classList.add('matching')
      help.setAttribute('aria-label',routeName(b.lane)+'행 · 송장 일치')
    }
    if(s.phase==='load'&&(!event||event==='weight')){
      const options=destinationsFor(s)
      for(const el of desk.querySelectorAll('[data-act="column"]')){
        const i=Number(el.dataset.id),option=options[i]
        el.setAttribute('aria-label',(i+1)+'열 · '+(option.why?'적재 불가 · '+option.why:(option.y+1)+'단에 '+(event==='weight'?colleague(s)+'와 함께 놓기':'놓기')))
        el.setAttribute('aria-keyshortcuts',String(i+1))
        if(option.why)el.title='이유 확인 · '+option.why
      }
    }
    fit()
  }
  function relief(s){
    const response=isLastShift(s)?'고마워, 아빠. 물 마시고 오면 내가 맡을게.':'고맙습니다, 준호 씨. 다음엔 제가 받을게요.'
    $('#brief .eyebrow').textContent='민재 · 교대 인사'
    $('#brief h2').textContent='잠시 숨 돌리기'
    $('#brief p').textContent=response
    $('#workStatus').textContent='민재. '+response
  }
  function clearance(step){
    const sequence=['통행 정지','통로 차단','바닥 확인']
    desk.classList.remove('reconsider')
    desk.classList.add('clearing')
    const title=['카트 정지','통로 차단 · 정리 중','통행 재개 확인'][step]
    const detail=['먼저 동료에게 멈춤 신호를 보냈어요.','길을 막고 담당자가 물기를 정리하고 있어요.','담당자가 바닥이 마른 것을 확인했어요.'][step]
    $('#brief .eyebrow').textContent='안전 조치 · '+(step+1)+' / 3'
    $('#brief h2').textContent=title
    $('#brief p').textContent=detail
    $('#actions').innerHTML=sequence.map((text,i)=>'<span class="safe-stage'+(i<=step?' active':'')+'">'+(i<step?'✓':i+1)+' '+text+'</span>').join('')
    $('#workStatus').textContent=title+'. '+detail
  }
  function screen(name,s,p,opt={}){
    currentProfile=p
    document.body.dataset.screen=name
    if(name!=='work'){
      view.append(...notices)
      walk.hidden=true
      delete document.body.dataset.phase
      document.body.classList.remove('walking')
    }
    title.hidden=name!=='title'
    cinema.hidden=!['home','intro','promise','leave','mail','decision','walk','end','compare','mentor'].includes(name)
    $('#familyAlbum').hidden=name!=='compare'
    if(name!=='compare')$('#familyAlbum').replaceChildren()
    hud.hidden=name!=='work'
    result.hidden=name!=='result'
    $('#exit').hidden=cinema.hidden
    $('#audio').hidden=title.hidden
    $('#chapter').hidden=name==='end'
    $('#skip').hidden=!['home','intro','promise'].includes(name)
    $('#tip').hidden=true
    if(!title.hidden)main(p,opt.warning)
    if(!cinema.hidden)story(name,s,opt.replay,opt.step)
    if(!hud.hidden)work(s,opt.hint)
    if(!result.hidden)reportView(s,p)
    fit()
  }
  function sheet(title,html){
    modal.innerHTML='<div class="sheethead"><h2 id="heading">'+title+'</h2><button data-act="close" aria-label="닫기">×</button></div><div class="sheetbody">'+html+'</div>'
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
  }
  function pause(p,warning,challenge=false){
    sheet('교대실',button('close','계속하기')+button('help','작업 방법','','secondary')+button('audio',p.muted?'소리 켜기':'소리 끄기','','secondary')+
      button('settings','환경 설정','','secondary')+button('collection','도전과 작업복','','secondary')+
      (challenge?button('puzzles','단계 선택','','secondary'):'')+button('title','시작 화면으로','','secondary')+note(warning||'진행한 작업은 이 브라우저에 자동 저장됩니다.'))
  }
  // 배치도에서 바꿔 보는 것만으로는 현재 짐, 도움 수, 실수, 보상 중 어느 것도 바뀌지 않는다.
  function loadPlan(s){
    const goal=levelGoal(s)
    const items=s.queue.map(b=>'<option value="'+b.id+'"'+(b.id===s.selected?' selected':'')+'>'+
      (b.star?'★ ':'')+b.id+'번 · '+b.w+'칸 · '+kinds[b.kind]+'</option>').join('')
    sheet('상차 배치도','<div class="plan-load"><p>아래 두 단에 네 칸씩 채워 보세요. 선택 과제라서 보상은 같아요.</p>'+
      '<select aria-label="배치해 볼 짐">'+items+'</select><div class="plan-columns"></div><p role="status"></p>'+
      button('fromPlan','짐과 열을 고르세요')+'</div>')
    const select=modal.querySelector('.plan-load select'),columns=modal.querySelector('.plan-columns')
    const place=modal.querySelector('[data-act=fromPlan]'),feedback=modal.querySelector('.plan-load [role=status]')
    const update=(x=-1)=>{
      const id=Number(select.value),b=s.queue.find(q=>q.id===id)
      const m=x<0?null:testLevel(s,id,x)
      const held=!!m?.box
      const stack=held?[...s.stack,m]:s.stack
      const active=columns.contains(document.activeElement)
      columns.innerHTML=[0,1,2,3].map(i=>{
        let cells=''
        const labels=[]
        for(let row=2;row>=0;row--){
          const p=stack.find(k=>k.y===row&&i>=k.x&&i<k.x+k.box.w)
          const closed=stack.some(k=>k.y<row&&k.box.kind==='fragile'&&i>=k.x&&i<k.x+k.box.w)
          const cls=p?p===m?'preview':p.box.kind:closed?'closed':''
          labels.unshift((row+1)+'단 '+(p?p.box.id+'번 '+kinds[p.box.kind]+(p===m?' 미리보기':''):closed?'사용 불가':'빈칸'))
          cells+='<span class="'+cls+'">'+(p?p.box.id:closed?'×':'·')+'</span>'
        }
        return '<button data-col="'+i+'" aria-label="'+(i+1)+'열 · '+labels.join(', ')+'" aria-pressed="'+(i===x)+'">'+cells+'<b>'+(i+1)+'열</b></button>'
      }).join('')
      if(active)columns.children[x]?.focus({preventScroll:true})
      place.disabled=!held
      place.dataset.id=String(id)
      place.dataset.column=String(x)
      place.textContent=held?id+'번 '+(x+1)+'열에 '+(b.kind==='heavy'?'함께 ':'')+'놓기':'미리 볼 열을 누르세요'
      if(!m)feedback.textContent='아래부터 1·2·3단이에요. ×는 짐을 더 놓을 수 없는 칸이에요.'
      else if(!held)feedback.textContent=m.why
      else if(!goal.reachable)feedback.textContent='놓을 수 있어요. 두 단을 다시 채우려면 앞선 배치를 되돌려요.'
      else if(!m.keepsGoal)feedback.textContent=b.kind==='fragile'&&!m.y?'1단에서 막히면 2단을 채울 수 없어요. 일반 짐과 비교해 보세요.':'놓을 수 있지만 나머지 짐으로 두 단을 채우기 어려워요.'
      else feedback.textContent=(m.y+1)+'단에 놓으면 '+(goal.complete?'아래 두 단은 그대로예요.':'두 단을 채울 수 있어요.')+(b.kind==='fragile'?' 이 짐 위는 비워요.':'')
      if(held){
        const {waiting,first}=loadOrder(s,m)
        if(waiting.length)feedback.textContent=(b.kind==='fragile'?'위가 막혀 '+(m.y+1)+'단에서 끝나요. ':'')+
          waiting[0]+'번은 대기하고 '+first+'번부터 실어요.'+(!m.keepsGoal&&goal.reachable?' 두 단은 못 채워요.':'')
      }
    }
    select.onchange=()=>update()
    columns.onkeydown=e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
      e.preventDefault()
      update((Number(e.target.dataset.col)+(e.key==='ArrowLeft'?3:1))%4)
    }
    columns.onclick=e=>{
      const col=e.target.closest('[data-col]')
      if(col)update(Number(col.dataset.col))
    }
    update()
  }
  function drawWaybill(canvas,b){
    const g=canvas.getContext('2d')
    g.textAlign='center';g.textBaseline='middle'
    waybill(b)(g,512,256)
  }
  function inspect(b,order=null){
    const instruction=order?(b.kind==='fragile'&&!order.padding?'파손 주의 · 먼저 빈틈에 완충재를 채워요.':
      '주문 수량과 내용물을 맞춘 뒤 테이프로 양쪽 끝까지 밀봉해요.'):b.kind==='heavy'?'동료와 양끝을 잡고 신호를 맞춰요. 트럭 바닥에 놓아요.':
      b.kind==='fragile'?'깨질 수 있어요. 위에 다른 짐을 놓지 않아요.':'아래쪽을 고르게 받치고 빈칸의 폭을 맞춰요.'
    sheet(b.id+'번 · '+(order?'포장 지시서':'송장 확대'),'<div class="waybill"><canvas width="512" height="256" aria-label="'+routeName(b.lane)+'행 '+b.id+'번"></canvas>'+
      '<div>'+(order?row('주문 '+order.story.order.length+'개',order.story.order.map(i=>products[i].name).join(' · ')):'')+row('행선지',routeName(b.lane)+'행')+row('폭과 취급',b.w+'칸 · '+kinds[b.kind])+
      '<p>'+instruction+'</p></div></div>'+button('close','작업으로'))
    drawWaybill(modal.querySelector('.waybill canvas'),b)
  }
  function help(){
    sheet('첫 출근 안내','<p>민재와 함께 밤 10시부터 이튿날 새벽 5시까지 여러 조의 일을 압축해 체험해요. 화면의 금액은 미션 보상이에요. 실제 임금은 일한 시간과 근로 조건을 확인해야 해요. 등장인물은 모두 만 20세 이상이에요.</p>'+
      '<h3>야간조와 보상</h3><p>작업 시각은 이동과 교대에 맞춘 이야기 속 시간이에요. 다음 조가 다치지 않게 위험을 찾아 멈추는 일도 중요한 성과예요. 게임 보상과 분류 수당은 실습 규칙이며, 휴식을 건너뛰어 돈을 더 받는 일은 없어요.</p><h3>하차</h3><p>노란 모서리가 보이는 상자는 위에 짐이 없어요. 상자를 벨트로 끌거나 두 곳을 차례로 눌러요. 두 칸짜리는 두 열 중 어느 숫자를 눌러도 골라져요. 무거운 상자를 벨트로 끌면 동료와 같이 내려요. 따로 호출해 두고 옮겨도 돼요. 협업이나 교대 중 화면을 누르면 연출만 넘어가요.</p>'+
      '<h3>집품과 포장</h3><p>주문서에 적힌 선반이나 지도 번호를 누르면 자동으로 찾아가요. 직접 걸어갈 때는 방향키나 조이스틱으로 선반 앞까지 이동한 후 담기나 Enter를 눌러요. 한눈에 선반을 누르면 이동을 생략할 수 있어요.</p><p> 깨질 물건에는 완충재를 넣어요. 상자를 오른쪽으로 쓸거나 버튼을 눌러 밀봉해요.</p>'+
      '<h3>분류</h3><p>상자나 돋보기를 눌러 송장을 크게 보고 같은 행선지의 전광판으로 보내요. 첫날 첫 상자는 송장 읽는 위치를 알려 줘요. 처음 잘못 고르면 확대해 다시 읽고 두 번째에도 다르면 행선지 해설이 나와요. 고장이나 파손은 담당자에게 맡겨요. 다른 레인을 고르면 스캐너가 멈춰요. 송장을 다시 읽고 맞는 레인에 보내세요. 세 개 연속 정확하면 스캔이 빨라져요. 첫 시도에 모두 맞히면 분류 수당이 붙어요.</p><h3>현장 판단</h3><p>장비나 짐에 문제가 생기면 세 행동 중 하나를 골라요. 숫자 1·2·3으로도 선택해요. 다시 판단한 상황은 정산표의 수첩에서 확인하세요.</p>'+
      '<h3>교대와 배치도</h3><p>교대 요청이 오면 일을 멈추고 교대하고 쉬기를 눌러요. 짐이 많은 자유 근무에서는 위쪽 배치도나 P 키로 두 단 채우기를 연습해요. 상자와 열을 고른 뒤 놓기를 눌러야 실제 짐이 움직여요. 다른 모양으로 실어도 수당은 같아요. 상차 힌트나 H를 누르면 먼저 판단 기준이, 한 번 더 누르면 짐과 열이 표시돼요. 도전에서는 이 두 단계를 한 번으로 세요. 아직 놓을 수 없는 상자는 대기해요. 받침을 쌓은 뒤 다시 실을 수 있어요.</p>'+
      '<h3>상차</h3><p>열 번호를 고르면 동료와 함께 들어요. 함께 드는 상자는 바닥에, 위에 짐 금지 상자는 맨 위에 놓아요. 두 칸 짐은 왼쪽 시작 칸을 고르세요. 손가락을 대면 놓일 자리가 보이고, 그 자리에서 떼면 실려요. 회색 번호를 누르면 이유를 볼 수 있어요. 그 자리에 직접 끌어 놓으면 배치 실수로 기록돼요.</p><h3>인계</h3><p>고정띠 두 줄을 걸고 오늘 명단과 집결한 사람들의 이름표를 대조해요. 이름표를 누르면 명단에 표시돼요. 누군가 보이지 않으면 보류·호출 또는 R을 눌러요. 모두 돌아온 뒤 인원을 확인하고 출차해요. 짐을 다시 쌓으면 두 확인도 다시 해요. 인원과 현장 재판단은 금액에 영향이 없어요. 인계 수첩에서 송장을 다시 읽어 볼 수 있어요.</p>'+
      row('작업 선택','마우스 · 터치 · 숫자')+row('확인 · 협력 요청','Enter')+row('메뉴 · 뒤로','Esc')+
      note('금액, 배치와 장비는 체험용 설정입니다. 실제 현장에서는 사업장의 교육과 작업 절차를 따르세요.')+button('close','확인'))
  }
  function album(p){
    sheet('도착한 편지',row('누적 근무비',money(p.total))+row('가장 길었던 정확 분류',p.best+'개')+
      stories.map((story,i)=>p.letters.includes(i)?button('replay',(i+1)+'일차　'+story.place+'　›',i,'secondary'):row((i+1)+'일차　'+story.place,'도착 전')).join('')+
      (p.letters.length===5?'<h3>아빠의 마지막 야간 근무</h3>'+
        button('albumScene','처음 만난 사진',3,'secondary')+button('albumScene','네 번째 아침 · 손목 보호대',4,'secondary')+
        endings.map((name,i)=>i===2&&!p.family.seen.includes(1)?note('숨은 이야기 · 아빠와 사진을 찍고 앨범을 펼쳐 보세요.'):
          button(i===1?'reunion':'albumScene',(p.family.seen.includes(i)?'✓ ':'')+name+'　›',i,'secondary')).join(''):'')+
      button('journal','인계 수첩　'+p.notes.length+' / '+topics.length+'　›')+
      note('이야기 근무를 마치면 다음 날의 모습을 다시 볼 수 있어요.'))
  }
  function journal(p,s){
    const shift=s||p.lastReport
    sheet('인계 수첩',handover(shift,p.notes)+button(s?'close':'album',s?'정산표로 돌아가기':'편지함으로 돌아가기'))
    bindPractice(modal,shift,waybill)
    if(!s)modal.querySelector('.sheethead button').dataset.act='album'
  }
  const options=p=>sheet('환경 설정',settings(p)+(title.hidden?'':transferPanel(p)))
  const awards=p=>sheet('도전과 작업복',collection(p))
  return {screen,delivery,work,relief,clearance,sheet,pause,loadPlan,inspect,help,album,journal,fit,modal,button,options,awards,main,finale,comparison,mapPosition,challenges,challengeProgress}
}
