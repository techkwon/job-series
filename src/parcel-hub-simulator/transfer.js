import {decodeProfile} from './profile.js'
import {money} from './shift.js'

const format='techkwon-starlight/1'
export function saveFile(profile){
  const data=JSON.stringify({format,profile})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  link.download='별빛-근무기록-'+new Date().toISOString().slice(0,10)+'.json'
  document.body.appendChild(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export async function readFile(file){
  if(!file||file.size>262144)throw Error()
  const data=JSON.parse(await file.text())
  if(data.format!==format||!Array.isArray(data.profile?.scores)||!Array.isArray(data.profile?.puzzles))throw Error()
  const {profile,damaged}=decodeProfile(data.profile)
  if(damaged.length||profile.count<profile.freeCount||data.profile.scores.length!==profile.scores.length||
     !data.profile.scores.every((n,i)=>n===profile.scores[i]))throw Error()
  return profile
}

function checkpoint(s){
  if(!s)return ''
  const step={unload:'하차 '+s.unloadOrder.length+'개',pick:'집품 '+s.picked.length+'개',pack:'포장대',
    sort:'분류 '+s.scanIndex+'개',load:'상차 '+s.stack.length+'개',dispatch:'출차 대기',leave:'출차',mail:'편지',result:'정산표',end:'마지막 이야기'}
  return '<br>'+(s.free?'자유 근무 '+(s.index+1)+'회차':(s.index+1)+'일차')+' · '+step[s.phase]
}
export function summary(p){
  const ongoing=p.puzzles.filter(Boolean).map(s=>String(s.index+1)).join(', ')
  return '<strong>근무 '+p.count+'회　·　'+money(p.total)+'</strong><br>도착한 편지 '+p.letters.length+'통　·　상차 도전 ★ '+p.scores.reduce((a,b)=>a+b,0)+'개'+
    checkpoint(p.story)+checkpoint(p.free)+(ongoing?'<br>도전 진행 중 · '+ongoing+'단계':'')
}
export function transferPanel(p){
  return '<div class="transfer"><h3>내 근무 기록</h3><p>'+summary(p)+'</p>'+
    '<p>같은 기록으로 다른 기기에서 이어 하려면 파일을 저장해 옮겨 주세요. 게임 기록과 설정만 담깁니다.</p>'+
    '<button type="button" data-act="saveFile" class="secondary">기록 파일 저장</button>'+
    '<button type="button" data-act="openFile" class="secondary">기록 불러오기</button>'+
    '<input id="profileFile" type="file" accept=".json,application/json" hidden><p role="status" id="fileStatus"></p></div>'
}
