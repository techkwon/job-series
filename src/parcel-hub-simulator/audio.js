export function sound(profile){
  const tracks={
    title:new Audio('art/starlight.mp3'),
    work:new Audio('art/shift.mp3'),
    end:new Audio('art/postcards.mp3')
  }
  for(const [key,music] of Object.entries(tracks)){
    music.preload='auto';music.loop=key!=='end';music.volume=0
  }
  let ctx,buf,roller,bus,enabled=false,active='title',fade=0
  function levels(){
    const music=tracks[active]
    if(bus)bus.gain.setTargetAtTime(profile.muted?0:profile.prefs.effects/78,ctx.currentTime,.04)
    const target=profile.muted||!enabled?0:profile.prefs.music/100*(active==='work'?.58:.72)
    if(target&&music.paused&&!music.ended)music.play().catch(()=>{})
    cancelAnimationFrame(fade)
    let last=performance.now()
    function ramp(now){
      const delta=Math.min(.25,Math.max(0,now-last)/550)
      last=now
      let more=false
      for(const song of Object.values(tracks)){
        const goal=song===music?target:0
        const diff=goal-song.volume
        song.volume=Math.abs(diff)<delta?goal:Math.max(0,Math.min(1,song.volume+Math.sign(diff)*delta))
        if(!goal&&song.volume<.001)song.pause()
        if(Math.abs(goal-song.volume)>.0001)more=true
      }
      if(more)fade=requestAnimationFrame(ramp)
    }
    if(!target)for(const song of Object.values(tracks)){song.volume=0;song.pause()}
    else fade=requestAnimationFrame(ramp)
  }
  function unlock(){
    if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
    try{
      ctx=new AudioContext()
      bus=ctx.createGain();bus.gain.value=profile.muted?0:profile.prefs.effects/78
      bus.connect(ctx.destination)
      buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
      const samples=buf.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1
    }catch{ctx=null}
  }
  function theme(play,name=active){
    if(active!==name){
      active=name
      if(name==='end')tracks.end.currentTime=0
    }
    enabled=play
    levels()
  }
  function mute(){profile.muted=!profile.muted;levels()}
  function beep(freq,finish,duration,gain){
    if(!ctx||profile.muted)return
    const t=ctx.currentTime,osc=ctx.createOscillator(),amp=ctx.createGain()
    osc.frequency.setValueAtTime(freq,t)
    osc.frequency.exponentialRampToValueAtTime(finish,t+duration)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(gain,t+.009)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.connect(amp).connect(bus);osc.start(t);osc.stop(t+duration)
  }
  function noise(freq,duration,gain){
    if(!ctx||profile.muted)return
    const t=ctx.currentTime,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
    src.buffer=buf;filter.type='bandpass'
    filter.frequency.setValueAtTime(freq,t)
    filter.frequency.linearRampToValueAtTime(freq*.38,t+duration)
    amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(gain,t+.02)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    src.connect(filter).connect(amp).connect(bus)
    src.start(t);src.stop(t+duration)
  }
  function play(type){
    if(type==='scan')beep(1160,1190,.125,.064)
    else if(type==='error')beep(218,127,.22,.056)
    else if(type==='tape')noise(4050,.39,.19)
    else if(type==='place'){noise(480,.21,.16);beep(148,69,.14,.08)}
    else if(type==='photo'){noise(4150,.115,.45);beep(218,84,.145,.125)}
    else if(type==='step')noise(342,.083,.102)
    else if(type==='stamp'){noise(875,.132,.196);beep(200,90,.13,.053)}
    else if(type==='bell')beep(830,1100,.39,.05)
    else beep(564,345,.064,.035)
  }
  function belt(on){
    if(!ctx)return
    const t=ctx.currentTime
    if(!on||profile.muted){
      if(roller){
        roller.amp.gain.setTargetAtTime(0,t,.07)
        roller.src.stop(t+.37);roller=null
      }
      return
    }
    if(roller)return
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
    src.buffer=buf;src.loop=true;filter.type='lowpass';filter.frequency.value=365
    amp.gain.value=0;amp.gain.setTargetAtTime(.09,t,.08)
    src.connect(filter).connect(amp).connect(bus)
    src.start(t)
    roller={src,amp}
  }
  return {unlock,play,belt,mute,theme,levels,playing:()=>enabled&&!profile.muted&&profile.prefs.music>0}
}
