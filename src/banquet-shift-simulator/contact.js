import * as T from './vendor/three.module.js'
// 반너비, 반깊이, 사각형 정도, 진하기, 빛 반대쪽으로 밀리는 거리
export const footprint={
  plate:[.168,.168,0,.46,.012],
  glass:[.064,.064,0,.55,.012],
  fork:[.028,.132,1,.4,.004],
  knife:[.022,.13,1,.4,.004]
}
export function settle(contact,name,[x,y,z],yaw=0,lift=0){
  const size=footprint[name]
  if(!size)return
  const [w,d,square,strength,drift]=size
  contact(x+.6*drift,y,z-.8*drift,w,d,yaw,strength,square,lift)
}

export function contactLayer(scene){
  const limit=72
  const geometry=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
  const weight=new T.InstancedBufferAttribute(new Float32Array(limit*2),2)
  weight.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('contact',weight)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec2 contact;
      varying vec2 vArea,vContact;
      void main(){
        vArea=uv*2.-1.;
        vContact=contact;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 vArea,vContact;
      void main(){
        float n=mix(2.,7.,vContact.y);
        vec2 a=abs(vArea);
        float d=pow(pow(a.x,n)+pow(a.y,n),1./n);
        float alpha=vContact.x*(1.-smoothstep(.5,1.,d));
        if(alpha<.004)discard;
        gl_FragColor=vec4(.055,.025,.022,alpha);
        #include <colorspace_fragment>
      }`
  })
  const layer=new T.InstancedMesh(geometry,material,limit)
  layer.name='식기와 안내물의 접지 그림자'
  layer.instanceMatrix.setUsage(T.DynamicDrawUsage)
  layer.frustumCulled=false
  layer.renderOrder=.5
  layer.visible=false
  scene.add(layer)

  const pose=new T.Matrix4(),scale=new T.Vector3(),sample=new Float32Array(16)
  const matrices=layer.instanceMatrix.array,weights=weight.array
  let count=0,moved=false,changed=false
  function contact(x,y,z,w,d,yaw=0,strength=.45,square=0,lift=0){
    const height=Math.max(0,lift),fade=1-T.MathUtils.smoothstep(height,0,.15)
    if(fade<=0||count>=limit)return
    const spread=1+height*3
    pose.makeRotationY(yaw).scale(scale.set(w*spread,1,d*spread)).setPosition(x,y,z)
    sample.set(pose.elements)
    const m=count*16,p=count*2,power=Math.fround(strength*fade)
    for(let i=0;i<16;i++)if(matrices[m+i]!==sample[i]){
      matrices.set(sample,m);moved=true
      break
    }
    if(weights[p]!==power||weights[p+1]!==square){
      weights[p]=power;weights[p+1]=square;changed=true
    }
    count++
  }
  function begin(){count=0}
  function flush(){
    layer.count=count
    layer.visible=count>0
    if(moved)layer.instanceMatrix.needsUpdate=true
    if(changed)weight.needsUpdate=true
    moved=changed=false
  }
  return {contact,begin,flush}
}
