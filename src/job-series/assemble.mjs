// 단독 실행본은 그대로 두고, 모음판의 타이틀 화면에 공통 메뉴를 붙인다.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs'
const base=new URL('.',import.meta.url)
const read=f=>readFileSync(new URL(f,base),'utf8')
// 파일로 직접 연 페이지에서도 캔버스 그림을 내보낼 수 있도록 우표의 원본을 페이지에 담는다.
const portal=read('portal.html')
const stamped=portal.replace(/(<button type="button" data-stamp="([1-6])"[^>]*><img src=")[^"]*"/g,(_,prefix,id)=>{
  const svg=read('pub-assets/stamp0'+id+'.svg')
  return prefix+'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'"'
})
assert.equal((stamped.match(/data-stamp="[1-6]"[^>]*><img src="data:image/g)||[]).length,6)
if(stamped!==portal)writeFileSync(new URL('portal.html',base),stamped)
const source=[
  'convenience-store-simulator/release/100-days.html',
  'delivery-rider-simulator/release/rider.html',
  'parcel-hub-simulator/release/starlight.html',
  'cafe-shift-simulator/release/sunrise.html',
  'diner-shift-simulator/release/episode-5.html',
  'banquet-shift-simulator/release/episode-6.html'
]
const script=read('guest.js')+'\n'+read('series-tools.js')+'\n'+read('postage.js')
assert(!/<\/script/i.test(script))
mkdirSync(new URL('games/',base),{recursive:true})
for(const [index,file] of source.entries()){
  const ep=index+1
  const original=read('../'+file)
  assert(!original.includes('id=\'series-tools\''))
  const marker='<script data-episode="'+ep+'">\n'+script+'\n</script>'
  const html=original.replace(/<\/body>\s*<\/html>\s*$/i,tag=>marker+'\n'+tag)
  assert.equal(html.replace(marker+'\n',''),original)
  assert(html.includes(marker),file+' 본문 확인 필요')
  const out=new URL('games/0'+ep+'.html',base)
  const temp=new URL(out.href+'.build')
  writeFileSync(temp,html)
  renameSync(temp,out)
  console.log('0'+ep,Buffer.byteLength(html),file)
}
