// 이야기 속 일터에서 챙겨 나온 기념품. 한 번만 캡처하고 원본과 같은 16:9로 인화한다.
// 저장되는 글은 게임 속 대사와 정산 기록만으로 정한다.
const W=1440,H=1800,pi=Math.PI
const frames={
  7:{
    shot:'reply',at:.58,from:'은재 선배',
    line:['F열 8번, 기억나요?','그 한 줄 덕분에 차 키를 돌려드렸어요.'],
    tip:['같은 자리도 회차마다 주인이 달라요.','물건을 찾은 회차와 좌석을 함께 적어요.']
  },
  8:{
    shot:'second',at:.68,from:'교대를 이어받은 다온',
    line:['벤치에서 웃는 거 봤어.','탈 안에서 나도 웃고 있었어.'],
    tip:['다음 대기표와 남은 팀 수를 확인해요.','줄은 제가 맡을게요. 편히 쉬고 와요.']
  },
  9:{
    shot:'ensemble',at:.61,from:'축제가 끝난 밤, 마트에서 민재가',
    line:['너 오늘도 저 무대에 있었잖아.'],
    tip:['새 시간표를 대기실과 안내대에 전해요.','두 곳의 답을 들어야 인계가 끝나요.']
  },
  minjae:{
    shot:'present',at:.53,from:'카운터의 진우',name:'민재',role:'포장과 전달',
    line:['네가 짐을 받아 주니, 그제야','저분도 두 손으로 버거를 드시네.'],
    tip:['배달 B-100과 매장 100번을 구분해요.','남은 한 개는 건넨 뒤에 완료로 표시해요.']
  },
  seoyun:{
    shot:'memory',at:.55,from:'포장대의 민재',name:'서윤',role:'주방과 조립',
    line:['네가 그린 작은 동그라미 덕분에','누구에게 건넬지 바로 알았어.'],
    tip:['늦게 오실 한 분은 피클을 빼 달래요.','수령 시각과 바꾼 재료를 함께 적어요.']
  },
  jinwoo:{
    shot:'gather',at:.88,from:'주방의 서윤',name:'진우',role:'카운터와 홀',
    line:['몇 시에 올지 네가 물어봐 줘서','마지막 버거도 따뜻하게 나갔어.'],
    tip:['결제는 한 번, 수령은 두 번이에요.','주방과 포장대 양쪽에 남은 수량을 알려요.']
  },
  extra:{
    shot:'snapshot',at:.92,from:'민재와 서윤, 진우가 함께',name:'세 사람',role:'특별 근무',
    line:['누가 챙겨 줬냐고요?','우리 셋이서요!'],
    tip:['한 사람의 부탁이 세 사람 손을 거쳤어요.','마지막 손님이 받으셨는지 함께 확인해요.']
  }
}
const n=value=>Number.isSafeInteger(value)&&value>=0?value:0
function totals(p,role,all){
  const paths=all?['minjae','seoyun','jinwoo']:[role]
  const marks=paths.flatMap(id=>p.route?.[id]?.marks||[])
  const count=marks.length,stars=marks.reduce((a,m)=>a+n(m.stars),0)
  const best=marks.reduce((a,m)=>Math.max(a,n(m.best)),0)
  const partial=marks.some(m=>m.recovered||!m.stars)
  const total=(all?'총 근무 ':'근무 ')+count+'회'
  const earned=partial?'확인된 별 '+stars+'개':'별 '+stars+' / '+count*3
  const chain=best?best+'회 연속 성공':'인계 완료'
  return [total,earned,chain]
}

