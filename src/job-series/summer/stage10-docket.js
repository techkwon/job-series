import {group,box,mat} from './kit.js'
import {rail,rod,orb,footprint,red,teal,milk} from './stage10-food.js'
import {batch} from './batch.js'
import {workHands} from './stage10-hands.js'

// 세로 화면의 접수대에는 영수증 원지와 표꽂이, 당겨 쓰는 받침을 함께 둔다.
// 손을 떼고 난 뒤에도 영수증의 번호와 조건은 원래 자리에 남는다.
export function docketDesk(root,actors){
  const back=group(root,0,.91,-.558),rack=group(back)
  const front=group(root,0,.908,0),pad=group(front)
  const bronze='#ae6c37',rim='#354054',metal='#859ea5'
  rail(rack,rim,0,.172,0,1.731,.352,.118,.031)
  rail(rack,metal,0,.36,0,1.73,.037,.217,.023)
  rail(rack,red,0,.324,.059,1.687,.036,.029,.012)
  for(let i=-9;i<=9;i++){
    box(rack,'#ffc978',i*.09,.313,.079,.028,.013,.008)
    box(rack,'#a6b7bb',i*.09,.21,.063,.024,.119,.008)
  }
  const lit=mat('#ffe8b2',false)
  box(rack,lit,0,.362,.109,1.629,.011,.004)
  for(let i=0;i<2;i++){
    const roll=group(rack,-.67+.281*i,.451,0)
    rod(roll,milk,0,0,0,.078,.266,.078,25).rotation.z=Math.PI/2
    for(const s of [-1,1])rod(roll,'#b97844',s*.134,0,0,.033,.006,.033).rotation.z=Math.PI/2
    rail(roll,'#fff8e1',0,-.04,.075,.235,.01,.119,.01).rotation.x=1.42
    for(let j=0;j<5;j++)box(roll,'#b08567',-.082+j*.041,-.076,.089,.023,.003,.005)
  }
  for(let i=0;i<4;i++){
    const c=group(rack,.257+.134*i,.38,0)
    rail(c,i%2?teal:'#d45543',0,.044,0,.114,.086,.165,.016)
    box(c,'#fff1c7',0,.048,.084,.046,.018,.006)
    for(let j=0;j<3-i%2;j++){
      const slip=box(c,milk,0,.123+j*.019,-.03+j*.02,.079,.11,.014)
      slip.rotation.y=(i-1.5)*.076+j*.023
    }
  }
  const bell=group(rack,-.077,.378,0)
  rod(bell,bronze,0,.014,0,.106,.028,.103,24)
  orb(bell,'#efb856',0,.036,0,.084,.067,.083)
  rod(bell,rim,0,.112,0,.008,.031)
  rod(bell,'#ffd882',0,.133,0,.029,.011)
  batch(rack)
  const guide=group(pad,0,.028,.545)
  rail(guide,'#54333b',0,.003,0,1.02,.036,.498,.043)
  rail(guide,'#25796f',0,.021,0,.999,.013,.48,.029)
  for(const s of [-1,1])box(guide,'#a8d2b7',0,.029,s*.214,.891,.003,.005)
  for(let j=0;j<3;j++){
    rail(guide,milk,-.147,.037+j*.004,.035,.568,.003,.273,.008).rotation.y=.027*j
  }
  for(let i=0;i<3;i++)box(guide,'#d6bda2',-.167,.052,.087+i*.031,.387,.001,.006)
  const pen=group(guide,.265,.046,.113)
  pen.rotation.y=-.168
  rod(pen,'#234568',0,0,0,.017,.273).rotation.z=Math.PI/2
  rod(pen,'#e8b864',-.15,0,0,.003,.054,.017).rotation.z=-Math.PI/2
  rod(pen,'#e6b452',.093,0,0,.018,.014).rotation.z=Math.PI/2
  box(pen,'#ffde84',.097,.017,0,.09,.006,.007)
  batch(pad)
  footprint(front,0,.004,.546,1.19,.624)
  const grip=workHands(front,actors)
  return f=>{
    const {step,aspect}=f
    const queue=step?.scene==='queue'
    back.visible=queue&&aspect<1.18
    const first=!!step?.checkSlip
    front.visible=queue&&aspect<.857&&first
    if(!front.visible)return
    const n=f.reduced?0:.006*Math.sin(f.t*2)
    grip(f.role,[-.356,.093,.764+n,.665,.127,.066,.164,.249],[])
  }
}
