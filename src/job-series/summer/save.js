import {decode,fresh} from './shift.js'

export const keyFor=id=>'techkwon.summer.'+id+'.1'
// 같은 화면을 두 탭에서 열었을 때 늦게 쓴 쪽이 최신 근무를 덮어쓰지 않도록 한다.
export function notebook(game,onConflict){
  const key=keyFor(game.episode.id)
  const params=new URLSearchParams(location.search)
  const guest=params.get('guest')==='1',lesson=!guest&&params.get('class')==='1'
  const temporaryLesson=lesson&&params.get('temporary')==='1'
  const storageKey=(lesson?'techkwon.class.1.':'')+key
  let profile=fresh(game.episode.id),cache=null,warning='',area=null,stale=false
  const temporary=()=>{area=null;warning='자동 저장을 사용할 수 없어요. 닫기 전에 근무수첩 파일을 보관하세요.'}
  const conflict=()=>{if(!stale){stale=true;onConflict()}}
  function compare(){
    if(stale)return false
    try{
      if(area&&area.getItem(storageKey)!==cache)conflict()
    }catch{temporary()}
    return !stale
  }
  const prefix=storageKey+'.backup.'
  function backupKeys(){
    if(!area)return []
    const out=[]
    for(let i=0;i<area.length;i++){
      const k=area.key(i)
      if(k?.startsWith(prefix))out.push(k)
    }
    return out.sort((a,b)=>b.localeCompare(a,'en',{numeric:true}))
  }
  function keep(raw,refresh=false){
    if(!raw||!area)return
    // 손상본을 반복해서 열어도 사본이 늘지 않는다. 사용자가 다시 보관할 때만 시각을 갱신한다.
    const same=backupKeys().filter(k=>area.getItem(k)===raw)
    if(!refresh&&same.length)return
    const base=prefix+Date.now()
    let key=base,n=0
    while(area.getItem(key)!==null)key=base+'.'+(++n)
    try{area.setItem(key,raw)}catch(error){
      // 공간이 부족해도 기존의 검증된 동일 사본이 있으면 그대로 보존한다.
      if(same.some(k=>area.getItem(k)===raw))return
      throw error
    }
    if(area.getItem(key)!==raw)throw Error('백업을 확인할 수 없어요.')
    for(const old of same)if(area.getItem(old)===raw)area.removeItem(old)
  }
  function history(){
    const list=[]
    try{
      const seen=new Set()
      for(const k of backupKeys()){
        const raw=area.getItem(k)
        if(!raw||seen.has(raw))continue
        seen.add(raw)
        let copy=null
        try{
          const result=decode(JSON.parse(raw),game)
          if(!result.bad.length)copy=result.profile
        }catch{}
        if(raw===cache&&copy)continue
        const stamp=Number(k.slice(prefix.length).split('.')[0])
        const date=new Date(stamp)
        const when=Number.isFinite(date.getTime())?date.toLocaleString('ko-KR',{hour12:false}):'시각 미상'
        list.push({when,copy,raw})
      }
    }catch{temporary()}
    return list
  }
  if(temporaryLesson)temporary()
  else if(!guest)try{
    area=lesson?sessionStorage:localStorage
    cache=area.getItem(storageKey)
    if(cache){
      let result
      try{result=decode(JSON.parse(cache),game)}catch{result={profile,bad:['파일']}}
      profile=result.profile
      if(result.bad.length){
        keep(cache)
        warning='읽지 못한 부분은 원본을 따로 보관하고, 확인된 기록부터 열었어요.'
      }
    }
  }catch{temporary()}
  function write(data){
    if(!compare())return false
    if(!area)return true
    const str=JSON.stringify(data)
    if(str===cache)return true
    area.setItem(storageKey,str)
    if(area.getItem(storageKey)!==str){conflict();return false}
    cache=str
    return true
  }
  function store(){
    try{return write(profile)}catch{temporary();return true}
  }
  function replace(next){
    if(!compare())return false
    try{
      keep(cache,true)
      if(!write(next))return false
    }catch{throw Error('이전 기록을 보관하지 못해 원래 근무를 그대로 뒀어요.')}
    profile=next
    if(area)warning=''
    return true
  }
  function saveFile(raw=''){
    const url=URL.createObjectURL(new Blob([raw||JSON.stringify(profile)],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url;a.download='직업체험-'+game.episode.id+'편-'+(raw?'복구용원본':'근무수첩')+'.json'
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),5000)
  }
  async function inspect(file){
    if(!file||file.size>300000)throw Error('이 작품에서 내보낸 근무수첩 파일을 선택해요.')
    let data
    try{data=JSON.parse(await file.text())}catch{throw Error('읽을 수 없는 수첩이에요. 기존 기록은 그대로예요.')}
    const r=decode(data,game)
    if(r.bad.length)throw Error('확인할 수 없는 근무 기록이 들어 있어요. 다른 파일을 골라 주세요.')
    return r.profile
  }
  addEventListener('storage',e=>{if(area&&e.storageArea===area&&(!e.key||e.key===storageKey))compare()})
  addEventListener('pageshow',e=>{if(e.persisted)compare()})
  return {store,compare,replace,inspect,saveFile,history,lesson,guest,temporaryLesson,
    get temporary(){return !guest&&!area},
    get stale(){return stale},get warning(){return warning},get profile(){return profile},
    get status(){return guest?'일회 체험':!area?'이 창에만 저장':lesson?'수업 모드':'자동 저장'}
  }
}
