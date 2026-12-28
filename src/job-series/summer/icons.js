// 작은 기호는 채움과 윤곽을 함께 써서 대상의 기능을 구별한다.
const paths={
 play:'M7 4 20 12 7 20Z',back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 fast:'m3 5 9 7-9 7zm10 0 9 7-9 7z',
 check:'m4 12 5 5L20 6',cross:'M5 5l14 14M5 19 19 5',warn:'M12 3 2 20h20L12 3Zm0 6v4m0 3v.5',
 pause:'M8 5v14M16 5v14',dots:'M6 12h.2m5.7 0h.2m5.7 0h.2',
 sound:'M3 9v6h4l5 4V5L7 9zm12 0q3 3 0 6m3-9q6 6 0 12',mute:'M3 9v6h4l5 4V5L7 9zm13 1 5 5m0-5-5 5',
 gear:'M12 2v4m0 12v4M5 5l3 3m8 8 3 3M2 12h4m12 0h4M5 19l3-3m8-8 3-3M18.8 12a6.8 6.8 0 1 0-13.6 0 6.8 6.8 0 1 0 13.6 0m-4.3 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 sliders:'M3 6h4m5 0h9M3 18h9m5 0h4m-9-12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0m5 12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0',
 fullscreen:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',exit:'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 .3m8 0 2-.3',
 clipboard:'M8 5H5a1 1 0 0 0-1 1v15h16V5h-4M8 3h8v4H8ZM8 11h8m-8 5h5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9c0-4 7-4 6 0 0 2-3 2-3 5m0 3v.15',
 idea:'M9 17C9 14 5 14 5 9a7 7 0 1 1 14 0c0 5-4 5-4 8zm1 4h4m-2-4v-6l-2-2m2 2 2-2',
 watch:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 6V2M9 2h6m-3 8v4l2 2m5-9 2-2',
 infinity:'M12 12C9 6 6 5 3.5 8s-1 10 3 9C11 16 13 8 17.5 7 23 6 24 18 17 17q-2.5-.5-5-5Z',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M6.5 8l3 8 2.5-7 2.5 7 3-8M6 11h12',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-6 16-6 16 0v2Z',
 crew:'M13 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM2 20v-1c0-6 14-6 14 0v1zm15-14a3 3 0 0 1 0 6m1 3q4 1 4 5',
 rest:'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zm14 1h1a3 3 0 0 1 0 6h-1M7 2l1 3m4-3 1 3',
 card:'M3 4h18v16H3ZM7 4v16m10-16v16M3 9h4m10 0h4M3 15h4m10 0h4m-10-5 3 2-3 2z',
 hand:'M6 13V6a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7c0 9-10 9-13 5l-4-5c-1-2 1-4 4-2z',
 drop:'M12 2v11m-4-4 4 4 4-4M4 14v6h16v-6',
 flag:'M5 22V4Q8 1 13 4t7-1v11q-3 3-7 1t-8 0',
 home:'M3 11l9-8 9 8M5 10v11h5v-6h4v6h5V10',
 star:'M12 2l3 6.7 7 1-5.2 5 .9 7.1-5.7-3.5-5.8 3.5 1-7.1-5.2-5 7-1Z',
 spark:'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z',
 lightning:'M13 2 4 14h7l-1 8 10-13h-8z',
 target:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0m4.5 0a4.5 4.5 0 1 1 9 0 4.5 4.5 0 1 1-9 0m4.5 0 8-8',
 replay:'M3 5v6h6M3 11a9 9 0 1 1 3 8',
 tick:'M5 18q-2-2-2-7H2l2-3 3 3H6l2 4M12 2v11m-4-4 4 4 4-4M6 20h12',
 swish:'M3 6h10a2 2 0 1 0-2-2M2 11h17a2.8 2.8 0 1 0-2-3m-13 8h10a2.8 2.8 0 1 1-2 4',
 closeup:'M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m12-4a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 tv:'M5 4h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM8 21h8M10 8l5 3-5 3Z',
 more:'M10 5l7 7-7 7',
 save:'M12 3v12m-4-4 4 4 4-4M3 15v6h18v-6',
 load:'M12 15V3m-4 4 4-4 4 4M3 15v6h18v-6',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5',
 grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 ticket:'M2 5h20v4q-5 3 0 6v4H2v-4q5-3 0-6zm13 1v1m0 4v2m0 4v1',
 wheel:'M21 11a9 9 0 1 1-18 0 9 9 0 1 1 18 0m-9-9v9L5 22m7-11 7 11M4 7l16 8m0-8L4 15',
 radio:'M5 8h13v14H5zM7 8V3h1M13 8V6h3v2m-8 4h7m-7 4h7m-7 3h7M17 4l1-2M20 6l2-1',
 burger:'M2.5 10C3 2 21 2 21.5 10Zm.5 7h18q0 4-5 4H8q-5 0-5-4ZM3 13c3 3 5-3 9 0s5-3 9 0M9 7h.1m4.5 0h.1',
 lock:'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2'
}
const solid=new Set(['play','fast','star','spark','lightning'])
export function icon(name,cls=''){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon '+cls+'" fill="'+(solid.has(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='pause'?4:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
export const ident={7:'ticket',8:'wheel',9:'radio',10:'burger'}
export const pad=n=>String(n).padStart(2,'0')
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const button=(action,body,variant='',value='',label='')=>'<button type="button" data-do="'+action+'" class="'+variant+'"'+(value!==''?' data-value="'+esc(value)+'"':'')+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+body+'</button>'
export const round=(action,glyph,label)=>button(action,icon(glyph),'round','',label)
export const brand=id=>'<span class="chapter"><i>'+icon(ident[id])+'</i>테크권 직업 체험　<b>'+pad(id)+'</b></span>'
export const award=stars=>'<span aria-label="별 '+stars+'개" class="rating">'+Array.from({length:3},(_,i)=>icon('star',i<stars?'filled':'')).join('')+'</span>'

