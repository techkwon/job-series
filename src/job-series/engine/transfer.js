import {key,decode,cash} from './model.js'
import {edition} from './work.js'

const format='techkwon.shift'
const previous=key+'.previous'
const capacity=128*1024
export function fileText(profile){
  return JSON.stringify({format,episode:edition.id,revision:1,profile})
}
// 활성 게임의 상태를 덮어쓰기 전에 별도의 값으로 복원할 수 있는지 전부 확인한다.
export function unpack(text){
  if(!text||text.length>capacity)throw Error()
  const data=JSON.parse(text.replace(/^\uFEFF/,''))
  if(data?.format!==format||data.episode!==edition.id||data.revision!==1)throw Error()
  const raw=data.profile
  const {p,bad}=decode(raw)
  if(bad.length)throw Error()
  for(const [field,value]of Object.entries(p)){
    if(['contacts','records','autoNext'].includes(field)&&!Object.hasOwn(raw,field))continue
    if(['story','puzzle','free'].includes(field)){
      if(!!raw[field]!==!!value)throw Error()
    }else if(JSON.stringify(value)!==JSON.stringify(raw[field]))throw Error()
  }
  if(p.shifts<p.career+p.unlocked.length||p.income<p.shifts*edition.wage)throw Error()
  if(p.free&&p.free.day+(p.free.awarded?1:0)!==p.career)throw Error()
  return p
}
export const transferable=()=>document.documentElement.dataset.guest!=='1'&&document.documentElement.dataset.lesson!=='1'
// 두 기록은 확인 화면에서 본 값과 같아야 한다. 다른 창의 사본을 복구 과정에서 덮어쓰지 않는다.
export function replaceProfile(storage,expected,prior,active,next){
  const data=JSON.stringify(next),backup=fileText(active)
  if(storage.getItem(key)!==expected||storage.getItem(previous)!==prior)return 'changed'
  if(data===expected)return 'same'
  storage.setItem(previous,backup)
  let result='retry'
  try{
    if(storage.getItem(previous)!==backup||storage.getItem(key)!==expected)result='changed'
    else{
      storage.setItem(key,data)
      return 'saved'
    }
  }catch{ /* 원래 사본을 복원한 뒤 확인 화면을 유지한다. */ }
  try{
    if(storage.getItem(previous)!==backup)return 'changed'
    if(prior===null)storage.removeItem(previous)
    else storage.setItem(previous,prior)
  }catch{return 'recover'}
  return result
}
function download(profile){
  const file=new Blob([fileText(profile)],{type:'application/json;charset=utf-8'})
  const a=document.createElement('a')
  a.download='직업체험-'+edition.id+'편-'+edition.name+'-진행.json'
  a.href=URL.createObjectURL(file)
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const summary=p=>p.unlocked.length+'장 완료　·　특별 근무 '+p.solved+'회<br>누적 근무비 '+cash(p.income)+'　·　사진 '+p.photos.length+'장'
export function transfer(ui,button,read,accept,disabled){
  const modal=ui.modal
  let candidate=null,priorText=null,serial=0
  function allowed(){return transferable()&&!disabled()}
  function reset(){serial++;candidate=null;priorText=null}
  modal.addEventListener('close',reset)
  function card(header,p){
    return '<div class="slip"><label>'+header+'</label><p>'+summary(p)+'</p></div>'
  }
  function show(text=''){
    if(!allowed())return
    reset()
    let prior=false
    try{prior=!!localStorage.getItem(previous)}catch{}
    ui.sheet('게임 기록 옮기기',card('여기서 한 근무',read())+
      '<p class="fine">이야기와 자유 근무, 특별 근무, 근무 수첩, 사진첩과 설정을 한 파일에 담아요. 다른 기기에서 이 작품을 열고 같은 메뉴에서 파일을 불러오세요.</p>'+
      button('export','내 기록 파일 저장')+button('import','파일에서 불러오기','','outline')+
      '<input hidden type="file" id="transfer-file" accept=".json,application/json">'+
      (prior?button('prior','바꾸기 전 기록 확인','','outline'):'')+
      '<p role="status" class="fine">'+text+'</p>'+button('settings','설정으로','','outline'))
  }
  function confirm(text){
    if(!allowed())return
    try{candidate=unpack(text)}catch{show(edition.id+'편에서 저장한 온전한 기록 파일을 선택하세요. 현재 기록은 바뀌지 않았어요.');return}
    try{priorText=localStorage.getItem(previous)}catch{show('이 창에서는 기록을 보관할 수 없어요. 파일은 기기에 그대로 두세요.');return}
    ui.sheet('이 기록으로 바꿀까요?',card('현재 기기',read())+'<br>'+card('가져올 기록',candidate)+
      '<p class="fine">지금 기록은 이 기기에 사본 하나만 남겨요. 영구 보관하려면 파일로도 저장하세요.</p>'+
      '<p id="backup-status" role="status" class="fine"></p>'+
      button('apply','확인하고 가져오기')+button('transfer','취소','','outline'))
  }
  modal.addEventListener('change',async e=>{
    const field=e.target
    if(!(field instanceof HTMLInputElement)||field.id!=='transfer-file'||!allowed())return
    const file=field.files[0]
    if(!file)return
    const turn=++serial
    try{
      if(file.size>capacity)throw Error()
      const text=await file.text()
      if(turn===serial&&field.isConnected&&modal.open)confirm(text)
    }catch{if(turn===serial&&field.isConnected)show('파일을 읽을 수 없어요. 현재 기록을 유지합니다.')}
  })
  return function handle(action){
    if(!allowed())return false
    if(action==='transfer')show()
    else if(action==='export')download(read())
    else if(action==='import')document.getElementById('transfer-file')?.click()
    else if(action==='prior'){
      try{confirm(localStorage.getItem(previous))}catch{show('이 기기에서 이전 파일을 읽을 수 없어요.')}
    }else if(action==='recoverFile'&&priorText){
      try{download(unpack(priorText))}catch{show('이전 사본을 파일로 내보낼 수 없어요.')}
    }else if(action==='apply'&&candidate){
      const result=accept(candidate,priorText)
      if(result==='same')show('이미 같은 기록이에요. 이전 사본도 그대로 두었어요.')
      if(result==='saved')show('가져왔어요. 닫고 첫 화면에서 이어서 할 수 있어요.')
      if(result==='retry'){
        modal.querySelector('#backup-status').textContent='저장할 수 없어 두 기록을 그대로 두었어요. 저장 공간과 브라우저 설정을 확인해 주세요.'
        const retry=modal.querySelector('[data-act=apply]')
        retry.textContent='다시 시도'
        retry.focus()
      }
      if(result==='recover'){
        ui.sheet('이전 사본을 확인해 주세요','현재 근무 기록은 유지됐지만 이전 사본을 되돌릴 수 없었어요.'+
          (priorText?button('recoverFile','이전 사본 파일로 저장'):'')+button('close','닫기','','outline'))
      }
    }else return false
    return true
  }
}
