// 취재·수기에서 가져온 판단을 가상의 식당에서 연습한다. 금액과 대화는 이 게임용이다.
// RESEARCH.md 3절의 아홉 사례와 guide.html의 case1~case9 순서를 유지한다.
const target=(id,label,detail,prop)=>({id,label,detail,prop})
const item=(id,label,to,why,prop='slip',coop=false)=>({id,label,to,why,prop,coop})
const won=n=>n.toLocaleString('ko-KR')+'원'
const shortWon=n=>n%10000===0?n/10000+'만 원':n<10000?n/1000+'천 원':Math.floor(n/10000)+'만'+(n%10000)/1000+'천'

export function incident(seed){
  const number=seed>>>0,story=1+number%9
  const variant=Math.floor(number/9),other=!!(variant%2)
  const seat=1+Math.floor(variant/2)%4,next=seat%4+1
  const first=seat+'번',second=next+'번'
  function scene(title,actor,ask,info,followup,reply,items,targets){
    // 같은 종류의 전표도 자리가 달라진다. 정답은 화면 위치 대신 실제 목적지로 판정한다.
    const shift=(Math.floor(variant/2)+story)%targets.length
    const order=targets.slice(shift).concat(targets.slice(0,shift))
    if(Math.floor(variant/5)%2&&targets.length===3)order.reverse()
    return {
      id:'incident',mode:'incident',story,title,info,followup,reply,choice:true,sequence:true,actor,
      items:[{id:'request',label:ask},...items],targets:order
    }
  }
  switch(story){
    case 1:{
      const assigned=other?'window':'inside'
      return scene('상추는 누가 갈까요?','senior','동료 확인',
        '두 식탁에서 상추를 더 찾으세요. 같은 자리에 두 번 가지 않도록 은정 선배에게 물어봐요.',
        '“제가 '+(other?'창가':'안쪽')+'를 맡았어요.” 선배가 맡은 자리에 표시하고 다른 식탁에 상추를 드려요.',
        '“표시해 줘서 서로 같은 식탁에 가지 않았어요. 두 팀 다 받으셨대요.”',
        [item('owner','동료 담당표',assigned,'은정 선배가 맡았다고 한 위치와 식탁 번호를 함께 확인해요.','flag',true),
          item('lettuce','추가 상추',other?'inside':'window','담당표를 둔 쪽은 동료가 가요. 나머지 한 팀 몫이에요.','lettuce')],
        [target('window',first,'창가','window'),target('inside',second,'안쪽','bench')])
    }
    case 2:{
      const size=other?'중간':'작은'
      return scene('고르는 시간','customer','안내 묻기',
        '새 메뉴를 궁금해하세요. 점자 메뉴판을 직접 보실지, 가격을 읽어 드릴지 여쭤봐요.',
        other?'“점자 메뉴판을 제가 읽을게요.” 메뉴판을 건네고, 손님이 고른 중간 접시 전표를 보내요.':
          '“종류와 가격을 읽어 주세요.” 서윤이 볼 가격표를 놓고, 손님이 고른 작은 접시 전표를 보내요.',
        '“다음에도 제가 고를 수 있겠어요.” 손님이 고른 '+size+' 접시를 주방에 전했어요.',
        [item('guide',other?'점자 메뉴판':'안내용 가격표',other?'guest':'host',
          other?'손님이 직접 읽기를 원하세요. 메뉴판을 손님 앞으로 옮겨요.':'서윤이 가격을 읽어 드릴 수 있도록 안내대에 놓아요.',other?'menu':'prices'),
          item('order',size+' 접시 전표','kitchen','손님이 선택한 크기가 적힌 조리 전표는 주방으로 보내요.','order',true)],
        [target('guest','손님','손님 자리','plate'),target('host','서윤','안내대','stand'),target('kitchen','주방','조리 전표','bell')])
    }
    case 3:{
      return scene('서로 다른 맵기 요청','cook','다시 묻기',
        '두 분이 “덜 맵게”라고 하셨어요. 양념을 줄일지 따로 받을지 한 분씩 확인해요.',
        '“'+(other?'창가는 양념을 적게, 통로는 따로':'창가는 양념을 따로, 통로는 적게')+' 주세요.” 두 줄로 나눠 적고 조리 가능 여부를 확인해요.',
        '“줄이는 것과 따로 담는 건 다르죠. 이미 양념된 재료부터 확인하고 답할게요.”',
        [item('less','양념 적게',other?'window':'aisle','양념을 줄여 달라는 분의 좌석을 다시 확인해요.','less'),
          item('apart','양념 따로',other?'aisle':'window','이 종지는 양념을 직접 넣고 싶다는 분의 표시예요.','sauce'),
          item('check','조리 확인표','kitchen','바꿀 수 있다고 미리 약속하지 않고 주방에 확인해요.','order',true)],
        [target('window','창가','창가 손님','window'),target('aisle','통로','통로 손님','bench'),target('kitchen','주방','조리 확인','bell')])
    }
    case 4:{
      const blocked=other?'창가':'안쪽'
      return scene('그릇을 들기 전에','senior','통로 점검',
        '뜨거운 국물이 주방에 있어요. 그릇은 그대로 두고 동료와 두 통로를 살펴봐요.',
        '“'+blocked+' 길에는 유모차가 있어요. 반대편은 비었어요.” 막힌 길을 표시하고 동료에게 다른 길을 다시 살펴 달라고 해요.',
        '“그릇을 들기 전에 멈춰 줘서 고마워요. 손님 물건을 건드리지 않고 함께 길을 확인했어요.”',
        [item('stop','운반 보류표',other?'window':'inside','유모차가 있는 통로로는 출발하지 않아요. 그쪽에 보류 표시를 남겨요.','stop'),
          item('look','동료 확인표',other?'inside':'window','막힌 쪽으로 가지 않아요. 다른 통로가 계속 비어 있는지 함께 확인해요.','flag',true)],
        [target('window','창가',other?'유모차 있음':'빈 통로',other?'pram':'path'),
          target('inside','안쪽',other?'빈 통로':'유모차 있음',other?'path':'pram')])
    }
    case 5:{
      const meal=other?'만두':'국수',number=other?first:second
      return scene('“먹어 보세요”','customer','불편 듣기',
        '손님이 음식을 먹어 보라고 하세요. 맛을 보는 대신 무엇이 불편하셨는지 들어요.',
        '“'+number+'인데 '+(other?'만두피가 딱딱해요.':'국수가 뭉쳐 있어요.')+'” 해당 전표에 메모를 붙이고, 식탁과 메뉴를 적어 책임자에게 넘겨요.',
        '“'+number+' '+meal+' 건을 제가 이어받을게요.” 손님의 말을 전하고 확인을 부탁했어요.',
        [item('issue',other?'딱딱한 만두피':'뭉친 면',other?'dumpling':'noodle','손님이 말씀하신 메뉴와 식탁 번호가 모두 같은 전표에 남겨요.'),
          item('notify',number+' '+meal+' 인계','lead','교체나 보상을 먼저 약속하지 않고 책임자에게 사실을 전해요.','handover',true)],
        [target('dumpling',first,'손만두','dumpling'),target('noodle',second,'잔치국수','noodle'),target('lead','책임자','응대 요청','bell')])
    }
    case 6:{
      const [visit,rider]=other?['14','41']:['27','72']
      const count=other?'두':'한',counter=other?'한':'두'
      return scene('번호와 봉투 수','rider','배정 확인',
        '포장을 찾으러 두 분이 왔어요. 번호를 먼저 불러 주지 말고 기사님의 배정 화면과 방문 주문표를 확인해요.',
        '“배달 '+rider+'번은 '+count+' 봉투, 방문 '+visit+'번은 '+counter+' 봉투예요.” 기사님 몫부터 모으고 방문 포장은 따로 두세요.',
        '“번호만 비슷했네요. 봉투 수도 함께 확인했어요.” 방문 손님과 기사님이 각자 주문을 확인했어요.',
        [item('delivery',rider+'번 '+count+' 봉투','driver','배정 화면에 적힌 번호와 봉투 수가 모두 맞는 배달 건이에요.','bag'+(other?'2':'1'),true),
          item('takeout',visit+'번 '+counter+' 봉투','visit','방문 포장은 기사님 배정과 나누어 방문 주문표 옆에 둬요.','bag'+(other?'1':'2'))],
        [target('visit','방문대','방문 '+visit+'번','receipt'),target('driver','기사님','배달 '+rider+'번','phone')])
    }
    case 7:{
      const total=24000+Math.floor(variant/2)%3*3000
      const third=total/3,paid=third+(other?3000:0),rest=total-paid
      const part=other?'첫 분은 드신 만큼 '+won(paid)+'을 내세요.':'세 분이 똑같이 나눠요.'
      return scene('첫 승인 뒤의 잔액','senior','방법 묻기',
        '세 분이 각자 카드로 내고 싶대요. 똑같이 나눌지 먹은 만큼 낼지 여쭤보고 선배와 단말기를 살펴봐요.',
        '합계 '+won(total)+'. '+part+' 첫 승인액과 그 뒤 남아 있을 금액을 차례로 표시해요.',
        '“첫 승인 '+won(paid)+', 남은 금액 '+won(rest)+' 맞아요.” 나머지 두 분께 잔액을 안내했어요.',
        [item('first','첫 승인표','paid',other?'첫 분이 드신 만큼 내기로 했어요. 세 분 몫을 똑같이 나누지 않아요.':'합계를 세 사람 몫으로 똑같이 나눠요. 첫 승인 한 건만 표시해요.','card',true),
          item('balance','잔액 쪽지','rest','전체 금액에서 첫 승인액만 뺀 금액이 남아요.')],
        [target('paid',shortWon(paid),won(paid),'cash'),target('rest',shortWon(rest),won(rest),'cash'),
          target('sum',shortWon(total),won(total),'cash')])
    }
    case 8:{
      const a=other?'12:05':'12:15',b=other?'12:20':'12:40'
      return scene('같은 금액의 영수증','senior','내역 대조',
        '결제가 비어 보이는 자리가 있어요. 손님에게 말씀드리기 전 같은 금액의 두 식탁 기록을 대조해요.',
        '모두 8,000원이에요. '+a+' 비빔 한 그릇, '+b+' 만두 두 접시예요. 식탁별로 영수증을 놓고 책임자에게 대조표를 넘겨요.',
        '“금액이 같아도 시각과 메뉴는 달랐네요. 실제로 어떻게 처리됐는지 제가 확인할게요.”',
        [item('early',a+' 영수증','spicy','첫 영수증은 비빔국수 한 그릇에 해당해요. 금액만 보고 정하지 않아요.','receipt'),
          item('late',b+' 영수증','double','나중 영수증과 같은 만두 두 접시가 적힌 식탁을 찾아요.','receipt'),
          item('report','대조표','lead','기록이 다르면 책임자에게 확인한 사실을 알려요. 손님을 지목하지 않아요.','compare',true)],
        [target('spicy',other?first:second,'비빔 한 그릇','spicy'),target('double',other?second:first,'만두 두 접시','double'),
          target('lead','책임자','기록 검토','bell')])
    }
    case 9:{
      const out=15+Math.floor(variant/2)%3
      const scheduled=out+':00',actual=other?(out+1)+':00':out+':30'
      return scene('달라진 퇴근 시각','server','기록 대조',
        '서윤의 가상 근무표와 퇴근 기록이 달라요. 개인 정보 없이 이날의 두 자료를 펼쳐 봐요.',
        '“예정은 '+scheduled+', 실제 퇴근은 '+actual+'이었어요.” 두 기록을 나눠 두고 차이를 적은 쪽지를 상담 자료에 붙여요.',
        '“내가 일한 시간을 기록해 두니 어디가 다른지 설명할 수 있겠다.” 서윤이 상담에 쓸 자료를 챙겼어요.',
        [item('plan',scheduled+' 기록','planfile','원래 정해 둔 시각은 근무표에 적혀 있어요.','calendar'),
          item('clock',actual+' 기록','logfile','이날 실제로 나간 시각은 퇴근 기록에 남겨요.','clock'),
          item('difference',(other?'60':'30')+'분 차이','helpfile','예정과 실제 기록은 그대로 두고, 다른 점은 상담용으로 정리해요.','slip',true)],
        [target('planfile','근무표','예정 시각','calendar'),target('logfile','퇴근표','실제 시각','clock'),target('helpfile','상담철','확인할 점','folder')])
    }
  }
}

