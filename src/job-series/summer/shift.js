import {dice} from './dice.js'

// 조작과 화면 전환을 분리한다. 장면을 재생하거나 다시 열어도 정산은 교대당 한 번만 한다.
export const names={minjae:'민재',seoyun:'한서윤',jinwoo:'김진우'}
export const jobs={minjae:'포장과 전달',seoyun:'주방과 조립',jinwoo:'카운터와 홀'}
export const wishes=['연습 패드','합주실 이용권','중고 전자드럼']
export const rankColors=['#ffd779','#90efd0','#d0bdff']
export const playable=id=>id===10?['minjae','seoyun','jinwoo']:['jinwoo']
export const coin=n=>Math.floor(n).toLocaleString('ko-KR')+'원'
export const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
export const paidHours=4
export const wageLabel=ep=>'게임 시급 '+coin(ep.wage/paidHours)+' × '+paidHours+'시간'
export const randomSeed=()=>Math.floor(Math.random()*900000)+100000
export const range=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
const natural=(x,limit=1e12)=>Number.isSafeInteger(x)&&x>=0&&x<=limit
const modes=['story','free','repair','rush','practice']
export const lane=(g)=>g.kind==='free'?'free':['story','repair'].includes(g.kind)?'story':'trial'
export const speedRound=60
export const rushGoals={second:14,third:27,accuracy:90}
export const withoutClock=(card,step)=>!!(step.calm||card.critical)
export const rushRule='한 건을 마치면 별 하나, 일반 '+rushGoals.second+'건은 별 둘, 일반 '+rushGoals.third+'건과 정확도 '+rushGoals.accuracy+'% 이상이면 별 셋이에요.'
export function options(){
  return {muted:false,music:60,fx:78,low:false,reduced:false,openView:false,easy:false,autoFilm:true,large:false}
}
function career(){
  return {completed:0,ending:'',prize:0,work:null,repairSeed:0,savings:0,marks:[],watched:[],rush:0}
}
export function fresh(id){
  const route={}
  for(const role of playable(id))route[role]=career()
  return {v:1,id,route,prefs:options(),role:playable(id)[0],last:'',free:null,freeCount:0,freeEarned:0,goal:300000,best:0,notes:[],visits:0,extra:false}
}
export const unlocked=p=>Object.values(p.route).some(c=>c.ending==='ending')
export const reunion=p=>p.id===10&&Object.values(p.route).every(c=>c.ending==='ending')
export const income=(p,ep)=>Object.values(p.route).reduce((sum,c)=>sum+c.completed*ep.wage,0)+p.freeEarned
export const starCount=p=>Object.values(p.route).reduce((n,r)=>n+r.marks.reduce((m,day)=>m+day.stars,0),0)
export const wish=(ep,saved)=>saved>=ep.wage*ep.shifts.length*.8?2:saved>=ep.wage*ep.shifts.length*.4?1:0
export const studyGoal=(ep,prize)=>Math.ceil(ep.wage*ep.shifts.length*[0,.4,.8][prize])
export const nextGoal=(value,amount)=>Math.max(amount,Math.ceil((value+1)/100000)*100000)
export function createRun(role,shift,kind='story',seed=randomSeed(),edition=3){
  const run={role,shift,seed,kind,edition,at:0,index:0,points:0,done:0,miss:0,combo:0,top:0,perfect:0,elapsed:0,wrong:[],traces:[],cycle:0,hints:0}
  if(kind==='rush')run.timedDone=0
  return run
}
export function begin(p,ep,role,kind='story',seed=randomSeed(),shift=0){
  const c=p.route[role]
  const start=(day,s=seed)=>createRun(role,day,kind,s,ep.edition)
  if(!c||!modes.includes(kind))throw RangeError('근무 선택 오류')
  if(kind==='free'){
    if(!unlocked(p))throw Error('진엔딩을 먼저 확인해요.')
    if(p.free){
      p.role=p.free.role;p.last='free'
      return p.free
    }
    p.free=start(dice(seed).int(ep.shifts.length))
  }else if(kind==='repair'){
    if(c.ending!=='normal'||!c.repairSeed)throw Error('복습할 인계가 없어요.')
    c.work??=start(ep.shifts.length-1,c.repairSeed)
  }else if(kind==='story'){
    if(c.completed>=ep.shifts.length)throw Error('모든 이야기 근무를 마쳤어요.')
    c.work??=start(c.completed)
  }else{
    const chosen=kind==='rush'?dice(seed).int(ep.shifts.length):shift
    if(chosen<0||chosen>=ep.shifts.length)throw RangeError('근무 차수 오류')
    return start(chosen)
  }
  p.role=role
  p.last=kind
  return kind==='free'?p.free:c.work
}
export function build(deck,g){
  const cards=deck({shift:g.shift,seed:g.seed,role:g.role,free:g.kind==='free'||g.kind==='rush',legacy:g.edition==null,edition:g.edition})
  if(g.kind==='repair')return cards.filter(c=>c.critical)
  return cards
}
export const count=cards=>cards.reduce((n,c)=>n+c.steps.length,0)
export function current(g,cards){
  const card=cards[g.at]
  return {card,step:card?.steps[g.index]}
}
export function timing(step,seconds,easy=false){
  const pace=Math.max(.55,step.seconds||1.45)*(easy?1.3:1)
  const a=step.low??.57,b=step.high??.88
  const phase=seconds/pace%2
  const value=step.type==='timing'?1-Math.abs(1-phase):range(seconds/pace)
  return {value,low:a,high:b,inside:value>=a&&value<=b,returning:step.type==='timing'&&phase>1}
}
// 둥글게 움직인 각도를 누적한다. 사소한 떨림과 왕복할 때의 급한 방향 전환은 제외한다.
export function curveAmount(trace,x,y,required){
  const dx=x-trace.x,dy=y-trace.y,d=Math.hypot(dx,dy)
  if(d>=4){
    const angle=Math.atan2(dy,dx)
    if(trace.angle!=null){
      const diff=angle-trace.angle
      const change=Math.atan2(Math.sin(diff),Math.cos(diff))
      if(Math.abs(change)<2.35)trace.turn+=change
    }
    trace.x=x;trace.y=y;trace.length+=d;trace.angle=angle
  }
  return range(Math.min(trace.length/required,Math.abs(trace.turn)/(Math.PI*1.35)))
}
export const lengthOf=s=>Math.max(50,s.distance||145)
export const accuracy=g=>g.done?Math.round(100*g.done/(g.done+g.miss)):0
export const stars=g=>!g.miss?3:accuracy(g)>=80?2:1
export function results(g){
  if(g.kind==='rush'){
    const timed=g.timedDone
    const {second,third,accuracy:minimum}=rushGoals
    const complete=timed>=third&&accuracy(g)>=minimum
    const n=complete?3:timed>=second?2:g.done?1:0
    const goal=complete?'별 세 개 달성':!n?'첫 1건에 별 하나':n===1?'별 둘은 '+second+'건':
      (timed<third?'별 셋은 '+third+'건과 ':'별 셋은 ')+'정확도 '+minimum+'% 이상'
    return {stars:n,caption:'일반 '+timed+'건 · '+goal}
  }
  const n=stars(g)
  return {stars:n,caption:n===3?'실수 없이 모든 동작을 마쳤어요.':'실수 '+g.miss+'회 · '+(n===2?'실수 없이 마치면 별 세 개예요.':'정확도 80%부터 별 두 개예요.')}
}
export const tipFor=step=>step.hint||'화면 안 물건과 아래의 같은 번호를 찾아보세요.'
// 시간 판정을 없앤 상태에서는 사용자에게 타이밍을 기다리라고 요구하지 않는다.
export function instructionFor(step,assisted=false){
  if(!assisted||!['timing','hold','swipe'].includes(step.type))return step.prompt
  if(step.kind==='strike')return '이전 진행표를 눌러 취소선을 그어요.'
  if(step.kind==='cue')return '무대의 불빛과 같은 쪽을 골라요.'
  if(step.scene==='dance'&&step.target==='beat')return '북채를 한 번 눌러요.'
  if(step.scene==='dance')return '손님과 동료의 동작에 맞는 소품을 골라요.'
  if(step.scene==='camera')return step.type==='timing'?'준비되면 셔터를 한 번 눌러요.':'초점 단추를 한 번 눌러요.'
  if(step.view==='scan')return '바코드나 검표 단추를 한 번 눌러요.'
  if(step.view==='lane')return '표와 입장판을 비교해 안내 단추를 한 번 눌러요.'
  if(step.type==='swipe'&&step.actions.length>1)return step.prompt
  return '준비되면 ‘'+step.actions[0].label+'’ 단추를 한 번 눌러요.'
}
// 진행 파일에는 입력한 문구 대신 동작의 위치만 남긴다. 문장은 해당 교대의 원본에서 찾는다.
function attempt(source){
  const {at,index,action,bias}=source
  const result={at,index,action,bias}
  if(source.returning===true&&bias)result.returning=true
  if((bias===1||bias===-1)&&natural(source.position,10000))result.position=source.position
  return result
}
export function tryAgain(g,cards,rec=g.slip){
  if(!rec||!g.wrong.includes(rec.at)||!natural(rec.at,g.at)||!natural(rec.index)||!natural(rec.action))return null
  if(rec.at===g.at&&rec.index>g.index)return null
  const step=cards[rec.at]?.steps[rec.index],choice=step?.actions[rec.action]
  if(!choice)return null
  if(rec.bias===0&&choice.bad)return {title:'다시 보기 · '+choice.label+' 선택',body:choice.bad}
  if(choice.bad||!['hold','timing'].includes(step.type)||![-1,1].includes(rec.bias))return null
  const target=step.scene==='camera'?'두 표시':step.view==='scan'?'검표 틀':step.scene==='dance'&&step.type==='timing'?'북 채점 구간':'밝은 칸'
  const caption=target+(rec.bias<0?' 앞':' 너머')
  const low=step.low??.57,high=step.high??.88
  const value=natural(rec.position,10000)?rec.position/10000:NaN
  const meter=(rec.bias<0?value<=low:value>=high)?{low,high,value}:null
  const what=rec.returning&&step.type==='timing'?'돌아올 때 '+(rec.bias>0?'빨리':'늦게')+' 눌렀어요':caption+'에서 '+(step.type==='hold'?'뗐어요':'눌렀어요')
  if(step.kind==='send')return {title:'송신 · 초록 칸'+(rec.bias<0?'에 닿기 전에':'을 지나서')+' 뗐어요',body:tipFor(step),meter} /* @episode 9 */
  return {title:choice.label+' · '+what,body:tipFor(step),meter}
}
export function retries(g,cards){
  if(!g.slip)return []
  const rows=[]
  for(const slip of [...(g.priorSlips||[]),g.slip]){
    const text=tryAgain(g,cards,slip)
    if(!text)continue
    const {at,index}=slip
    rows.push({at,index,key:at+'/'+index,...text})
  }
  return rows
}
export function redoOne(g,cards,key){
  const match=retries(g,cards).find(v=>v.key===key)
  if(!match||g.kind==='rush'||g.kind==='practice')return null
  const original=cards[match.at],originalIndex=match.index
  const step=original.steps[originalIndex]
  return {...original,original,originalIndex,reference:match.meter,steps:[step],reply:'다시 해냈어요. 원래 점수와 급여는 그대로예요.'}
}
export function grade(step,id,value=0,easy=false,returning=false){
  const a=step.actions.find(a=>a.id===id)
  if(!a)throw RangeError('해당 조작을 찾을 수 없어요.')
  if(a.neutral)return {ok:false,neutral:true,reason:a.bad,perfect:false}
  if(a.bad)return {ok:false,reason:a.bad,perfect:false}
  const timed=step.type==='timing'||step.type==='hold'
  let perfect=false
  if(timed){
    const low=step.low??.57,high=step.high??.88
    const when=step.type==='hold'?'손을 떼요.':'눌러요.'
    if(!easy&&(value<low||value>high)){
      const prompt=step.scene==='dance'&&step.type==='timing'?'북채 끝이 북에 닿을 때 눌러요.':
        step.scene==='camera'?'표시가 두 눈금 사이에 있을 때 셔터를 눌러요.':
        step.kind==='send'?'바늘이 초록 칸에 들어오면 떼요.': /* @episode 9 */
        step.view==='scan'?'검표선이 바코드 틀 안에 올 때 눌러요.':'밝은 칸 안에서 '+when
      const early=step.type==='timing'&&returning?value>high:value<low
      if(step.view==='fillcorn')return {ok:false,perfect:false,reason:early? /* @episode 7 */
        '조금 빨랐어요. 약속한 양이 모자라요. 밝은 구간에서 떼요.': /* @episode 7 */
        '조금 늦었어요. 넘치면 쏟아져요. 밝은 구간에서 떼요.'} /* @episode 7 */
      return {ok:false,reason:(early?'조금 빨랐어요. ':'조금 늦었어요. ')+prompt,perfect:false}
    }
    perfect=!easy&&Math.abs(value-(low+high)/2)<=(high-low)*.31
  }
  return {ok:true,reason:a.good||'',perfect}
}
// 상태를 한 번만 전진시킨다. 물체 이동과 손동작을 보여 주는 동안에는 이전 장면을 유지한다.
export function act(g,cards,id,value=0,easy=false,returning=false){
  const {card,step}=current(g,cards)
  if(!step)return null
  const result=grade(step,id,value,easy,returning)
  if('neutral' in result&&result.neutral)return {...result,id,extra:0,cardEnd:false}
  let extra=0,cardEnd=false
  if(result.ok){
    g.combo++;g.done++
    if(g.kind==='rush'&&!withoutClock(card,step))g.timedDone++
    g.top=Math.max(g.top,g.combo)
    if(result.perfect)g.perfect++
    extra=100+Math.min(10,g.combo-1)*5+(result.perfect?40:0)
    g.points+=extra
    if(++g.index===card.steps.length){
      g.at++;g.index=0;cardEnd=true
      if(Number.isInteger(card.note)&&!g.traces.includes(card.note))g.traces.push(card.note)
    }
  }else{
    g.combo=0;g.miss++
    const action=step.actions.findIndex(a=>a.id===id)
    if(g.slip&&(g.slip.at!==g.at||g.slip.index!==g.index)){
      g.priorSlips??=[]
      g.priorSlips.push(g.slip)
    }
    g.slip={at:g.at,index:g.index,action,bias:step.actions[action].bad?0:value<(step.low??.57)?-1:1}
    if(g.slip.bias&&Number.isFinite(value))g.slip.position=Math.round(range(value)*10000)
    if(g.slip.bias&&step.type==='timing'&&returning)g.slip.returning=true
    if(!g.wrong.includes(g.at))g.wrong.push(g.at)
  }
  return {...result,id,extra,cardEnd}
}
export function rushNext(g,ep){
  const r=dice(g.seed+g.cycle+931)
  g.cycle++;g.at=0;g.index=0;g.seed=r.int(900000)+100000
  g.shift=(g.shift+1+r.int(ep.shifts.length-1))%ep.shifts.length
  g.wrong=[];delete g.slip;delete g.priorSlips
}
export function pending(g,cards){
  return g.wrong.some(i=>cards[i]?.critical)
}
function mark(g,saved){
  return {seed:g.seed,points:g.points,done:g.done,miss:g.miss,best:g.top,stars:stars(g),elapsed:Math.round(g.elapsed),saved}
}
// 7~9편의 연습 장부는 수령액을 어디에 나눠 두었는지를 기록한다. 실수, 교대, 휴식 때문에 급여가 줄지 않는다.
export function settle(p,ep,g,cards,saved=0){
  const c=p.route[g.role]
  if(!c||g.at!==cards.length||g.done!==count(cards)||!cards.length)return false
  if(g.kind==='free'){
    if(g!==p.free||!unlocked(p))return false
    p.free=null;p.freeCount++;p.freeEarned+=ep.wage
  }else if(g.kind==='story'){
    if(g!==c.work||c.completed!==g.shift)return false
    const part=ep.id===10?0:range(Math.round(saved)||0,0,ep.wage)
    c.savings+=part;c.completed++;c.work=null
    c.marks.push(mark(g,part))
    c.prize=wish(ep,c.savings)
    if(c.completed===ep.shifts.length){
      c.ending=pending(g,cards)?'normal':'ending'
      c.repairSeed=c.ending==='normal'?g.seed:0
    }
  }else if(g.kind==='repair'){
    if(g!==c.work||c.ending!=='normal')return false
    // 일반 엔딩은 정산에서 이미 얻었다. 도중에 나갔다가 복습해도 앨범에는 남긴다.
    if(!c.watched.includes('normal'))c.watched.push('normal')
    c.work=null;c.ending='ending';c.repairSeed=0
  }else return false
  p.last=''
  p.best=Math.max(p.best,g.top)
  for(const i of g.traces)if(i>=0&&i<ep.notes.length&&!p.notes.includes(i))p.notes.push(i)
  return true
}
function validRun(g,game,role,kind,shift){
  if(!g||typeof g!=='object'||g.role!==role||g.kind!==kind||g.shift!==shift||!natural(shift,game.episode.shifts.length-1)||!natural(g.seed,2147483647)||g.seed===0)return false
  for(const k of ['at','index','points','done','miss','combo','top','perfect','cycle','hints'])if(!natural(g[k],100000000))return false
  if(!Number.isFinite(g.elapsed)||g.elapsed<0||g.elapsed>3.2e7||g.combo>g.top||g.top>g.done||g.perfect>g.done||g.cycle!==0)return false
  if(!Array.isArray(g.traces)||!g.traces.every(x=>natural(x,game.episode.notes.length-1))||!Array.isArray(g.wrong))return false
  const cards=build(game.deck,g)
  if(g.at>cards.length||!cards.length||!g.wrong.every(i=>natural(i,Math.min(g.at,cards.length-1))))return false
  if(g.at===cards.length?g.index!==0:g.index>=cards[g.at].steps.length)return false
  return g.done===count(cards.slice(0,g.at))+g.index
}
// 정산 여부와 부가 통계를 분리한다. 한 칸이 잘못돼도 다른 날의 급여와 결말은 남긴다.
function readMark(m,ep,bad){
  const value=(key,max=1e12,min=0)=>{
    if(natural(m?.[key],max)&&m[key]>=min)return m[key]
    bad.push('정산표')
    return 0
  }
  const done=value('done',4096)
  const seed=value('seed',2147483647,m?.recovered?0:1)
  const result={seed,points:value('points'),done,miss:value('miss'),best:value('best',done||4096),stars:value('stars',3,m?.recovered?0:1),elapsed:value('elapsed'),saved:value('saved',ep.wage)}
  // 손실된 별이나 근무 번호는 실제 획득한 값인 것처럼 채워 넣지 않는다.
  return !result.seed||!result.stars?{...result,recovered:true}:result
}
function readRun(raw,game,role,kind,shift,bad){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)){bad.push('진행');return null}
  const g=createRun(role,shift,kind,raw.seed)
  for(const k of Object.keys(g))g[k]=raw[k]
  // 예전 수첩은 처음 주어진 상황과 단계가 바뀌지 않도록 그 근무가 끝날 때까지 같은 순서를 쓴다.
  if(raw.edition==null)delete g.edition
  else if(!natural(raw.edition,game.episode.edition??3)||raw.edition<2){bad.push('진행 버전');return null}
  for(const k of ['points','hints','combo','top','miss','perfect','elapsed']){
    const ok=k==='elapsed'?Number.isFinite(g.elapsed)&&g.elapsed>=0&&g.elapsed<=3.2e7:
      natural(raw[k],['perfect','combo','top'].includes(k)?g.done:100000000)
    if(!ok){bad.push('일부 통계');g[k]=0}
  }
  g.top=Math.max(g.top,g.combo)
  if(validRun(g,game,role,kind,shift)){
    if(raw.opening!=null){
      const intro=kind==='story'&&!g.done&&!g.miss&&(shift===0||game.episode.shiftIntro)
      if(intro&&natural(raw.opening,game.film({mode:'intro',role,shift,prize:0}).length-1))g.opening=raw.opening
      else bad.push('프롤로그 위치')
    }
    const wrong=[...new Set(g.wrong)],traces=[...new Set(g.traces)]
    if(wrong.length!==g.wrong.length||traces.length!==g.traces.length||wrong.length>g.miss){
      bad.push('인계 기록')
      g.wrong=wrong;g.traces=traces;g.miss=Math.max(g.miss,wrong.length)
    }
    if(raw.slip!=null){
      const {at,index}=raw.slip
      g.slip=attempt(raw.slip)
      const cards=build(game.deck,g)
      if(!tryAgain(g,cards))delete g.slip
      else if(Array.isArray(raw.priorSlips)){
        // 한 번에 한 동작만 진행하므로 앞선 장면의 작은 숫자 기록만 순서대로 복구한다.
        let last=null
        for(const row of raw.priorSlips.slice(0,Math.min(g.miss-1,count(cards)))){
          if(!row||typeof row!=='object'||!tryAgain(g,cards,row))continue
          if(row.at>at||row.at===at&&row.index>=index)continue
          if(last&&(row.at<last.at||row.at===last.at&&row.index<=last.index))continue
          last=attempt(row)
          g.priorSlips??=[]
          g.priorSlips.push(last)
        }
      }
    }
    return g
  }
  bad.push('진행')
  return null
}
export function decode(data,game){
  const ep=game.episode,p=fresh(ep.id)
  const bad=[]
  if(!data||data.id!==ep.id||data.v!==p.v||!data.route||!playable(ep.id).some(k=>data.route?.[k]))throw Error('이 작품의 저장 파일이 아니에요.')
  const roleList=playable(ep.id)
  if(roleList.includes(data.role))p.role=data.role
  for(const role of roleList){
    const r=data.route[role]
    const c=p.route[role]
    if(!r||!Array.isArray(r.marks)){
      bad.push(role);continue
    }
    if(r.marks.length>ep.shifts.length||r.marks.length!==r.completed)bad.push('정산 횟수')
    // 뒤에 온전한 정산표가 있다면 이전 일차가 끝난 것으로 볼 수 있다.
    // 끝의 빈 칸은 근무를 마친 증거가 없으므로 급여와 결말을 부여하지 않는다.
    const receipts=r.marks.slice(0,ep.shifts.length)
    while(receipts.length){
      const m=receipts.at(-1)
      if(m&&typeof m==='object'&&['seed','done','points','stars'].filter(k=>natural(m[k])&&m[k]>0).length>=2)break
      receipts.pop();bad.push('빈 정산표')
    }
    c.marks=receipts.map(m=>readMark(m,ep,bad))
    c.completed=c.marks.length
    c.savings=c.marks.reduce((sum,m)=>sum+m.saved,0)
    c.prize=wish(ep,c.savings)
    if(natural(r.rush))c.rush=r.rush
    if(c.completed===ep.shifts.length){
      c.ending=r.ending==='ending'?'ending':'normal'
      if(c.ending==='normal')c.repairSeed=c.marks.at(-1).seed||100000
      if(!['normal','ending'].includes(r.ending))bad.push(role)
    }
    if(Array.isArray(r.watched))c.watched=['intro','normal','ending'].filter(k=>r.watched.includes(k))
    if(r.work!=null){
      const repair=c.ending==='normal'
      if(c.ending!=='ending'&&(!repair||r.work.seed===c.repairSeed))c.work=readRun(r.work,game,role,repair?'repair':'story',repair?ep.shifts.length-1:c.completed,bad)
      else bad.push('진행')
    }
  }
  if(unlocked(p)){
    if(natural(data.freeCount,10000000))p.freeCount=data.freeCount
    p.freeEarned=p.freeCount*ep.wage
    if(natural(data.goal)&&data.goal>=100000)p.goal=data.goal
    else if(data.goal!=null)bad.push('목표액')
    if(data.free!=null){
      if(roleList.includes(data.free.role))p.free=readRun(data.free,game,data.free.role,'free',data.free.shift,bad)
      else bad.push('무한')
    }
  }
  for(const [k,val] of Object.entries(p.prefs)){
    const v=data.prefs?.[k]
    if(typeof val==='boolean'?typeof v==='boolean':natural(v,100))p.prefs[k]=v
  }
  if(typeof data.last==='string'&&modes.includes(data.last))p.last=data.last
  if(natural(data.best,10000))p.best=data.best
  if(natural(data.visits))p.visits=data.visits
  if(Array.isArray(data.notes))p.notes=[...new Set(data.notes.filter(i=>natural(i,ep.notes.length-1)))]
  p.extra=reunion(p)&&data.extra===true
  return {profile:p,bad}
}
