import * as T from './vendor/three.module.js'

// 차종별 지붕: 반폭, 반길이, 진행 방향 중심, 높이
const roofs={
  compact:[.62,1.01,-.215,1.438],
  taxi:[.62,.865,-.09,1.408],
  van:[.63,1.42,-.14,1.807],
  truck:[.74,1.57,-.14,2.05]
}
const slots=64,stride=16

export function makeRoadShade(scene,sun,renderer){
  // 방향은 그대로 두고 마을 전체가 들어오도록 거리만 늘린다.
  sun.position.multiplyScalar(3.4)
  sun.castShadow=true
  const map=sun.shadow
  const pixels=innerWidth<900?1536:2048
  map.mapSize.set(pixels,pixels)
  Object.assign(map.camera,{left:-57,right:57,top:50,bottom:-50,near:30,far:140})
  map.camera.updateProjectionMatrix()
  map.bias=-.0005
  map.normalBias=.06
  map.radius=1.6
  map.autoUpdate=false

  // 눈·비·야간 노면 셰이더 위에 건물 그늘을 다시 얹는다.
  const layer=new T.Mesh(new T.PlaneGeometry(94,94),new T.ShadowMaterial({depthWrite:false}))
  layer.name='날씨 노면 위 건물 그늘'
  layer.rotation.x=-Math.PI/2
  layer.position.y=.0045
  layer.renderOrder=2
  layer.receiveShadow=true
  scene.add(layer)

  const plane=new T.PlaneGeometry(),geometry=new T.InstancedBufferGeometry()
  geometry.index=plane.index
  for(const key of ['position','uv'])geometry.setAttribute(key,plane.getAttribute(key))
  const data=new Float32Array(slots*stride)
  const buffer=new T.InstancedInterleavedBuffer(data,stride)
  buffer.setUsage(T.DynamicDrawUsage)
  for(const [i,key] of ['place','lower','upper','crown'].entries())
    geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,4,i*4))
  geometry.instanceCount=0

  const uniforms=T.UniformsUtils.merge([T.UniformsLib.lights,{
    ray:{value:sun.position.clone().normalize()},
    tint:{value:new T.Color()},
    strength:{value:.3}
  }])
  const material=new T.ShaderMaterial({
    uniforms,lights:true,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      #include <common>
      #include <shadowmap_pars_vertex>
      attribute vec4 place,lower,upper,crown;
      uniform vec3 ray;
      varying vec2 at;
      varying vec4 vLower,vUpper;
      varying vec3 vCrown,vRay;
      varying float vRange;
      void main(){
        vec2 f=place.zw,s=vec2(-f.y,f.x);
        vec3 r=vec3(dot(ray.xz,s),ray.y,dot(ray.xz,f));
        if(abs(r.x)<.001)r.x=.001;
        if(abs(r.z)<.001)r.z=.001;
        float tall=max(upper.w,crown.y+crown.z);
        vec2 drift=-r.xz/r.y*tall;
        vec2 reach=vec2(max(lower.x,upper.x),max(lower.y,abs(upper.z)+upper.y))+.22;
        at=mix(-reach+min(drift,vec2(0.)),reach+max(drift,vec2(0.)),uv);
        vec2 ground=place.xy+s*at.x+f*at.y;
        vec4 worldPosition=vec4(ground.x,crown.w,ground.y,1.);
        vec3 transformedNormal=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
        vLower=lower;vUpper=upper;vCrown=crown.xyz;vRay=r;
        vRange=length(cameraPosition.xz-ground);
        gl_Position=projectionMatrix*viewMatrix*worldPosition;
        #include <shadowmap_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <packing>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      uniform vec3 tint;
      uniform float strength;
      varying vec2 at;
      varying vec4 vLower,vUpper;
      varying vec3 vCrown,vRay;
      varying float vRange;
      // 지면에서 태양으로 가는 선이 상자를 통과한 길이로 농도를 정한다.
      // 가까운 접점은 선명하고 높은 부분의 그림자는 부드럽다.
      float boxShade(vec3 a,vec3 b){
        vec3 o=vec3(at.x,0.,at.y);
        vec3 p=(a-o)/vRay,q=(b-o)/vRay;
        vec3 n=min(p,q),m=max(p,q);
        float enter=max(max(n.x,n.y),max(n.z,0.));
        float leave=min(m.x,min(m.y,m.z));
        return smoothstep(0.,.05+.16*enter,leave-enter);
      }
      void main(){
        float shade=boxShade(vec3(-vLower.x,vLower.z,-vLower.y),vLower.xwy);
        shade=max(shade,boxShade(
          vec3(-vUpper.x,vLower.w,vUpper.z-vUpper.y),
          vec3(vUpper.x,vUpper.w,vUpper.z+vUpper.y)));
        vec3 c=vec3(-at.x,vCrown.y,vCrown.x-at.y);
        float d=length(c-vRay*dot(c,vRay));
        float head=1.-smoothstep(vCrown.z*.7,vCrown.z*1.15+.001,d);
        shade=max(shade,head*step(.01,vCrown.z));
        // 스쿠터의 좁은 바퀴와 상체 사이를 둥근 어깨로 연결한다.
        if(vCrown.z>0.&&vLower.y>.5){
          vec3 chest=vec3(-at.x,1.15,.008-at.y);
          float radius=length(chest-vRay*dot(chest,vRay));
          shade=max(shade,1.-smoothstep(.21,.32,radius));
        }
        // 이미 건물 그늘인 곳은 태양 그림자를 겹쳐 어둡게 하지 않는다.
        float alpha=shade*getShadowMask()*strength*(1.-smoothstep(18.,34.,vRange));
        if(alpha<.004)discard;
        gl_FragColor=vec4(tint,alpha);
        #include <colorspace_fragment>
      }`
  })
  const moving=new T.Mesh(geometry,material)
  moving.name='라이더·차량·보행자의 태양 그림자'
  moving.frustumCulled=false
  moving.receiveShadow=true
  moving.renderOrder=2
  scene.add(moving)

  let count=0
  function put(x,z,dx,dz,w,l,y0,y1,uw,ul,uc,top,hf,hy,hr,ground){
    if(count>=slots)return
    let i=count++*stride
    data[i++]=x;data[i++]=z;data[i++]=dx;data[i++]=dz
    data[i++]=w;data[i++]=l;data[i++]=y0;data[i++]=y1
    data[i++]=uw;data[i++]=ul;data[i++]=uc;data[i++]=top
    data[i++]=hf;data[i++]=hy;data[i++]=hr;data[i]=ground
  }
  return {
    // 마을만 남기고 한 번 굽는다. 이후 매 프레임 그림자 패스는 없다.
    bake(camera){
      const hidden=scene.children.filter(o=>o.visible&&!o.isLight&&!(o.isInstancedMesh&&o.castShadow))
      for(const o of hidden)o.visible=false
      map.needsUpdate=true
      try{renderer.render(scene,camera)}finally{for(const o of hidden)o.visible=true}
    },
    mood(period,weather){
      const [base,live,color]=period==='night'?[weather==='clear'?.11:.16,.26,'#080d20']:
        weather==='snow'?[.32,.36,'#4c6489']:
        weather==='rain'?[.20,.28,'#141c2e']:
        period==='dusk'?[.16,.32,'#23162c']:[0,.34,'#1c1930']
      layer.visible=base>0
      layer.material.opacity=base
      layer.material.color.set(color)
      uniforms.tint.value.set(color)
      uniforms.strength.value=live
    },
    begin(){count=0},
    rider(bike){
      const a=bike.rotation.y,p=bike.position
      put(p.x,p.z,-Math.cos(a),Math.sin(a),.119,.813,.084,.812,.259,.362,-.762,1.35,.034,1.54,.189,.027)
    },
    person(x,z,yaw,height,ground){
      put(x,z,Math.sin(yaw),Math.cos(yaw),.15,.11,0,.8*height,
        .21,.13,0,1.36*height,0,1.46*height,.19*height,ground)
    },
    cars(cars,camera){
      const eye=camera.position,e=camera.matrixWorld.elements
      for(const c of cars){
        const x=c.x-eye.x,z=c.z-eye.z
        if(x*x+z*z>1156||x*e[8]+z*e[10]>3)continue
        const [w,l,mid,top]=roofs[c.kind]||roofs.compact
        put(c.x,c.z,c.dx,c.dz,.72,c.half,.08,.82,w,l,mid,top,0,0,0,.027)
      }
    },
    end(){
      geometry.instanceCount=count
      moving.visible=count>0
      buffer.needsUpdate=true
    }
  }
}
