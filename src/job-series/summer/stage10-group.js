import * as T from './vendor/three.module.js'
import {group,box,mat} from './kit.js'
import {batch} from './batch.js'
import {mealGroups} from './ep10-orders.js'
import {rail,rod,placard,logo,footprint,red,milk,butter,dark,teal} from './stage10-food.js'

// 혼자서 열한 잔을 들어 올리지 않는다. 두 칸씩 보온 받침을 채워 두고
// 주문표만 담당자에게 건네면 여러 사람이 나누어 가져갈 수 있다.
const colors={cola:'#cb3a39',juice:'#e98332',lime:'#269472'}
function makeSet(){
  const g=new T.Group()
  g.name='버거와 감자, 음료 한 세트'
  const packageBody=group(g,-.032,.002,-.005)
  rail(packageBody,'#e5aa5e',0,.013,0,.101,.026,.094,.008)
  rail(packageBody,red,0,.026,0,.11,.006,.099,.008)
  rail(packageBody,'#fff2cc',0,.043,0,.105,.03,.095,.01)
  box(packageBody,'#d84030',-.034,.058,0,.012,.002,.091)
  box(packageBody,'#d84030',-.034,.044,.047,.012,.029,.002)
  logo(packageBody,.006,.06,0,.058).rotation.x=-Math.PI/2
  const fries=group(g,.047,.001,-.048)
  rail(fries,'#a62620',0,.025,0,.062,.048,.033,.005)
  box(fries,butter,0,.034,.017,.06,.007,.003)
  for(let i=-3;i<=3;i++){
    const h=.041+.012*Math.cos(1.87*i)
    box(fries,i%2?'#fdb234':'#ffdb79',i*.008,.048+h*.22,i%2*.005,.007,h,.008).rotation.z=-.083*i
  }
  const cup=group(g,.054,.004,.024)
  rod(cup,milk,0,.005,0,.022,.01,.022,12)
  rod(cup,milk,0,.074,0,.029,.009,.029,16)
  rod(cup,'#e2bd97',0,.079,0,.026,.005,.026,16)
  rod(cup,milk,0,.082,0,.023,.005,.023,16)
  box(cup,red,.006,.088,.001,.004,.017,.004).rotation.z=-.11
  batch(g)
  const drink=rod(g,red,.054,.042,.024,.022,.065,.027,16)
  drink.name='음료'
  return g
}

export function collection(parent){
  const pickup=group(parent,0,.91,.013)
  pickup.name='단체 주문 대기대'
  const meals=[]
  const racks=[]
  const unit=makeSet()
  for(let i=0;i<11;i++)meals.push(unit.clone())
  for(let i=0;i<3;i++){
    const base=group(pickup),body=group(base)
    base.name='분담 받침 '+(i+1)
    rail(body,dark,0,.012,0,.395,.024,.418,.024)
    rail(body,i===2?teal:red,0,.028,0,.389,.017,.413,.025)
    rail(body,'#ffe79c',0,.037,0,.362,.006,.369,.018)
    box(body,'#a54d24',0,.042,0,.003,.004,.37)
    box(body,'#a54d24',0,.042,0,.359,.004,.003)
    batch(body)
    footprint(base,0,-.004,0,.497,.512)
    const tag=placard(base,.253,.091)
    tag.position.set(0,.055,.222)
    tag.rotation.x=-.65
    racks.push({base,tag})
  }
  const slip=group(parent)
  slip.name='단체 주문 인계표'
  const sheet=placard(slip,.512,.125)
  rail(slip,milk,0,0,-.016,.535,.023,.147,.012).rotation.x=Math.PI/2
  const clip=group(pickup,0,.018,.421)
  rail(clip,'#673331',0,0,0,.762,.035,.203,.024)
  rail(clip,'#ffc278',0,.018,0,.751,.019,.194,.017)
  batch(clip)
  let last=''
  function update(quantity,number,flavor){
    const key=quantity+'/'+number+'/'+flavor
    if(key===last)return
    last=key
    const lots=mealGroups(quantity)
    const color=mat(colors[flavor]||red)
    sheet.userData.show('매장 '+number+' · '+quantity+'세트',teal)
    for(const m of meals)m.removeFromParent()
    let i=0
    racks.forEach(({base,tag},j)=>{
      base.visible=j<lots.length
      if(!base.visible)return
      base.position.x=(j-(lots.length-1)/2)*.436
      tag.userData.show(lots[j]+'세트',dark)
      for(let k=0;k<lots[j];k++){
        const m=meals[i++]
        m.getObjectByName('음료').material=color
        m.position.set((k%2-.5)*.178,.041,(Math.floor(k/2)-.5)*.179)
        base.add(m)
      }
    })
  }
  return {pickup,slip,update}
}

