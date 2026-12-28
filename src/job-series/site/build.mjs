// 검색 정보와 공유 태그는 공개용 사본에만 넣는다. 단독판 소스는 그대로 둔다.
import {existsSync, readFileSync, writeFileSync, mkdirSync, renameSync} from 'node:fs'
import {join, dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {jobs} from './episodes.mjs'

const here=dirname(fileURLToPath(import.meta.url))
const home='https://techkwon.github.io/job-series/'
const absolute=relative=>new URL(relative,home).href
const brand='테크권 직업 체험'
const nameOf=job=>job.job+' 직업 체험 게임 · '+job.title+' | '+brand
const webPath=path=>path==='portal.html'?'':path.replace(/(?:^|\/)index\.html$/,matched=>matched.startsWith('/')?'/':'')
const e=str=>str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const back=path=>'../'.repeat(path.split('/').length-1)
const byId=id=>'jobs/'+id+'/index.html'
const jobImage=id=>'covers/'+id+'.jpg'
const siteId=absolute('#website')
const source=file=>readFileSync(join(here,file))

// JPEG의 실제 가로·세로 크기. 커버의 원본 내용과 비율을 바꾸지 않는다.
function dimensions(bytes){
  assert.equal(bytes.readUInt16BE(0),0xffd8,'표지 JPEG가 필요합니다.')
  for(let k=2;k+8<bytes.length;){
    assert.equal(bytes[k++],255,'JPEG 헤더 확인')
    while(bytes[k]===255)k++
    const marker=bytes[k++]
    if(marker===0xda||marker===0xd9)break
    if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){
      const [width,height]=[bytes.readUInt16BE(k+5),bytes.readUInt16BE(k+3)]
      assert(width>=600&&height>=315,'공유용 사진 크기 확인')
      return {width,height}
    }
    const length=bytes.readUInt16BE(k)
    assert(length>=2,'JPEG 구간 길이 확인')
    k+=length
  }
  throw Error('표지 크기를 읽지 못했습니다.')
}

const overview={
  'index.html':['3D 직업 체험 게임 10편 | 테크권 진로교육','민재, 서윤, 진우와 함께 편의점부터 카페, 영화관, 축제까지 열 곳의 일터를 체험해 보세요. 혼자 플레이하거나 교실에서 진로 수업 자료와 함께 이용할 수 있어요.'],
  'portal.html':['직업 체험 게임 모음과 체험 수첩 | 테크권','민재와 서윤의 첫 출근부터 진우의 여름까지, 열 편의 3D 직업 게임을 고르고 체험 수첩에 기억에 남은 결정을 적어 보세요.'],
  'summer.html':['영화관부터 버거 전문점까지 · 진우의 여름과 100번 주문 | 테크권','영화관 검표, 테마파크 공연, 축제 진행, 버거 전문점의 세 역할을 다룬 직업 체험 7~10편입니다. 게임과 함께 학생 활동지, 교사 해설을 만나 보세요.','07'],
  'games/guide.html':['편의점부터 연회장까지 · 직업 노트와 활동지 | 테크권','직업 체험 1~6편의 수업 자료를 PDF로 열어 보세요. 손님을 응대하고 동료에게 일을 넘길 때 내린 결정을 돌아볼 수 있어요.','05'],
  'fieldbook.html':['아르바이트의 하루 · 현장 탐구 노트 | 테크권','학생 아르바이트 조사와 물류센터, 카페, 식당 홀, 연회장의 현장 사례를 읽고 실제 일터의 업무를 게임 속 장면과 비교해 보세요.','03'],
  'output/pdf/summer-class.html':['오늘 내가 넘겨준 일 · 직업 체험 7~10편 수업 자료 | 테크권','영화관, 테마파크, 여름 축제, 버거 전문점의 업무를 주제로 만든 학생 활동지와 교사 해설입니다. 동료에게 맡길 정보를 고르고 직접 설명해 보세요.','09'],
  'lessons/index.html':['초·중·고 진로 수업 지도안과 학습지, 슬라이드 | 테크권 직업 체험','2022 개정 교육과정의 진로교육과 창의적 체험활동에 연계한 수업 자료입니다. 초등 40분, 중등 45분, 고등 50분 수업에 맞는 지도안, 학습지와 슬라이드를 찾을 수 있어요.']
}

