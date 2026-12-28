// 시계 방향 여덟 자리. null만 안내할 수 있고 비운 의자도 주인이 있다.
export const meta={
  title:'자리의 퍼즐',
  caption:'누구도 일행과 떨어지지 않도록',
  how:'한 팀씩 원탁에 안내해요. 숫자는 가장 길게 이어진 빈자리 수예요. 첫 자리와 끝자리도 이어져요. 희망 장소가 두 곳이면 하나를 골라요. 단독 팀은 빈 원탁을 통째로 쓰고 나머지는 합석에 동의했어요. ＋는 빈자리, 주황 가방은 잠시 비운 자리예요. 금테가 보이는 자리라도 다음 팀의 자리가 남아야 해요.',
  levels:['첫 안내','두 가지 요청','마지막 한 자리']
}
const places=['창가','정원','무대','입구','분수']
const symbols=['별','달','꽃','잎','해','솔','봄','눈']
const range=n=>Array.from({length:n},(_,i)=>i)

export function create(seed,level=0){
  seed=seed>>>0
  level=level===2?2:level===1?1:0
  let n=seed
  const roll=limit=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0
    return Math.floor(n/4294967296*limit)
  }
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){
      const j=roll(i+1),a=list[i]
      list[i]=list[j]
      list[j]=a
    }
    return list
  }
  const names=shuffle(places.slice()),badges=shuffle(symbols.slice())
  const tables=[],parties=[]
  function table(a,b=0){
    // 서로 다른 두 덩어리는 양쪽에 최소 한 자리씩 기존 손님을 둔다.
    const seats=Array(8).fill('here')
    const offset=roll(8),between=b?1+roll(7-a-b):0
    const slot=i=>(offset+i)%8
    for(let i=0;i<a;i++)seats[slot(i)]=null
    for(let i=0;i<b;i++)seats[slot(a+between+i)]=null
    if(a<8){
      seats[slot(a)]='away'
      if(b&&roll(2))seats[slot(a+between+b)]='away'
    }
    const id='T'+tables.length
    tables.push({id,name:names.pop(),seats,private:false})
    return id
  }
  function party(size,wants=[],own=false){
    const name=badges.pop()
    parties.push({id:'P'+symbols.indexOf(name),name,size,wants,private:own})
  }
  // 원탁과 손님을 함께 생성한다. 아래의 순서는 해답이 될 수 있으나
  // 서로 자리를 바꿔도 되는 두 일행이 항상 있고, 보이는 순서도 섞는다.
  if(level===0){
    const extra=1+roll(3),friends=2+roll(3)
    const a=table(3+extra),b=table(friends+roll(2)),c=table(friends+roll(2))
    party(3,[a]);party(extra);party(friends);party(friends,roll(2)?[b,c]:[])
  }else if(level===1){
    const big=2+roll(3),x=1+roll(6-big),y=1+roll(6-big),large=4+roll(3)
    const a=table(big,x),b=table(big,y),c=table(large)
    table(8)
    party(big,[a,b]);party(big)
    party(x,[a,c]);party(y)
    party(large,roll(2)?[c]:[])
    party(3+roll(4),[],true)
  }else{
    // 큰 두 일행은 A와 B를 하나씩 써야 한다. C에도 앉을 수 있는 팀이
    // A를 택하면, 각자 앉을 곳은 남아 보여도 두 팀을 함께 받을 수 없다.
    const big=3+roll(2)
    const x=1+roll(big-2),y=1+roll(big-2),z=1+roll(6-big),large=4+roll(3)
    const a=table(big,x),b=table(big,y),c=table(big,z),d=table(large),e=table(8)
    party(big,[a,b]);party(big-1,[a,b])
    party(big,roll(2)?[a,c]:[b,c])
    party(x,roll(2)?[a,c]:[]);party(y,[b,d]);party(z)
    party(large,[d,e]);party(3+roll(4),[],true)
  }
  return {seed,level,tables:shuffle(tables),parties:shuffle(parties),done:[]}
}

function runs(table){
  if(table.private)return []
  const {seats}=table
  const occupied=seats.findIndex(value=>value!==null)
  if(occupied<0)return [range(8)]
  const empty=[]
  let row=[]
  for(let i=1;i<=8;i++){
    const index=(occupied+i)%8
    if(seats[index]===null)row.push(index)
    else if(row.length){empty.push(row);row=[]}
  }
  return empty.sort((a,b)=>a.length-b.length)
}
const remaining=s=>s.parties.filter(p=>!s.done.some(d=>d.id===p.id))
const allows=(p,table)=>!p.wants.length||p.wants.includes(table.id)
const request=(s,p)=>p.private?'단독':p.wants.map(id=>s.tables.find(t=>t.id===id).name).join('/')
const size=p=>p.private?8:p.size
const capacity=s=>s.tables.map(table=>runs(table).map(row=>row.length))
const partyLabel=p=>p.name+'팀 '+p.size+'명'

// 좌석 번호를 지정하는 주문이 없으므로 같은 빈 줄 안에서는 끝부터
// 채우는 방식이 항상 최적이다. 길이가 같은 줄은 한 번만 탐색한다.
function options(s,p,free,only=-1){
  const moves=[]
  for(const [i,rows] of free.entries()){
    if((only!==-1&&i!==only)||!allows(p,s.tables[i]))continue
    for(let j=0;j<rows.length;j++){
      if(rows[j]<size(p)||rows[j]===rows[j-1])continue
      moves.push({i,j,left:rows[j]-size(p)})
    }
  }
  return moves.sort((a,b)=>a.left-b.left)
}
function reserve(free,{i,j,left}){
  const next=free.slice()
  next[i]=free[i].slice()
  if(left)next[i][j]=left
  else next[i].splice(j,1)
  next[i].sort((a,b)=>a-b)
  return next
}

