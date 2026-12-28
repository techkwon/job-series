// 새 수업을 명시적으로 시작할 때만 이 탭의 이전 수업을 정리한다.
// 수업 중 모음 간 이동, 이어 하기, 새로고침, 취소는 여기를 거치지 않는다.
function lessonEntry(button,dialog,enter,withoutStorage=null){
  const label=button.innerHTML
  const message=dialog.querySelector('[data-session-warning]')
  const keys=()=>Object.keys(sessionStorage).filter(k=>k.startsWith('techkwon.class.1.'))
  let warned=false,temporary=false
  function failed(){
    message.hidden=false
    message.textContent='이 탭의 수업 기록을 확인할 수 없어요. 저장이 허용된 새 탭에서 시작해 주세요.'
    button.disabled=true
  }
  function prepare(){
    button.disabled=false;temporary=false
    try{
      warned=keys().length>0
      message.hidden=!warned
      if(warned){
        message.textContent='이 탭에 끝내지 않은 수업이 있어요. 새 수업을 시작하면 이전 수업의 근무와 수첩을 모두 지워요. 개인 기록은 유지됩니다.'
        button.textContent='이전 기록 지우고 새 수업 시작'
      }else button.innerHTML=label
    }catch{
      if(!withoutStorage)failed()
      else{
        temporary=true
        message.hidden=false
        message.textContent='저장이 차단돼 있어요. 임시 수업은 지금 연 게임에서만 진행해요. 나가기 전 수첩을 파일로 보관하세요.'
        button.textContent='저장 없이 임시 수업 시작'
      }
    }
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  button.onclick=()=>{
    if(!dialog.open)return
    if(temporary&&withoutStorage){withoutStorage();return}
    try{
      const saved=keys()
      if(saved.length&&!warned){prepare();return}
      for(const key of saved)sessionStorage.removeItem(key)
      if(keys().length){failed();return}
    }catch{failed();return}
    enter()
  }
  return prepare
}