/** @param {number | number[]} [r] */
function rect(g,color,x,y,w,h,r=0){
  g.fillStyle=color
  if(!r){g.fillRect(x,y,w,h);return}
  g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function rim(g,color,x,y,w,h,r,width){
  g.lineWidth=width;g.strokeStyle=color
  g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()
}
function line(g,color,width,x,y,ex,ey,dash=[]){
  g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey)
  g.setLineDash(dash);g.lineWidth=width;g.strokeStyle=color;g.stroke();g.setLineDash([])
}
function circle(g,color,x,y,r){
  g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=color;g.fill()
}
function path(g,color,points){
  g.beginPath();g.moveTo(...points[0])
  for(let i=1;i<points.length;i++)g.lineTo(...points[i])
  g.closePath();g.fillStyle=color;g.fill()
}
function clipped(g,x,y,w,h,r,draw){
  g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();draw();g.restore()
}
function photo(g,img,x,y,w,r=0){
  const h=w*9/16
  clipped(g,x,y,w,h,r,()=>g.drawImage(img,x,y,w,h))
}
function shadow(g,draw,opacity=.24,blur=25,dy=12){
  g.save();g.shadowColor='rgba(28,18,35,'+opacity+')';g.shadowBlur=blur;g.shadowOffsetY=dy
  draw();g.restore()
}
function rotate(g,x,y,angle,draw){
  g.save();g.translate(x,y);g.rotate(angle);draw();g.restore()
}
function text(g,s,x,y,sz,color,bold=700,align='left',limit=W-100,tracking=-.025){
  const set=k=>{
    g.font=bold+' '+k+'px P, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
    g.letterSpacing=(k*tracking)+'px'
  }
  set(sz)
  const width=g.measureText(s).width
  if(width>limit)set(Math.floor(sz*limit/width))
  g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)
}
function star(g,x,y,r,c){
  path(g,c,Array.from({length:8},(_,i)=>{
    const a=i*pi/4,len=i%2?.296*r:r
    return [x+Math.sin(a)*len,y-Math.cos(a)*len]
  }))
}
function badge(g,x,y,r,color,inside,label){
  rotate(g,x,y,-.16,()=>{
    circle(g,color,0,0,r)
    circle(g,inside,0,0,r-4)
    circle(g,color,0,0,r-11)
    circle(g,inside,0,0,r-13)
    star(g,0,-r*.57,r*.137,color);star(g,0,r*.57,r*.137,color)
    text(g,label,0,2,r*.50,color,860,'center',r*1.46)
  })
}
function bars(g,x,y,w,h,color){
  // 장식용 패턴은 모든 인화물에 똑같다. 식별 정보나 스캔 가능한 코드를 넣지 않는다.
  const pattern=[4,3,1,2,4,2,6,2,2,3,1,2,3,1,1,4,3,1,4,3,2,4,7,2,1,2,1,3,2,1]
  const width=w/(2*pattern.reduce((n,v)=>n+v,0))
  let start=x
  for(let i=0;i<pattern.length*2;i++){
    const d=width*pattern[i%pattern.length]
    if(i%2===0)rect(g,color,Math.round(start),y,Math.ceil(d),h)
    start+=d
  }
}
function dots(g,c,x,y,w,h,step=16){
  g.fillStyle=c;g.beginPath()
  for(let j=0;j<h/step;j++)for(let i=0;i<w/step;i++){
    const a=x+step*(i+(j%2)*.5),b=y+j*step
    g.moveTo(a+2,b);g.arc(a,b,2.35,0,2*pi)
  }
  g.fill()
}
let stock
function paper(g){
  // 섬유 결이 보이는 작은 종이를 한 번만 그린다. 사진과 글자에는 무늬를 입히지 않는다.
  if(!stock){
    stock=document.createElement('canvas')
    stock.width=251;stock.height=263
    const fibers=stock.getContext('2d')
    let seed=641
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    for(const color of ['rgba(255,247,219,.09)','rgba(38,23,42,.044)']){
      fibers.fillStyle=color
      for(let k=0;k<468;k++)fibers.fillRect(rand()*251,rand()*263,1+rand()*2.2,1.37)
    }
  }
  g.fillStyle=g.createPattern(stock,'repeat');g.fillRect(0,0,W,H)
}
function record(g,labels,x,y,w,c,size=35){
  for(const [i,label] of labels.entries()){
    if(i)circle(g,c,x+w*i/3,y,3.2)
    text(g,label,x+w*(i+.5)/3,y,size,c,720,'center',w/3-14)
  }
}

