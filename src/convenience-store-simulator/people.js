// 인물 수첩은 본편의 3D 모델과 조작을 공유한다. 진척도나 재고에는 손대지 않는다.
import * as T from './vendor/three.module.js'
import {makeMinjae} from './minjae.js'
import {customer,makeOwner} from './customers.js'
import {icon,portrait,storeMark} from './ui.js'
import {GOODS} from './game.js'

export const profiles=[
  {id:'apron',name:'민재',role:'첫 출근을 앞둔 스무 살',favorite:'rice',color:'#9ddccc',
    lines:['고등학교 졸업 다음 날, 입영 통지서를 받았다. 입대까지 백 일. 오늘부터 내가 직접 돈을 번다.',
      '어서 오세요! …인사를 몇 번이나 연습했는데도 자꾸 목소리가 커지네.',
      '처음 번 월급으로 뭘 할지 적고 있어. 벌써 수첩이 한 장이나 찼어.']},
  {id:'owner',name:'점장님',role:'우리동네 마트의 주인',favorite:'bread',color:'#fdcc92',
    lines:['유리문 옆 작은 꽃밭의 주인. 새싹이 날 때마다 그날의 영수증 뒷면에 날짜를 적어 둔다.',
      '민재야, 너도 밥은 먹었니? 창고에 네 몫으로 빵 하나 챙겨 놨어.',
      '처음엔 누구나 손이 느리단다. 급할수록 거스름돈을 한 번 더 세어 보렴.']},
  {id:0,name:'하늘',role:'자전거로 출근하는 꽃집 직원',favorite:'milk',color:'#ffc294',
    lines:['자전거 바구니에 작은 들꽃을 싣고 다닌다. 자전거 벨이 두 번 울리면 하늘이 도착한 날이다.',
      '오늘도 딸기우유 남았어요? 언덕을 한 번에 올라왔더니 목이 말라요!',
      '가게 앞에 핀 꽃, 저도 키워요. 모자에 수놓은 꽃이랑 똑같죠?']},
  {id:1,name:'준',role:'소풍 일기를 쓰는 대학생',favorite:'juice',color:'#91d9d7',
    lines:['배낭 한쪽에 늘 동네 지도를 넣어 둔다. 친구들과 소풍 가기 좋은 곳에 주황색 별을 그린다.',
      '영수증도 주세요. 오늘 다녀온 곳 옆에 붙이게요.',
      '이번 주는 강가로 가요. 주스 두 병이면 친구랑 반씩 들고 가면 되잖아요.']},
  {id:2,name:'유리',role:'대학 미술 동아리 부원',favorite:'snack',color:'#d7bdec',
    lines:['보라색 후드 주머니에 색연필이 한가득. 친구들이 그려 준 꽃 모양 머리핀을 아낀다.',
      '저기, 다음 미술 시간에 이 가게 그려도 돼요? 해 질 때가 제일 예뻐요.',
      '오늘은 파란색을 다 썼어요. 하늘을 조금 크게 그렸거든요.']},
  {id:3,name:'세찬',role:'직장인 축구단 7번',favorite:'water',color:'#f9d88d',
    lines:['운동장을 떠날 때 공을 마지막까지 챙기는 선수. 경기가 끝나면 헤드폰부터 다시 쓴다.',
      '오늘 두 골이나 넣었어요! 아, 물은 세 병이요. 친구들도 곧 와요.',
      '내일 비가 와도 연습할 거예요. 들어올 때 신발은 꼭 털게요!']},
  {id:4,name:'미소',role:'버스 종점의 단골손님',favorite:'bread',color:'#efb5c1',
    lines:['손주를 만나러 가는 날이면 가방 안에 크림빵을 두 개 넣는다. 하나는 돌아오는 버스에서 먹을 몫이다.',
      '또 만났네. 저기 창가 자리에서 버스를 조금만 기다려도 될까?',
      '손주가 그러는데 여기 빵이 제일 부드럽대. 나도 그렇게 생각한단다.']},
  {id:5,name:'진우',role:'축제 무대 조명 기사',favorite:'ramyeon',color:'#a7c9ef',
    lines:['밤늦게 축제 무대를 정리하고 돌아가는 길. 파란 모자 아래서 아직도 무대의 박자를 세고 있다.',
      '지금 몇 시예요? 아, 다행이다. 라면 익을 시간은 있네요.',
      '어제는 조명을 달았어요. 계산대에서도 불빛이 보이던가요?']}
]

