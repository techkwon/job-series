// 완성판 모음에서만 사용한다. 각 게임의 저장소·진행 상태와 별도로 동작한다.
;(() => {
  'use strict'
  const episode=Number(document.currentScript?.dataset.episode)
  if(!Number.isInteger(episode)||episode<1||episode>6||document.getElementById('series-tools'))return

  const byId=id=>document.getElementById(id)
  const title=byId(['','novel','lobby','title','title','home','home'][episode])
  if(!title)return
  /** @type {Array<[string, string[][]]>} */
  const works=[
    null,
    ['우리동네 마트',[
      ['이동','방향키나 화면의 화살표로 걷고, 빈 곳을 끌어 둘러봐요.'],
      ['계산','상품을 빨간 스캐너에 끌어 놓거나 상품과 스캐너를 차례로 눌러요.'],
      ['도움','<kbd>Esc</kbd>로 물건을 내려놓아요. 왼쪽 위 물음표에서 도움말을 열어요.']
    ]],
    ['배달 라이더 체험',[
      ['콜 받기','주차한 뒤 휴대폰에서 배달을 골라요. 주행 중 온 콜은 <kbd>X</kbd>로 넘겨요.'],
      ['운전','<kbd>↑</kbd> 출발　<kbd>C</kbd> 서행　<kbd>↓</kbd> 정지　<kbd>←</kbd> <kbd>→</kbd> 회전 예약'],
      ['길 찾기','화면 아래 버튼으로도 운전해요. 회전 방향을 다시 누르면 예약이 풀려요.']
    ]],
    ['아빠의 마지막 야간 근무',[
      ['하차','위에 짐이 없는 상자를 골라 벨트에 끌어 놓아요. 무거운 짐은 함께 들어요.'],
      ['집품','선반 번호를 누르거나 방향키나 조이스틱으로 다가가 ‘담기’를 눌러요.'],
      ['상차','<kbd>H</kbd> 힌트　<kbd>U</kbd> 되돌리기　<kbd>Esc</kbd> 메뉴']
    ]],
    ['새벽 한 잔',[
      ['주문','메뉴와 크기, 온도, 매장·포장 여부를 확인해 주문표에 입력해요.'],
      ['계량','재료를 짧게 누르면 자동으로 담아요. 길게 누르면 초록 구간에서 놓아요.'],
      ['단축키','<kbd>1~6</kbd> 주문　<kbd>1~9</kbd> 재료　<kbd>Esc</kbd> 메뉴']
    ]],
    ['한 상의 온도',[
      ['준비','항목과 놓을 곳을 차례로 누르거나, 항목을 목적지까지 끌어 놓아요.'],
      ['서빙','식탁 번호를 누르면 찾아가요. 직접 걸을 땐 방향키나 조이스틱으로 다가가 ‘건네기’를 눌러요.'],
      ['단축키','<kbd>1~9</kbd> 작업　<kbd>H</kbd> 도움　<kbd>Esc</kbd> 메뉴']
    ]],
    ['결혼식이 시작되기 전',[
      ['준비','견본을 보고 식기를 골라 놓을 곳을 눌러요. 직접 끌어 놓아도 돼요.'],
      ['안내','<kbd>Z</kbd> <kbd>X</kbd>로 손님을 고르고 숫자 1~8로 좌석을 골라요. 원탁 8번 다음은 1번이에요.'],
      ['단축키','<kbd>1~9</kbd> 작업　<kbd>H</kbd> 도움　<kbd>Esc</kbd> 메뉴']
    ]]
  ]
  const [name,rows]=works[episode]
  const paths={
    series:'M3 3h6.5v6.5H3zM14.5 3H21v6.5h-6.5zM3 14.5h6.5V21H3zM14.5 14.5H21V21h-6.5z',
    back:'M20 12H4m7-7-7 7 7 7',
    enter:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',
    leave:'M4 8h4V4m8 0v4h4M8 20v-4H4m16 0h-4v4',
    close:'m6 6 12 12M6 18 18 6',
    guide:'M12 6Q7 3 2.5 5v14q4.5-2 9.5 1 5-3 9.5-1V5Q17 3 12 6v14',
    info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5'
  }
  const icon=id=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'
  const host=document.createElement('div')
  host.id='series-tools'
  host.hidden=true
  const ui=host.attachShadow({mode:'open'})
  const first=episode<=3
  ui.innerHTML=`<style>
    :host{all:initial;position:fixed;inset:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));display:block;z-index:9999;pointer-events:none;--ink:${first?'#1c354e':'#164841'};--accent:${first?'#344f74':'#196450'};--glass:${first?'#13243ee8':episode===6?'#381e36eb':'#133530e8'};--edge:#d7dfdb;color-scheme:light;font:650 16px/1.46 Town,P,"Apple SD Gothic Neo",sans-serif;letter-spacing:-.025em;word-break:keep-all}
    :host([hidden]),[hidden]{display:none!important}
    *,*::before,*::after{box-sizing:border-box}
    svg{flex:none;width:20px;height:20px}
    button{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;margin:0;border:0;border-radius:12px;cursor:pointer;color:inherit;font:inherit;font-weight:760;letter-spacing:inherit;touch-action:manipulation;white-space:nowrap;-webkit-tap-highlight-color:transparent}
    button:focus-visible{outline:3px solid #e79117;outline-offset:3px}
    button:active{filter:brightness(.92)}
    button[disabled]{cursor:default;color:#6a716d}
    #series-button{position:absolute;left:0;top:0;pointer-events:auto;color:#fff9eb;font-size:15px;border:1px solid #fff5dc57;padding:0 14px;box-shadow:0 3px 14px #04111d30,inset 0 1px #ffffff12;background:var(--glass);border-radius:30px}
    #series-button svg{width:18px;height:18px;color:#ffce7e}
    #series-button[aria-expanded=true]{visibility:hidden}
    #series-button:focus-visible{outline-color:#ffd381}
    dialog{position:fixed;inset:0;pointer-events:auto;width:min(456px,calc(100vw - 28px));height:fit-content;max-width:none;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;border:0;border-radius:23px;padding:0;margin:auto;color:var(--ink);font:inherit;letter-spacing:inherit;background:#fffcf5;box-shadow:0 23px 90px #04111d60;isolation:isolate}
    dialog::backdrop{pointer-events:auto;background:#07121f96;backdrop-filter:blur(4px)}
    header{display:flex;align-items:center;gap:8px;padding:23px 20px 0 26px}
    header div{flex:1;min-width:0}
    small{display:block;margin-bottom:4px;font-size:14px;font-weight:730;color:var(--accent)}
    small span{display:inline-block;padding:2px 7px;border-radius:6px;background:#ffe1a3;color:#563715;margin-right:8px;font-size:13px}
    h2,h3,p,dl,dt,dd{margin:0}
    h2{text-wrap:balance;font-size:clamp(20px,5.6vw,26px);font-weight:870;line-height:1.25;letter-spacing:-.045em}
    #dismiss{width:44px;height:44px;border-radius:50%;padding:0;background:#eaf0ed;align-self:flex-start}
    nav{display:grid;grid-template-columns:1.15fr 1fr;gap:9px;padding:20px 24px}
    nav button{font-size:16px;min-height:49px;padding:0 10px}
    #home-link{background:var(--ink);color:#fffaf0}
    #full{background:#eef3f0;border:1px solid var(--edge)}
    #series-notice:empty{display:none}
    #series-notice{font-size:14px;color:#7f4534;padding:0 25px 16px}
    section{border-top:1px solid #e1e3dc;margin:0 25px;padding:17px 0 20px}
    h3{display:flex;align-items:center;gap:7px;font-size:17px;line-height:1.25;font-weight:810}
    dl{display:grid;grid-template-columns:max-content 1fr;gap:11px 15px;margin-top:15px;font-size:15px}
    dt{color:var(--accent);font-weight:790}
    dd{color:#354144;font-weight:575}
    dd span{display:inline-block;margin-right:9px;white-space:nowrap}
    dd span:last-child{margin:0}
    kbd{display:inline-block;padding:0 4px;min-width:20px;border:1px solid #d0d7d3;border-bottom-width:2px;border-radius:5px;background:#ffffff;font:720 .9em/1.35 Town,P,sans-serif;text-align:center;color:var(--ink);vertical-align:1px}
    footer{display:flex;align-items:flex-start;gap:8px;padding:14px 25px 16px;color:#4d5d60;background:#edf2ec;font-size:14px;font-weight:570}
    footer svg{width:17px;height:17px;margin-top:2px}
    @media(hover:hover){button:not(:disabled):hover{filter:brightness(.94)}#series-button:hover,#home-link:hover{filter:brightness(1.25)}}
    @media(max-width:590px),(max-height:520px){
      #series-button{padding:0 11px;font-size:14px;gap:5px;min-height:39px}
      #series-button:before{content:"";position:absolute;inset:-3px 0}
      #series-button svg{width:16px;height:16px}
    }
    @media(max-width:360px){
      #series-button{min-height:36px;font-size:13px;padding:0 9px}
      #series-button:before{inset:-4px 0}
    }
    @media(max-width:412px){
      header{padding:18px 14px 0 18px}nav{padding:17px;gap:7px}
      nav button{font-size:14px;gap:4px;padding:0 6px;min-height:45px}
      section{margin:0 18px}dl{gap:10px 12px}footer{padding:13px 17px}
    }
    @media(max-height:456px) and (min-width:540px){
      dialog[open]{width:min(755px,calc(100vw - 36px));display:grid;grid-template-columns:42% 58%;grid-template-rows:auto 1fr auto auto}
      header{padding:16px 13px 0 19px}h2{font-size:20px}small{font-size:13px}
      nav{display:flex;flex-direction:column;gap:7px;padding:13px 14px 16px 19px}
      nav button{min-height:43px;font-size:15px}
      section{grid-area:1 / 2 / 4 / 3;border:0;border-left:1px solid #e1e3dc;padding:20px 18px;margin:0}
      dl{font-size:14px;gap:9px 11px;margin-top:13px}
      footer{grid-column:span 2;padding:10px 18px;font-size:13px}
    }
    @media(forced-colors:active){button{border:1px solid ButtonText}dialog{border:2px solid CanvasText}}
    @media print{:host{display:none}}
  </style>
  <button id="series-button" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="series-panel">${icon('series')}시리즈</button>
  <dialog id="series-panel" aria-labelledby="game-name" aria-describedby="volume">
    <header>
      <div>
        <small id="volume"><span>${episode}편</span>${first?'1권 · 민재의 밤':'2권 · 한서윤의 하루'}</small>
        <h2 id="game-name">${name}</h2>
      </div>
      <button id="dismiss" type="button" aria-label="시리즈 닫기" autofocus>${icon('close')}</button>
    </header>
    <nav aria-label="시리즈 도구">
      <button id="home-link" type="button">${icon('back')}모음으로</button>
      <button id="full" type="button"></button>
    </nav>
    <p id="series-notice" role="status"></p>
    <section><h3>${icon('guide')}조작 안내</h3>
      <dl>${rows.map(([term,hint])=>'<dt>'+term+'</dt><dd>'+(hint.includes('　')?hint.split('　').map(key=>'<span>'+key+'</span>').join(''):hint)+'</dd>').join('')}</dl>
    </section>
    <footer>${icon('info')}<p>기록은 이 브라우저에 남을 수 있어요. 공용 기기에서는 별도 프로필로 열어 주세요.</p></footer>
  </dialog>`
  document.body.append(host)
  const button=ui.getElementById('series-button')
  const panel=ui.querySelector('dialog')
  const dismiss=ui.getElementById('dismiss')
  const full=/** @type {HTMLButtonElement} */ (ui.getElementById('full'))
  const notice=ui.getElementById('series-notice')
  const home=ui.getElementById('home-link')
  const guest=document.documentElement.dataset.guest==='1'
  const lesson=document.documentElement.dataset.lesson==='1'
  if(guest||lesson){
    const mode=guest?'일회 체험':'수업 모드'
    const short=guest?'일회':'수업'
    const note=guest?'일회 체험 · 새로고침하거나 나가면 기록이 사라져요.':'수업 모드 · 새로고침해도 이 탭에서 이어 할 수 있어요.'
    button.lastChild.textContent=mode
    button.setAttribute('aria-label',mode+' · 시리즈 메뉴')
    ui.querySelector('footer p').textContent=note
    // 기존 메뉴의 자리를 유지한다. 게임 시작 때 아이콘을 바꾸는 작품도 있다.
    for(const el of document.querySelectorAll('#help,#pause,[data-act=menu],[data-act=pause]')){
      if(!(el instanceof HTMLButtonElement))continue
      el.setAttribute('aria-label',mode+' · '+(episode===1?'조작과 설정':'일시정지 및 메뉴'))
      el.setAttribute('title',note)
      const label=()=>{
        if(episode===1){
          if(el.querySelector('.play-mode'))return
          const name=document.createElement('span')
          name.className='play-mode'
          name.textContent=short
          name.style.cssText='font:750 11px/1.15 P,sans-serif'
          el.style.cssText+=';flex-direction:column;gap:1px'
          el.append(name)
        }else if(episode===2){
          const name=el.querySelector('span')
          if(name&&name.textContent!==short){
            name.textContent=short
            name.style.display='inline'
          }
        }else if(el.lastChild?.nodeType===Node.TEXT_NODE){
          const name=el.lastChild
          if(name.textContent.includes('메뉴'))name.textContent=name.textContent.replace('메뉴',short)
        }
      }
      label()
      new MutationObserver(label).observe(el,{childList:true})
    }
    // 게임에서 다시 만드는 안내만 바꾼다. 사진과 기록 파일 내보내기는 그대로 둔다.
    const dialog=document.querySelector('dialog')
    function explain(){
      for(const line of dialog.querySelectorAll('p,small')){
        const text=line.textContent
        if(/자동 저장(됩니다|돼요)/.test(text)||text.includes('단계의 진행과 최고 별점이 따로 저장')){
          line.textContent=note
        }else if(text.startsWith('다시 시작하면 안전하게 멈춘 상태')){
          line.textContent=note+' 다시 출발할 때는 안전하게 멈춘 상태예요.'
        }else if(text.includes('지금 기록은 이 기기에 사본')){
          line.textContent=note+' 보관할 기록은 파일로 저장하세요.'
        }
      }
      const back=dialog.querySelector('[data-act=title]')
      if(back?.textContent==='저장하고 처음으로')back.textContent='시작 화면으로'
      const manual=dialog.querySelector('.manual')
      if(manual&&!manual.querySelector('.play-mode')){
        const line=document.createElement('small')
        line.className='play-mode'
        line.textContent=note
        line.style.cssText='font-weight:750;color:#146456;margin-top:6px'
        manual.append(line)
      }
    }
    if(dialog)new MutationObserver(explain).observe(dialog,{childList:true,subtree:true})
    if(episode===1)new MutationObserver(()=>{
      const saved=title.querySelector('.saved')
      if(saved)saved.textContent=guest?'이번 화면에서만 유지':'이 탭에만 저장'
    }).observe(title,{childList:true})
  }
  const gameMenu=episode===1?'.title-menu':'#choices'
  const ready=()=>{
    if(title.hidden||title.inert||document.querySelector('dialog[open],#error:not([hidden]),#bootIssue:not([hidden])'))return false
    if(episode===1){
      if(title.dataset.view!=='title'||document.querySelector('#splash:not([hidden])'))return false
    }else if(!byId('intro')?.hidden||(episode>=3&&document.body.dataset.screen!=='title'))return false
    const choice=title.querySelector(gameMenu+' button')
    return !!choice?.getClientRects().length&&getComputedStyle(choice).visibility==='visible'
  }

  // 첫 화면에서만 자리를 잰다. 저장된 날에 따라 '이어서 하기' 등의 행 수가 달라진다.
  const anchor=['','.title-tools',null,'#quick','#options','#tools','#tools'][episode]
  function place(){
    const area=host.getBoundingClientRect()
    const w=button.offsetWidth,h=button.offsetHeight
    const right=area.right-w,bottom=area.bottom-h
    const left=area.left,top=area.top
    const gap=7,positions=[]
    const add=(x,y)=>positions.push([Math.max(left,Math.min(right,x)),Math.max(top,Math.min(bottom,y))])
    const side=anchor&&title.querySelector(anchor)?.getBoundingClientRect()
    const taken=[...title.querySelectorAll('button,a,h1,.logo strong,.wordmark strong,.brand,.label,.series,.key-guide,.saved,.save-note,#storage,#warning')]
    if(episode===3)taken.push(byId('audio'))
    const blocks=taken.filter(el=>el?.getClientRects().length).map(el=>el.getBoundingClientRect())
    if(side){
      if(episode===1&&innerHeight<=490&&innerWidth>innerHeight){
        const corner=title.querySelector('.corner')?.getBoundingClientRect()
        if(corner)add(corner.left-w-gap-4,corner.top+(corner.height-h)/2)
      }
      if(episode>=5&&innerHeight<=540&&innerWidth<700&&innerWidth>innerHeight)add(right-5,bottom-6)
      if(episode===3&&side.height>60){
        const settings=byId('preferences')?.getBoundingClientRect()
        if(settings)add(settings.left-gap-w,settings.top+(settings.height-h)/2)
      }
      add(side.left-gap-w,side.top+(side.height-h)/2)
      if(episode===1){
        add(right-5,bottom-5)
        add(left+14,bottom)
      }
      add(side.right-w,side.bottom+gap)
    }else add(right-Math.min(17,innerWidth*.009),top+Math.min(18,innerHeight*.015))
    add(right,top)
    add(right,bottom)
    add(left,bottom)
    add(left,top)
    for(const b of blocks){
      add(right,b.bottom+gap)
      add(right,b.top-h-gap)
      add(left,b.bottom+gap)
      add(left,b.top-h-gap)
    }
    let best=Infinity,chosen
    for(const [x,y] of positions){
      let score=0
      for(const b of blocks){
        const dx=Math.min(x+w+3,b.right)-Math.max(x-3,b.left)
        const dy=Math.min(y+h+3,b.bottom)-Math.max(y-3,b.top)
        if(dx>0&&dy>0)score+=dx*dy
      }
      if(score<best){best=score;chosen=[x,y]}
      if(!score)break
    }
    button.style.transform='translate('+Math.round(chosen[0]-left)+'px,'+Math.round(chosen[1]-top)+'px)'
  }
  function sync(){
    const visible=ready()
    host.hidden=!visible
    if(!visible&&panel.open)panel.close()
    if(visible&&!panel.open)place()
  }
  const observe=new MutationObserver(sync)
  const watched=[document.body,title,byId('choices'),byId('intro'),byId('splash'),byId('error'),byId('bootIssue'),...document.querySelectorAll('dialog')]
  for(const el of watched){
    if(el)observe.observe(el,{attributes:true,attributeFilter:['data-screen','data-view','open','hidden','inert'],childList:true})
  }
  window.addEventListener('resize',sync)
  window.addEventListener('pageshow',sync)
  document.fonts.ready.then(sync)
  sync()

  // 브라우저 표준 대화상자로 다른 게임 버튼과 화면 낭독기의 탐색 범위를 격리한다.
  const page=document.documentElement
  const request=page.requestFullscreen||page['webkitRequestFullscreen']
  const exit=document.exitFullscreen||document['webkitExitFullscreen']
  const expanded=()=>document.fullscreenElement||document['webkitFullscreenElement']
  function refreshFull(){
    const on=!!expanded()
    const supported=!!(request&&exit&&(document.fullscreenEnabled??document['webkitFullscreenEnabled']))
    full.disabled=!supported
    full.innerHTML=icon(on?'leave':'enter')+(on?'전체 화면 해제':'전체 화면')
    notice.textContent=supported?'':'이 브라우저에서는 전체 화면을 사용할 수 없어요.'
  }
  full.onclick=async()=>{
    try{
      if(expanded())await exit.call(document)
      else await request.call(page)
      refreshFull()
    }catch{
      notice.textContent='전체 화면으로 바꿀 수 없어요. 브라우저의 화면 설정을 확인해 주세요.'
    }
  }
  for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{
    if(panel.open)refreshFull()
    sync()
  })
  home.addEventListener('click',()=>document.dispatchEvent(new Event('series-home')),true)
  home.onclick=()=>location.assign('../portal.html'+(lesson?'?class=1':'')+'#'+(first?'minjae':'seoyun'))
  // 버튼을 누르는 순간 이미 초점이 옮겨져 있으므로 직전 게임 메뉴 항목을 기억한다.
  let prior=null
  title.addEventListener('focusin',event=>{
    if(event.target instanceof HTMLElement)prior=event.target
  })
  button.onclick=()=>{
    if(panel.open||!ready())return
    refreshFull()
    panel.showModal()
    panel.scrollTop=0
    button.setAttribute('aria-expanded','true')
    dismiss.focus({preventScroll:true})
  }
  dismiss.onclick=()=>panel.close()
  panel.oncancel=event=>{event.preventDefault();panel.close()}
  panel.onclick=event=>{
    if(event.target!==panel)return
    const b=panel.getBoundingClientRect()
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)panel.close()
  }
  panel.onclose=()=>{
    button.setAttribute('aria-expanded','false')
    sync()
    if(host.hidden)return
    const previous=prior?.isConnected&&prior.getClientRects().length&&!prior.matches(':disabled')?prior:null
    const selected=title.querySelector('.menu-entry.selected,#choices .hot')||title.querySelector(gameMenu+' button:enabled')
    ;(previous||selected||button).focus({preventScroll:true})
  }

  // 기존 작품의 전역 단축키보다 먼저 처리하되 Enter와 스페이스의 기본 버튼 동작은 유지한다.
  function isolate(event){
    if(!panel.open&&event.target!==host)return
    event.stopImmediatePropagation()
    if(!panel.open||event.type!=='keydown')return
    if(event.key==='Escape'){
      event.preventDefault()
      panel.close()
    }else if(event.key==='Tab'){
      event.preventDefault()
      const buttons=Array.from(panel.querySelectorAll('button')).filter(b=>!b.disabled)
      const next=buttons.findIndex(b=>b===ui.activeElement)+(event.shiftKey?-1:1)
      buttons[(next+buttons.length)%buttons.length].focus()
    }
  }
  for(const event of ['keydown','keyup','keypress'])window.addEventListener(event,isolate,true)
  for(const event of ['pointerdown','pointerup','click','touchstart','touchend','focusin'])host.addEventListener(event,e=>e.stopPropagation())
})()

