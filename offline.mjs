// 공개 웹의 수업과 게임을 같은 폴더에서 바로 여는 전집으로 묶는다.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,lstatSync,mkdtempSync,readFileSync,writeFileSync,rmSync,renameSync,copyFileSync,statSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {checkMaterials,lessonFiles,codes,sha,downloadURL,summaries} from './build.mjs'

const root=dirname(fileURLToPath(import.meta.url)),docs=join(root,'docs')
const base=join(root,'.build'),zip=join(base,'jobs-1-10.zip')
mkdirSync(base,{recursive:true})
const dir=mkdtempSync(join(base,'offline-'))
const names=()=>[
  'index.html','portal.html','summer.html','START.txt','START-1-6.txt','fieldbook.html','fieldbook.pdf','games/guide.html',
  'output/pdf/summer-class.html','output/pdf/summer-class.pdf',...summaries,
  'release/ten-jobs.mp4','release/summer-preview.mp4','assets/directory.css','assets/job.css','assets/PRETENDARD-LICENSE.txt',
  'apple-touch-icon.png','favicon.ico','favicon.svg', ...[32,48,96].map(w=>'icons/favicon-'+w+'.png'),
  'classroom/games.pdf','classroom/journal.pdf','classroom/03-teaching.pdf',
  ...codes.flatMap(code=>['games/'+code+'.html','jobs/'+code+'/index.html','covers/'+code+'.jpg']),
  ...codes.map(id=>'covers/'+id+'.mp4'),
  ...codes.slice(0,6).filter(id=>id!=='02').map(id=>'classroom/'+id+'-activity.pdf'),
  ...codes.slice(1,6).map(id=>'classroom/'+id+'-notes.pdf'),
  ...lessonFiles(join(docs,'lessons')).map(file=>'lessons/'+file)
].sort()
const read=file=>readFileSync(join(docs,file))
const get=(...args)=>execFileSync('unzip',args,{maxBuffer:80*1024*1024})
const intro=`테크권 직업 체험 1~10편과 초·중·고 진로 수업 자료

압축을 모두 풀고 index.html을 여세요. 파일을 따로 옮기면 게임이나 학습지가 열리지 않습니다.
선생님은 첫 화면의 수업 준비실로 들어가거나 lessons 폴더의 index.html을 여세요.
게임은 WebGL 2가 켜진 최신 브라우저에서 실행하세요.

한 시간에 한 편을 고릅니다. 초등 5~6학년은 40분, 중학교는 45분, 고등학교는 50분입니다.
‘수업 흐름’에서 여러 차시로 나눠 진행할 수도 있습니다.
창체를 고르면 모둠 활동이 보입니다. 타이머는 ‘시작’을 누른 뒤부터 시간을 잽니다.

학생에게는 학생 학습지를 나눠 주세요. 한 장에 양면으로 인쇄합니다.
편집은 DOCX와 PPTX, 인쇄는 한글 글꼴을 포함한 PDF로 하세요.
발표할 때는 방향키로 넘기고 그림을 눌러 확대합니다. 교사용 노트에는 풀이 예시가 있습니다.
화면을 함께 보며 풀 때는 ‘교사용 노트’를 열기 전에 서로 의견을 나눠 보세요.

공용 기기에서는 같은 게임 탭을 유지하세요. 편에 따라 저장 방법이 다릅니다.
수업을 마칠 때에는 활동 기록을 보관하고 게임 모음의 ‘수업 마치기’를 누릅니다.
기사와 교육과정 원문, 복사한 웹 주소를 열 때는 인터넷이 필요합니다.

게임 검토 결과는 output/qa의 한 장 요약 PDF와 엑셀에 있습니다.
게임 메뉴와 직업 수첩의 자세한 사용법은 아래에 있습니다.

`
function page(key,html,family){
  const display=html.replaceAll('assets/PretendardVariable.woff2',family).replace(/<link rel="(?:manifest|preload)"[^>]*>\n?/g,'')
    .replace(/(<a\b[^>]*?\shref=")([^":?#]+\/)(?=[#?"])/g,'$1$2index.html')
  if(key==='index.html')return display.replace(downloadURL,'lessons/index.html')
    .replace('aria-label="테크권 직업 체험 전체 파일 내려받기">전집 ZIP 받기','aria-label="교사용 자료 열기">수업 자료 열기')
  if(key==='lessons/index.html')return display.replace(/<a id="(?:school-bundle|bundle)"[^>]*>.*?<\/a>/g,tag=>tag.replace('<a ','<a hidden '))
  return display
}

try{
  checkMaterials(docs,join(root,'src/job-series'))
  const list=names(),hashes=new Map()
  assert.equal(list.length,new Set(list).size)
  const family='data:font/woff2;base64,'+read('assets/PretendardVariable.woff2').toString('base64')
  for(const key of list){
    const copy=join(dir,key)
    assert(lstatSync(join(docs,key)).isFile(),key)
    mkdirSync(dirname(copy),{recursive:true})
    if(key==='START.txt')writeFileSync(copy,'\ufeff'+intro+read(key).toString())
    else if(key.endsWith('.html')&&!key.startsWith('games/'))writeFileSync(copy,page(key,read(key).toString(),family))
    else if(['assets/job.css','lessons/styles.css','lessons/slides.css'].includes(key)){
      const source=read(key).toString().replace(/url\(["']?(?:assets\/)?PretendardVariable\.woff2["']?\)/,'url('+family+')').replace(/html\[data-local\]\{[^}]+\}/g,'')
      assert(source.includes(family))
      writeFileSync(copy,source)
    }else copyFileSync(join(docs,key),copy)
    const hash=sha(readFileSync(copy))
    if(key.startsWith('games/')||/\.(?:docx|pptx|pdf|xlsx)$/.test(key))assert.equal(hash,sha(read(key)),key)
    hashes.set(key,hash)
  }
  const draft=join(dir,'archive.zip')
  execFileSync('zip',['-q','-X',draft,...list],{cwd:dir})
  get('-tq',draft)
  assert.deepEqual(get('-Z1',draft).toString().trim().split('\n'),list)
  for(const name of list)assert.equal(sha(get('-p',draft,name)),hashes.get(name),name)
  renameSync(draft,zip)
  console.log(list.length+'개, '+statSync(zip).size+'바이트, SHA-256 '+sha(readFileSync(zip)))
  console.log(zip)
}finally{
  rmSync(dir,{recursive:true,force:true})
}
