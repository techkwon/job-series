// 한 상의 온도 · 점심 배식대. 실제 조리 기준이 아닌 이 게임 속 국숫집의 전표 규칙이다.
export const meta={
  title:'주문이 밀려와요',
  caption:'식탁과 포장 주문을 한 번에 차려요.',
  how:'전표의 ‘먼저’ 요청부터 담고, 간장은 요청한 쟁반에만 마지막으로 올려요. 만두는 접시째 나눠요. 만두 2개 ×3은 두 개씩 담긴 접시 세 장이에요. 다른 팀 몫도 남겨 두세요.',
  levels:['두 팀 연습','점심 손님','만석인 홀']
}

// 주문 수량과 주방에서 미리 나눈 만두 접시. 같은 수량이라도 여러 묶음으로 맞출 수 있다.
// 예를 들어 4·4·6개를 담을 때 6개 주문에 4+2를 먼저 쓰면 두 4개 주문을 모두 맞출 수 없다.
const batches=[
  [
    [[4,4],[2,2,4]], [[5,5],[2,3,5]], [[4,6],[2,2,2,4]],
    [[4,7],[2,2,3,4]], [[5,7],[2,2,3,5]], [[6,6],[2,3,3,4]]
  ],
  [
    [[2,4,4],[2,2,2,4]], [[3,4,4],[2,2,3,4]], [[2,5,5],[2,2,3,5]],
    [[4,4,5],[2,2,4,5]], [[3,5,5],[2,3,3,5]], [[3,4,7],[2,2,3,3,4]],
    [[4,5,6],[2,2,2,4,5]], [[3,5,7],[2,2,3,3,5]], [[4,6,6],[2,3,3,4,4]]
  ],
  [
    [[4,4,6],[2,2,3,3,4]], [[3,6,7],[2,2,2,3,3,4]], [[5,6,6],[2,2,2,3,3,5]],
    [[4,6,7],[2,2,3,3,3,4]], [[5,5,7],[2,2,3,5,5]], [[4,6,8],[2,2,3,3,4,4]],
    [[3,7,8],[2,2,3,3,4,4]], [[5,7,7],[2,2,2,3,5,5]], [[4,7,8],[2,2,3,4,4,4]]
  ]
]
const names={noodle:'잔치국수',spicy:'비빔국수',box:'포장 면',soup:'밀봉 국물',dip:'간장'}
const quantity=id=>/^d[2-5]$/.test(id)?Number(id[1]):0
const foodName=id=>quantity(id)?'만두 '+quantity(id)+'개':names[id]
const withObject=x=>x.label+(quantity(x.id)||x.id==='noodle'||x.id==='spicy'?'를':'을')
const totalOf=a=>a.reduce((sum,n)=>sum+n,0)