// 매번 가장 선택지가 적은 일행부터 시험한다. 화면이나 원본 상태를 바꾸지 않는다.
function plan(s,parties,free){
  if(!parties.length)return true
  let fewest,first
  for(const party of parties){
    const choices=options(s,party,free)
    if(!choices.length)return null
    if(!fewest||choices.length<fewest.length||choices.length===fewest.length&&size(party)>size(first)){
      first=party
      fewest=choices
    }
  }
  const others=parties.filter(p=>p!==first)
  for(const move of fewest){
    if(plan(s,others,reserve(free,move)))return {party:first,move}
  }
  return null
}
function conflict(s,parties,free){
  for(const p of parties){
    if(!options(s,p,free).length)return p.private?
      p.name+'팀은 단독 원탁이 필요해요. 빈 탁자를 남겨 주세요.':
      '이렇게 앉히면 '+partyLabel(p)+'이 나란히 앉을 곳이 없어요.'
  }
  for(let i=0;i<parties.length-1;i++)for(const other of parties.slice(i+1)){
    const p=parties[i]
    if(!plan(s,[p,other],free)){
      const table=s.tables[options(s,p,free)[0].i]
      return p.name+'팀과 '+other.name+'팀이 '+table.name+' 원탁에서 같은 자리를 필요로 해요. 다른 원탁을 골라 보세요.'
    }
  }
  return '남은 팀들의 자리가 겹쳐요. 희망 장소가 정해진 팀부터 살펴요.'
}
export function act(s,id,target){
  const waiting=remaining(s),p=waiting.find(r=>r.id===id)
  const i=s.tables.findIndex(t=>t.id===target),table=s.tables[i]
  const reject=message=>({ok:false,message})
  if(!p)return reject('아직 기다리는 일행을 골라 주세요.')
  if(!table)return reject('안내할 원탁을 골라 주세요.')
  if(!allows(p,table))return reject(p.name+'팀의 희망 장소는 '+request(s,p)+'예요.')
  if(table.private)return reject('이 원탁은 먼저 온 일행이 단독으로 사용해요.')
  const free=capacity(s)
  const choices=options(s,p,free,i)
  if(!choices.length){
    if(p.private)return reject(p.name+'팀은 아무도 사용하지 않는 원탁을 원해요.')
    const available=free[i].reduce((a,b)=>a+b,0)
    if(available>=p.size)return reject('빈자리는 '+available+'석이지만 이어진 자리는 최대 '+Math.max(...free[i])+'석이에요.')
    return reject(table.name+'에 '+available+'석만 남았어요. 식사 중이거나 잠시 비운 자리를 지켜 주세요.')
  }
  const others=waiting.filter(r=>r!==p)
  const move=choices.find(c=>plan(s,others,reserve(free,c)))
  if(!move)return reject(conflict(s,others,reserve(free,choices[0])))
  const seats=runs(table)[move.j].slice(0,p.size)
  for(const seat of seats)table.seats[seat]=p.id
  table.private=p.private
  s.done.push({id,target,seats})
  return {ok:true,message:table.name+'에 '+partyLabel(p)+'을 함께 안내했어요.'}
}

export function hint(s){
  const waiting=remaining(s)
  const solution=plan(s,waiting,capacity(s))
  if(solution===true)return {id:'',target:'',message:'모든 일행이 자리에 앉았어요.'}
  if(!solution)return {id:'',target:'',message:'배치 기록을 다시 확인해 주세요.'}
  const {party,move}=solution
  const table=s.tables[move.i]
  const reason=party.private?'단독 팀을 위해 빈 원탁을 써요.':
    move.left===0?'남은 한 줄에 꼭 맞아요.':'다른 팀이 앉을 자리도 남아요.'
  return {id:party.id,target:table.id,message:partyLabel(party)+' → '+table.name+'. '+reason}
}

export function status(s){
  const waiting=remaining(s),total=s.parties.length,progress=s.done.length
  const items=waiting.map(p=>{
    const want=request(s,p)
    return {id:p.id,label:p.name+' '+p.size+'명'+(want?' · '+want:'')}
  })
  const targets=[]
  for(const table of s.tables){
    const last=runs(table).at(-1)
    if(last&&waiting.some(p=>allows(p,table)&&size(p)<=last.length)){
      targets.push({id:table.id,label:table.name+last.length+'석'})
    }
  }
  const spots=s.tables.reduce((n,t)=>n+t.seats.filter(x=>x==='away').length,0)
  const count=s.parties.filter(p=>s.done.some(d=>d.id===p.id)).reduce((n,p)=>n+p.size,0)
  return {
    title:waiting.length?'같은 일행은 나란히':'마지막 자리까지',
    info:'숫자는 가장 길게 이어진 빈자리 수예요. 주황 가방은 잠시 비운 자리예요.',
    items,targets,progress,total,finished:progress===total,
    summary:count+'명 안내 · 잠시 비운 '+spots+'석을 지켰어요.'
  }
}
