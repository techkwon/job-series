// 개발 서버는 네 편을 함께 쓰지만 단독판에는 해당 편에 쓰이는 코드만 넣는다.
// 전용 줄 끝의 표식은 JS와 CSS에서 모두 유효한 주석이다.
export function episodeSource(id,source){
  return source.replace(/^.*?\/\* @episode (7|8|9|10) \*\/\r?\n/gm,
    (line,ep)=>Number(id)===Number(ep)?line:'')
}
