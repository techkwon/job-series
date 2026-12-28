// 매장의 표식과 같은 굵기, 둥근 끝을 사용하는 작은 HUD 그림.
const paths={
  wave:'<path d="m8 12-2-7a1.5 1.5 0 0 1 3-1l2 6-1-7a1.5 1.5 0 0 1 3 0l1 7 1-6a1.5 1.5 0 1 1 3 .6l-.8 7.4 2-3a1.5 1.5 0 0 1 2.5 1.5l-3.2 7.4a7 7 0 0 1-12.5 0l-3-7a1.5 1.5 0 0 1 2.8-1.2Z"/><path d="M2 6V4m17 16 2-2"/>',
  shirt:'<path d="M8 3a4 4 0 0 0 8 0l6 3-2 6-3-1v10H7V11l-3 1-2-6Z"/>',
  undo:'<path d="m9 5-6 6 6 6M4 11h10a6 6 0 0 1 6 6v2"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  skip:'<path d="M4 5v14l9-7Zm14 0v14"/>',
  play:'<path d="m6 4 13 8-13 8Z" fill="currentColor" stroke="none"/>',
  pen:'<path d="m4 16 13-13a2 2 0 0 1 3 3L7 19l-5 2Zm10-10 4 4M11 21h10"/>',
  home:'<path d="M3 10 12 3l9 7v10H3Zm6 10v-7h6v7"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18m-13 5 3 3 5-5"/>',
  basket:'<path d="M3 10h18l-2 10H5Zm-1 0h20M7 10l3-6m7 6-3-6M9 14v2m6-2v2"/>',
  bag:'<path d="M5 8h14l1 13H4ZM9 10V6a3 3 0 0 1 6 0v4"/>',
  shelf:'<path d="M3 3v18m18-18v18M3 11h18M3 19h18M6 11V5h5v6m2 0V7h5v4M7 19v-5h10v5"/>',
  box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10M8 4l9 5v4"/>',
  ice:'<path d="M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3m-6 16 3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1"/>',
  broom:'<path d="M15 10 21 3M4 12l5-5 9 9-5 5ZM3 17l2 2m2-3-2 2m3 1-2 2M4 12l-2 3 7 7 4-1"/>',
  receipt:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 7h6m-6 4h6m-6 4h3"/>',
  register:'<rect x="3" y="3" width="18" height="12" rx="2"/><path d="M10 15v3m4-3v3M5 20h14M7 7h6m-6 4h3m5-1 1.5 1L19 8"/>',
  scan:'<path d="M2 8V4h4m12 0h4v4M2 16v4h4m12 0h4v-4M6 8v8m3-8v8m4-8v8m2-8v8m3-8v8"/>',
  book:'<path d="M12 6c-3-3-7-2-10-1v14c3-1 7-2 10 1 3-3 7-2 10-1V5c-3-1-7-2-10 1Zm0 0v14M5 9h3m8 0h3"/>',
  door:'<path d="M4 3h13v18H4Zm13 4h3v14h-3m-4-9h.3M2 21h20"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14v3"/>',
  key:'<path d="M12 8a5 5 0 1 1 4 5L8 21H3v-4ZM16.5 7h.1"/>',
  heart:'<path d="M12 21S2 15 2 8.6a5.4 5.4 0 0 1 10-2.7 5.4 5.4 0 0 1 10 2.7C22 15 12 21 12 21Z" fill="currentColor" stroke="none"/>',
  star:'<path d="M11 2a1.1 1.1 0 0 1 2 0l2.9 5.6 6.1.9q2 .3.5 1.9l-4.4 4.4 1.1 6q.3 2-1.8 1l-5.4-2.9-5.4 2.9q-2 1-1.8-1l1.1-6-4.4-4.4Q0 8.8 2 8.5l6.1-.9Z" fill="currentColor" stroke="none"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  alert:'<path d="M12 3 2 20h20Zm0 6v5m0 3h.01"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3l-1 1v1m0 3h.05" stroke-width="2.25"/>',
  volume:'<path d="M3 9h4l6-5v16l-6-5H3Zm13-1q4 4 0 8m3-11q6 7 0 14"/>',
  muted:'<path d="M3 9h4l6-5v16l-6-5H3Zm14 1 5 5m0-5-5 5"/>',
  tune:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
  wallet:'<path d="M5 6h15v14H5a3 3 0 0 1-3-3V7a2 2 0 0 1 2-2l12-3v4m5 5h-5a2 2 0 1 0 0 4h5Z"/>',
  savings:'<path d="M5 8C7 4 14 4 16 6l4-2v6l2 2v5h-3l-2 4h-2l-1-2H9l-1 2H6l-1-4Q1 13 5 8ZM9 9h4m4 2h.1M4 11q-3 0-2-3"/>',
  people:'<circle cx="9" cy="8" r="4"/><path d="M2 20c0-8 14-8 14 0Zm14-16a4 4 0 0 1 0 8m2 3q4 1 4 5h-3"/>',
  cup:'<path d="M3 9h13v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm13 1h2a3 3 0 1 1 0 6h-2M6 6l1-3m4 3 1-3M2 21h17"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/>',
  sun:'<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  rain:'<path d="M6 15a5 5 0 0 1 0-10 6.5 6.5 0 0 1 12 3 3.5 3.5 0 0 1 0 7ZM8 18l-1 2m6-2-2 4m7-4-1 2"/>',
  moon:'<path d="M20.5 15a9 9 0 0 1-11-12 9 9 0 1 0 11 12ZM17 4v5m-2.5-2.5h5"/>',
  mail:'<rect x="2" y="5" width="20" height="15" rx="2"/><path d="m3 7 9 7 9-7"/>',
  move:'<path d="M3 12h18m-4-4 4 4-4 4M7 8l-4 4 4 4"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>',
  checkList:'<rect x="4" y="4" width="16" height="17" rx="3"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 13 3 3 5-6"/>',
  spark:'<path d="M11 3q1 8 9 9-8 1-9 9Q10 13 2 12q8-1 9-9Zm8-2v5m-2.5-2.5h5"/>'
}
export const icon=name=>'<svg aria-hidden="true" class="symbol sym-'+name+'" viewBox="0 0 24 24">'+paths[name]+'</svg>'
export const storeMark=`<svg viewBox="0 0 48 42" aria-hidden="true" class="shop-symbol">
<path d="M5 12h38v26H5z" fill="#f8ebd1"/><path d="M8 20h16v12H8zm20 0h11v18H28z" fill="#1b3943"/>
<path d="M11 29l9-7m11 6 5-4" stroke="#6ca3a7" stroke-width="2.2"/>
<path d="M6 4h36l4 10H2Z" fill="#ffad5a"/>
<path d="M14 4h7v10h-9zm14 0h7l2 10h-9z" fill="#ffebc5"/>
<path d="M2 14h44q0 7-9 3-4 5-9 0-4 5-8 0-5 5-9 0-9 4-9-3Z" fill="#38b499"/>
<path d="M5 4h38" stroke="#5bdfbb" stroke-width="4" stroke-linecap="round"/>
</svg>`

