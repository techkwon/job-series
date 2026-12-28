import * as T from './vendor/three.module.js'

// 정물 전용. 같은 재질 특성끼리 색을 정점에 굽고 로컬 좌표계에 한 번만 병합한다.
// 별도의 캔버스 표지판, 애니메이션 부품과 반투명 물체의 순서는 그대로 둔다.
export function batch(root){
  root.updateWorldMatrix(true,true)
  const origin=new T.Matrix4().copy(root.matrixWorld).invert()
  const sets=new Map()
  root.traverseVisible(o=>{
    if(o===root||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.moving)return
    const m=o.material,g=o.geometry
    if(!m||Array.isArray(m)||m.transparent||m.map||m.alphaMap||m.normalMap||m.emissiveMap||m.roughnessMap||m.displacementMap||m.aoMap||m.lightMap||m.wireframe)return
    if(!m.isMeshBasicMaterial&&!m.isMeshStandardMaterial&&!m.isMeshLambertMaterial)return
    if(!g?.attributes?.position||!g.attributes.normal||g.morphAttributes.position||g.drawRange.count!==Infinity)return
    const k=[m.type,m.roughness,m.metalness,m.flatShading,m.fog,m.toneMapped,m.depthWrite,m.depthTest,m.side,m.emissive?.getHex(),m.emissiveIntensity,m.polygonOffset,m.polygonOffsetFactor,m.polygonOffsetUnits,m.envMapIntensity,o.renderOrder,o.castShadow,o.receiveShadow,o.layers.mask].join('/')
    if(!sets.has(k))sets.set(k,[])
    sets.get(k).push(o)
  })
  const v=new T.Vector3(),normal=new T.Matrix3(),local=new T.Matrix4()
  for(const all of sets.values()){
    if(all.length<2)continue
    const first=all[0]
    let n=0,m=0
    for(const o of all){
      const geo=o.geometry,count=geo.attributes.position.count
      n+=count;m+=geo.index?.count??count
    }
    const xyz=new Float32Array(n*3),rgb=new Float32Array(n*3),norm=new Float32Array(n*3),uv=new Float32Array(n*2)
    const idx=n>65535?new Uint32Array(m):new Uint16Array(m)
    let start=0,next=0
    for(const o of all){
      const g=o.geometry,a=g.attributes,p=a.position,c=o.material.color
      local.multiplyMatrices(origin,o.matrixWorld)
      const flip=local.determinant()<0
      normal.getNormalMatrix(local)
      for(let i=0;i<p.count;i++){
        const k=(start+i)*3
        v.fromBufferAttribute(p,i).applyMatrix4(local).toArray(xyz,k)
        v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal).toArray(norm,k)
        if(a.uv){uv[(start+i)*2]=a.uv.getX(i);uv[(start+i)*2+1]=a.uv.getY(i)}
        if(a.color&&o.material.vertexColors){
          rgb[k]=a.color.getX(i)*c.r;rgb[k+1]=a.color.getY(i)*c.g;rgb[k+2]=a.color.getZ(i)*c.b
        }else c.toArray(rgb,k)
      }
      const size=g.index?.count??p.count
      for(let i=0;i<size;i++){
        const j=flip?i+2-i%3*2:i
        idx[next++]=start+(g.index?g.index.getX(j):j)
      }
      start+=p.count
      o.removeFromParent()
    }
    const merged=new T.BufferGeometry()
    merged.setAttribute('position',new T.BufferAttribute(xyz,3))
    merged.setAttribute('normal',new T.BufferAttribute(norm,3))
    merged.setAttribute('color',new T.BufferAttribute(rgb,3))
    merged.setAttribute('uv',new T.BufferAttribute(uv,2))
    merged.setIndex(new T.BufferAttribute(idx,1))
    const mat=first.material.clone()
    mat.color.set(0xffffff)
    mat.vertexColors=true
    const part=new T.Mesh(merged,mat)
    part.name=root.name+' · 고정 장식'
    part.castShadow=first.castShadow;part.receiveShadow=first.receiveShadow
    part.renderOrder=first.renderOrder;part.layers.mask=first.layers.mask
    root.add(part)
  }
  return root
}
