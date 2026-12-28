// 원곡과 현장음은 각자 볼륨을 조절한다. 짧은 반응음은 앞선 작품의 Web Audio 조작음을 잇는다.
export function audioDesk(id,settings){
  const asset=key=>document.querySelector('audio[data-track="'+key+'"]')?.getAttribute('src')||'art/'+key+'.mp3'
  const music=new Audio(),ending=new Audio(),room=new Audio()
  for(const a of [music,ending,room])a.preload='none'
  music.src=asset('music'+id);music.loop=true
  ending.src=asset('music11')
  room.src=asset('room'+id);room.loop=true
  let ctx,noise,shorts,awake=false,active=''
  let wants='',silent=true,focus=false
  let audition=null,timeoutId=0,lastEffect=-1000
  function stopPreview(){
    clearTimeout(timeoutId)
    if(audition&&!audition.paused)audition.pause()
  }
  // 설정에서만 잠시 별도로 들려준다. 멈춰 둔 장면의 재생 위치는 바뀌지 않는다.
  function preview(channel){
    const p=settings()
    if(p.muted||document.hidden){stopPreview();return}
    if(channel==='fx'){
      stopPreview()
      const now=performance.now()
      if(p.fx&&now-lastEffect>=100){play('tap');lastEffect=now}
      return
    }
    if(!p.music){stopPreview();return}
    audition??=new Audio(music.src)
    audition.volume=p.music*.0043
    if(audition.paused)audition.play().catch(()=>{})
    clearTimeout(timeoutId)
    timeoutId=window.setTimeout(stopPreview,1500)
  }
  function apply(mode=wants,halt=silent,film=focus){
    wants=mode;silent=halt;focus=film
    const p=settings(),out=p.muted||!awake||halt||mode==='title'||mode==='roles'||mode==='rest'
    const close=mode==='ending'||mode==='normal'||mode==='extra'||mode==='final'
    if(close&&mode!=='final'&&active!==mode)ending.currentTime=0
    active=mode
    for(const a of [music,ending,room]){
      const wanted=!out&&(a===room?mode==='work':close?a===ending:a===music)
      const gain=a===room?p.fx*.0015:p.music*(a===ending?.007:film?.0036:.0043)
      a.volume=Math.min(1,Math.max(0,gain))
      if(wanted&&gain>0){
        if(a.paused&&!(a===ending&&a.ended))a.play().catch(()=>{})
      }else if(!a.paused)a.pause()
    }
  }
  function awaken(){
    if(!awake){awake=true;apply()}
    if(!window.AudioContext||settings().muted)return
    if(!ctx){
      try{
        ctx=new AudioContext()
        noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
        const a=noise.getChannelData(0)
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
        fetch(asset('foley')).then(r=>r.arrayBuffer()).then(x=>ctx.decodeAudioData(x)).then(buf=>{shorts=buf}).catch(()=>{})
      }catch{return}
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function play(name){
    const prefs=settings()
    if(!ctx||prefs.muted||!prefs.fx)return
    const volume=prefs.fx*.01
    function sample(slot,rate=1,vol=.52){
      if(!shorts)return false
      const src=ctx.createBufferSource(),gain=ctx.createGain()
      src.buffer=shorts;src.playbackRate.value=rate
      gain.gain.value=vol*volume;src.connect(gain).connect(ctx.destination)
      src.start(ctx.currentTime,slot*.5,.45)
      return true
    }
    function fx(a,b,seconds,loudness,offset=0,rough=false){
      const t=ctx.currentTime+offset,amp=ctx.createGain()
      const node=rough?ctx.createBufferSource():ctx.createOscillator()
      const filter=ctx.createBiquadFilter(),freq=rough?filter.frequency:node.frequency
      if(rough){node.buffer=noise;filter.type='bandpass';node.connect(filter).connect(amp)}
      else node.connect(amp)
      freq.setValueAtTime(a,t);freq.exponentialRampToValueAtTime(b,t+seconds)
      amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(loudness*volume,t+.006)
      amp.gain.exponentialRampToValueAtTime(.0001,t+seconds)
      amp.connect(ctx.destination);node.start(t);node.stop(t+seconds)
    }
    switch(name){
      case 'shutter': if(!sample(1,1,.48))fx(2790,556,.23,.4,0,true);break
      case 'scan': if(!sample(0,1.24))fx(1396,1410,.151,.06);break
      case 'beat':if(!sample(2,1.2,.64))fx(220,54,.2,.21);break
      case 'paper': case 'slide':if(!sample(3,name==='slide'?1.4:1))fx(3700,861,.33,.15,0,true);break
      case 'stamp':sample(1,.8,.32);fx(261,66,.092,.115);break
      case 'clean':case 'rub':fx(2790,720,.32,name==='rub'?.08:.16,0,true);break
      case 'step':if(!sample(4,.83,.42))fx(331,152,.16,.14,0,true);break
      case 'sizzle':fx(6000,4700,.48,.15,0,true);break
      case 'radio':sample(4,1.13,.38);fx(640,1700,.17,.11,.05,true);fx(1164,1164,.08,.035,.06);break
      case 'pour':fx(930,1703,.4,.13,0,true);fx(490,910,.2,.023,.2);break
      case 'pop':fx(370,940,.114,.11);break
      case 'miss':fx(282,165,.19,.077);break
      case 'cheer':case 'finish':fx(830,826,.36,.064);fx(1260,1254,.55,.047,.086);break
      case 'bell':fx(1630,1628,.36,.042);fx(2370,2361,.24,.024,.005);fx(414,363,.106,.036);break
      case 'great':fx(1320,1770,.19,.044);fx(2222,2612,.2,.016,.042);break
      case 'new':fx(310,1350,.17,.048);break
      default:fx(636,445,.079,.047)
    }
  }
  return {awaken,apply,play,preview,stopPreview}
}
