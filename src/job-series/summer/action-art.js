// 선택지의 그림은 3D 소품의 색과 윤곽을 따른다. 문구와 단축키는 별도로 읽힌다.
const stroke='#302638',cream='#fff7de',red='#f3644f',rose='#fc7280',gold='#ffbc42',sky='#89cff4',mint='#6ed7ad'
const path=(d,fill='none',s=stroke,w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const dot=(x,y,r,c,s=stroke)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'"/>'
const star=path('M20 3 25 14 37 15 28 24 30 36 20 30 10 36 12 24 3 15 15 14Z',gold)
const corner=path('M9 17v-5a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v5M11 26v7m18-7v7',sky)
function cup(c){
  return path('M18 14 21 5 29 3','none',stroke,3)+path('M8 13h24l-3 23H11Z',c)+path('M8 11h24v5H8z',cream)+path('m11 23 18-4-1 5-16 4Z',cream,'none')
}
function corn(c){
  return dot(11,13,6,cream)+dot(29,13,6,cream)+dot(15,8,5,cream)+dot(23,8,5,cream)+dot(20,14,6,gold)+
    path('M5 15h30l-4 21H9Z',cream)+path('M10 16h5l1 19h-4Zm15 0h5l-2 19h-4Zm-7 0h4v19h-4Z',c,'none')
}
function clock(){
  return dot(20,21,15,cream)+path('M20 11v10l8 4M15 3h10', 'none',stroke,3)+dot(20,21,2,red)
}
function arrow(direction){
  return '<g transform="rotate('+direction+' 20 20)">'+path('M5 16h16V7l14 13-14 13v-9H5Z',mint)+'</g>'
}
function tag(stripe){
  return path('M4 9H36V16Q29 20 36 24V31H4V24Q11 20 4 16Z',cream)+path('M12 15h10m-10 5h7m-7 5h9')+path('M26 11v18','none',stripe,4)
}
const base=path('M4 21q12-6 32 0v5q-1 7-16 7T4 26Z',gold)+path('M6 21q14 4 28 0','none','#9d5227')
const crown=path('M4 23Q5 9 20 9t16 14Q24 26 4 23Z','#ed9941')+path('m12 16 2-1m5 3 2-2m5-1 2 1','none',cream,2.5)
const leaf=path('M5 15q0-6 8-5 6-7 14 0 9-1 9 8-4 11-16 15Q4 26 5 15Z','#89c64e')+path('M20 31V14m0 10-7-6m7 4 6-5','none','#327551')
const jar=path('M9 12H31L34 36H6Z','#e9aa60')+path('M14 13V9Q20 1 26 9v4M8 29h24M13 18h14')
const headset=path('M7 23v-5a13 13 0 0 1 26 0v5M32 25q0 8-9 8','none',stroke,3)+path('M5 17h6v11H5Zm24 0h6v11h-6Z',sky)+dot(22,33,2,red)
const camera=path('M4 13h7l3-6h12l3 6h7v20H4Z',sky)+dot(20,22,8,cream)+dot(20,22,4,mint)+dot(30,16,1.2,gold)
const burgerPatty=path('M4 22h32v6Q22 32 4 28Z','#854129')+path('M4 19h32l-3 5-7-1-5 3-6-2-7 1Z',mint) /* @episode 10 */
const cheeseFold=path('M3 19h34l-3 6-8-1-7 7-7-7-6 1Z','#ffca35') /* @episode 10 */
const fries=path('M8 25 4 8l5-1 4 17M13 22 11 5l5-1 2 18M19 21l1-18h5l-1 18M25 21l5-15 5 2-5 18',gold)+path('M5 16q15 9 30 0l-4 20H9Z',red)+dot(20,28,4,cream,cream) /* @episode 10 */
const set={
 burger:base+burgerPatty+crown,double:base+burgerPatty+cheeseFold+crown,fries, /* @episode 10 */
 ticket:tag(red),
 delivery:path('M3 11h20v18H3Zm20 6h8l6 7v5H23Z',mint)+dot(10,30,4,cream)+dot(30,30,4,cream)+path('M7 17h11m-11 5h7'),
 time:clock(),seat:corner+path('M5 17h7v5h16v-5h7v12H5Z',red),
 date:path('M5 8h30v26H5Z',cream)+path('M5 9h30v7H5Z',red)+path('M13 5v6m14-6v6M11 22h5m6 0h5m-16 6h5'),
 hall:path('M6 33V7h28v26M4 33h32')+path('M12 33V7L27 4v32Z',red)+dot(22,21,1.4,gold),
 read:tag(red)+path('M3 20h34','none','#079b80',3),
 large:corn(red),small:'<g transform="translate(5 8)scale(.75)">'+corn(red)+'</g>',salt:corn(red),sweet:corn('#c98539'),
 ice:path('M4 15 21 6l15 8-2 16-15 6-14-6Z',sky)+path('M5 15l14 7 16-8M19 22v12M12 17l12-7'),
 cola:cup('#cc6751'),soda:cup('#ffa64f'),lime:cup(mint),juice:cup('#ffa34f'),
 star,bench:cup(sky),radio:headset,
 broom:path('M16 21 25 4l4 2-8 18Z','#c68345')+path('M7 32l6-14 14 4 1 13Z',gold)+path('M12 22l13 4M15 30l1-3m4 5 1-4'),
 go:arrow(0),left:arrow(180),right:arrow(0),middle:arrow(-90),
 wave:path('M8 25 5 19q-1-5 4-3l4 5-3-12q1-5 5-2l3 10-1-12q3-4 5 0l2 11 1-9q3-4 5 0l-1 12 3-6q5-2 4 4l-4 12q-4 8-13 7-7-1-11-11Z','#ffcc88')+path('M4 12Q2 8 5 4M34 6l3 3'),
 stop:path('M13 4h14l10 10v12L27 36H13L3 26V14Z',red)+path('M11 20h18','none',cream,5),
 swap:path('M5 17Q9 3 25 8l-2-5 11 8-13 4 3-4M35 23Q31 37 15 32l2 5-11-8 13-4-3 4',mint),
 heart:path('M20 34C4 23 1 16 6 9q6-7 14 1Q33 0 36 14q1 8-16 20Z',rose)+path('M9 15q1-4 4-4','none',cream),
 beat:path('M6 33 29 9M34 33 11 9','none',stroke,4)+dot(10,9,6,gold)+dot(30,9,6,gold),
 bow:path('M7 23Q7 8 20 8t13 15Z',gold)+dot(20,7,3,red)+path('M5 21h30v5H5Z',sky)+path('M14 30q6 8 12 0'),
 sun:dot(20,20,10,gold)+path('M20 3v3m0 28v3M3 20h3m28 0h3M8 8l3 3m18 18 3 3m0-24-3 3M11 29l-3 3'),
 leaf,snap:camera,focus:camera,listen:headset,
 send:path('M9 11h22v25H9Zm3 0V3h3v8m8 0V8h5v3',sky)+path('M13 16h14v7H13Z',mint)+path('M15 28h10m-10 4h10M24 4l1-2m6 5 3-2'),
 bell:path('M6 29q6-3 6-10 0-9 8-9t8 9q0 7 6 10Z',gold)+dot(20,8,3,red)+path('M16 33q4 6 8 0'),
 bottle:path('M15 9h10v5l4 5v17H11V19l4-5Z',sky)+path('M14 4h12v6H14Z',gold)+path('M12 22h16v7H12Z',cream),
 grill:base+path('M5 23h30v3q-1 3-15 3T5 26Z','#87402d')+path('M3 21h34l-3 3-4-1-4 2-5-2-4 2-6-2-5 1Z',mint)+
   path('M4 19Q6 7 20 7t16 12Q20 21 4 19Z',gold)+path('m12 14 2-1m5 2 2-2m4-1 2 1','none',cream,2.3),
 crown,base,bag:jar,lettuce:leaf,
 patty:path('M4 18q0-6 16-6t16 6v6q0 6-16 6T4 24Z','#9f573a')+path('M4 18q16 10 32 0M13 14l-3 5m11-6-4 8m12-7-4 7'),
 pickle:dot(13,22,10,'#78af4a')+dot(25,17,11,'#9ac943')+path('m25 11 1 2m-7 6 2-1m7 3 2-1M8 22l2-2','none',cream),
 tomato:dot(20,21,14,red)+path('M9 13l8-2 3-6 4 5 8 2-8 3-3 5-3-5Z',mint)+path('M10 23q0 4 4 5','none','#ffbe96'),
 cheese:path('M3 22 20 11l17 8v5L20 34 3 26Z','#fdad27')+path('M3 21 20 10l17 9-17 11Z','#ffdc66')+dot(15,20,2,'#e0a436','#e0a436'),
 box:path('M4 17 9 9h22l5 8-2 15H6Z',cream)+path('M5 21h30M13 15h14','none',red,3),
 tray:path('M4 23h32l-5 9H9Z',red)+path('M8 19a12 12 0 0 1 24 0Zm12-12V4',gold),
 stamp:path('M7 26h26v6H7ZM12 25q7-6 2-11a7 7 0 1 1 12 0q-5 5 2 11Z',red)+path('M9 36h22'),
 wipe:path('M4 29 14 12h22L26 30Z',mint)+path('M11 25l5-8m12-1-6 10M4 31h22l10-16'),
 wash:path('M20 3q14 17 13 22a13 13 0 1 1-26 0Q6 20 20 3Z',sky)+path('M12 25q0 5 6 6','none',cream,3)
}
function symbol(step,a){
  if(step.scene==='pos')return a.label==='배달'?'delivery':a.art /* @episode 10 */
  if(step.scene==='stack'||step.scene==='cups'||step.scene==='bag'||step.scene==='pour')return a.art
  if(step.scene==='stamp'||step.scene==='wipe'||step.scene==='wash')return step.scene
  if(step.scene==='wrap')return 'box'
  if(step.ticketKind==='담당')return a.label==='조립대'?'grill':a.label==='음료대'?'soda':'bag'
  if(step.scene==='queue')return a.label.startsWith('B-')?'delivery':a.label.startsWith('매장')?'tray':a.label.startsWith('포장')?'bag':a.label.includes(':')?'time':'ticket'
  if(step.scene==='rest')return 'bottle'
  if(step.view==='fillcorn')return 'large'
  if(step.view==='filldrink'||step.view==='lid')return 'soda'
  if(step.view==='clean'&&a.label.includes('솔'))return 'broom'
  if(step.view==='clean'||step.scene==='lens')return 'wipe'
  if(step.view==='print'||step.view==='rip')return 'ticket'
  if(/^lamp\d$/.test(a.id))return ['left','middle','right'][Number(a.id.at(-1))]
  if(/^hall/.test(a.id))return 'hall'
  if(/^seat|^pair/.test(a.id))return 'seat'
  if(step.view==='ticket'&&a.id==='room')return 'hall'
  if(a.id==='slot'||/^hour|^v\d/.test(a.id))return 'time'
  if(a.id==='sticks')return 'beat'
  return a.id
}
export function artFor(step){
  // 마스코트의 신호와 안무는 무대의 실물 소품이 아이콘을 맡는다.
  if(step.scene==='dance'||step.scene==='signals')return step.actions.map(()=>'')
  const choices=step.actions.map(a=>set[symbol(step,a)])
  if(!choices.every(Boolean)||choices.length>1&&choices.every(c=>c===choices[0]))return choices.map(()=>'')
  return choices.map(pic=>'<svg class="piece" viewBox="0 0 40 40" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+pic+'</svg>')
}

