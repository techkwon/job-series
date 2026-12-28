// 도로 주행, 배달함 잠금쇠, 종이봉투 소리. 움직일 때만 모터 음원을 유지한다.
export function makeEffects(ctx){
  const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  function texture(freq,q){
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
    noise.buffer=buffer
    filter.type='bandpass'
    filter.frequency.value=freq
    filter.Q.value=q
    noise.connect(filter)
    return {noise,filter}
  }
  function foley(effect){
    const [freq,gain,duration]={
      latch:[1700,.09,.082],paper:[4000,.048,.29],
      button:[980,.065,.068],brake:[620,.042,.26]
    }[effect]
    const amp=ctx.createGain(),t=ctx.currentTime
    const {filter,noise}=texture(freq,.68)
    filter.connect(amp).connect(ctx.destination)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(gain,t+.015)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    filter.frequency.setValueAtTime(freq,t)
    filter.frequency.exponentialRampToValueAtTime(freq*.52,t+duration)
    noise.start(t);noise.stop(t+duration)
  }
  let motor=null
  function motion(running){
    if(!!motor===running)return
    const t=ctx.currentTime
    if(!running){
      motor.amp.gain.setTargetAtTime(0,t,.05)
      motor.osc.frequency.setTargetAtTime(47,t,.055)
      motor.osc.stop(t+.29);motor.noise.stop(t+.29)
      motor=null
      return
    }
    const osc=ctx.createOscillator(),amp=ctx.createGain()
    const {noise,filter}=texture(176,.74)
    noise.loop=true
    osc.type='triangle'
    osc.frequency.setValueAtTime(51,t)
    osc.frequency.exponentialRampToValueAtTime(92,t+.61)
    osc.connect(amp);filter.connect(amp);amp.connect(ctx.destination)
    amp.gain.value=0
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(.036,t+.4)
    osc.start(t);noise.start(t)
    motor={osc,amp,noise}
  }
  // 날씨 소리와 가까이 지나는 차의 바퀴 소리. 장면을 나갈 때 음원도 멈춘다.
  let street=null,shower=null,rainBuffer
  const ready=fetch('art/rain.mp3').then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes))
    .then(decoded=>{rainBuffer=decoded}).catch(()=>{})
  // 같은 근무에서 매 프레임 새 소스를 만들지 않는다.
  function rainfall(on,sheltered){
    const level=sheltered?.29:.96
    if(!on&&shower){
      shower.amp.gain.setTargetAtTime(0,ctx.currentTime,.09)
      shower.source.stop(ctx.currentTime+.45)
      shower=null
    }else if(on&&rainBuffer&&!shower){
      const source=ctx.createBufferSource(),amp=ctx.createGain()
      source.buffer=rainBuffer;source.loop=true
      source.connect(amp).connect(ctx.destination)
      const t=ctx.currentTime
      amp.gain.value=0
      amp.gain.setValueAtTime(0,t)
      amp.gain.linearRampToValueAtTime(level,t+.38)
      source.start(t,t%rainBuffer.duration)
      shower={source,amp,level}
    }else if(on&&shower&&shower.level!==level){
      shower.level=level
      shower.amp.gain.cancelScheduledValues(ctx.currentTime)
      shower.amp.gain.setTargetAtTime(level,ctx.currentTime,.16)
    }
  }
  function road(weather,volume=0,pan=0,sheltered=false){
    rainfall(weather==='rain',sheltered)
    if(!weather){
      if(street){
        for(const layer of [street.cars,street.air]){
          layer.amp.gain.setTargetAtTime(0,ctx.currentTime,.06)
          layer.noise.stop(ctx.currentTime+.28)
        }
        street=null
      }
      return
    }
    if(!street){
      const stereo=ctx.createStereoPanner()
      stereo.connect(ctx.destination)
      function layer(freq,out){
        const {noise,filter}=texture(freq,.74),amp=ctx.createGain()
        amp.gain.value=0
        filter.connect(amp).connect(out)
        noise.loop=true;noise.start(ctx.currentTime)
        return {noise,filter,amp}
      }
      street={stereo,cars:layer(472,stereo),air:layer(1600,ctx.destination),last:0}
    }
    const t=ctx.currentTime
    if(t-street.last<.06)return
    street.last=t
    street.cars.amp.gain.setTargetAtTime(volume*.065,t,.105)
    street.cars.filter.frequency.setTargetAtTime(240+volume*390,t,.13)
    street.stereo.pan.setTargetAtTime(pan,t,.11)
    street.air.filter.frequency.setTargetAtTime(weather==='rain'?2680:385,t,.32)
    const air=weather==='rain'?(rainBuffer?.006:.024):weather==='snow'?.033:.009
    street.air.amp.gain.setTargetAtTime(air*(sheltered?.35:1),t,.3)
  }
  return {motion,foley,road,ready}
}
