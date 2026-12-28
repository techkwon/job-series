// 실제 인물의 증언과 구분한, 게임 속 이웃 여섯 명의 편지.
;(()=>{
  /** @type {Array<[string,string,string,string[]]>} */
  const notes=[
    null,
    ['한 칸을 채워 준 손','학교 앞 편의점 단골','이야기에서 첫날 손님을 응대하고 마감하세요. 매장 연습과는 기록이 따로예요.',
      ['민재 형, 어제 마지막 우유 제가 샀잖아요.','오늘도 꼭 같은 자리에 딸기우유가 있었어요.','냉장고 저쪽 문에서 형이 채우는 걸 봤거든요.','내일은 제가 먼저 인사할게요.']],
    ['현관 앞에서','저녁을 기다리던 이웃','이야기에서 첫 주문을 받아 음식점과 목적지에 들른 뒤 배달 정산을 마치세요.',
      ['민재 씨, 어제 저녁 참 잘 먹었어요.','문을 열어도 봉투가 걸리지 않게','옆으로 비켜 놓아 주셨더라고요.','식탁에 앉아서야 그 마음을 알았습니다.']],
    ['상자 안에 담긴 것','아빠 성호','별빛 물류센터에서 첫날 하차부터 상차까지 마치고 정산을 확인하세요.',
      ['민재야, 어제 네가 옆에 와서 그랬지.','“아빠, 이건 같이 들어요.”','그 말을 집에 오는 길에 몇 번이나 떠올렸어.','내가 먼저 듣고 싶었던 말이었나 봐.']],
    ['첫차가 출발하기 전에','첫차를 모는 기사','카페 이야기의 첫 근무에서 준비와 주문, 전달, 마감까지 마쳐 보세요.',
      ['서윤 씨가 첫 잔을 건네는 그 시각이면','다들 아직 잠들어 있을 줄 알았어요.','첫차보다 먼저 불이 켜진 가게가 있다는 게','아침마다 그렇게 반가울 수가 없네요.']],
    ['가방을 찾으러 온 오후','국숫집에 다녀간 손님','국숫집 이야기 1장에서 가방을 인계하고 손님에게 한 상을 내어 드린 뒤 정산하세요.',
      ['서윤 씨, 식탁 번호를 적어 두셨다면서요.','두고 간 가방에 아이가 그려 준','생일 카드가 들어 있었어요.','잃어버리지 않게 맡아 주셔서 고마워요.']],
    ['식장 문이 열리고','같이 홀을 차린 선영','연회장 이야기 1장에서 홀 안내판, 테이블보, 잔과 식기, 의자를 정리하고 근무를 마치세요.',
      ['서윤 씨, 아까 우리가 처음 차린 원탁에','어린 손님이 앉아 물을 따랐어요.','작은 소매가 컵을 스치지 않고 지나가더군요.','딱 한 번 더 자리를 맞춘 보람이 있었죠?']]
  ]
  const get=id=>document.getElementById(id)
  const dialog=/** @type {HTMLDialogElement} */(get('letter'))
  if(!dialog)return
  const canvas=/** @type {HTMLCanvasElement} */(get('letter-art'))
  const g=canvas.getContext('2d')
  let current,version=0
  function text(str,x,y,size,weight=700,ink='#1a3b45',width=1600,align='left'){
    g.font=weight+' '+size+'px P, sans-serif'
    g.textAlign=align==='center'?'center':align==='right'?'right':'left';g.fillStyle=ink;g.fillText(str,x,y,width)
  }
  function draw(i,title,img){
    const [heading,sender,,lines]=notes[i]
    const w=canvas.width,h=canvas.height
    g.fillStyle='#fff8e7';g.fillRect(0,0,w,h)
    const leaf=i<=3?'#2b506d':'#12594e',red='#b45445'
    g.save()
    g.beginPath();g.rect(0,0,w,h);g.rect(21,21,w-42,h-42);g.clip('evenodd')
    for(let j=-10;j<22;j++){
      g.fillStyle=j%2?red:leaf
      g.beginPath()
      const x=j*112
      g.moveTo(x,0);g.lineTo(x+72,0);g.lineTo(x+72+h,h);g.lineTo(x+h,h);g.closePath();g.fill()
    }
    g.restore()
    let n=671
    const random=()=>((n=Math.imul(n,16807)>>>0)/4294967296)
    g.fillStyle='#a66b3012'
    for(let n=0;n<30000;n++)g.fillRect(random()*w,random()*h,random()*3,random()*3)
    g.strokeStyle='#bea577';g.lineWidth=2
    g.beginPath();g.moveTo(664,98);g.lineTo(664,933);g.stroke()
    g.save()
    g.translate(343,441);g.rotate(-.09)
    g.shadowColor='#3c2e1b55';g.shadowOffsetY=8;g.shadowBlur=14
    g.drawImage(img,-252,-252,504,504);g.restore()
    g.save()
    g.translate(543,210);g.rotate(.19);g.globalAlpha=.84
    g.strokeStyle=leaf;g.lineWidth=6
    for(const r of [97,82]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
    text('첫 근무',0,-4,31,880,leaf,140,'center')
    text('0'+i,0,47,44,940,leaf,110,'center')
    g.restore()
    text('테크권    ✦    직업 체험',342,110,32,900,leaf,450,'center')
    text(title,344,824,48,920,leaf,534,'center')
    text(i<=3?'1권　민재의 밤':'2권　한서윤의 하루',344,895,34,690,'#7b6455',516,'center')
    text('동네 우체통　　 /　　 0'+i,746,148,32,810,red,650)
    text(heading,743,276,73,920,leaf,821)
    let row=429
    for(const line of lines){
      text(line,746,row,43,680,'#304249',826)
      g.strokeStyle='#d7caae';g.beginPath();g.moveTo(744,row+24);g.lineTo(1576,row+24);g.stroke()
      row+=93
    }
    text(sender+' 드림',1570,891,40,830,leaf,797,'right')
  }
  const play=/** @type {HTMLAnchorElement} */(get('letter-play'))
  const save=/** @type {HTMLButtonElement} */(get('letter-save'))
  const message=get('letter-status')
  async function openLetter(button){
    const turn=++version
    const i=Number(button.dataset.stamp)
    const card=notes[i]
    const game=document.querySelector('.work[data-episode="0'+i+'"]')
    const title=game.querySelector('h4').textContent
    current={i,title,game}
    const earned=button.classList.contains('posted')
    const stamp=button.querySelector('img')
    play.href=game.querySelector('a.primary').getAttribute('href')
    get('letter-title').textContent=earned?card[0]:title
    get('sender').textContent=earned?'보낸 이　'+card[1]:'첫 근무 엽서 · 0'+i+'편'
    get('how-to-get').textContent=card[2]
    get('letter-copy').textContent=earned?card[3].join(' '):''
    message.textContent=earned?'게임 속 이웃의 편지예요.':'첫 근무를 마치면 받을 수 있어요.'
    const lock=/** @type {HTMLElement} */(dialog.querySelector('.lock'))
    lock.hidden=earned
    lock.querySelector('img')?.remove()
    dialog.dataset.id='0'+i
    if(!earned)lock.prepend(stamp.cloneNode())
    canvas.hidden=save.hidden=get('letter-copy').hidden=!earned
    play.hidden=earned
    save.disabled=true
    g.clearRect(0,0,canvas.width,canvas.height)
    dialog.showModal()
    dialog.querySelector('.sheet-body').scrollTop=0
    if(!earned)return
    try{
      await Promise.all([document.fonts.ready,stamp.decode()])
      if(turn!==version)return
      draw(i,title,stamp)
      save.disabled=false
    }catch{message.textContent='엽서 그림을 불러올 수 없어요.';get('letter-copy').style.cssText='position:static;clip:auto;width:auto;height:auto'}
  }
  for(const button of document.querySelectorAll('#post-office button[data-stamp]'))button.addEventListener('click',()=>openLetter(button))
  play.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();dialog.close();current.game.querySelector('.primary').click()}
  save.onclick=()=>{
    const a=document.createElement('a')
    try{
      a.href=canvas.toDataURL('image/png')
      a.download='0'+current.i+'-'+current.title+'-첫근무.png'
      document.body.append(a);a.click();a.remove()
      message.textContent='엽서를 그림 파일로 저장해요.'
    }catch{message.textContent='내려받은 모음판이나 로컬 서버에서 다시 시도하세요.'}
  }
})()