const outfits=['apron','street','shirt']
const button=(id,text,cls='')=>'<button data-life="'+id+'" class="'+cls+'">'+text+'</button>'
const counter=n=>String(n).padStart(2,'0')

export function album(root,theatre,present,mail){
  let selected=0,outfit=0,close=true,line=0
  const find=q=>root.querySelector(q)
  const size=profiles.length
  function show(hello=false){
    const person=profiles[selected]
    const model=selected===0?outfits[outfit]:person.id
    root.style.setProperty('--paper-tint',person.color)
    root.dataset.person=String(selected)
    root.dataset.outfit=String(model)
    root.dataset.zoom=close?'bust':'full'
    find('.cast-index').textContent=counter(selected+1)+' / '+counter(size)
    find('.cast-name').textContent=person.name
    find('.cast-role').textContent=person.role
    const quote=find('.cast-note')
    quote.textContent=line?'“'+person.lines[line]+'”':person.lines[0]
    quote.classList.toggle('reply',line!==0)
    find('.cast-favorite').innerHTML=portrait(person.favorite,'mini-goods')+'<span>좋아하는 상품<b>'+GOODS[person.favorite].name+'</b></span>'
    find('[data-life="closer"]').innerHTML=icon('camera')+(close?'전신 보기':'가까이 보기')
    find('[data-life="dress"]').hidden=selected!==0
    root.querySelectorAll('.cast-pick').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)))
    theatre?.profile(model,close,hello)
  }
  function open(returning=false){
    delete root.dataset.rotated
    if(!returning){selected=outfit=line=0;close=true}
    const portraits=profiles.map((p,i)=>'<button class="cast-pick" data-life="person-'+i+'" aria-label="'+p.name+'" style="--person:'+p.color+'">'+portrait(p.id)+'</button>').join('')
    present('cast','cast',
      '<div class="cast-bar">'+button('title',icon('back')+'타이틀로','cast-back')+
        '<h2>'+storeMark+'우리 동네 사람들</h2>'+button('group',icon('camera')+'단체 사진','cast-back')+'</div>'+
      '<div class="cast-window" aria-hidden="true">'+icon('spark')+'<i></i></div>'+
      '<div class="cast-tip" aria-hidden="true">'+icon('move')+'끌어서 회전</div>'+
      '<div class="cast-bio">'+
        '<div class="cast-text" aria-live="polite" aria-atomic="true"><div class="cast-role"></div>'+
        '<h3 class="cast-name"></h3><p class="cast-note"></p></div><div class="cast-favorite"></div>'+
        '<div class="cast-buttons">'+button('hello',icon('wave')+'인사하기','cast-hello')+
          button('closer','전신 보기')+button('dress',icon('shirt')+'옷 바꾸기')+'</div></div>'+
      '<div class="cast-list" role="group" aria-label="인물 고르기">'+portraits+'<b class="cast-index"></b></div>')
    show()
  }
  async function savePhoto(){
    const trigger=find('[data-life="snapshot"]')
    if(trigger.getAttribute('aria-disabled')==='true')return
    trigger.setAttribute('aria-live','polite')
    trigger.setAttribute('aria-disabled','true')
    try{
      const ready=await theatre?.snapshot()
      trigger.innerHTML=ready?icon('check')+'사진 준비됨':icon('alert')+'저장 실패'
    }catch{trigger.innerHTML=icon('alert')+'저장 실패'}
    setTimeout(()=>{
      trigger.innerHTML=icon('camera')+'사진 저장'
      trigger.removeAttribute('aria-disabled')
    },1400)
  }
  function click(id){
    if(id==='group'||id==='festival'&&mail.complete){
      const night=id==='festival'
      const switcher=mail.complete?button(night?'group':'festival',icon(night?'sun':'spark')+(night?'노을 사진':'축제 사진'),'skip photo-theme'):
        '<span>'+icon('move')+'끌어서 시점 조절</span>'
      present('group',night?'festival':'group','<div class="photo-controls">'+button('cast-return',icon('back')+'인물 수첩','skip')+
        switcher+button('snapshot',icon('camera')+'사진 저장','skip')+'</div>')
      return
    }
    if(id==='snapshot')return savePhoto()
    if(id==='cast-return')return open(true)
    if(id.startsWith('person-')){
      const index=Number(id.slice(7))
      if(!profiles[index])return
      selected=index;line=0
    }else if(id==='dress')outfit=(outfit+1)%outfits.length
    else if(id==='hello')line=line%2+1
    else if(id==='closer')close=!close
    else return
    show(id==='hello')
  }
  function step(delta){
    const next=(selected+size+delta)%size
    click('person-'+next)
    find('[data-life="person-'+next+'"]').focus({preventScroll:true})
  }
  return {open,click,step}
}

