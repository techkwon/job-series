// 열 편과 두 모음을 같은 소스로 다시 만든다. 영상·활동지는 docs에 있는 파일을 그대로 쓴다.
import {execFileSync} from 'node:child_process'
import {cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('.',import.meta.url))
const docs=join(root,'docs')
const check=process.argv.includes('--check')
const games=[
  'convenience-store-simulator','delivery-rider-simulator','parcel-hub-simulator',
  'cafe-shift-simulator','diner-shift-simulator','banquet-shift-simulator'
]
const out=join(root,'.build')
mkdirSync(out,{recursive:true})
const temp=mkdtempSync(join(out,'games-'))
const series=join(temp,'job-series')
const summer=join(series,'summer')
const read=file=>readFileSync(join(series,file))
const text=file=>read(file).toString('utf8')
const data=(name,type)=>'data:'+type+';base64,'+read(name).toString('base64')
function run(dir,file){
  execFileSync(process.execPath,[join(dir,file)],{cwd:dir,stdio:'inherit'})
}

function portal(){
  const rights=text('fonts/PRETENDARD-LICENSE').replaceAll('-->','-- >')
  return text('portal.html')
    .replace('<html lang="ko">','<html lang="ko" data-summer="1">')
    .replace(/'(covers\/(?:0[789]|10)\.jpg)'/g,(_,f)=>"'"+data(f,'image/jpeg')+"'")
    .replaceAll('fonts/PretendardVariable.woff2',data('fonts/PretendardVariable.woff2','font/woff2'))
    .replace(/<script src="(letters|postage|lesson-card|lesson-start|guest)\.js"([^>]*)><\/script>/g,(_,id,attrs)=>'<script'+attrs+'>'+text(id+'.js')+'</script>')
    .replace(/src="((?:pub-assets|covers)\/[^"]+)"/g,(_,f)=>'src="'+data(f,f.endsWith('.svg')?'image/svg+xml':'image/jpeg')+'"')
    .replace('</head>',()=>'<!--'+rights+'-->\n</head>')
}

// 온라인 첫 화면에서만 전편 영상과 묶음 내려받기를 제공한다.
function indexPage(html){
  const zip='https://github.com/techkwon/job-series/releases/latest/download/jobs-1-10.zip'
  const result=html
    .replace(/<title>.*?<\/title>/,'<title>테크권 직업 체험 · 열 가지 일터</title>')
    .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="민재, 서윤, 진우와 함께 열 곳의 일터에서 일해 보는 3D 직업 체험 게임입니다. 교실용 활동지와 인쇄용 수첩도 준비되어 있습니다.">')
    .replace('<a class="more" href="fieldbook.html">탐구 노트 읽기','<a class="more" href="release/ten-jobs.mp4" target="_blank" rel="noopener">전편 영상 96초')
    .replace('<div class="wrap credits"><span>테크권 직업 체험</span>','<div class="wrap credits"><a href="'+zip+'" aria-label="테크권 직업 체험 전체 파일 내려받기">전집 ZIP 받기<svg class="i" aria-hidden="true"><use href="#save"/></svg></a>')
  assert(result.includes('href="'+zip+'"')&&result.includes('href="release/ten-jobs.mp4"'),'모음 바로가기 확인')
  return result
}

try{
  cpSync(join(root,'src'),temp,{recursive:true})
  const vendor=join(temp,'vendor')
  for(const project of [...games.map(name=>join(temp,name)),summer])cpSync(vendor,join(project,'vendor'),{recursive:true})
  for(const name of games.slice(-2))cpSync(join(series,'engine'),join(temp,name),{recursive:true})
  for(const f of ['PretendardVariable.woff2','PRETENDARD-LICENSE']){
    mkdirSync(join(series,'fonts'),{recursive:true})
    cpSync(join(vendor,f),join(series,'fonts',f))
  }
  for(const name of games)run(join(temp,name),'pack.mjs')
  run(series,'assemble.mjs')
  run(summer,'pack.mjs')
  run(summer,'hub.mjs')
  const full=portal()
  const entries=new Map([['games/guide.html',read('games/guide.html')],['portal.html',Buffer.from(full)],['index.html',Buffer.from(indexPage(full))],['summer.html',read('summer.html')]])
  for(let n=1;n<=10;n++){
    const file='games/'+String(n).padStart(2,'0')+'.html'
    entries.set(file,read(file))
  }
  mkdirSync(join(docs,'games'),{recursive:true})
  for(const [name,bytes]of entries){
    const path=resolve(docs,name)
    if(check){
      assert(existsSync(path)&&readFileSync(path).equals(bytes),name+'과 빌드한 파일이 다릅니다.')
    }else{
      writeFileSync(path+'.part',bytes)
      renameSync(path+'.part',path)
    }
  }
  console.log(check?'10편과 모음 2개, 첫 화면의 원본 일치를 확인했습니다.':'docs에 게임 10편과 모음 2개, 첫 화면을 준비했습니다.')
}finally{
  rmSync(temp,{recursive:true,force:true})
}
