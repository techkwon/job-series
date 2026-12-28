// 학교 컴퓨터에서 서버 없이 열도록 코드, 그림, 글꼴과 설명서를 한 파일 안에 묶는다.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {posix} from 'node:path'

const read=file=>readFileSync(new URL(file,import.meta.url))
const text=file=>read(file).toString('utf8')
const url=(type,bytes)=>'data:'+type+';base64,'+bytes.toString('base64')
const img=url('image/jpeg',read('art/techkwon.jpg'))
const font=url('font/woff2',read('vendor/PretendardVariable.woff2'))
const tracks={work:'work',closing:'closing'}
import {edition} from './work.js'
const domain='shift'+edition.id+'/'
const imports={}
function bundle(file){
  const id=domain+file
  if(Object.hasOwn(imports,id))return id
  assert(!file.includes('..')&&file.endsWith('.js'))
  imports[id]=null
  const source=text(file)
    .replaceAll('art/bus.jpg',()=>url('image/jpeg',read('art/bus.jpg')))
    .replace(/\bfrom\s+(['"])(\.\.?\/[^'"]+)\1/g,(_,q,ref)=>'from '+q+bundle(posix.join(posix.dirname(file),ref))+q)
    .replace(/new Audio\('art\/([a-z-]+)\.mp3'\)/g,(_,name)=>"document.getElementById('"+name+"')")
  imports[id]=url('text/javascript;charset=utf-8',Buffer.from(source))
  return id
}
bundle('main.js')
const guide=text('guide.html')
  .replaceAll('art/techkwon.jpg',img)
  .replaceAll('href="./index.html"','href="#" onclick="window.close();return false"')
  .replace('게임 열기　→','게임으로 돌아가기')
const assets=Object.entries(tracks).map(([id,name])=>'<audio hidden preload="none" id="'+id+'" src="'+url('audio/mpeg',read('art/'+name+'.mp3'))+'"></audio>').join('')
const openNotes='<script>const noteTemplate='+JSON.stringify(guide).replaceAll('<','\\u003c')+';\n'+String(function openGuide(e){
  const link=e.target.closest('a[href^="guide.html"]')
  if(!link)return
  e.preventDefault()
  const font=document.getElementById('sheet').textContent.match(/data:font\/woff2;base64,[^)]*/)[0]
  const html=noteTemplate.replaceAll('vendor/PretendardVariable.woff2',font)
  const path=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
  window.open(path+link.hash,'_blank','noopener')
  setTimeout(()=>URL.revokeObjectURL(path),120000)
})+"\ndocument.addEventListener('click',openGuide)</script>"
const modules='<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">import("'+domain+'main.js").catch(problem)</script>'
const css=text('style.css').replaceAll('vendor/PretendardVariable.woff2',font)
const html=text('index.html')
  .replaceAll('art/techkwon.jpg',img)
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style id="sheet">'+css+'</style>')
  .replace('</head>',()=>'<!--'+text('vendor/THREE-LICENSE')+'\n'+text('vendor/PRETENDARD-LICENSE')+'-->\n</head>')
  .replace('<script type="module" src="main.js" onerror="problem()"></script>',()=>assets+openNotes+modules)
assert.ok(imports[domain+'vendor/three.core.js']&&imports[domain+'model.js']&&imports[domain+'play.js']&&imports[domain+'film.js'])
assert.equal((html.match(/<audio hidden/g)||[]).length,2)
assert.ok(html.includes('type="importmap"')&&html.includes('noteTemplate'))
mkdirSync(new URL('release/',import.meta.url),{recursive:true})
writeFileSync(new URL('release/episode-'+edition.id+'.html',import.meta.url),html)
console.log(Object.keys(imports).length+'개 모듈과 주제곡, 직업 노트, 글꼴을 포함한 '+Buffer.byteLength(html)+'바이트')

