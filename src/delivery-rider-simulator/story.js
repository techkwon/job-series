import {makeEffects} from './effects.js'
import {icon} from './phone.js'
import {money,careerGoal,price} from './work.js'

const $=q=>document.querySelector(q)
const root=$('#cinema'),skip=$('#skip'),actions=$('#story-actions')
const speaker=$('#speaker'),sound=$('#sound')
const chapters={
  spring:['소라','민재야, 잠깐! 꽃 다 떨어지기 전에 여기서 우리 둘이 사진 한 장만 찍자.','나란히 서기','picture'],
  picture:['소라','늘 네가 찍어 줘서 내 사진만 잔뜩이잖아. 오늘은 너도 꼭 나와야 돼.','함께 사진 찍기','resolve'],
  resolve:['민재','여자친구 소라의 생일까지 한 달. 배달 알바비로 앨범을 사서 오늘 사진을 첫 장에 붙여야겠다.','첫 배달 콜 보기','offers'],
  meet:['소라','여기, 우리 사진 찍었던 자리네. 민재야, 오늘은 가방에 뭘 그렇게 꼭 안고 왔어?','생일 선물 건네기','pass'],
  pass:['민재','생일 축하해, 소라야. 한 달 동안 배달하면서, 오늘 이걸 네 손에 건네는 날만 기다렸어.','리본 풀고 앨범 열기','open'],
  open:['소라','우리 그날 사진이잖아! 그런데 여기 조그만 점 다섯 개는 뭐야?','다음','wish'],
  wish:['민재','내가 일 끝나고 집에 올 때마다 너한테 보낸 거. 점 하나만 보내도 넌 늘 길게 답장해 줬잖아.','다음','thanks'],
  thanks:['소라','나 사실 그 점 하나가 제일 반가웠어. 아, 오늘도 무사히 돌아왔구나. …그런데 옆 페이지는 왜 비워 뒀어?','마지막 한 칸','photo'],
  photo:['민재','오늘 우리 둘이 같이 찍을 자리야. 소라야, 이번엔 나도 잘 나오지?','생일 사진 찍기','final'],
  letter:['민재','생일 다음 날, 가게 사장님이 편지 한 통을 건넸다. 내가 음식을 전해 드린 이웃들이 남긴 편지였다.','편지를 접는다','decision'],
  decision:['민재','어제 선물을 줬으니 이제 그만둬도 되는데… 아침에 눈을 뜨니까, 오늘도 날 기다릴 사람들이 생각났어.','배달을 내 일로 삼는다','dawn'],
  dawn:['민재','오늘부터 내 직업은 배달 라이더다. 하루에 몇 건을 하든, 마지막엔 꼭 그 점 하나를 보낼 거야.','무한 알바 시작','endless'],
  final:['소라','응, 잘 나왔어. 내년에도 여기서 찍자. 그땐 내가 앨범 사 올게.']
}
export function makeStory(cinema,goWork,hooks={}){
  let cut,t=0,handmade=false,balance=0,muted=!!hooks.muted,unlocked=false,ctx
  let career=false,recorded=false,replay=false,fx
  const theme=new Audio('art/first-route.mp3')
  theme.volume=.38
  const isPro=()=>['letter','decision','dawn'].includes(cut)
  const song=new Audio('art/last-page.mp3')
  song.volume=.54
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  function buttonText(){
    sound.innerHTML=icon(muted?'mute':'speaker',17)+(muted?'소리 꺼짐':'소리 켜짐')
    sound.setAttribute('aria-pressed',String(!muted))
  }
  function play(){
    const track=isPro()?theme:song
    if(!muted&&!root.hidden&&track.paused&&!track.ended)track.play().catch(()=>{})
  }
  function unlock(){
    if(unlocked)return
    unlocked=true
    if(window.AudioContext){
      try{ctx=new AudioContext();fx=makeEffects(ctx)}catch{ctx=null}
    }
    play()
  }
  function ping(camera=false){
    if(muted||!ctx)return
    const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
    osc.type=camera?'triangle':'sine'
    osc.frequency.setValueAtTime(camera?390:760,t)
    osc.frequency.exponentialRampToValueAtTime(camera?86:1050,t+.078)
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.exponentialRampToValueAtTime(.055,t+.005)
    gain.gain.exponentialRampToValueAtTime(.0001,t+(camera?.085:.23))
    osc.connect(gain).connect(ctx.destination)
    osc.start(t);osc.stop(t+.26)
  }
  sound.onclick=()=>{
    muted=!muted
    unlock()
    if(muted){song.pause();theme.pause();fx?.motion(false);fx?.road(null)}
    else play()
    buttonText()
    hooks.onMute?.(muted)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){song.pause();theme.pause();fx?.motion(false);fx?.road(null)}
    else if(unlocked)play()
  })
  function flash(){
    ping(true)
    if(!still.matches)$('#flash').animate([{opacity:.88},{opacity:0}],{duration:460,easing:'ease-out'})
  }
  function shot(evening){
    cinema.capture(evening)
    flash()
  }
  function albumFile(){
    const c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=1920;c.height=990
    g.fillStyle='#fff3da';g.fillRect(0,0,1920,990)
    g.fillStyle='#1a514e';g.textAlign='center';g.font='900 52px P'
    g.fillText('우리의 봄',960,85)
    for(const [i,p] of [cinema.photos.first,cinema.photos.last].entries()){
      const x=52+i*920
      g.drawImage(p,x,130,896,704)
      g.font='750 37px P';g.fillText(i?'소라의 생일':'한 달 전, 벚꽃 아래',x+448,908)
    }
    g.font='640 23px P';g.fillText('테크권 직업 체험 02   ·   배달 라이더 체험',960,964)
    return c.toDataURL()
  }
  function show(key){
    if(!muted&&['open','letter'].includes(key))fx?.foley('paper')
    cut=key;t=0
    root.dataset.cut=key
    const [name,text,action]=chapters[key]
    const opening=['spring','picture','resolve'].includes(cut)
    root.hidden=false
    sound.hidden=false
    skip.hidden=!opening
    if(key==='letter'){
      song.pause();theme.currentTime=0;play()
    }
    $('#chapter').innerHTML=isPro()?'<span>진엔딩</span> 내일도 달릴게':opening?'<span>배달 라이더 체험</span> D−30':
      key==='final'?'<span>남은 돈</span> '+money(balance):'<span>소라의 생일</span> D-DAY'
    speaker.textContent=name
    $('#dialog').style.setProperty('--accent',name==='민재'?'#ffd187':'#ffc0b3')
    $('#line').textContent=handmade&&key==='pass'?'생일 축하해, 소라야. 앨범 살 돈이 조금 모자라서, 종이를 한 장씩 묶어 직접 만들었어.':text
    if(key==='final'){
      if(!career&&!replay)hooks.onFinish?.(handmade?'paper':'album',balance+(handmade?0:price))
      actions.innerHTML='<button class="minor" id="replay">엔딩 다시 보기</button><a download="우리의-봄.png">'+icon('save')+' 사진 저장</a><button id="restart">처음부터</button>'
      actions.querySelector('a').href=albumFile()
      if(career){
        $('#restart').textContent='생일 다음 날 →'
        $('#restart').id='tomorrow'
        $('#tomorrow').onclick=()=>show('letter')
      }else if(hooks.title){
        actions.insertAdjacentHTML('beforeend','<button class="minor" id="goTitle">시작 화면</button>')
        $('#goTitle').onclick=hooks.title
      }
      $('#replay').onclick=()=>ending(handmade,balance,replay)

      if(!career){
        if(replay&&hooks.newStory)$('#restart').onclick=hooks.newStory
        else $('#restart').onclick=()=>start(true)
      }
    }else{
      actions.innerHTML='<button>'+(['picture','photo'].includes(key)?icon('camera'):'')+action+icon('arrow',17)+'</button>'
      const btn=actions.querySelector('button')
      btn.disabled=!still.matches&&['pass','open','dawn'].includes(key)
      if(key==='dawn'&&hooks.title){
        actions.insertAdjacentHTML('afterbegin','<button class="minor" id="goTitle">시작 화면</button>')
        $('#goTitle').onclick=hooks.title
        $('#goTitle').disabled=btn.disabled
      }
      btn.onclick=advance
    }
  }
  function work(){
    if(!cinema.photos.first)cinema.capture(false)
    goWork(true)
  }
  skip.onclick=()=>{unlock();work()}
  function advance(){
    if(root.hidden)return
    if(cut==='final'){if(career)show('letter');return}
    if(actions.querySelector('button:last-child').disabled)return
    unlock()
    if(cut==='picture'||cut==='photo')shot(cut==='photo')
    const next=chapters[cut][3]
    if(next==='endless')hooks.endless?.()
    else if(next==='offers')work()
    else show(next)
  }
  function start(gesture){
    cinema.reset();handmade=career=recorded=replay=false;theme.pause()
    show('spring');buttonText()
    song.currentTime=0
    if(gesture){unlock();play()}
  }
  function ending(made,total,archive=false){
    handmade=made;balance=total;replay=archive;recorded=false
    career=!made&&balance+price>=careerGoal
    if(!cinema.photos.first)cinema.capture(false)
    cinema.photos.last=null
    show('meet');buttonText()
    song.currentTime=0
    unlock();play()
  }
  function leave(){
    root.hidden=sound.hidden=true
    song.pause();theme.pause();fx?.motion(false);fx?.road(null)
  }
  theme.onended=()=>{if($('#music'))$('#music').textContent='주제곡 듣기'}
  function titleMusic(){
    unlock()
    if(!theme.paused){theme.pause();return false}
    muted=false;buttonText()
    hooks.onMute?.(false)
    theme.currentTime=0;theme.play().catch(()=>{})
    return true
  }
  function draw(dt,aspect){
    t+=dt
    if(cut==='pass'||cut==='open')actions.querySelector('button').disabled=!still.matches&&t<(cut==='pass'?3.95:2.15)
    fx?.motion(!muted&&cut==='dawn'&&!still.matches&&t>1&&t<9.9)
    if(isPro()){
      hooks.draw?.(cut,still.matches?{letter:2,decision:3.4,dawn:6.1}[cut]:t,aspect)
      if(cut==='dawn'&&!recorded&&(still.matches||t>=4.6)){
        recorded=true
        if(!replay)hooks.onFinish?.('career',balance+price)
        for(const b of actions.querySelectorAll('button'))b.disabled=false
      }
    }else cinema.draw(cut,t,aspect,handmade)
  }
  return {start,ending,advance,draw,leave,ping,titleMusic,unlock,
    toggle:()=>sound.click(),pause:()=>{song.pause();theme.pause();fx?.motion(false);fx?.road(null)},resume:play,
    road:(weather,volume=0,pan=0,sheltered=false)=>fx?.road(muted?null:weather,volume,pan,sheltered),
    motion:running=>fx?.motion(!muted&&running),effect:name=>{if(!muted)fx?.foley(name)}}
}
