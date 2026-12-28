// 하나의 날짜가 한 교대다. 시간과 금액은 게임에서 정한 연습용 기록이다.
const hhmm=value=>Math.floor(value/60)+':'+String(value%60).padStart(2,'0')
export const duration=minutes=>Math.floor(minutes/60)+'시간'+(minutes%60?' '+minutes%60+'분':'')
export function shift(start,finish,rest,rate){
  const minutes=finish-start-rest
  const time=hhmm(start)+'–'+hhmm(finish)
  const amount=rate*minutes/60
  return {start,finish,minutes,time,rest,rate,amount,summary:time+' · 휴게 '+rest+'분'}
}
// 기존 배정의 의사난수 소비 순서를 바꾸지 않는 독립 추첨이다.
export function drawFor(seed,slot,count){
  let n=Math.imul((seed>>>0)^(slot*22763),1664525)+1013904223
  n=Math.imul(n^(n>>>16),2246822507)
  return ((n^(n>>>13))>>>0)%count
}
export function shuffleFor(values,seed,salt){
  const result=values.slice()
  for(let i=result.length-1;i>0;i--){
    const j=drawFor(seed,salt+i,i+1)
    const value=result[i];result[i]=result[j];result[j]=value
  }
  return result
}
export function timeEntry(base,seed=0,free=false,modern=false){
  const varied=modern&&free
  const start=base.start+(varied?(drawFor(seed,42,5)-2)*15:0)
  const rest=varied?[30,45,60][drawFor(seed,43,3)]:base.rest
  const finish=start+base.minutes+rest
  const terms=shift(start,finish,rest,base.rate)
  const kind=varied?drawFor(seed,44,3):0
  const value=[terms.minutes,rest,finish][kind],print=[duration,n=>n+'분',hhmm][kind]
  const options=kind===1?[30,45,60]:[value-30,value+30,value]
  const order=modern?shuffleFor(options,seed,55):options
  const label=['실근무 시간','휴게 시간','퇴근 시각'][kind]
  const prompt=['출근부터 퇴근까지의 시간에서 유급으로 일한 시간만 골라요.','실제로 일한 시간을 빼면 몇 분을 쉬었을까요?','일한 시간과 휴게를 합쳐 퇴근 시각을 계산해요.'][kind]
  const clue=[terms.summary,terms.time+' · 근무 '+duration(terms.minutes),hhmm(start)+' 출근 · 근무 '+duration(terms.minutes)+' · 휴게 '+rest+'분'][kind]
  const reason=['출퇴근 사이에 쉰 시간을 한 번만 빼요.','출퇴근 기록의 차이에서 실제 일한 시간을 빼요.','출근 시각에 근무와 휴게를 모두 더해요.'][kind]
  return {
    terms:{...terms,kind,label,prompt,clue},
    item:{id:'time',label,to:'m'+value,why:reason},
    targets:order.map(n=>({id:'m'+n,label:print(n)}))
  }
}
