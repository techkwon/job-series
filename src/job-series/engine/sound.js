export function sounds(){
  const work=new Audio('art/work.mp3'),ending=new Audio('art/closing.mp3')
  work.loop=true
  let ctx,noiseBuffer,track,volume=.6,off=false
  function wake(){
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
      const a=noiseBuffer.getChannelData(0)
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function music(wanted,final,p){
    off=p.muted;volume=p.volume/100
    const song=final?ending:work
    if(track!==song){
      track?.pause();track=song
      if(final)track.currentTime=0
    }
    song.volume=volume*(final?.74:.62)
    if(wanted&&!off&&volume){
      if(song.paused&&!song.ended)song.play().catch(()=>{})
    }else song.pause()
  }
  function fx(a,b,seconds,loudness,offset=0,noise=false){
    if(!ctx||off||!volume)return
    const t=ctx.currentTime+offset
    const gain=ctx.createGain(),node=noise?ctx.createBufferSource():ctx.createOscillator()
    const filter=ctx.createBiquadFilter()
    const freq=noise?filter.frequency:node.frequency
    if(noise){node.buffer=noiseBuffer;filter.type='bandpass';node.connect(filter).connect(gain)}
    else node.connect(gain)
    freq.setValueAtTime(a,t);freq.exponentialRampToValueAtTime(b,t+seconds)
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume*loudness,t+.008)
    gain.gain.exponentialRampToValueAtTime(.0001,t+seconds)
    gain.connect(ctx.destination)
    node.start(t);node.stop(t+seconds)
  }
  function play(type){
    if(type==='call'){fx(1190,1190,.22,.062);fx(1570,1570,.25,.049,.17)}
    else if(type==='miss')fx(282,178,.195,.1)
    else if(type==='plate'){
      fx(1724,1698,.23,.036);fx(2395,2294,.17,.023,.025);fx(396,316,.15,.046)
    }else if(type==='paper')fx(3771,849,.41,.16,0,true)
    else if(type==='step')fx(331,152,.16,.144,0,true)
    else if(type==='clean')fx(2742,742,.4,.17,0,true)
    else if(type==='camera'){
      fx(2700,571,.139,.39,0,true);fx(416,90,.157,.087);fx(3120,630,.126,.26,.16,true)
    }else if(type==='done'){fx(854,857,.42,.061);fx(1280,1290,.52,.055,.115)}
    else if(type==='receipt'){fx(1331,1291,.14,.05);fx(1331,1291,.13,.048,.138);fx(1320,888,.54,.14,.286,true)}
    else fx(631,401,.092,.039)
  }
  return {wake,music,play}
}
