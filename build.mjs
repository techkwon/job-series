// 게임·소개·모음과 수업 데이터는 소스에서 조립한다. 문서와 영상은 docs의 완성본을 검사한다.
import {execFileSync} from 'node:child_process'
import {cpSync,existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {dirname,extname,join,resolve,sep} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'

// 공개할 항목을 명시해 작업 중인 자료와 개인 파일을 섞지 않는다.
export const codes=Array.from({length:10},(_,i)=>String(i+1).padStart(2,'0'))
const grades=['elementary','middle','high']
export const siteSources=[
  'build.mjs','directory.css','episodes.mjs','job.css','share.jpg',
  ...['apple-touch-icon.png','favicon.ico','favicon.svg','favicon-32.png','favicon-48.png','favicon-96.png','icon-192.png','icon-512.png'].map(f=>'icons/'+f)
]
export const courseSources=['build/model.mjs','catalog.json'].concat(
  [...grades,'standards','timing'].map(k=>'content/'+k+'.json'))
export const summaries=['pdf','xlsx'].map(ext=>'output/qa/claude-scores.'+ext)
export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export function lessonFiles(root){
  const files=['index.html','styles.css','app.js','course.js','slides.html','slides.css','slides.js','book.js',
    'scenes.js','assets/favicon.svg','assets/PretendardVariable.woff2','assets/PRETENDARD-LICENSE',
    'assets/scenes/index.json',...codes.map(id=>'assets/covers/'+id+'.jpg')]
  const scenes=JSON.parse(readFileSync(join(root,'assets/scenes/index.json'),'utf8'))
  assert.deepEqual(scenes.map(item=>item.n),codes.map(Number),'장면 색인의 작품 번호를 확인하세요.')
  for(const [i,row] of scenes.entries()){
    for(const type of ['intro','play','check','impact']){
      const name=row[type]?.file,base=codes[i]+'-'+type
      assert(name===base+'.jpg'||name===base+'.png','색인에 올바른 장면 파일이 필요합니다. '+base)
      files.push('assets/scenes/'+name)
    }
  }
  for(const grade of grades){
    for(const id of codes)for(const kind of ['plan','answers','student'])for(const ext of ['docx','pdf']){
      files.push('files/'+grade+'/'+id+'/'+kind+'.'+ext)
    }
    for(const group of ['minjae','seoyun','jinwoo','together'])for(const ext of ['pptx','pdf']){
      files.push('slides/'+grade+'-'+group+'.'+ext)
    }
  }
  return files.sort()
}

// 문서 누락과 잘못 저장된 웹 오류 화면을 공개 전에 가려낸다.
const officeParts={'.docx':'word/document.xml','.xlsx':'xl/workbook.xml','.pptx':'ppt/presentation.xml'}
function checkList(base,expected){
  assert(lstatSync(base).isDirectory(),base+' 폴더를 확인하세요.')
  const found=[]
  for(const entry of readdirSync(base,{recursive:true})){
    const item=lstatSync(join(base,entry))
    if(item.isDirectory())continue
    assert(item.isFile()&&item.size>0,entry+' 파일이 비어 있거나 일반 파일이 아닙니다.')
    const ext=extname(entry)
    if(ext==='.pdf'||officeParts[ext]){
      const bytes=readFileSync(join(base,entry))
      const valid=ext==='.pdf'
        ?bytes.subarray(0,5).toString()==='%PDF-'&&bytes.subarray(-1024).includes('%%EOF')
        :bytes.subarray(0,2).toString()==='PK'&&bytes.includes(officeParts[ext])
      assert(valid,entry+' 문서 형식을 확인하세요.')
    }
    found.push(entry.split(sep).join('/'))
  }
  assert.deepEqual(found.sort(),[...expected].sort(),base+'의 파일 목록을 확인하세요.')
}

export function checkMaterials(docs,series){
  const lessons=join(docs,'lessons')
  checkList(lessons,lessonFiles(lessons))
  checkList(join(docs,'output/qa'),summaries.map(path=>path.split('/').at(-1)))
  checkList(join(series,'site'),siteSources)
  checkList(join(series,'curriculum'),courseSources)
  assert(!existsSync(join(series,'lessons')),'완성 자료는 docs/lessons에만 둡니다.')
  const html=readFileSync(join(lessons,'index.html'),'utf8')
  const ids=[...html.matchAll(/\sid=["'](ep\d{2})["']/g)].map(m=>m[1]).sort()
  assert.deepEqual(ids,codes.map(id=>'ep'+id),'수업 색인에서 ep01~ep10의 고유한 연결을 확인하세요.')
}

const root=fileURLToPath(new URL('.',import.meta.url))
const docs=join(root,'docs')
const check=process.argv.includes('--check')
const games=[
  'convenience-store-simulator','delivery-rider-simulator','parcel-hub-simulator',
  'cafe-shift-simulator','diner-shift-simulator','banquet-shift-simulator'
]
function run(dir,file){
  execFileSync(process.execPath,[join(dir,file)],{cwd:dir,stdio:'inherit'})
}

function portal(text,data){
  const rights=text('fonts/PRETENDARD-LICENSE').replaceAll('-->','-- >')
  return text('portal.html')
    .replaceAll('fonts/PretendardVariable.woff2','assets/PretendardVariable.woff2')
    .replace(/<script src="(letters|postage|lesson-card|lesson-start|guest|showcase|classroom)\.js"([^>]*)><\/script>/g,(_,id,attrs)=>'<script'+attrs+'>'+text(id+'.js')+'</script>')
    .replace(/src="(pub-assets\/[^"]+)"/g,(_,f)=>'src="'+data(f,'image/svg+xml')+'"')
    .replace('</head>',()=>'<!--'+rights+'-->\n</head>')
}

// 온라인 첫 화면에서만 전편 영상과 묶음 내려받기를 제공한다.
export const downloadURL='https://github.com/techkwon/job-series/releases/latest/download/jobs-1-10.zip'
export function indexPage(html){
  const zip=downloadURL
  const result=html
    .replace(/<title>.*?<\/title>/,'<title>테크권 직업 체험 · 열 가지 일터</title>')
    .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="민재, 서윤, 진우와 함께 열 곳의 일터에서 일해 보는 3D 직업 체험 게임입니다. 교실용 활동지와 인쇄용 수첩도 준비되어 있습니다.">')
    .replace('<a class="more" href="fieldbook.html">탐구 노트 읽기','<a class="more" href="release/ten-jobs.mp4" target="_blank" rel="noopener">전편 영상 96초')
    .replace('<div class="wrap credits"><span>테크권 직업 체험</span>','<div class="wrap credits"><a href="'+zip+'" aria-label="테크권 직업 체험 전체 파일 내려받기">전집 ZIP 받기<svg class="i" aria-hidden="true"><use href="#save"/></svg></a>')
  assert(result.includes('href="'+zip+'"')&&result.includes('href="release/ten-jobs.mp4"'),'모음 바로가기 확인')
  return result
}

function checkTeaching(lessonData) {
  const base=join(docs,'lessons')
  const js=file=>readFileSync(join(base,file),'utf8')
  const {JobCourse:c,JobScenes:s,JobBooks:buildBook}=runInNewContext(
    [lessonData.toString(),js('scenes.js'),js('book.js'),'window'].join('\n'),{window:{}},{timeout:2000})
  assert.equal(JSON.stringify(s),JSON.stringify(JSON.parse(js('assets/scenes/index.json'))),'화면 장면을 갱신하세요.')
  assert.deepEqual(Array.from(c.levels,l=>[l.id,l.total]),[['elementary',40],['middle',45],['high',50]])
  assert.deepEqual(Array.from(c.groups,v=>v.last-v.first+1),[3,3,3,1])
  let sheets=0,periods=0
  for(const l of c.levels)for(const g of c.groups) {
    const slides=buildBook(c,s,l.id,g.id)
    assert.equal(slides.length,g.first===10?9:23)
    for(const page of slides){
      assert(page.title&&page.body&&page.notes.length&&page.sources.length,page.title)
      if(page.image)assert(existsSync(join(base,page.image.file)),page.image.file)
    }
    sheets+=slides.length
    for(let n=g.first;n<=g.last;n++){
      const u=c.units[l.id][n-1]
      assert.equal(u.standard.code,u.code)
      assert.equal(u.n,n)
      assert.equal(u.phases.reduce((m,p)=>m+p.minutes,0),u.playMinutes)
      const lesson=slides.slice(u.slide-1,u.slide+6)
      assert.deepEqual(Array.from(lesson,p=>p.kind),['question','play','look','case','pair','value','exit'])
      assert(lesson.every(p=>p.n===n))
      assert.equal(lesson[0].body,u.question)
      assert.equal(lesson[2].body,u.prompt)
      assert.equal(lesson[3].extra,u.task)
      assert(!lesson[3].body.includes(u.solution))
      assert(lesson[3].notes.some(t=>t.includes(u.solution)))
      for(const a of [{agenda:u.agenda,play:u.playMinutes},...u.long]){
        assert.equal(a.agenda[2].minutes,a.play)
        let end=0
        for(const t of a.agenda){
          assert.equal(t.start,end)
          assert(t.minutes>0)
          end+=t.minutes
          assert.equal(t.end,end)
        }
        assert.equal(end,l.total)
        periods++
      }
    }
  }
  assert.equal(sheets,234)
  console.log('발표 자료',sheets+'장, 한 차시 및 연속 수업 시간표',periods+'개 확인')
}

async function build(){
  checkMaterials(docs,join(root,'src/job-series'))
  const {buildSite,withoutShareTags}=await import('./src/job-series/site/build.mjs')
  const out=join(root,'.build')
  mkdirSync(out,{recursive:true})
  const temp=mkdtempSync(join(out,'games-'))
  const series=join(temp,'job-series')
  const summer=join(series,'summer')
  const read=file=>readFileSync(join(series,file))
  const text=file=>read(file).toString('utf8')
  const data=(name,type)=>'data:'+type+';base64,'+read(name).toString('base64')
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
    run(series,'curriculum/build/model.mjs')
    checkTeaching(read('lessons/course.js'))
    assert(read('curriculum/catalog.json').equals(readFileSync(join(root,'src/job-series/curriculum/catalog.json'))),'수업 원고와 차시 색인이 다릅니다.')
    const full=portal(text,data)
    const elements=(html,rx)=>[...html.matchAll(rx)].map(m=>m[1].padStart(2,'0'))
    assert.deepEqual(elements(full,/class="primary" href="games\/(\d+)\.html"/g),codes,'목록에서 빠진 게임이 있습니다.')
    assert.deepEqual(elements(full,/data-stamp="(\d+)" aria-haspopup/g),codes,'우체통 번호를 확인하세요.')
    const guide=text('games/guide.html')
    assert.deepEqual(elements(guide,/data-job="(\d+)"/g),codes,'활동지 목록을 확인하세요.')
    const chapters=[...full.matchAll(/<section class="vol" [^>]*>([\s\S]*?)<\/section>/g)]
    assert.deepEqual(chapters.map(ch=>(ch[1].match(/<article class="work"/g)||[]).length),[3,3,3,1],'주인공별 게임 묶음을 확인하세요.')
    for(const level of grades){
      const sheets=new RegExp('href="../lessons/files/'+level+'/(\\d+)/student\\.pdf"','g')
      assert.deepEqual(elements(guide,sheets),codes,level+' 학습지 링크를 확인하세요.')
    }
    const field=readFileSync(join(docs,'fieldbook.html'),'utf8')
    const keys=new Set([...full.matchAll(/href="fieldbook\.html#([\w-]+)"/g)].map(m=>m[1]))
    assert.equal(keys.size,codes.length+1,'직업별 조사와 학생 실태조사 목차를 확인하세요.')
    for(const name of keys)assert(field.includes('id="'+name+'"'),'탐구 노트에서 빠진 장 '+name)
    for(const id of codes){
      const video=join(docs,'covers',id+'.mp4')
      assert(lstatSync(video).isFile()&&lstatSync(video).size>0,'미리보기 영상 '+id)
    }
    const entries=new Map([['games/guide.html',read('games/guide.html')],['portal.html',Buffer.from(full)],['index.html',Buffer.from(indexPage(full))],['summer.html',read('summer.html')]])
    entries.set('lessons/course.js',read('lessons/course.js'))
    const originals=new Map()
    for(const id of codes){
      const file='games/'+id+'.html',bytes=read(file)
      entries.set(file,bytes)
      originals.set(file,sha(bytes))
    }
    buildSite(docs,join(series,'covers'),entries)
    for(const [file,hash]of originals){
      const html=entries.get(file).toString()
      assert.equal(sha(withoutShareTags(html)),hash,file+' 공유 태그 이외의 내용이 바뀌었습니다.')
    }
    for(const path of [...originals.keys(),'lessons/slides.html']){
      const page=entries.get(path).toString()
      const prefix=page.slice(0,page.indexOf('</head>'))
      for(const tag of ['type','title','description','url','image']){
        assert.equal(prefix.split('property="og:'+tag+'"').length,2,path+' 공유 정보 확인 '+tag)
      }
    }
    for(const [name,bytes]of entries){
      const path=resolve(docs,name)
      assert(path.startsWith(docs+sep),name)
      if(check){
        assert(existsSync(path)&&readFileSync(path).equals(bytes),name+'과 빌드한 파일이 다릅니다.')
      }else{
        mkdirSync(dirname(path),{recursive:true})
        writeFileSync(path+'.part',bytes)
        renameSync(path+'.part',path)
      }
    }
    console.log(check?'게임 10편·모음·검색 설정·수업 자료와 검수 요약을 확인했습니다.':'게임 10편·모음·검색 페이지와 수업 색인을 조립했습니다.')
  }finally{
    rmSync(temp,{recursive:true,force:true})
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await build()
