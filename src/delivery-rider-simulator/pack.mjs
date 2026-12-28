// 수업용 단일 실행본. 원래 모듈 사이의 경로만 브라우저 import map으로 바꾼다.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {posix} from 'node:path'
import assert from 'node:assert/strict'

const read=file=>readFileSync(new URL(file,import.meta.url))
const text=file=>read(file).toString('utf8')
const url=(type,bytes)=>'data:'+type+';base64,'+bytes.toString('base64')
const image=url('image/jpeg',read('art/techkwon.jpg'))
const face=url('font/woff2',read('vendor/PretendardVariable.woff2'))
const imports={}
function bundle(file){
  const id='rider/'+file
  if(Object.hasOwn(imports,id))return id
  assert(!file.includes('..')&&file.endsWith('.js'))
  imports[id]=null
  const source=text(file)
    .replace(/\bfrom\s+(['"])(\.\.?\/[^'"]+)\1/g,(_,q,ref)=>'from '+q+bundle(posix.join(posix.dirname(file),ref))+q)
    .replace(/'art\/([a-z-]+)\.mp3'/g,(_,name)=>"document.getElementById('asset-"+name+"').src")
  imports[id]=url('text/javascript;charset=utf-8',Buffer.from(source))
  return id
}
bundle('game.js')
const notes=Object.fromEntries(['CASES.md','RESEARCH.md','FIELDWORK.md'].map(f=>[f,text(f)]))
const guide=text('guide.html')
  .replace('art/techkwon.jpg',image)
  .replaceAll('vendor/PretendardVariable.woff2',face)
  .replace('design/stops-1120-shop-waiting.png',url('image/png',read('design/stops-1120-shop-waiting.png')))
  .replace('<a href="./">배달 라이더 체험 열기 →</a>','<a href="#" onclick="window.close();return false">게임으로 돌아가기</a>')
  .replace(/<a href="output\/pdf\/[^"]+" download>.*?<\/a>/,'<a href="#" onclick="window.print();return false">이 글 인쇄</a>')
  .replace('const docs=',()=> 'const notes='+JSON.stringify(notes).replaceAll('<','\\u003c')+';const docs=')
  .replace('reply=await fetch(file)','reply=new Response(notes[file])')
  .replace("document.querySelector('#source').href=file","document.querySelector('#source').href=URL.createObjectURL(new Blob([notes[file]],{type:'text/plain;charset=utf-8'}))")
const offlineNotes=`<script>document.addEventListener('click',function(event){
  const link=event.target.closest('a[href^="guide.html"]')
  if(!link)return
  event.preventDefault()
  const bytes=Uint8Array.from(atob("${Buffer.from(guide).toString('base64')}"),c=>c.charCodeAt(0))
  const href=URL.createObjectURL(new Blob([bytes],{type:'text/html;charset=utf-8'}))
  window.open(href+link.hash,'_blank','noopener')
  setTimeout(()=>URL.revokeObjectURL(href),30000)
})</script>`
const audio=['last-page','first-route','rain'].map(n=>'<audio hidden preload="none" id="asset-'+n+'" src="'+url('audio/mpeg',read('art/'+n+'.mp3'))+'"></audio>').join('')
const html=text('index.html')
  .replaceAll('art/techkwon.jpg',image)
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,css)=>'<style>'+text(css).replaceAll('vendor/PretendardVariable.woff2',face)+'</style>')
  .replace('</head>',()=>'<!--'+text('vendor/THREE-LICENSE')+'\n'+text('vendor/PRETENDARD-LICENSE')+'-->\n</head>')
  .replace('<script type="module" src="game.js"></script>',()=>audio+offlineNotes+'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">import "rider/game.js"</script>')
assert.ok(imports['rider/vendor/three.core.js']&&imports['rider/cargo.js'])
mkdirSync(new URL('release/',import.meta.url),{recursive:true})
writeFileSync(new URL('release/rider.html',import.meta.url),html)
console.log(Object.keys(imports).length+'개 모듈, 글꼴, 두 곡과 빗소리, 직업 노트 포함 · '+Buffer.byteLength(html)+'바이트')