// 전단지에 굵은 붓으로 그린 간판을 닮은 타이틀 전용 레터링.
export const logo=`<svg viewBox="0 0 404 234" class="wordmark" aria-hidden="true">
<defs>
 <linearGradient id="amber" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b5"/><stop offset=".38" stop-color="#ffce78"/><stop offset="1" stop-color="#ff9751"/></linearGradient>
 <linearGradient id="tail"><stop stop-color="#57dfbd"/><stop offset="1" stop-color="#9af1cc"/></linearGradient>
</defs>
<g transform="translate(18 3) rotate(-3 160 102) skewX(-5)">
 <g stroke="#fff7df" stroke-width="11.7" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <path d="M10 22C9 6 42 3 42 21C42 39 9 39 10 22ZM61 8L60 37M16 45L17 71L60 71L60 44M17 54L59 54"/>
  <path d="M111 16L84 17L84 60Q98 61 111 57M123 11L123 69M123 37L143 36M144 7L144 72"/>
  <path d="M165 18L184 17Q183 40 171 57M194 17L213 16Q213 42 201 60M228 7L227 71M229 35L244 34"/>
  <path d="M258 16L300 14M280 17Q280 42 256 62M278 37L299 59M316 8L315 73"/>
 </g>
 <g transform="translate(1 77)" fill="url(#amber)" fill-rule="evenodd">
  <path d="M1 30L35 8L57 8L55 121Q45 126 26 122L29 41L7 52Z"/>
  <path d="M109 6C141 4 153 24 151 63C149 102 134 124 105 124C76 125 64 103 66 65C68 28 81 8 109 6ZM108 32C98 33 95 46 94 66C93 91 96 99 106 99C117 98 121 83 122 63C124 42 121 31 108 32Z"/>
  <path d="M202 5C232 3 247 24 245 64C243 104 227 124 199 124C170 124 157 104 159 64C161 26 174 7 202 5ZM201 30C191 30 187 46 186 65C185 90 190 99 200 99C210 99 216 83 217 62C218 41 215 30 201 30Z"/>
 </g>
 <g transform="translate(257 91)" stroke="#fff7df" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" fill="none">
  <path d="M8 24C8 1 56 0 55 23C55 48 8 48 8 24ZM84 4L84 46M20 60L82 59L81 80L20 82L20 102Q63 103 88 100"/>
 </g>
 <path d="M7 222Q119 194 354 208Q224 208 168 221Q80 216 7 222Z" fill="url(#tail)"/>
 <path d="M342 72C378 62 364 43 356 45C342 49 353 80 385 76" fill="none" stroke="#ffe2aa" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 7"/>
 <g transform="translate(353 8) rotate(11)">
  <path fill="#fff2bb" d="M-7 16L39 0L24 36L12 23Z"/>
  <path fill="#ed8a51" d="M12 23L39 0L18 26L13 34Z"/>
  <path fill="#ffcd77" d="M18 26L24 36L39 0Z"/>
 </g>
 <path fill="#fff2b8" d="M359 92Q361 105 372 106Q361 108 359 120Q357 108 346 106Q357 105 359 92"/>
</g>
</svg>`


const portraits={}
export function portrait(id,cls='face-img'){
  const src=portraits[id]||'art/portraits/'+id+'.png'
  return '<img class="'+cls+'" alt="" width="64" height="64" src="'+src+'" draggable="false">'
}
