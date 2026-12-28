import * as T from './vendor/three.module.js'
import {box,plane,decal,words} from './kit.js'
import {grip} from './grip.js'
import {duration} from './shift.js'

const clock=minute=>Math.floor(minute/60)+':'+String(minute%60).padStart(2,'0')
// 도장과 시간 읽는 곳을 분리한다. 묻는 칸은 기록지에서도 비워 둔다.
export function timecard(hours,job,date){
  const g=new T.Group(),accent=job===5?'#13564c':'#75344d'
  const stamp=decal((ctx,w,h)=>{
    ctx.fillStyle='#fff5da';ctx.fillRect(0,0,w,h)
    ctx.fillStyle=accent;ctx.fillRect(0,0,w,110)
    words(ctx,date+' · 출퇴근 원본',w/2,58,62,'#fff1cb',w-84)
    const entries=[['출근',clock(hours.start)],['퇴근',hours.kind===2?'?':clock(hours.finish)],
      ['휴게',hours.kind===1?'?':hours.rest+'분'],['근무',hours.kind===0?'?':duration(hours.minutes)]]
    entries.forEach(([name,value],j)=>{
      const x=118+j*222
      ctx.fillStyle=value==='?'?'#fae4b7':'#fffdf1';ctx.fillRect(x-97,144,198,188)
      words(ctx,name,x,192,45,accent,186)
      words(ctx,value,x,270,65,value==='?'?'#b63e26':'#193f42',184)
    })
    ctx.fillStyle='#b99569'
    for(let j=0;j<19;j++)ctx.fillRect(24+j*46,360,28,4)
    words(ctx,'휴게 시간을 빼고 기록해요',w/2,411,40,accent,w-76)
  },900,462)
  box(g,'#593d35',0,0,0,.862,.022,.442)
  box(g,'#bb8d58',0,.014,0,.837,.018,.427)
  plane(g,stamp,0,.025,0,.816,.417).rotation.x=-Math.PI/2
  box(g,'#917653',0,.043,-.215,.262,.023,.054)
  box(g,'#d5c59c',0,.058,-.208,.195,.016,.036)
  const pen=box(g,accent,.476,.045,.032,.024,.023,.364)
  pen.rotation.y=-.256
  const hand=grip('plate')
  hand.position.set(-.415,.019,.104);hand.rotation.y=-.54;hand.scale.set(-1.23,1.23,1.23);g.add(hand)
  return g
}
export const cardKey=(hours,day)=>['clock',day,hours.kind,hours.start,hours.finish,hours.rest].join('-')