function cinema(g,img,ep,card,r){
  const ink='#211d37',night='#1c1b32',cream='#fff2d2',peach='#ffc08a',gold='#e1a96d'
  rect(g,night,0,0,W,H)
  const glow=g.createRadialGradient(720,218,50,720,460,1190)
  glow.addColorStop(0,'#56334e');glow.addColorStop(.67,'#302238');glow.addColorStop(1,night)
  rect(g,glow,42,44,1356,1312,40)
  rect(g,cream,42,1292,1356,464,[0,0,40,40])
  paper(g)
  rim(g,gold,42,44,1356,1712,40,4)
  rim(g,gold,56,58,1328,1684,28,1.5)
  for(const side of [-1,1]){
    const x=720+side*592
    for(let k=0;k<7;k++)star(g,x-side*(k%4)*39,108+Math.floor(k/4)*47,7+(k%3)*5,k%2?peach:cream)
  }
  // 초승달 로고와 빛나는 극장 간판
  g.save();g.beginPath();g.arc(367,132,30,0,2*pi);g.arc(382,123,27,0,2*pi)
  g.clip('evenodd');circle(g,peach,367,132,30);g.restore()
  star(g,381,123,10,cream)
  text(g,ep.location+'     ·     스태프 기념 입장권',751,132,43,peach,740,'center',681,.04)
  text(g,ep.title,720,248,108,cream,880,'center',1188,-.052)
  const x=120,y=354,w=1200,h=w*9/16
  rect(g,'#110f20',62,y-24,1316,h+48)
  for(let i=0;i<17;i++){
    for(const pos of [75,1337])rect(g,'#e8bf93',pos,y+6+40*i,28,23,4)
  }
  photo(g,img,x,y,w)
  line(g,gold,2,61,y-24,1379,y-24)
  line(g,gold,2,61,y+h+24,1379,y+h+24)
  text(g,'“'+card.line[0],720,1114,57,cream,730,'center',1220)
  text(g,card.line[1]+'”',720,1183,57,cream,730,'center',1220)
  text(g,'—  '+card.from,720,1248,35,peach,660,'center')
  line(g,'#d4a07b',4,80,1293,1360,1293,[15,13])
  for(const pos of [38,1402])circle(g,night,pos,1294,37)
  text(g,'좌석',253,1378,32,'#905231',770,'center',210,.19)
  text(g,'F열 8번',253,1461,74,ink,900,'center',283)
  bars(g,128,1527,250,45,ink)
  line(g,'#bd9066',3,439,1336,439,1577,[8,10])
  text(g,'다음 조에게',493,1378,36,'#894520',820)
  text(g,card.tip[0],493,1456,48,ink,690,'left',810)
  text(g,card.tip[1],493,1520,48,ink,690,'left',810)
  line(g,'#9c6e4a',2,105,1616,1335,1616)
  text(g,'테크권 직업 체험   /   07',107,1680,35,ink,810)
  record(g,r,604,1678,744,ink,35)
}

