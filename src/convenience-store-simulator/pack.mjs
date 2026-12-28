// 로컬 웹 서버와 같은 모듈들을 import map으로 연결한 단일 파일 배포본.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {posix} from 'node:path'
import assert from 'node:assert/strict'

const read=path=>readFileSync(new URL(path,import.meta.url))
const data=(type,bytes)=>'data:'+type+';base64,'+bytes.toString('base64')
const favicon=data('image/svg+xml',read('favicon.svg'))
const creator=data('image/jpeg',read('art/techkwon.jpg'))
const storefront=data('image/png',read('icons/icon-192.png'))
const face=data('font/woff2',read('vendor/PretendardVariable.woff2'))
const cast=['0','1','2','3','4','5','owner','apron','shirt','street','milk','rice','water','ramyeon','snack','juice','bread']
const badges=Object.fromEntries(cast.map(id=>[id,data('image/png',read('art/portraits/'+id+'.png'))]))
const modules={}
const thumbnails=['save','study','friends','rest']
const art=Object.fromEntries(thumbnails.map(id=>[id,data('image/jpeg',read('art/view-'+id+'.jpg'))]))
const tune=data('audio/mpeg',read('art/letters.mp3'))
function add(name){
  const id='town/'+name
  if(Object.hasOwn(modules,id))return id
  assert.equal(posix.extname(name),'.js')
  assert(!name.includes('..'))
  modules[id]=null
  let source=read(name).toString('utf8').replace(/\bfrom\s+(['"])(\.\.?\/[^'"]+)\1/g,(_match,quote,ref)=>{
    const dependency=add(posix.join(posix.dirname(name),ref))
    return 'from '+quote+dependency+quote
  })
  if(name==='ui.js'){
    assert(source.includes('const portraits={}'))
    source=source.replace('const portraits={}',()=> 'const portraits='+JSON.stringify(badges))
  }
  if(name==='life.js'){
    source=source.replace("'art/letters.mp3'","document.getElementById('theme-asset').src")
      .replace("art/view-'+e.id+'.jpg","'+document.getElementById('picture-'+e.id).src+'")
    assert(!source.includes('art/'),'단일 파일에 넣지 않은 리소스')
  }
  modules[id]=data('text/javascript;charset=utf-8',Buffer.from(source))
  return id
}
add('main.js')
const inlineAssets='<div hidden><audio id="theme-asset" preload="none" src="'+tune+'"></audio>'+
  Object.entries(art).map(([id,src])=>'<img alt="" id="picture-'+id+'" src="'+src+'">').join('')+'</div>'
// 파일 하나로 열 때는 오프라인 자산만 읽는다.
const output=read('index.html').toString('utf8')
  .replace(/<script type="importmap" id="site-modules">[^<]*<\/script>/,'')
  .replace(/^<link rel="(?:icon|apple-touch-icon|manifest|sitemap|modulepreload|preload)"[^>]*>\n/gm,'')
  .replace('</title>','</title><link rel="icon" type="image/svg+xml" href="'+favicon+'">')
  .replace('src="art/techkwon.jpg"','src="'+creator+'"')
  .replace('src="icons/icon-192.png"','src="'+storefront+'"')
  .replace(/<a id="play-guide"[^>]*>[^<]*<\/a>/,'')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,
  (_,path)=>'<style>'+read(path.split('?')[0]).toString('utf8').replaceAll('vendor/PretendardVariable.woff2',face)+'</style>')
  .replace(/<script type="module" src="main\.js(?:\?[^"]*)?"><\/script>/,()=>inlineAssets+
    '<script type="importmap">'+JSON.stringify({imports:modules})+'</script>'+
    '<script type="module">import "town/main.js"</script>')
  .replace('</head>','<!-- Three.js\n'+read('vendor/THREE-LICENSE').toString('utf8')+'\n'+read('vendor/PRETENDARD-LICENSE').toString('utf8')+'-->\n</head>')
assert(output.includes('type="importmap"')&&output.includes('town/vendor/three.core.js'))
mkdirSync(new URL('release/',import.meta.url),{recursive:true})
writeFileSync(new URL('release/100-days.html',import.meta.url),output)
console.log('release/100-days.html · 모듈 '+Object.keys(modules).length+'개 · '+Buffer.byteLength(output)+'바이트')
