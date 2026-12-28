import {badges} from './progress.js'
import {availableRank,gear,rank} from './profile.js'

const marks={
  pin:'<path d="M7 14 4 22l5-2 3 2 3-3 5 2-3-8"/><circle cx="12" cy="9" r="7"/><path d="m9 9 2 2 4-4"/>',
  options:'<path d="M3 6h9m4 0h5M3 12h3m4 0h11M3 18h10m4 0h4"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
  speaker:'<path d="M4 9h4l5-5v16l-5-5H4zm13-2q5 5 0 10M20 4q7 8 0 16"/>',
  cart:'<path d="M2 4h3l3 13h12M6 7h16l-3 7H8"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  book:'<path d="M12 6v15c-2-2-5-3-10-3V3c5 0 8 1 10 3 2-2 5-3 10-3v15c-5 0-8 1-10 3"/>',
  camera:'<rect x="2" y="6" width="20" height="14" rx="3"/><circle cx="12" cy="13" r="4"/><path d="m7 6 2-3h6l2 3"/>',
  box:'<path d="M2 7 12 2 22 7v11l-10 5-10-5zm0 0 10 5 10-5M12 12v11M7 4.5l10 5V14"/>',
  letter:'<rect x="2" y="5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  pause:'<rect x="5" y="4" width="4" height="16" rx="1"/><rect x="15" y="4" width="4" height="16" rx="1"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
  medal:'<path d="m12 2 3.2 6.3 7 1-5.1 5 1.2 7L12 18l-6.3 3.3 1.2-7-5.1-5 7-1z"/>',
  check:'<path d="m3 12 6 6L21 5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7c0-7 8-7 8 0v3m-4 4v3"/>',
  replay:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  play:'<path d="M6 3v18l15-9z" fill="currentColor"/>',
  endless:'<path d="M12 12c-2-3-4-5-6-5A5 5 0 0 0 6 17C11 17 13 7 18 7A5 5 0 0 1 18 17C16 17 14 15 12 12Z"/>',
  home:'<path d="m2 11 10-8 10 8M5 9v12h14V9m-9 12v-7h4v7"/>'
}
export const icon=k=>'<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+marks[k]+'</svg>'
export const stepIcons=['box','cart','box','letter','check']
const range=(key,name,n)=>'<label class="setting range"><span>'+name+'</span><input data-volume="'+key+'" type="range" min="0" max="100" step="1" value="'+n+'"><output>'+n+'%</output></label>'
const option=(key,label,value,choices)=>'<fieldset class="setting"><legend>'+label+'</legend><div>'+choices.map(([val,title])=>
  '<button data-act="set" data-pref="'+key+'" data-value="'+val+'" aria-pressed="'+(value===val)+'">'+title+'</button>').join('')+'</div></fieldset>'

export function settings(p){
  const o=p.prefs
  return '<div class="configuration">'+
    option('direct','집품 방법',o.direct,[[true,'카트로 이동'],[false,'한눈에 선반']])+
    '<p>카트는 이동 키와 조이스틱으로 움직여요. 선반 이름을 누르면 그 자리까지 찾아갑니다.</p>'+
    option('muted','전체 소리',p.muted,[[false,'켜짐'],[true,'꺼짐']])+
    range('music','배경음악',o.music)+range('effects','작업 소리',o.effects)+
    option('quality','그래픽',o.quality,[['auto','자동'],['low','가볍게'],['high','고화질']])+
    option('motion','화면 움직임',o.motion,[['system','기기 설정'],['reduced','줄이기'],['full','기본']])+
    option('large','안내 글자',o.large,[[false,'기본'],[true,'크게']])+
    option('contrast','조작 표시',o.contrast,[[false,'기본'],[true,'또렷하게']])+
    '<button class="primary" data-act="close">설정 마치기</button></div>'
}

export function wardrobe(p){
  const level=availableRank(p)
  return '<div class="wardrobe"><p>도전 기록을 모아 민재가 입을 작업복을 골라요. 색을 바꿔도 안전 장비는 그대로예요.</p><div>'+
    gear.map(({cap,vest,title,unlock},i)=>{
      const lock=level<unlock
      return '<button class="swatch" data-act="wear" aria-pressed="'+(p.prefs.style===i)+'" data-id="'+i+'" '+(lock?'disabled':'')+
        '><i style="--cap:'+cap+';--vest:'+vest+'"><svg viewBox="0 0 68 62" aria-hidden="true">'+
        '<path fill="var(--vest)" d="m12 36 12-6 10 13 10-13 12 6 6 21Q34 63 6 57Z"/><path d="M17 34v24m34-24v24M9 49h50" stroke="#ddff9a" stroke-width="4"/>'+
        '<path d="M13 22C13-6 55-6 55 22ZM8 22h52v5H8Z" fill="var(--cap)" stroke="#203b4b" stroke-width="2.5"/><path d="M33 1h2v18h-2" fill="#fff6df"/></svg></i>'+
        '<strong>'+title+'</strong><small>'+(lock?icon('lock')+'도전 '+unlock+'개':p.prefs.style===i?'입고 있어요':'입어 보기')+'</small></button>'
    }).join('')+'</div></div>'
}
export function collection(p){
  const h=p.history,all=badges(h)
  return '<section class="milestones"><div class="roster"><b>야간조 · 민재</b><strong>도전 '+rank(p)+' / '+all.length+'</strong></div>'+
    '<div class="statistics">'+[['분류',h.sumSorted+'개'],['상차',h.sumLoaded+'개'],['동료와 협력',h.sumHelped+'건']].map(([label,v])=>'<span>'+label+'<b>'+v+'</b></span>').join('')+'</div>'+
    (p.count>h.shifts?'<small>기존 정산과 편지는 유지돼요. 세부 통계는 새 버전에서 마친 근무부터 쌓입니다.</small>':'')+
    '<h3>작업복 고르기</h3>'+wardrobe(p)+'<h3>나의 도전</h3>'+
    all.map((b,i)=>'<article class="goal '+(b.unlocked?'earned':'')+'"><i>'+icon(b.unlocked?'pin':stepIcons[i%5])+
      '</i><div><b>'+b.title+'</b><p>'+b.detail+'</p><progress aria-label="'+b.title+'" value="'+b.now+'" max="'+b.goal+'"></progress></div>'+
      '<span>'+(b.unlocked?'달성':b.now+' / '+b.goal)+'</span></article>').join('')+'</section>'
}

export function printPicture(canvas){
  const g=canvas.getContext('2d')
  const gradient=g.createLinearGradient(0,720,0,900)
  gradient.addColorStop(0,'rgba(10,26,39,0)');gradient.addColorStop(1,'rgba(10,26,39,.86)')
  g.fillStyle=gradient;g.fillRect(0,720,1600,180)
  g.font='860 36px P, sans-serif';g.fillStyle='#fff3cb'
  g.fillText('별빛 물류센터   ✦   아빠의 마지막 야간 근무',64,849)
  g.font='680 29px P, sans-serif';g.textAlign='right';g.fillStyle='#fff'
  g.fillText('다온   ·   성호   ·   민재   ·   준호',1536,847)
  const link=document.createElement('a')
  link.href=canvas.toDataURL('image/jpeg',.95)
  link.download='아빠와-함께-찍은-첫-사진.jpg'
  document.body.appendChild(link);link.click();link.remove()
}
