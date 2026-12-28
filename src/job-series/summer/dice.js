// 매 회차와 교대 번호가 같으면 저장을 다시 열어도 같은 배치가 된다.
export function dice(seed){
  let state=seed>>>0
  function float(){
    state=(state+0x6d2b79f5)>>>0
    let z=state
    z=Math.imul(z^z>>>15,z|1)
    z^=z+Math.imul(z^z>>>7,z|61)
    return ((z^z>>>14)>>>0)/4294967296
  }
  const int=n=>Math.floor(float()*n)
  function shuffle(values){
    const out=values.slice()
    for(let i=out.length-1;i>0;i--){const j=int(i+1);[out[j],out[i]]=[out[i],out[j]]}
    return out
  }
  return {float,int,shuffle,pick:values=>values[int(values.length)]}
}
