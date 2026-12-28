// 표시한 체험과 첫 근무 우표는 각각 수첩과 우체통의 독립된 기록이다.
;(()=>{
  const ink='#182b3c',blue='#22436b',leaf='#125e59',brick='#ad4f3e'
  const paper='#fff9e9',muted='#50616a',edge='#cebfa2',gold='#efac4e'
  const jobs=['편의점 알바','배달 라이더','택배 상하차','카페 알바','음식점 홀서빙','웨딩홀·뷔페 연회장 보조',
    '영화관 스태프','테마파크 마스코트','축제 진행 스태프','패스트푸드점 크루']
  const books=[
    {name:'민재의 밤',ink:blue},{name:'한서윤의 하루',ink:leaf},
    {name:'진우의 여름',ink:'#613b9d'},{name:'세 사람의 버거 가게',ink:'#a22b33'}
  ]
  const bookOf=id=>Math.floor((Number(id)-1)/3)
  const width=1600,margin=94
  const pending=new WeakMap()
  const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null

  function font(g,size,weight){
    g.font=weight+' '+size+'px P'
  }
  // 한글, 긴 영어 단어, 연결된 그림문자를 실제 글꼴 너비에 맞춰 나눈다.
  function split(g,source,limit,size,weight){
    font(g,size,weight)
    const lines=[]
    for(const paragraph of String(source).split(/\r\n?|\n/)){
      if(!paragraph){lines.push('');continue}
      const chars=graphemes?Array.from(graphemes.segment(paragraph),p=>p.segment):Array.from(paragraph)
      let start=0
      while(start<chars.length){
        let end=start,space=-1,line=''
        while(end<chars.length){
          const next=line+chars[end],m=g.measureText(next)
          if(Math.max(m.width,m.actualBoundingBoxRight)>limit&&end>start)break
          if(/\s/u.test(chars[end]))space=end+1
          line=next
          end++
        }
        if(end<chars.length&&space-start>(end-start)*.53)end=space
        lines.push(chars.slice(start,end).join(''))
        start=end
      }
    }
    return {lines,size,weight,step:Math.ceil(size*1.42)}
  }
  function text(g,str,x,y,size,weight,color,align='left'){
    font(g,size,weight)
    g.fillStyle=color
    g.textAlign=align
    g.fillText(str,x,y)
  }
  function lines(g,block,x,y,color){
    for(const line of block.lines){
      text(g,line,x,y+block.size,block.size,block.weight,color)
      y+=block.step
    }
  }
  function rect(g,x,y,w,h,color,r=0){
    g.fillStyle=color
    if(!r){g.fillRect(x,y,w,h);return}
    g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  function stroke(g,points,color,thickness){
    g.strokeStyle=color
    g.lineWidth=thickness
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    g.stroke()
  }
  function rule(g,y,dotted=false){
    g.setLineDash(dotted?[6,11]:[])
    stroke(g,[[margin,y],[width-margin,y]],edge,dotted?2:3)
    g.setLineDash([])
  }
  function stationery(g,h,base){
    rect(g,0,0,width,h,paper)
    g.save()
    g.beginPath();g.rect(0,0,width,h);g.rect(20,20,width-40,h-40);g.clip('evenodd')
    for(let x=-h-160,i=0;x<width+130;x+=108,i++){
      g.fillStyle=i%2?brick:base
      g.beginPath();g.moveTo(x,0);g.lineTo(x+66,0);g.lineTo(x+h+66,h);g.lineTo(x+h,h);g.closePath();g.fill()
    }
    g.restore()
    let seed=471
    const random=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
    g.fillStyle='#84461d11'
    for(let i=0;i<h*15;i++)g.fillRect(random()*width,random()*h,random()*3,random()*3)
  }
  function heading(g,volume,base,top){
    const date=new Date()
    const stamp=[date.getFullYear(),date.getMonth()+1,date.getDate()].map(v=>String(v).padStart(2,'0')).join('. ')
    text(g,'테크권 직업 체험',margin,top-139,31,840,brick)
    stroke(g,[[margin+228,top-163],[margin+228,top-136]],edge,3)
    let size=31
    font(g,size,740)
    while(size>22&&g.measureText(volume).width>824)font(g,--size,740)
    text(g,volume,margin+255,top-139,size,740,base)
    text(g,'오늘의 직업 체험 카드',margin-3,top-40,82,925,ink)
    // 우편 소인의 가로 물결과 날짜 도장
    const cx=width-margin-154,cy=top-105
    g.save();g.translate(cx,cy);g.rotate(-.055)
    g.strokeStyle=base;g.lineWidth=3
    for(const r of [78,68]){g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke()}
    g.lineWidth=5
    for(let j=0;j<3;j++){
      const y=34+j*14
      g.beginPath();g.moveTo(-245,y);g.bezierCurveTo(-193,y-44,-139,y+37,-80,y-3);g.stroke()
    }
    rect(g,-146,-26,292,52,paper)
    for(const y of [-27,27])stroke(g,[[-138,y],[138,y]],base,3)
    text(g,stamp,0,14,36,850,base,'center')
    g.fillStyle=gold;g.beginPath();g.arc(0,-39,17,Math.PI,2*Math.PI);g.fill()
    stroke(g,[[-24,-39],[24,-39]],base,3)
    stroke(g,[[-25,42],[25,42]],base,3)
    stroke(g,[[-14,51],[14,51]],base,3)
    g.restore()
    rule(g,top)
  }
  function layout(g,row,n){
    const art=n===1?402:n===2?309:n===3?262:226
    const x=margin+art+(n===1?70:55)
    const limit=width-margin-x
    const title=split(g,row.title,limit-8,n===1?63:n===2?55:49,890)
    const question=split(g,row.question,limit-8,n===1?42:35,630)
    const note=String(row.line??'')
    const hasNote=!!note.trim()
    const answer=split(g,hasNote?note:'아직 적지 않았어요',limit-12,n===1?43:38,hasNote?720:520)
    const titleTop=44
    const qTop=titleTop+title.step*title.lines.length+1
    const noteTop=qTop+question.step*question.lines.length+14
    const answerTop=noteTop+39
    const content=answerTop+answer.step*answer.lines.length+8
    const pad=n===1?46:n===2?40:n===3?35:28
    const height=Math.max(art+53,content)+pad*2
    return {row,art,x,title,question,answer,hasNote,titleTop,qTop,noteTop,answerTop,content,height}
  }
  function illustration(g,s,y){
    const {art,row}=s
    const cx=margin+art*.5,cy=y+(s.height-53)*.5
    g.save();g.translate(cx,cy);g.rotate((Number(row.id)%2?-.055:.038))
    if(row.earned){
      g.shadowBlur=9;g.shadowColor='#6634113c';g.shadowOffsetY=6
    }else g.globalAlpha=.43
    if(row.stamp?.naturalWidth)g.drawImage(row.stamp,-art/2,-art/2,art,art)
    else{
      rect(g,-art/2,-art/2,art,art,'#f3e3ca',12)
      text(g,String(row.id),0,art*.15,art*.42,850,ink,'center')
    }
    g.restore()
    text(g,row.earned?'첫 근무 우표':'우표 받기 전',cx,cy+art*.5+35,28,780,row.earned?brick:muted,'center')
  }
  function drawEntry(g,s,y){
    const {row,x,question,answer,title,hasNote}=s
    const id=String(row.id).padStart(2,'0'),accent=books[bookOf(id)].ink
    illustration(g,s,y)
    const start=y+(s.height-s.content)/2
    rect(g,x,start,61,39,accent,7)
    text(g,id,x+30.5,start+30,28,890,paper,'center')
    text(g,jobs[Number(id)-1],x+78,start+30,29,800,accent)
    const check=width-margin-158
    g.strokeStyle=row.tried?accent:'#b7ad94';g.lineWidth=3.2
    g.beginPath();g.roundRect(check,start+4,30,30,7);g.stroke()
    if(row.tried)stroke(g,[[check+6,start+17],[check+14,start+25],[check+28,start+8]],accent,5)
    text(g,row.tried?'해 봤어요':'표시 안 함',width-margin,start+30,29,760,row.tried?accent:muted,'right')
    lines(g,title,x,start+s.titleTop,ink)
    lines(g,question,x,start+s.qTop,muted)
    const ny=start+s.noteTop
    // 연필 모양과 줄을 인쇄해, 수첩의 질문과 학생이 직접 남긴 말을 구분한다.
    stroke(g,[[x+2,ny+27],[x+20,ny+9]],brick,8)
    stroke(g,[[x+24,ny+5],[x+25,ny+4]],brick,7)
    text(g,'내 감상',x+40,ny+28,27,830,brick)
    stroke(g,[[x+133,ny+18],[width-margin,ny+18]],edge,1.8)
    lines(g,answer,x,start+s.answerTop,hasNote?accent:muted)
  }
  function totals(g,items,y,base){
    rule(g,y)
    const data=[['해 본 게임',items.filter(s=>s.row.tried).length+'편'],
      ['첫 근무 우표',items.filter(s=>s.row.earned).length+'장'],
      ['한 줄 감상',items.filter(s=>s.hasNote).length+'개']]
    const step=(width-margin*2)/data.length
    data.forEach(([label,value],i)=>{
      const cx=margin+step*(i+.5)
      if(i)stroke(g,[[cx-step*.5,y+38],[cx-step*.5,y+80]],edge,2)
      text(g,label,cx+28,y+71,31,700,muted,'right')
      text(g,value,cx+55,y+73,40,875,base)
    })
  }

  async function renderLessonCard(canvas,rows){
    const request={}
    pending.set(canvas,request)
    const input=rows.map(r=>({...r}))
    const fonts=canvas.ownerDocument.fonts
    await Promise.all([
      fonts.load('700 38px P','한글'),fonts.load('900 82px P','체험'),
      ...input.map(r=>r.stamp?.decode?.().catch(()=>{}))
    ])
    if(pending.get(canvas)!==request)return
    const g=canvas.getContext('2d')
    g.textAlign='left'
    request.items=input.map(row=>layout(g,row,input.length))
    return drawSheet(canvas,request.items)
  }
  const top=241,foot=137
  const sheetHeight=items=>top+items.reduce((h,s)=>h+s.height,0)+foot
  function drawSheet(canvas,items,folio=''){
    const g=canvas.getContext('2d')
    const groups=[...new Set(items.map(s=>bookOf(s.row.id)))].sort((a,b)=>a-b)
    // 기존 1·2권 합본은 이름만 표기하던 카드 양식을 유지한다.
    const numbered=!!folio||groups.length===1||groups.some(i=>i>=2)
    const volume=groups.map(i=>(numbered?(i+1)+'권  ':'')+books[i].name).join('  ·  ')
    const base=books[groups[0]]?.ink||blue
    canvas.width=width
    canvas.height=sheetHeight(items)
    g.lineJoin=g.lineCap='round'
    stationery(g,canvas.height,base)
    heading(g,volume+folio,base,top)
    let y=top
    for(const entry of items){
      if(y!==top)rule(g,y,true)
      drawEntry(g,entry,y)
      y+=entry.height
    }
    totals(g,items,y,base)
    return canvas
  }
  // A4 세로 255mm 안에서 질문 글자가 9pt 안팎보다 작아지지 않게 나눈다.
  function splitSheets(items){
    const limit=2700
    if(items.length<2||sheetHeight(items)<=limit)return [items]
    let cut=Math.ceil(items.length/2),gap=Infinity
    // 권이 바뀌는 곳 중 두 쪽의 길이가 가장 비슷한 지점을 고른다.
    for(let i=1;i<items.length;i++){
      if(bookOf(items[i-1].row.id)===bookOf(items[i].row.id))continue
      const a=sheetHeight(items.slice(0,i)),b=sheetHeight(items.slice(i))
      if(a<=limit&&b<=limit&&Math.abs(a-b)<=gap){
        cut=i
        gap=Math.abs(a-b)
      }
    }
    return [...splitSheets(items.slice(0,cut)),...splitSheets(items.slice(cut))]
  }
  function printLessonCards(paper,picture){
    if(picture.hidden)return paper.replaceChildren()
    const items=pending.get(picture)?.items
    const sheets=items?splitSheets(items):[[]]
    paper.replaceChildren(...sheets.map((part,index)=>{
      const page=paper.ownerDocument.createElement('canvas')
      if(sheets.length>1)return drawSheet(page,part,'     ·     '+(index+1)+' / '+sheets.length+'쪽')
      page.width=picture.width
      page.height=picture.height
      page.getContext('2d').drawImage(picture,0,0)
      return page
    }))
  }
  Object.assign(window,{renderLessonCard,printLessonCards})
})()
