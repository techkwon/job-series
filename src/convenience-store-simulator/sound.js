// 짧은 기기음과 물건 접촉음만 사용자 입력 후 로컬에서 합성한다.
let audio,active=true
export function enable(){
  if(!active||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{active=false}
}
export function toggle(){
  active=!active
  if(active){enable();play('scan')}
  return active
}
function tone(hz,end,duration,volume,delay=0){
  const osc=audio.createOscillator(),gain=audio.createGain()
  const start=audio.currentTime+delay
  osc.frequency.setValueAtTime(hz,start)
  osc.frequency.exponentialRampToValueAtTime(end,start+duration)
  gain.gain.setValueAtTime(.0001,start)
  gain.gain.exponentialRampToValueAtTime(volume,start+.006)
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(gain);gain.connect(audio.destination)
  osc.start(start);osc.stop(start+duration+.01)
}
export function play(type){
  if(!active||!audio||audio.state!=='running')return
  if(type==='scan')tone(1875,1875,.135,.085)
  if(type==='grab')tone(295,460,.075,.044)
  if(type==='place')tone(342,83,.13,.085)
  if(type==='retry')tone(310,180,.15,.05)
  if(type==='cash'){tone(1780,1360,.07,.045);tone(2530,2460,.19,.034,.057)}
  if(type==='done'){tone(1020,1350,.25,.07);tone(1550,1750,.33,.052,.09)}
  if(type==='wipe'){
    const frames=Math.floor(audio.sampleRate*.16)
    const buffer=audio.createBuffer(1,frames,audio.sampleRate),data=buffer.getChannelData(0)
    for(let i=0;i<frames;i++)data[i]=(Math.random()-.5)*.048*Math.sin(Math.PI*i/frames)
    const noise=audio.createBufferSource(),filter=audio.createBiquadFilter()
    filter.type='lowpass';filter.frequency.value=2100
    noise.buffer=buffer;noise.connect(filter);filter.connect(audio.destination);noise.start()
  }
}
