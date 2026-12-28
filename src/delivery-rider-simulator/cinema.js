import * as T from './vendor/three.module.js'
import {makeMinjae} from './minjae.js'
import {makeSora} from './sora.js'
import {makePark} from './park.js'
import {makeAlbum,makeDesk,makeJournal} from './album.js'

const {sin,cos,PI}=Math
const {smoothstep:step,lerp:mix}=T.MathUtils
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const vec=(...v)=>new T.Vector3(...v)

export function makeCinema(renderer){
  const park=new T.Scene(),weather=makePark(park)
  const camera=new T.PerspectiveCamera(37,1,.022,170)
  const he=makeMinjae(),she=makeSora()
  she.root.scale.setScalar(.946)
  park.add(he.root,she.root)
  const album=makeAlbum(),book=album.root,desk=makeDesk()
  const journal=makeJournal(desk)
  const photos={first:null,last:null}
  const lens=new T.PerspectiveCamera(34,560/440,.03,170)
  lens.position.set(0,1.53,1.54);lens.lookAt(0,1.411,.091)
  /** @param {[number,number,number]} target */
  function frame(aspect,eye,target,angle,width,up=.105){
    camera.clearViewOffset()
    camera.aspect=aspect
    camera.position.fromArray(eye)
    camera.lookAt(...target)
    const distance=camera.position.distanceTo(vec(...target))
    const fit=2*Math.atan(width/(2*distance*aspect))*180/PI
    camera.fov=Math.max(angle,fit)
    camera.setViewOffset(1000*aspect,1000,0,1000*up,1000*aspect,1000)
    camera.updateProjectionMatrix()
  }
  function stand(actor,x,z,yaw){
    actor.root.position.set(x,0,z)
    actor.root.rotation.y=yaw
    actor.root.updateMatrixWorld(true)
  }
  function together(t,evening,pose,voice=''){
    const near=step(pose,0,1)
    stand(he,-.304+.082*near,0,.32-.08*near)
    stand(she,.303-.07*near,.039,-.37+.16*near)
    const look=1-near
    const beckon=look*step(t,.11,.84)*(1-step(t,1.69,2.55))
    const respond=look*step(t,.58,1.41)*(1-step(t,2.53,3.32))
    const breath=look*.009*sin(2*t)
    he.animate(t,{smile:.75+.25*near+.1*respond,yaw:.67*look-.205*near+.09*respond,
      pitch:.088*look+.03+.11*sin(PI*respond),relax:look,
      talk:voice==='민재'&&t<2.7?.7:0,
      left:[-.245+.097*respond,.765+breath+.274*respond,.121+.158*respond],
      right:[.237-.019*respond,.765-breath,.082]})
    she.animate(t+.48,{smile:.91,yaw:-.54*look+.19*near-.096*beckon,pitch:-.07+.085*beckon,
      talk:voice==='소라'&&t<2.85?.71:0,wave:beckon*.92,relax:look,
      left:[-.233+.135*beckon,.765+.525*beckon,.09+.132*beckon],
      right:[.246-.117*beckon,.78+.251*beckon+breath,.12+.079*beckon]})
    he.head.rotation.z-=.094*near
    she.head.rotation.z+=.117*near
    book.visible=evening
    if(evening){
      book.position.set(.23,1.072,.265)
      book.rotation.set(-.12,-.21,.091)
      she.animate(t+.48,{smile:1,yaw:.19,pitch:-.093,
        left:hold(she,-.132,-.064,.013),right:hold(she,.132,-.064,.013)})
      she.head.rotation.z+=.107
    }
  }
  // 한 손에 붙이는 대신 네 손이 같은 앨범 모서리를 따라간다.
  function hold(actor,x,y,z){
    return actor.root.worldToLocal(book.localToWorld(vec(x,y,z))).toArray()
  }
  function blendHand(rest,grip,p){
    return rest.map((n,i)=>mix(n,grip[i],p))
  }
  function pass(cut,t){
    const before=cut==='meet',after=cut==='thanks'||cut==='wish'
    const u=before?0:after?4.3:t
    const lift=step(u,.12,1.54),reach=step(u,.8,1.98)
    const release=step(u,2.27,3.28),take=step(u,2.38,3.89)
    const soften=step(u,3.68,4.22)
    stand(he,-.505,0,1.06-.07*release)
    stand(she,.505,0,-1.04+.31*take)
    book.visible=true
    book.position.set(-.292*(1-lift)+.355*take,
      .944+.188*lift+.048*sin(PI*lift)+.022*take+.004*cos(t*2),
      .242-.043*lift+.038*take)
    book.rotation.set(-.23+.15*take,.28-.29*lift-.38*take,.1*(1-lift)+.105*take)
    he.animate(t,{smile:.5+.33*lift+.17*take,
      pitch:.08+.28*sin(lift*PI)+.16*sin(take*PI)+.045*sin(t*2.2),yaw:.222,
      talk:(cut==='pass'&&u<1.89||cut==='wish'&&t<3)?.78:0,
      left:blendHand(hold(he,-.136,-.051,.013),[-.263,.747,.111],release),
      support:1-release,
      right:blendHand(hold(he,-.101,-.151,-.042),[.258,.774,.15],release)})
    she.animate(t+.62,{smile:.42+.43*reach+.15*take,
      pitch:-.086+.45*lift-.45*soften+.05*sin(t*2.65),
      yaw:-.199-.39*take,
      talk:(before&&t<2.3||cut==='thanks'&&t<3.4)?.76:0,
      support:-reach,
      left:blendHand([-.241,.74,.09],hold(she,.101-.16*take,-.151,-.042+.015*take),reach),
      right:blendHand([.249,.762,.084],hold(she,.135,-.057,.013),reach)})
    she.head.rotation.z+=.085*take
  }
  function stage(evening,t){
    if(book.parent!==park)park.add(book)
    weather(t,evening)
  }
  function capture(evening){
    // 촬영은 게임 카메라 한 대로만 한다. 화면 크기나 실제 기기 카메라에 의존하지 않는다.
    stage(evening,1.92)
    album.open(0,false)
    together(1.92,evening,1)
    const target=new T.WebGLRenderTarget(896,704,{samples:2})
    target.texture.colorSpace=T.SRGBColorSpace
    const {width,height}=target
    const pixels=new Uint8Array(width*height*4)
    renderer.setRenderTarget(target)
    try{
      renderer.render(park,lens)
      renderer.readRenderTargetPixels(target,0,0,width,height,pixels)
    }finally{
      renderer.setRenderTarget(null)
      target.dispose()
    }
    const image=document.createElement('canvas')
    image.width=width;image.height=height
    const g=image.getContext('2d'),out=g.createImageData(width,height)
    for(let y=0;y<height;y++){
      const row=(height-1-y)*width*4
      out.data.set(pixels.subarray(row,row+width*4),y*width*4)
    }
    g.putImageData(out,0,0)
    photos[evening?'last':'first']=image
    return image
  }
  function draw(cut,t,aspect,handmade=false){
    journal.root.visible=false
    const still=reduced.matches
    const motion=still?0:t
    const push=step(motion,0,4.8)
    const mobile=aspect<.85
    if(cut==='open'||cut==='final'){
      if(book.parent!==desk)desk.add(book)
      const p=cut==='final'?1:step(still?3:t,.24,2.12)
      album.print(photos,handmade)
      album.open(p,false)
      book.position.set(.132*p,0,0)
      book.rotation.set(0,0,-.036)
      const eye=[-.052+.08*push,-.209+.11*push,.86]
      frame(aspect,eye,[0,0,0],cut==='final'?39:35,.604,mobile?.091:.105)
      renderer.render(desk,camera)
      return
    }
    const evening=!['spring','picture','resolve'].includes(cut)
    stage(evening,motion)
    album.print(photos,handmade)
    album.open(0,cut==='meet'||cut==='pass')
    if(cut==='spring'){
      together(motion,false,0,'소라')
      frame(aspect,[-.23+.21*push,1.454,2.4-.38*push],[0,1.328,.035],37,1.138,.074)
    }else if(cut==='picture'||cut==='photo'){
      together(motion,evening,1,evening?'민재':'소라')
      frame(aspect,[0,1.536,1.66-.12*push],[0,1.382,.08],40,1.073,.071)
    }else if(cut==='resolve'){
      together(motion,false,0)
      he.animate(motion,{smile:.72,yaw:.21,pitch:.14+.08*sin(motion)})
      frame(aspect,[.67-.18*push,1.58,1.52],[-.208,1.424,.025],32,.78,.093)
    }else{
      pass(cut,still&&cut==='pass'?4.3:t)
      if(cut==='thanks'){
        frame(aspect,[-.76+.14*push,1.492,1.185],[.398,1.358,.08],33,.814,.083)
      }else if(cut==='wish'){
        frame(aspect,[.718-.151*push,1.531,1.467],[-.378,1.39,.053],31,.796,.079)
      }else{
        frame(aspect,[.075-.15*push,1.44,cut==='meet'?2.96-.25*push:2.44-.12*push],
          [0,1.26,.052],37,1.698,.074)
      }
    }
    renderer.render(park,camera)
  }
  function home(aspect,day,total){
    book.visible=false
    journal.update(photos.first,day,total)
    const wide=aspect>=1.23
    const span=wide?Math.max(.62,1.22/aspect):Math.max(1.29,.72/aspect)
    frame(aspect,[0,-.07,1],[0,0,0],2*Math.atan(span/2)*180/PI,.71,wide?0:.315)
    camera.setViewOffset(aspect,1,wide?aspect*.194:0,wide?0:.315,aspect,1)
    renderer.render(desk,camera)
  }
  function reset(){
    photos.first=photos.last=null
  }
  return {draw,capture,photos,reset,home}
}
