import * as T from './vendor/three.module.js'

// 한 장면의 모든 접지 음영을 draw 한 번으로 그린다. 매 프레임 새 객체를 만들지 않는다.
export function makeContacts(scene,capacity=24){
  const geometry=new T.PlaneGeometry(1,1)
  geometry.rotateX(-Math.PI/2)
  const data=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
  data.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('contact',data) // 폭, 깊이, 번짐, 농도
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 contact;
      varying vec2 vPoint;
      varying vec4 vContact;
      void main(){
        vContact=contact;
        vPoint=position.xz*(contact.xy+2.*contact.z);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(vPoint.x,0.,vPoint.y,1.);
      }`,
    fragmentShader:`
      varying vec2 vPoint;
      varying vec4 vContact;
      void main(){
        vec2 q=abs(vPoint)-vContact.xy*.5;
        float d=length(max(q,0.))+min(max(q.x,q.y),0.);
        float a=1.-smoothstep(-.3*vContact.z,vContact.z,d);
        gl_FragColor=vec4(.055,.04,.085,a*vContact.w);
      }`
  })
  const mesh=new T.InstancedMesh(geometry,material,capacity)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.name='상자와 안전화 접지 음영'
  mesh.frustumCulled=false
  mesh.renderOrder=-1
  mesh.visible=false
  scene.add(mesh)
  const matrix=new T.Matrix4()
  let count=0
  return {
    begin(){count=0},
    // air: 받침면에서 뜬 높이. 높을수록 넓고 옅어진다.
    add(x,y,z,width,depth,yaw=0,air=0,strength=1){
      const alpha=.52*strength/(1+air*5)
      if(count>=capacity||alpha<.01)return
      mesh.setMatrixAt(count,matrix.makeRotationY(yaw).setPosition(x,y,z))
      data.setXYZW(count++,width,depth,.15+air*.32,alpha)
    },
    finish(){
      mesh.count=count
      mesh.visible=count>0
      if(!count)return
      mesh.instanceMatrix.needsUpdate=true
      data.needsUpdate=true
    }
  }
}