function drumSticker(g,x,y){
  rotate(g,x,y,.135,()=>{
    const ink='#173e41',coral='#e65c32',cream='#fff0bb',yellow='#ffc941'
    shadow(g,()=>{
      rect(g,'#fffdf2',-109,-117,218,210,57)
      for(const s of [-1,1]){
        circle(g,'#fffdf2',s*109,-15,39)
        rect(g,'#fffdf2',s*54-43,56,86,65,33)
      }
      circle(g,'#fffdf2',0,-91,43)
    },.2,12,7)
    for(const s of [-1,1]){
      line(g,ink,16,s*70,38,s*106,-5)
      circle(g,ink,s*108,-13,28)
      circle(g,yellow,s*108,-13,22)
      rect(g,ink,s*51-31,64,62,42,19)
      line(g,yellow,6,s*52-13,91,s*52+13,91)
    }
    rect(g,ink,-89,-67,178,151,32)
    rect(g,coral,-82,-55,164,130,23)
    rect(g,cream,-82,-63,164,97,29)
    for(const s of [-1,1]){
      circle(g,ink,33*s,-16,7.7)
      circle(g,'#ffad69',49*s,4,10)
    }
    g.strokeStyle=ink;g.lineWidth=5;g.beginPath();g.arc(0,-5,14,.18*pi,.82*pi);g.stroke()
    for(let j=-2;j<2;j++){
      line(g,cream,5,j*37,49,j*37+18,64)
      line(g,cream,5,j*37+18,64,(j+1)*37,49)
    }
    circle(g,ink,0,-93,30);circle(g,yellow,0,-93,24)
    rect(g,ink,-94,-88,188,33,16)
    rect(g,'#45b9a4',-88,-83,176,19,10)
  })
}

function park(g,img,ep,card,r){
  const ink='#0d4547',teal='#00675c',orange='#ac4522',paperColor='#fff9df'
  rect(g,'#aee3cf',0,0,W,H)
  for(let i=-30;i<27;i++)line(g,'#c0efdb',37,75*i,0,75*i+820,H)
  rect(g,teal,0,0,W,168)
  for(let i=0;i<15;i++)circle(g,teal,48+96*i,166,48)
  paper(g)
  text(g,'테크권 직업 체험   /   08',86,94,39,'#fff7d2',780)
  text(g,ep.location+'   ·   기념사진',1354,94,38,'#fff7d2',730,'right')
  for(const x of [641,713,785])star(g,x,94,x===713?23:13,'#ffd977')
  text(g,ep.title,720,338,108,ink,865,'center',1184,-.047)
  for(const s of [-1,1]){
    star(g,720+s*556,314,33,teal)
    star(g,720+s*593,367,15,orange)
  }
  rotate(g,715,904,-.032,()=>{
    shadow(g,()=>rect(g,'#fefbeb',-645,-457,1290,945,5),.19,27,15)
    photo(g,img,-609,-417,1218)
    rect(g,'#dda84a40',-585,279,1170,3)
    rotate(g,-433,-451,-.178,()=>{
      rect(g,'#fed15be6',-137,-32,274,64)
      for(let i=0;i<11;i++)line(g,'#fff7c873',6,-125+i*24,-30,-97+i*24,30)
    })
    rotate(g,481,-435,.27,()=>{
      rect(g,'#fb9771d9',-119,-31,238,62)
      for(let i=-5;i<=5;i++)circle(g,'#fffceb92',i*20,0,5.7)
    })
    text(g,'“'+card.line[0],-559,332,57,ink,760,'left',926)
    text(g,card.line[1]+'”',-559,402,57,ink,760,'left',942)
    text(g,card.from,402,423,31,orange,710,'center',322)
    drumSticker(g,438,259)
  })
  shadow(g,()=>rect(g,paperColor,104,1448,1232,287,10),.105,14,8)
  line(g,'#dba181',3,180,1448,180,1735)
  for(const y of [1507,1591,1669])circle(g,'#b6e6d5',143,y,12)
  for(const y of [1547,1623,1699])line(g,'#c5d9c6',2,183,y,1336,y)
  text(g,'다음 조에게',225,1509,37,orange,820)
  record(g,r,551,1508,744,ink,34)
  text(g,card.tip[0],226,1589,45,ink,665,'left',1048)
  text(g,card.tip[1],226,1665,45,ink,665,'left',1048)
}

