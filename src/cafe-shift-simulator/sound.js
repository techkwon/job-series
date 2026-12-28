export function sounds(p){
  const open=new Audio('art/sunrise.mp3'),closing=new Audio('art/film.mp3')
  open.loop=true;open.volume=.37;closing.volume=.42
  let ctx,buff,active=null
  function wake(){
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      buff=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
      const a=buff.getChannelData(0)
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function music(playing,ending=false){
    const target=ending?closing:open
    if(!playing||p.muted){open.pause();closing.pause();return}
    if(active!==target){
      if(active)active.pause()
      if(ending)target.currentTime=0
      active=target
    }
    if(target.paused&&!target.ended)target.play().catch(()=>{})
  }
  function tone(a,b,d,level=.073,delay=0){
    if(!ctx||p.muted)return
    const t=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain()
    osc.frequency.setValueAtTime(a,t)
    osc.frequency.exponentialRampToValueAtTime(b,t+d)
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(level,t+.008)
    gain.gain.exponentialRampToValueAtTime(.0001,t+d)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t);osc.stop(t+d)
  }
  function noise(freq,end,d,level=.1){
    if(!ctx||p.muted)return
    const t=ctx.currentTime,node=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    node.buffer=buff;filter.type='bandpass'
    filter.frequency.setValueAtTime(freq,t);filter.frequency.linearRampToValueAtTime(end,t+d)
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.03);gain.gain.linearRampToValueAtTime(level*.65,t+d*.77)
    gain.gain.exponentialRampToValueAtTime(.0001,t+d)
    node.connect(filter).connect(gain).connect(ctx.destination);node.start(t);node.stop(t+d)
  }
  function play(k){
    if(k==='err')tone(275,179,.14)
    else if(k==='shot'){noise(540,355,1.2,.13);tone(126,101,.9,.045)}
    else if(k==='foam')noise(6000,3200,.78,.064)
    else if(k==='ice'){for(let i=0;i<4;i++)tone(1150+277*i,970+121*i,.164,.048,i*.087)}
    else if(k==='shutter'){noise(2500,864,.121,.25);tone(281,98,.15,.09);tone(171,288,.084,.051,.168)}
    else if(k==='wipe')noise(1519,973,.168,.122)
    else if(k==='door'){tone(1580,1470,.42,.041);tone(1280,1260,.41,.044,.14)}
    else if(k==='paid')tone(999,1220,.18)
    else if(k==='finish'||k==='lid')tone(430,270,.15)
    else if(k==='pour'){noise(1980,500,.81,.07);tone(365,611,.55,.024)}
    else tone(670,500,.089,.034)
  }
  return {music,wake,play}
}