function linkedData(path,title,description,preview,job){
  const url=absolute(webPath(path))
  const page={'@type':'WebPage','@id':url+'#page',url,name:title,description,inLanguage:'ko-KR',image:preview,isPartOf:{'@id':siteId}}
  const graph=[{'@type':'WebSite','@id':siteId,url:home,name:brand,inLanguage:'ko-KR'},page]
  if(job){
    page.mainEntity={'@type':'VideoGame','@id':url+'#game',name:job.title,url: absolute('games/'+job.id+'.html'),
      image:preview,description,inLanguage:'ko-KR',gamePlatform:'웹 브라우저',genre:'직업 체험',applicationCategory:'EducationalApplication',
      browserRequirements:'WebGL 2',playMode:'https://schema.org/SinglePlayer',
      potentialAction:{'@type':'PlayAction',target:absolute('games/'+job.id+'.html')}}
  }else if(path==='index.html'||path==='portal.html'){
    page['@type']='CollectionPage'
    page.mainEntity={'@type':'ItemList',name:'직업별 게임 소개',numberOfItems:jobs.length,
      itemListElement:jobs.map(({id,job,title},i)=>({'@type':'ListItem',position:i+1,name:job+' · '+title,url:absolute(webPath(byId(id)))}))}
  }else if(path==='summer.html'){
    page['@type']='CollectionPage'
  }else{
    page.mainEntity={'@type':'LearningResource',url,name:title,description,inLanguage:'ko-KR',image:preview,about:'진로교육'}
  }
  return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
}

const topStart='<!-- jobs:head -->',topEnd='<!-- /jobs:head -->'
const menuStart='<!-- jobs:directory -->',menuEnd='<!-- /jobs:directory -->'
function removeBlock(html,start,end){
  const from=html.indexOf(start)
  if(from===-1)return html
  const to=html.indexOf(end,from)
  assert(to>from,'공개 페이지의 주석 짝을 확인하세요.')
  return html.slice(0,from)+html.slice(to+end.length)
}
const meta=(property,text)=>'<meta '+(property.startsWith('og:')?'property':'name')+'="'+property+'" content="'+e(String(text))+'">'
function shareTags({path,title,description,photo},images){
  const url=absolute(webPath(path))
  const image=photo?jobImage(photo):'covers/series.jpg'
  const alt=photo?jobs[Number(photo)-1].alt:'테크권 직업 체험의 물류센터 직원 민재와 카페 직원 서윤'
  const {width,height}=images.get(image),share=absolute(image)
  return [
    meta('og:type','website'),meta('og:site_name',brand),meta('og:locale','ko_KR'),meta('og:title',title),
    meta('og:description',description),meta('og:url',url),meta('og:image',share),meta('og:image:type','image/jpeg'),
    meta('og:image:width',width),meta('og:image:height',height),meta('og:image:alt',alt),
    meta('twitter:card','summary_large_image'),meta('twitter:title',title),meta('twitter:description',description),
    meta('twitter:image',share),meta('twitter:image:alt',alt),
  ]
}