function festival(g,img,ep,card,r){
  const ink='#241737',white='#fff9f1',lime='#dfff84',pink='#ffae95'
  const sky=g.createLinearGradient(0,0,W,H)
  sky.addColorStop(0,'#170f30');sky.addColorStop(.51,'#392256');sky.addColorStop(1,'#180f31')
  rect(g,sky,0,0,W,H)
  for(const side of [-1,1]){
    const x=720+side*652
    for(let i=0;i<8;i++)line(g,'#533477',3,x+side*(i*13),0,x-side*(i*13),H)
  }
  shadow(g,()=>rect(g,'#7050aa',93,102,1254,1638,74),.48,37,21)
  const body=g.createLinearGradient(0,100,1000,1681)
  body.addColorStop(0,'#7652b2');body.addColorStop(.45,'#52318c');body.addColorStop(1,'#281941')
  rect(g,body,103,112,1234,1618,65)
  clipped(g,103,112,1234,1618,65,()=>{
    path(g,'#8257ac',[[103,149],[659,548],[103,395]])
    path(g,'#9160ba',[[1293,109],[967,519],[1331,284]])
    dots(g,'#ba8ee3a1',111,120,384,228,15)
    dots(g,'#d5a4ffa1',1062,118,277,219,15)
    for(let i=0;i<55;i++){
      const h=20+Math.abs(72*Math.sin(i*.742)+38*Math.cos(i*1.73))
      rect(g,'#7f59a9b3',111+i*23,1700-h,10,h)
    }
    rect(g,lime,103,1559,1234,171)
  })
  paper(g)
  rim(g,'#e2c2fc70',101,110,1238,1622,67,4)
  // 무대 출입증 목걸이와 고정 고리
  rect(g,'#190f2d',539,173,362,56,28)
  rim(g,'#af8de6',539,173,362,56,28,4)
  for(const side of [-1,1]){
    const a=720+side*69
    path(g,'#9aca52',[[a-53,207],[a+53,207],[a+53+71*side,-5],[a-53+71*side,-5]])
    line(g,lime,89,a,202,a+68*side,0)
    line(g,'#477151',3,a,202,a+68*side,0,[6,13])
    circle(g,ink,a,173,17)
    circle(g,'#daddb2',a,173,11)
    circle(g,'#839573',a,173,6)
  }
  text(g,ep.location+'    /    진행팀',182,293,41,lime,785,'left',823,.022)
  text(g,ep.title,178,403,92,white,890,'left',904,-.053)
  text(g,'09',1253,350,160,lime,900,'right',264,-.056)
  rect(g,'#150f2c',148,499,1144,652,12)
  photo(g,img,156,507,1128,6)
  for(const [x,c] of [[203,pink],[249,lime],[295,white]])star(g,x,1197,14,c)
  text(g,card.from,359,1198,34,'#eddcff',640,'left',811)
  text(g,'“'+card.line[0]+'”',718,1296,64,white,800,'center',1112,-.038)
  line(g,'#b291d0',2,174,1366,1266,1366,[9,12])
  text(g,'다음 조에게',180,1438,39,lime,815)
  text(g,card.tip[0],463,1427,41,white,660,'left',798)
  text(g,card.tip[1],463,1487,41,white,660,'left',798)
  text(g,'테크권 직업 체험',180,1642,42,ink,860,'left',340)
  record(g,r,532,1641,737,ink,35)
}

function bun(g,x,y,c){
  g.beginPath();g.ellipse(x,y-10,57,37,0,pi,2*pi);g.fillStyle=c;g.fill()
  rect(g,c,x-57,y-10,114,7,4)
  for(const [u,v] of [[-27,-24],[3,-33],[28,-21]])circle(g,'#fff1ce',x+u,y+v,3.3)
  for(let k=-2;k<=2;k++)line(g,c,9,x+k*22-11,y+14+(k%2?4:0),x+k*22+11,y+14+(k%2?0:4))
  rect(g,c,x-55,y+30,110,19,[5,5,18,18])
  for(let i=-1;i<=1;i++)line(g,c,6,x+21*i,y-65,x+29*i,y-79)
}

