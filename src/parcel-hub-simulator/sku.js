import * as T from './vendor/three.module.js'
import {sculpt} from './minjae.js'
import {box,plane,decal,words,star} from './kit.js'

const models=[]
const cream='#ffebc5',navy='#283747',red='#cf4a43',teal='#1d7974'
const {PI,sin,cos}=Math

function book(root){
  box(root,'#36868b',0,.25,0,.382,.5,.093)
  box(root,'#fff3d7',.008,.251,0,.36,.482,.077)
  for(const s of [-1,1])box(root,teal,0,.25,s*.044,.382,.5,.011)
  const cover=decal((g,w,h)=>{
    g.fillStyle='#214a73';g.fillRect(0,0,w,h)
    g.lineWidth=6;g.strokeStyle='#e0b868';g.strokeRect(14,14,w-28,h-28)
    words(g,'별을 찾는 밤',192,98,49,cream,330)
    for(const [x,y,r] of [[87,214,11],[164,294,12],[302,252,8],[266,164,12],[135,192,7]])star(g,x,y,r,'#fff7cb')
    g.fillStyle='#ffe4a4';g.beginPath();g.arc(211,227,65,0,2*PI);g.fill()
    g.fillStyle='#214a73';g.beginPath();g.arc(233,211,56,0,2*PI);g.fill()
    for(let i=0;i<3;i++){
      g.fillStyle=['#47827c','#5da990','#2f726b'][i];g.beginPath()
      g.ellipse(82+115*i,435+i*23,179,109,0,0,2*PI);g.fill()
    }
    g.fillStyle='#ffcb89';g.fillRect(147,331,94,76)
    g.fillStyle='#dc6651';g.beginPath();g.moveTo(125,342);g.lineTo(194,282);g.lineTo(262,342);g.fill()
    g.fillStyle='#46435a';g.fillRect(181,363,24,44)
  },384,512)
  plane(root,cover,.005,.25,.051,.364,.49)
}

function radio(root){
  box(root,'#9a5131',0,.228,0,.714,.44,.27)
  box(root,'#f4bd77',0,.23,.127,.689,.404,.028)
  box(root,'#392c33',-.135,.23,.145,.36,.35,.016)
  const detail=decal((g,w,h)=>{
    g.fillStyle='#573e37';g.fillRect(0,0,w,h)
    for(let j=0;j<24;j++)for(let i=0;i<25;i++){
      g.fillStyle='#251e26';g.beginPath();g.arc(i*12+4+(j%2)*6,j*12+7,3.7,0,2*PI);g.fill()
    }
    words(g,'♪',235,243,37,'#ffe1a2')
  },292,292)
  plane(root,detail,-.135,.23,.156,.346,.337)
  box(root,navy,.191,.322,.145,.236,.078,.027)
  box(root,'#86c4a9',.191,.324,.16,.21,.052,.009)
  root.add(sculpt('주파수 다이얼',({oval,panel,sweep})=>{
    for(const x of [.122,.255]){
      oval(navy,x,.148,.161,.059,.059,.027)
      oval(cream,x,.148,.179,.051,.051,.026)
      sweep('#a97147',[[x,.154,.206],[x+.01,.188,.197]],.004)
    }
    for(let i=0;i<14;i++){
      const x=.094+i*.015
      panel(navy,[[x,.319,.166],[x,.34,.166],[x+.003,.34,.166],[x+.003,.319,.166]])
    }
    panel(red,[[.166,.305,.168],[.166,.35,.168],[.172,.35,.168],[.172,.305,.168]])
    for(const x of [-.222,.222])oval(navy,x,.021,0,.052,.019,.093)
    sweep(navy,[[-.26,.443,0],[-.254,.487,0],[.254,.487,0],[.26,.443,0]],.015,.038)
  }))
}

export function makeProduct(i){
  if(models[i])return models[i].clone()
  const root=new T.Group()
  if(i===0)book(root)
  else if(i===5)radio(root)
  else root.add(sculpt(['','머그컵','농구공','노란 우비','곰 인형'][i],({shell,oval,sweep,panel})=>{
    if(i===1){
      shell('#5fafae',[[.006,0,0],[.007,.174,.174],[.038,.191,.191],[.46,.213,.213],[.496,.213,.213],[.5,.20,.20],[.493,.189,.189],[.39,.185,.185],[.06,.164,.164],[.051,0,0]],40)
      shell(cream,[[.451,.214,.214],[.48,.214,.214]],40)
      sweep('#5fafae',[[.198,.398,0],[.352,.37,0],[.362,.219,0],[.207,.122,0]],.039,.045,[0,0,1],false,18)
      for(let k=0;k<5;k++){
        const a=k*PI*.4
        oval('#fff6d9',.058*sin(a),.256+.058*cos(a),.202,.038,.051,.008,-a)
      }
      oval('#ffc547',0,.256,.213,.037,.037,.009)
    }else if(i===2){
      oval('#e77435',0,.25,0,.249,.249,.249,0,32,24)
      for(let n=0;n<4;n++){
        const pts=[]
        for(let j=0;j<=48;j++){
          const a=2*PI*j/48
          const u=n===0?0:n===1?PI/2:(n===2?1:-1)*(.76+.235*cos(2*a))
          pts.push([.249*sin(u)*cos(a),.25+.249*sin(a),.249*cos(u)*cos(a)])
        }
        sweep('#482d2d',pts,.0055,.0055,[1,0,0],false,48)
      }
    }else if(i===3){
      const yellow='#ffbc24'
      shell(yellow,[[.018,.19,.112],[.077,.19,.117],[.29,.149,.096],[.34,.151,.096],[.378,.085,.071]])
      oval(yellow,0,.397,-.012,.145,.103,.11)
      oval('#d79023',0,.413,.067,.103,.058,.042)
      for(const s of [-1,1]){
        sweep(yellow,[[s*.125,.311,0],[s*.199,.24,.02],[s*.23,.114,.025]],.059,.059)
        sweep(cream,[[s*.222,.147,.025],[s*.228,.123,.025]],.061,.061)
        oval('#e79016',s*.096,.143,.09,.058,.045,.012)
        panel(cream,[[s*.15,.165,.105],[s*.044,.165,.105],[s*.044,.187,.105],[s*.15,.187,.105]])
      }
      for(let j=0;j<4;j++)oval(navy,0,.117+j*.061,.115-j*.005,.012,.012,.009)
    }else{
      const fur='#bf7549'
      oval(fur,0,.18,0,.139,.158,.118)
      oval('#ffdc9d',0,.166,.086,.093,.117,.04)
      for(const s of [-1,1]){
        oval(fur,s*.131,.435,0,.068,.065,.055)
        oval('#f5b381',s*.131,.435,.035,.045,.044,.03)
        oval(fur,s*.143,.196,0,.053,.107,.061,s*.43)
        oval(fur,s*.103,.066,.051,.074,.066,.09)
        oval(cream,s*.103,.066,.123,.046,.042,.019)
      }
      oval(fur,0,.359,.016,.16,.134,.133)
      for(const s of [-1,1])oval(navy,s*.062,.377,.142,.014,.017,.011)
      oval('#ffe5c2',0,.331,.137,.077,.055,.031)
      oval('#462926',0,.346,.166,.028,.019,.013)
      for(const s of [-1,1])oval(red,s*.043,.237,.126,.046,.032,.022,-s*.19)
    }
  }))
  models[i]=root
  return root.clone()
}
