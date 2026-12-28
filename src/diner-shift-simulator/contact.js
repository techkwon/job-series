import * as T from './vendor/three.module.js'

const LIMIT=40,{smoothstep}=T.MathUtils

// userData.contact = [가로 반경, 세로 반경, 사각형 정도, 짙은 중심 비율, 세기]
export function makeContacts(scene,supportAt){
  const geometry=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
  const data=new T.InstancedBufferAttribute(new Float32Array(LIMIT*3),3)
  data.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('contact',data)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      attribute vec3 contact;
      varying vec2 p;
      varying vec3 c;
      void main(){
        p=position.xz;c=contact;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      varying vec3 c;
      void main(){
        vec2 q=abs(p),q3=q*q*q;
        float d=mix(length(q),pow(dot(q3,q3),1./6.),c.y);
        float a=(1.-smoothstep(c.z,1.,d))*c.x;
        if(a<.004)discard;
        gl_FragColor=vec4(.055,.022,.012,a);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.InstancedMesh(geometry,material,LIMIT)
  mesh.name='식기 접촉 음영'
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.renderOrder=-1 // 김과 얼룩보다 먼저 그린다.
  mesh.count=0
  scene.add(mesh)

  const world=new T.Matrix4(),local=new T.Matrix4()
  let n=0
  function put(node,attached){
    const c=node.userData.contact
    if(c&&n<LIMIT){
      node.updateWorldMatrix(true,false)
      world.copy(node.matrixWorld)
      let lift
      if(attached){
        node.userData.contactRest??=node.position.y
        lift=Math.max(0,node.position.y-node.userData.contactRest)
      }else{
        const e=world.elements,y=supportAt(e[12],e[13],e[14])
        lift=e[13]-y
        e[13]=y
      }
      const strength=c[4]*(1-smoothstep(lift,.006,.1))
      if(strength>.01){
        local.makeScale(c[0],1,c[1]).setPosition(0,.0015,0)
        world.multiply(local)
        mesh.setMatrixAt(n,world)
        data.setXYZ(n,strength,c[2],c[3])
        n++
      }
    }
    for(const child of node.children)if(child.visible&&(child.userData.contact||child.children.length))put(child,true)
  }
  return objects=>{
    n=0
    for(const object of objects.values())if(object.visible)put(object,false)
    mesh.count=n
    mesh.visible=n>0
    if(n){
      mesh.instanceMatrix.needsUpdate=true
      data.needsUpdate=true
    }
  }
}