// 원본과 대조할 때도 헤더의 공유 태그 외에는 한 바이트도 제외하지 않는다.
export function withoutShareTags(html){
  return html.replace(/<!-- jobs:share -->\n(?:<meta (?:property="og:|name="twitter:)[\w:]+" content="[^"<>\n]+">\n)+<!-- \/jobs:share -->\n/,'')
}
function addShareTags(bytes,info,images){
  const html=withoutShareTags(bytes.toString())
  const {path}=info
  const viewport=html.slice(0,1024).match(/<meta name="viewport"[^>]*>\r?\n/i)
  assert(viewport,path+' 뷰포트 확인')
  const pos=viewport.index+viewport[0].length
  const tags=shareTags(info,images)
  const block=['<!-- jobs:share -->',...tags,'<!-- /jobs:share -->',''].join('\n')
  const result=html.slice(0,pos)+block+html.slice(pos)
  assert.equal(withoutShareTags(result),html,path+' 공유 태그 이외 변경')
  return Buffer.from(result)
}

function head(info,images,includeDirectory){
  const {path,title,description,job,photo}=info
  const prefix=back(path)
  const canonical=absolute(webPath(path))
  const image=photo?jobImage(photo):'covers/series.jpg'
  const tags=[
    topStart,'<title>'+e(title)+'</title>',meta('description',description),meta('robots','index,follow,max-image-preview:large'),
    '<link rel="canonical" href="'+canonical+'">',
    '<link rel="icon" href="'+prefix+'favicon.ico" sizes="16x16 32x32 48x48">',
    ...[32,48,96].map(n=>'<link rel="icon" href="'+prefix+'icons/favicon-'+n+'.png" type="image/png" sizes="'+n+'x'+n+'">'),
    '<link rel="icon" href="'+prefix+'favicon.svg" type="image/svg+xml" sizes="any">',
    '<link rel="apple-touch-icon" href="'+prefix+'apple-touch-icon.png" sizes="180x180">',
    '<link rel="manifest" href="'+prefix+'site.webmanifest">',
    ...shareTags(info,images),
    '<script type="application/ld+json">'+linkedData(path,title,description,absolute(image),job)+'</script>'
  ]
  if(includeDirectory)tags.push('<link rel="stylesheet" href="'+prefix+'assets/directory.css">')
  if(job)tags.push('<link rel="preload" as="font" type="font/woff2" href="'+prefix+'assets/PretendardVariable.woff2" crossorigin>',
    '<link rel="stylesheet" href="'+prefix+'assets/job.css">')
  tags.push(topEnd)
  return tags.join('\n')
}
function directory(hasLessons){
  const items=jobs.map(({id,job,title})=>
    '<li><a href="jobs/'+id+'/"><span class="episode-no">'+id+'</span><strong>'+job+
    '</strong><span class="story-name">'+title+'</span><span class="tip" aria-hidden="true">→</span></a></li>').join('\n')
  const lesson=hasLessons?'lessons/':'games/guide.html'
  return menuStart+'<nav id="job-guides" aria-labelledby="job-guides-label"><div class="wrap">'+
    '<div class="guide-heading"><h2 id="job-guides-label">일터별 이야기</h2><a href="'+lesson+'">'+
    (hasLessons?'초·중·고 수업 자료':'직업 노트와 활동지')+' <span class="tip" aria-hidden="true">→</span></a></div>'+
    '<ol>'+items+'</ol></div></nav>'+menuEnd
}
const attribute=(tag,attr)=>tag.match(new RegExp('\\b'+attr+'\\s*=\\s*["\\\']([^"\\\']*)["\\\']','i'))?.[1]?.toLowerCase()
function insertMetadata(html,info,images,hasLessons){
  const {path,title}=info
  const main=path==='index.html'||path==='portal.html'
  const offset=html.indexOf('</head>')
  assert(offset>0,'공개 문서의 head 누락 '+path)
  let start=removeBlock(html.slice(0,offset),topStart,topEnd)
  // 원래 문서의 문자 인코딩·뷰포트와 인쇄용 CSS는 그대로 유지한다.
  start=start.replace(/<title\b[^>]*>[\s\S]*?<\/title>/ig,'').replace(/<(meta|link)\b[^>]*>/ig,(tag,type)=>{
    const key=attribute(tag,'property')||attribute(tag,'name')||''
    if(type.toLowerCase()==='meta'&&/^(?:description|robots|og:.+|twitter:.+)$/.test(key))return ''
    const rel=attribute(tag,'rel')||''
    if(type.toLowerCase()==='link'&&/^(?:canonical|icon|shortcut icon|apple-touch-icon|manifest)$/.test(rel))return ''
    return tag
  })
  start=start.replace(/^[\t ]+$/gm,'')
  const block=head(info,images,main)
  const first=start.search(/<(?:style|script)\b/i)
  if(first<0)start+=block
  else start=start.slice(0,first)+block+start.slice(first)
  let body=removeBlock(html.slice(offset),menuStart,menuEnd)
  if(main){
    assert(body.includes('</main>'))
    if(hasLessons)body=body.replace('<a id="school-link" hidden>','<a id="school-link" href="lessons/">')
    body=body.replace('</main>',()=>directory(hasLessons)+'</main>')
      .replace("document.title='테크권 직업 체험 · 열 가지 일터'",'document.title='+JSON.stringify(title))
  }else if(path==='summer.html'){
    body=body.replace("+'진우의 여름과 100번 주문 · 테크권 직업 체험'",'+'+JSON.stringify(title))
  }
  return start+body
}

function introduction(job,hasLessons){
  const {id,place,volume,title,color,alt,lead,question,reflect,steps}=job
  const previous=jobs[(Number(id)+jobs.length-2)%jobs.length],following=jobs[Number(id)%jobs.length]
  const href=hasLessons?'../../lessons/#ep'+id:Number(id)>6?'../../output/pdf/summer-class.html#p'+(Number(id)-6):'../../games/guide.html'
  const next=(v='→')=>'<span class="next" aria-hidden="true">'+v+'</span>'
  const breaks={'03':'아빠의 마지막','06':'결혼식이','07':'엔딩 크레딧이','09':'무대 뒤의','10':'100번 주문,'}
  const line=breaks[id]
  const heading=line?'<span>'+line+'</span> '+title.slice(line.length+1):title
  const label=Number(id)+'편'
  const linkText=Number(id)===10?'세 역할의 인계':'근무 중에 할 일'
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#142037">
</head>
<body data-act="${color}">
<a href="#work" class="skip">게임 소개로 건너뛰기</a>
<header><div class="page">
  <a class="brand" href="../../" aria-label="테크권 직업 체험 처음으로"><img src="../../favicon.svg" width="42" height="42" alt="">테크권<span>직업 체험</span></a>
  <nav aria-label="주요 메뉴"><a href="../../#job-guides">작품 목록</a><a href="${href}">수업 자료</a></nav>
</div></header>
<main id="work" tabindex="-1">
 <section class="poster" aria-labelledby="name">
  <div class="photo"><img src="../../${jobImage(id)}" alt="${alt}" width="1280" height="720" fetchpriority="high"></div>
  <div class="page"><div class="copy">
   <p class="eyebrow">${label} · ${job.job}<span>${volume}</span></p>
   <h1 id="name">${heading}</h1>
   <p class="lead">${lead}</p>
   <div class="actions">
    <a class="go" href="../../games/${id}.html" aria-label="${job.job} 게임 시작">게임 시작</a>
    <a class="material" href="#shift">하는 일 보기 ${next('↓')}</a>
   </div>
  </div></div>
 </section>
 <section class="activity page" id="shift" aria-labelledby="plan">
  <p class="overline">${place}</p><h2 id="plan">${linkText}</h2>
  <ol class="steps" role="list">
    ${steps.map(([headline,text])=>'<li><h3>'+headline+'</h3><p>'+text+'</p></li>').join('\n    ')}
  </ol>
 </section>
 <section class="question" aria-labelledby="reflect"><div class="page">
  <div><p class="overline">체험을 마친 뒤</p><h2 id="reflect">${question}</h2></div>
  <div class="prompt"><p>${reflect}</p><a class="material" href="${href}">${job.job} 수업 자료 ${next()}</a></div>
 </div></section>
</main>
<footer><nav class="page" aria-label="다른 직업 체험">
 <a href="../${previous.id}/" class="neighbour">${next('←')}<span><small>이전 작품</small>${previous.id} · ${previous.job}</span></a>
 <a class="back" href="../../#job-guides">열 편 모두 보기</a>
 <a href="../${following.id}/" class="neighbour"><span><small>다음 작품</small>${following.id} · ${following.job}</span>${next()}</a>
</nav></footer>
</body></html>
`
}

function installAssets(covers,entries){
  const images=new Map()
  const image=(key,bytes)=>{
    entries.set(key,bytes)
    images.set(key,dimensions(bytes))
  }
  for(const {id} of jobs)image(jobImage(id),readFileSync(join(covers,id+'.jpg')))
  image('covers/series.jpg',source('share.jpg'))
  for(const file of ['favicon.ico','favicon.svg','apple-touch-icon.png'])entries.set(file,source('icons/'+file))
  for(const file of ['favicon-32.png','favicon-48.png','favicon-96.png','icon-192.png','icon-512.png'])entries.set('icons/'+file,source('icons/'+file))
  for(const css of ['job.css','directory.css'])entries.set('assets/'+css,source(css))
  const fonts=[resolve(covers,'../fonts'),resolve(covers,'../../vendor'),resolve(covers,'../vendor')]
    .find(root=>existsSync(join(root,'PretendardVariable.woff2'))&&existsSync(join(root,'PRETENDARD-LICENSE')))
  assert(fonts,'표지 폴더와 인접한 fonts 또는 vendor 폴더에서 Pretendard 글꼴과 라이선스를 확인하세요.')
  entries.set('assets/PretendardVariable.woff2',readFileSync(join(fonts,'PretendardVariable.woff2')))
  entries.set('assets/PRETENDARD-LICENSE.txt',Buffer.from(readFileSync(join(fonts,'PRETENDARD-LICENSE'),'utf8').replace(/[\t ]+$/gm,'')))
  const settings={name:brand,short_name:'직업 체험',lang:'ko-KR',start_url:'./',scope:'./',display:'browser',theme_color:'#142037',background_color:'#fffbf1',
    icons:[192,512].map(n=>({src:'icons/icon-'+n+'.png',type:'image/png',sizes:n+'x'+n}))}
  entries.set('site.webmanifest',Buffer.from(JSON.stringify(settings,null,2)+'\n'))
  return images
}

// 세 번째 인수는 아직 디스크에 쓰지 않은 게임 모음 페이지의 빌드 결과를 받아 쓴다.
export function buildSite(docs,covers,entries=new Map()){
  docs=resolve(docs);covers=resolve(covers)
  const images=installAssets(covers,entries)
  const has=path=>entries.has(path)||existsSync(join(docs,path))
  const lessons=has('lessons/index.html')
  const urls=new Set()
  function install(path,raw,title,description,photo,job){
    entries.set(path,Buffer.from(insertMetadata(raw,{path,title,description,photo,job},images,lessons)))
    urls.add(absolute(webPath(path)))
  }
  for(const [path,[title,description,photo]] of Object.entries(overview)){
    if(!has(path)){
      assert(path!=='index.html','첫 화면 index.html이 필요합니다.')
      continue
    }
    const page=entries.get(path)??readFileSync(join(docs,path))
    install(path,page.toString(),title,description,photo)
  }
  for(const item of jobs){
    assert(has('games/'+item.id+'.html'),'게임 실행본 누락 '+item.id)
    install(byId(item.id),introduction(item,lessons),nameOf(item),item.lead+' '+item.steps[0][1],item.id,item)
  }
  // 1·2편은 단독 사이트의 공유 설정을 유지한다. 실행 주소와 슬라이드는 기존 검색 목록에 중복 등록하지 않는다.
  function shareOnly(info){
    const raw=entries.get(info.path)??readFileSync(join(docs,info.path))
    entries.set(info.path,addShareTags(raw,info,images))
  }
  for(const item of jobs.slice(2)){
    shareOnly({path:'games/'+item.id+'.html',title:nameOf(item),description:item.lead,photo:item.id})
  }
  if(has('lessons/slides.html')){
    shareOnly({path:'lessons/slides.html',title:'초·중·고 진로 수업 슬라이드 | '+brand,
      description:'편의점부터 버거 매장까지 열 곳에서 일하는 사람들을 만나요. 실제 게임 장면을 보며 손님과 동료를 위해 어떤 일을 했는지 이야기해 보세요.'})
  }
  const xml=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...[...urls].map(url=>'  <url><loc>'+e(url)+'</loc></url>'),'</urlset>','']
  entries.set('sitemap.xml',Buffer.from(xml.join('\n')))
  entries.set('robots.txt',Buffer.from('User-agent: *\nAllow: '+new URL(home).pathname+'\n\nSitemap: '+absolute('sitemap.xml')+'\n'))
  return entries
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [docs,covers]=process.argv.slice(2)
  assert(docs&&covers,'node site/build.mjs <docs> <covers> [--check]')
  const check=process.argv.includes('--check')
  const entries=buildSite(docs,covers)
  for(const [name,data] of entries){
    const path=join(docs,name)
    if(check)assert(existsSync(path)&&readFileSync(path).equals(data),name+' 검색 설정을 다시 조립하세요.')
    else{
      mkdirSync(dirname(path),{recursive:true})
      writeFileSync(path+'.part',data)
      renameSync(path+'.part',path)
    }
  }
  console.log((check?'공개 웹 일치':'공개 웹 생성')+' · '+jobs.length+'개 직업 소개 · '+entries.size+'개 문서와 자산')
}