function diner(g,img,ep,card,r,all){
  const paperColor='#fff9ea',ink='#362124',red='#b32e2e',teal='#08645d'
  const theme=all?teal:red,other=all?red:teal
  rect(g,all?'#429188':'#d65d45',0,0,W,H)
  for(let i=0;i<16;i++){
    rect(g,'#ffebc24a',0,i*136,W,68)
    rect(g,'#ffebc249',i*136,0,68,H)
  }
  // 영수증 프린터의 톱니 모양 절취선
  const edge=[]
  for(let k=0;k<=64;k++)edge.push([80+k*20,k%2?62:43])
  for(let k=64;k>=0;k--)edge.push([80+k*20,k%2?1738:1757])
  shadow(g,()=>path(g,paperColor,edge),.34,22,16)
  paper(g)
  bun(g,201,187,theme)
  text(g,ep.location,301,153,52,theme,870,'left',375,-.035)
  text(g,all?'후일담 기념 영수증':'마감 기념 영수증',303,215,35,ink,690,'left',430)
  text(g,'테크권 직업 체험   /   10',1292,151,35,ink,800,'right',502)
  text(g,card.role+'   ·   '+card.name,1292,212,35,other,780,'right',538)
  line(g,ink,3,144,267,1296,267,[15,10])
  text(g,ep.title,720,344,89,theme,880,'center',1160,-.052)
  text(g,'19:00   11세트',145,425,35,ink,740)
  text(g,'19:20   1세트',722,425,35,ink,740,'center')
  text(g,'합계   12세트',1295,425,35,ink,740,'right')
  for(const x of [414,878])line(g,'#997d70',3,x,425,x+166,425,[1,13])
  photo(g,img,144,475,1152)
  text(g,'“'+card.line[0],720,1184,55,ink,795,'center',1093)
  text(g,card.line[1]+'”',720,1250,55,ink,795,'center',1093)
  text(g,'—  '+card.from,720,1315,34,theme,740,'center',995)
  line(g,ink,3,144,1360,1296,1360,[16,11])
  text(g,'다음 조에게',146,1417,36,other,845)
  text(g,card.tip[0],146,1481,43,ink,663,'left',892)
  text(g,card.tip[1],146,1540,43,ink,663,'left',892)
  badge(g,1177,1481,91,theme,paperColor,all?'함께':'인계 완료')
  line(g,ink,3,144,1605,1296,1605)
  bars(g,144,1640,221,55,ink)
  record(g,r,424,1668,869,ink,37)
}

// 기념품에는 실제로 해당 엔딩에서 본 한 컷과 이야기 근무에서 얻은 성과를 담는다.
export function souvenir(game,p,role,shot,mode='ending'){
  const ep=game.episode,all=ep.id===10&&mode==='extra'
  const card=frames[all?'extra':ep.id===10?role:ep.id]
  const film=game.film({mode,role,prize:p.route[role].prize,shift:ep.shifts.length-1})
  const cut=film.find(c=>c.shot===card.shot)
  if(!cut)throw Error('기념 장면을 찾지 못했어요.')
  const img=shot(cut.shot,card.at)
  const result=document.createElement('canvas')
  result.width=W;result.height=H
  const labels=totals(p,role,all)
  result.setAttribute('role','img')
  result.setAttribute('aria-label',ep.title+' 기념품')
  result.setAttribute('aria-description',[
    ep.location,card.role||ep.job,card.from,'“'+card.line.join(' ')+'”',
    '다음 조에게 남기는 말',...card.tip,...labels
  ].join(' '))
  const g=result.getContext('2d',{alpha:false})
  g.imageSmoothingQuality='high';g.lineJoin='round';g.lineCap='round'
  const draw=ep.id===7?cinema:ep.id===8?park:ep.id===9?festival:diner
  draw(g,img,ep,card,labels,all)
  return result
}