// 현재 장면의 카메라를 인물 창에 맞춰서 회전과 전신 확대를 한 번의 렌더로 처리한다.
export function makeStudio(){
  const scene=new T.Scene()
  const actors=new Map()
  const lamp=(color,power,x,y,z)=>{
    const l=new T.DirectionalLight(color,power)
    l.position.set(x,y,z)
    scene.add(l)
  }
  scene.add(new T.HemisphereLight('#fff6ed','#ffe4d5',1.48))
  lamp('#fff3e1',1.94,-2.8,3.35,4)
  lamp('#ccecff',.57,3,.8,2.6)
  lamp('#ffdba9',3.45,1.6,1.35,-2.3)
  const contact=new T.Mesh(new T.PlaneGeometry(1.6,.94),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 coord;void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 coord;void main(){float d=dot(coord,coord);gl_FragColor=vec4(.17,.23,.27,.19*exp(-4.*d)+.24*exp(-22.*d));}'
  }))
  contact.rotation.x=-Math.PI/2
  scene.add(contact)
  let actor,extent=1.8,windowHeight=1,windowWidth=1,screenHeight=1
  let zoom=1,goal=1,initial=1,at=0,wave=-10,enter=-10
  function choose(id,close,hello,t,still){
    if(!actors.has(id)){
      let a
      if(typeof id==='number'||id==='owner'){
        const root=id==='owner'?makeOwner():customer(id)
        a={root,pose:(time,state)=>root.userData.animate(time,false,state)}
      }else{
        const hero=makeMinjae(id)
        a={root:hero.root,pose:hero.animate}
      }
      a.root.updateMatrixWorld()
      const height=new T.Box3().setFromObject(a.root,true).max.y
      actors.set(id,{...a,height})
      scene.add(a.root)
    }
    const next=actors.get(id)
    if(actor!==next){
      if(actor)actor.root.visible=false
      actor=next;actor.root.visible=true
      extent=actor.height
      enter=still?-10:t
      wave=-10
    }
    if(hello)wave=still?t-.7:t
    if(goal!==Number(close)){initial=zoom;goal=Number(close);at=t}
    if(still)initial=zoom=goal
  }
  function reset(still){
    initial=zoom=goal=1
    at=0
    choose('apron',true,false,0,still)
    enter=still?-10:0
    wave=-10
  }
  function layout(w,h,total){windowWidth=w;windowHeight=h;screenHeight=total}
  function action(t){
    const {sin,cos,tan,PI}=Math
    const {lerp,smoothstep}=T.MathUtils
    const age=t-wave
    const greet=smoothstep(age,0,.37)*(1-smoothstep(age,1.27,1.79))
    const speaking=smoothstep(age,0,.11)*(1-smoothstep(age,2.45,2.93))
    const visitor=1-smoothstep(t-enter,0,.48)
    zoom=lerp(initial,goal,smoothstep(t-at,0,.42))
    // 세로 휴대폰에서는 손을 흔들 공간까지 렌즈 안에 담는다.
    const narrow=T.MathUtils.clamp((windowHeight/windowWidth-.77)*3,0,1)*zoom
    actor.root.position.x=.096*greet*narrow
    actor.root.rotation.y=-.135+.038*sin(t*.91)+.33*visitor+.13*greet*narrow
    actor.pose(t,{look:.39,gaze:.35,yaw:.11+.16*greet,pitch:.023*cos(t*1.16),wave:greet,
      nod:.55*speaking*Math.max(0,sin(age*5.2)),talk:speaking*(.58+.38*sin(t*17.3)),smile:.48+.41*speaking,
      left:greet>0?[-.263-(.151-.055*narrow)*greet+.049*greet*sin(age*7),.732+.798*greet,.075+.153*greet]:undefined})
    const span=lerp(extent+.18,1.025,zoom)
    const target=extent+.061-span*.5
    const fov=31,h=Math.max(span,1.12*windowHeight/windowWidth)*screenHeight/windowHeight
    const dist=h/(2*tan(fov*PI/360))
    return {eye:[0,target+lerp(.36,.072,zoom),dist],target:[0,target,0],fov,fit:0}
  }
  reset(false)
  return {scene,action,layout,choose,reset}
}
