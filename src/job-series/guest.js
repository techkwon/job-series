// 모음판의 문서별 저장소를 게임 모듈이 실행되기 전에 준비한다.
;(()=>{
  const params=new URLSearchParams(location.search)
  const portal=document.currentScript?.hasAttribute('data-portal')
  const guest=!portal&&params.get('guest')==='1'
  const lesson=!guest&&params.get('class')==='1'
  if(!guest&&!lesson)return

  const prefix='techkwon.class.1.'
  const memory=new Map()
  let tab=null,leaving=false,guarded=false,unlinked=false
  const names=()=>tab?Object.keys(tab).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)):Array.from(memory.keys())

  function warn(e){
    if(leaving||!memory.size)return
    e.preventDefault()
    e.returnValue=true
  }
  function track(value){
    // 음량 설정이나 빈 프로필만 만든 상태에서는 새로고침을 막지 않는다.
    if(guarded||leaving||!guest)return
    let p
    try{p=JSON.parse(value)}catch{return}
    if(!p?.day&&!p?.campaign&&!p?.book&&!p?.story&&!p?.free&&!p?.puzzle&&!(Array.isArray(p?.puzzles)&&p.puzzles.some(Boolean)))return
    guarded=true
    window.addEventListener('beforeunload',warn)
  }
  const isolated=Object.freeze({
    get length(){return tab?names().length:memory.size},
    key(i){return names()[i]??null},
    getItem(name){return tab?tab.getItem(prefix+String(name)):memory.get(String(name))??null},
    setItem(name,value){
      if(tab)tab.setItem(prefix+String(name),String(value))
      else{memory.set(String(name),String(value));track(value)}
    },
    removeItem(name){
      if(tab)tab.removeItem(prefix+String(name))
      else memory.delete(String(name))
    },
    clear(){
      if(tab)for(const key of names())tab.removeItem(prefix+key)
      else memory.clear()
    }
  })
  try{
    Object.defineProperty(window,'localStorage',{value:isolated,enumerable:true,configurable:false})
    if(lesson){
      const area=window.sessionStorage
      const probe=prefix+'check.'+performance.now()
      area.setItem(probe,'1')
      const ok=area.getItem(probe)==='1'
      area.removeItem(probe)
      if(!ok)throw Error()
      // 파일별로 저장소가 갈리면 모음에서 진도를 지울 수 없으므로 수업을 시작하지 않는다.
      unlinked=!portal&&location.protocol==='file:'&&area.getItem(prefix+'lesson.open')!=='1'
      if(unlinked)throw Error()
      tab=area
    }
  }catch{
    // 브라우저가 격리를 허용하지 않으면 일반 기록을 사용하는 게임을 실행하지 않는다.
    window.stop()
    document.documentElement.dataset.storageBlocked='1'
    document.title=lesson?'수업 모드를 열 수 없어요':'일회 체험을 열 수 없어요'
    const action='style="display:inline-block;padding:.6em 1em;border-radius:12px;border:0;font:inherit;background:#12554d;color:white;cursor:pointer"'
    const retry='<button type="button" '+action+'>다시 시도하기</button> <a href="./portal.html" style="display:inline-block;margin:12px 0;text-decoration:underline">일반 모음으로</a>'
    const back='<a '+action+' href="../portal.html'+(lesson?'?class=1':'')+'">'+(lesson?'수업 모음으로':'모음으로')+'</a>'
    document.body.innerHTML='<main role="alert" style="width:min(85vw,25rem);padding:1.5rem;box-sizing:border-box;word-break:keep-all;overflow-wrap:anywhere;border-radius:20px;background:#fffaf0;color:#193c42;font:600 16px/1.6 sans-serif">'+
      '<h1 style="font-size:1.4rem;margin:0">'+document.title+'</h1>'+
      '<p>'+(unlinked?'모음에서 같은 탭으로 열어 주세요. 그래도 연결되지 않으면 다른 브라우저에서 수업 모음을 열어 보세요.':'이 브라우저에서는 기존 기록과 분리할 수 없어요. 다른 브라우저를 사용하거나 담당 선생님에게 알려 주세요.')+'</p>'+
      (portal?retry:back)+'</main>'
    if(portal)document.querySelector('[role=alert] button').addEventListener('click',()=>location.reload())
    document.body.style.cssText='display:grid;place-items:center;min-height:100dvh;margin:0;background:#18374a;overflow:auto'
    return
  }

  window.addEventListener('storage',e=>e.stopImmediatePropagation(),true)
  if(!portal)window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  if(guest){
    document.documentElement.dataset.guest='1'
    document.title='일회 체험 · '+document.title
    document.addEventListener('series-home',()=>{leaving=true})
    window.addEventListener('pagehide',()=>{
      leaving=true
      window.removeEventListener('beforeunload',warn)
      memory.clear()
    })
  }else{
    document.documentElement.dataset.lesson='1'
    if(!portal)document.title='수업 모드 · '+document.title
  }
})()