export function create(seed,level){
  const tier=Number.isInteger(level)&&level>=0&&level<=2?level:0
  let r=seed>>>0
  const random=n=>{
    r=(Math.imul(r,1664525)+1013904223)>>>0
    return Math.floor(r*n/4294967296)
  }
  const shuffle=source=>{
    const a=source.slice()
    for(let i=a.length-1;i>0;i--){
      const j=random(i+1)
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  const waves=[]
  const patterns=shuffle(batches[tier])
  let total=0
  for(let w=0;w<(tier===2?3:2);w++){
    const [requests,portions]=patterns[w]
    const numbers=shuffle([1,2,3,4]),kinds=shuffle(['noodle','spicy'])
    const side=shuffle(tier===0?[true,false]:[true,false,!!random(2)])
    const order=shuffle(tier===0?['free',w?'dumpling':'main']:
      ['main','dumpling',tier===1?'free':random(2)?'main':'dumpling'])
    const cards=shuffle(requests).map((pieces,i)=>{
      const pack=i===requests.length-1
      const main=pack?'box':kinds[i]
      const count=tier===2&&!pack&&i===w%2?2:1
      return {
        id:pack?'pack':'table'+numbers[i],label:pack?'포장':numbers[i]+'번',
        main,count,pieces,dip:side[i],first:order[i],placed:[]
      }
    })
    const stock=[]
    function add(id,n=1){
      const found=stock.find(item=>item.id===id)
      if(found)found.left+=n
      else stock.push({id,label:foodName(id),left:n})
      total+=n
    }
    for(const c of cards){
      add(c.main,c.count)
      if(c.main==='box')add('soup')
      if(c.dip)add('dip')
    }
    for(const n of portions)add('d'+n)
    waves.push({cards:shuffle(cards),stock:shuffle(stock)})
  }
  return {seed:seed>>>0,level:tier,wave:0,waves,total,progress:0}
}

// 화면의 전표, 판정, 힌트가 한 가지 계산으로 남은 요청을 읽는다.
export function ticket(c){
  const main=c.count-c.placed.filter(id=>id===c.main).length
  const soup=c.main==='box'&&!c.placed.includes('soup')
  const pieces=c.pieces-totalOf(c.placed.map(quantity))
  const dip=c.dip&&!c.placed.includes('dip')
  const done=!main&&!soup&&!pieces&&!dip
  const first=pieces&&(main||soup)?c.first:'free'
  return {main,soup,pieces,dip,first,done}
}

export function status(s){
  const batch=s.waves[s.wave],finished=s.progress===s.total
  const count=totalOf(s.waves.map(w=>w.cards.length))
  return {
    title:finished?'모든 주문 완료':(s.wave+1)+'차 주문 · '+batch.cards.length+'팀',
    info:'만두는 접시째, 간장은 마지막에 담아요.',
    items:batch.stock.filter(x=>x.left>0).map(x=>({id:x.id,label:x.label+(x.left>1?' ×'+x.left:'')})),
    targets:batch.cards.filter(c=>!ticket(c).done).map(c=>({id:c.id,label:c.label})),
    progress:s.progress,total:s.total,finished,
    summary:finished?count+'팀의 주문을 맞췄어요. 포장 '+s.waves.length+'건은 면과 국물을 따로 챙겼어요.':''
  }
}

// 접시를 쪼갤 수 없으므로 총수만 같아서는 부족하다. 최대 여섯 접시의 실제 분배를 찾아본다.
function distribute(plates,need,i=0){
  if(i===plates.length)return need.every(n=>n===0)
  for(let j=0;j<need.length;j++){
    if(need[j]<plates[i]||need.indexOf(need[j])!==j)continue
    const next=need.slice()
    next[j]-=plates[i]
    if(distribute(plates,next,i+1))return true
  }
  return false
}
function checkPlates(batch,card,item){
  const plates=[]
  for(const x of batch.stock){
    const size=quantity(x.id)
    if(size)for(let i=x===item?1:0;i<x.left;i++)plates.push(size)
  }
  const need=batch.cards.map(c=>ticket(c).pieces-(c===card?quantity(item.id):0))
  if(distribute(plates,need))return ''
  const sums=new Set([0])
  for(const size of plates)for(const n of [...sums])sums.add(n+size)
  const missing=need.findIndex(n=>!sums.has(n))
  if(missing>=0){
    const who=batch.cards[missing]
    return '그 접시를 쓰면 '+who.label+'에 남은 만두 '+need[missing]+'개를 맞출 수 없어요. 다른 묶음을 찾아보세요.'
  }
  return '그렇게 나누면 다른 팀 몫이 모자라요. 남은 접시로 모든 전표의 만두 수를 맞춰 보세요.'
}
function check(batch,c,x){
  const left=ticket(c),size=quantity(x.id)
  if(left.done)return '이 주문은 이미 모두 담았어요.'
  if(size){
    if(!left.pieces)return c.label+' 만두는 이미 수량이 맞아요.'
    if(left.first==='main')return c.label+' 손님은 국수를 먼저 요청했어요. '+(c.main==='box'?'면과 밀봉 국물을 먼저 담아요.':'국수부터 담아 주세요.')
    if(size>left.pieces)return c.label+'에 더 필요한 만두는 '+left.pieces+'개예요. 접시를 나눌 수는 없어요.'
    return checkPlates(batch,c,x)
  }
  if(x.id==='dip'){
    if(!c.dip)return c.label+'은 간장 없이 드리는 주문이에요.'
    if(!left.dip)return c.label+' 간장은 이미 챙겼어요.'
    return left.pieces||left.main||left.soup?'간장은 마지막에 확인해요. '+c.label+'의 음식부터 다 담아 주세요.':''
  }
  const wrapped=x.id==='box'||x.id==='soup'
  if(wrapped!==(c.main==='box'))return wrapped?'밀봉한 면과 국물은 포장 주문에 담아요.':'포장에는 매장 그릇 대신 포장 면과 밀봉 국물을 담아요.'
  if(x.id!==c.main&&x.id!=='soup')return c.label+'에는 '+foodName(c.main)+'를 담아 주세요.'
  if(left.first==='dumpling')return c.label+' 손님은 만두를 먼저 요청했어요. 만두 수부터 맞춰 주세요.'
  if(x.id==='soup'?!left.soup:!left.main)return c.label+'에 요청한 수량을 이미 다 담았어요.'
  return ''
}

export function act(s,id,target){
  const batch=s.waves[s.wave]
  const x=batch.stock.find(item=>item.id===id&&item.left>0)
  const c=batch.cards.find(card=>card.id===target)
  if(!x||!c)return {ok:false,message:'배식대에 남은 음식과 전표 번호를 다시 살펴보세요.'}
  const reason=check(batch,c,x)
  if(reason)return {ok:false,message:reason}
  c.placed.push(id)
  x.left--
  s.progress++
  let message=c.label+'에 '+withObject(x)+' 담았어요.'
  const left=ticket(c)
  if(left.done)message=c.label+' 주문을 빠짐없이 챙겼어요!'
  else if(quantity(id)&&left.pieces)message=c.label+'에 만두 '+left.pieces+'개가 더 필요해요.'
  if(s.progress===s.total)message='마지막 주문까지 모두 맞췄어요!'
  else if(batch.stock.every(item=>!item.left)){
    s.wave++
    message='한 차례를 마쳤어요. 새 전표를 확인해 주세요.'
  }
  return {ok:true,message}
}

export function hint(s){
  if(s.progress===s.total)return null
  const batch=s.waves[s.wave]
  for(const c of batch.cards){
    const left=ticket(c)
    if(left.done)continue
    for(const x of batch.stock){
      if(!x.left||check(batch,c,x))continue
      const size=quantity(x.id)
      let message=c.label+'에 '+withObject(x)+' 담아요.'
      if(size)message=c.label+'의 남은 만두 '+left.pieces+'개 중 '+size+'개짜리 한 접시를 담아요.'
      else if(x.id==='dip')message=c.label+'의 마지막 요청은 간장 한 종지예요.'
      else if(c.main==='box')message='포장 주문에는 면과 국물이 모두 필요해요. '+withObject(x)+' 담으세요.'
      return {id:x.id,target:c.id,message}
    }
  }
  throw new Error('완료할 수 있는 주문을 찾지 못했어요.')
}

