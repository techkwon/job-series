// 의존 그래프를 따라 필요한 편의 코드와 리소스만 파일 하나로 묶는다.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {posix} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {episodeSource} from './episode-source.mjs'

const root=fileURLToPath(new URL('.',import.meta.url))
const read=file=>readFileSync(new URL(file,import.meta.url))
const text=file=>read(file).toString('utf8')
const data=(mime,body)=>'data:'+mime+';base64,'+body.toString('base64')
const chunk=(mime,path)=>data(mime,read(path))
const font=chunk('font/woff2','vendor/PretendardVariable.woff2')
const logo=chunk('image/jpeg','art/techkwon.jpg')
const css=text('style.css')
const rights=(text('vendor/THREE-LICENSE')+'\n'+text('vendor/PRETENDARD-LICENSE')).replaceAll('-->','-- >')
const source=text('index.html')
const dest=root+'../games/'
mkdirSync(dest,{recursive:true})
// 특정 편만 수정했다면 조립된 다른 게임과 그 대조표는 유지한다.
const selected=process.argv.slice(2).map(Number)
const ids=[7,8,9,10]
assert(selected.every(id=>ids.includes(id))&&new Set(selected).size===selected.length,'7~10편의 번호를 한 번씩만 지정하세요.')
const table=root+'../build-info/bundle.json'
const manifest=selected.length?JSON.parse(readFileSync(table,'utf8')):{}
for(const id of selected.length?selected:ids){
 const {episode}=await import('./ep'+id+'.js')
 const style=episodeSource(id,css).replaceAll('vendor/PretendardVariable.woff2',font)
 const prefix='summer'+id+'/'
 const imports={}
 function collect(file){
   if(!/^(?:vendor\/)?[A-Za-z0-9.-]+\.js$/.test(file)||file.includes('..'))throw Error('범위 밖 참조 '+file)
   const key=prefix+file
   if(Object.hasOwn(imports,key))return key
   imports[key]=null
   const js=episodeSource(id,text(file)).replace(/\bfrom\s*(['"])(\.{1,2}\/[^'"]+)\1/g,(_,q,rel)=>'from '+q+collect(posix.join(posix.dirname(file),rel))+q)
   assert(!/\bfrom\s*['"]\.\.?\//.test(js))
   if(!file.startsWith('vendor/'))execFileSync(process.execPath,['--check','--input-type=module'],{input:js})
   imports[key]=data('text/javascript;charset=utf-8',Buffer.from(js))
   return key
 }
 const modules=[collect('ep'+id+'.js'),collect('stage'+id+'.js'),collect('main.js')]
 assert(imports[prefix+'vendor/three.core.js']&&imports[prefix+'vendor/three.module.js'])
 const media=['music'+id,'music11','room'+id,'foley'].map(s=>'<audio hidden preload="none" data-track="'+s+'" src="'+chunk('audio/mpeg','art/'+s+'.mp3')+'"></audio>').join('\n')
 const faces=id===10?['minjae','seoyun','jinwoo'].map(s=>'<img hidden data-portrait="'+s+'" alt="" src="'+chunk('image/png','art/'+s+'.png')+'">').join('\n'):''
 const loader='<script type="importmap">'+JSON.stringify({imports})+'</script>\n'+
   '<script type="module">try{const [game,stage,engine]=await Promise.all('+JSON.stringify(modules)+'.map(m=>import(m)));await engine.main(game,stage.makeStage)}catch(error){unavailable(error)}</script>'
 const out=source.replace('<title>진우의 여름과 100번 주문 · 테크권 직업 체험</title>','<title>'+episode.title+' · 테크권 직업 체험 '+id+'탄</title>')
   .replace('일터에서 보내는 여름, 3D 직업 체험 게임',episode.job+' · '+episode.tagline)
   .replace('<body data-mode="title">','<body data-mode="title" data-ep="'+id+'">')
   .replace('art/techkwon.jpg',logo)
   .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>\n<!--'+rights+'-->')
   .replace(/<script type="module" id="boot">[\s\S]*?<\/script>/,()=>media+faces+loader)
 assert(out.includes('type="importmap"'))
 assert(!out.includes('id="boot"')&&!out.includes('href="style.css"'))
 assert.equal((out.match(/<audio hidden/g)||[]).length,4)
 assert.equal((out.match(/data-portrait=/g)||[]).length,id===10?3:0)
 const path=dest+String(id).padStart(2,'0')+'.html'
 writeFileSync(path+'.part',out)
 renameSync(path+'.part',path)
 manifest[id]={name:episode.title,modules:Object.keys(imports).length,bytes:Buffer.byteLength(out),hash:createHash('sha256').update(out).digest('hex')}
 console.log(id+'편',episode.title,manifest[id].modules+'개 모듈',manifest[id].bytes+' 바이트')
}
mkdirSync(root+'../build-info/',{recursive:true})
writeFileSync(table,JSON.stringify(manifest,null,2))

