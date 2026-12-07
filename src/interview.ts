export const openings = {
  window: {
    question:'为什么总有人挤在窗边？',
    reply:'我原来以为大家想看雨。站了一会儿才发现，从门口进来的人会先看看窗边有没有空位，有人站着等，后面的人就过不去了。',
    example:'有次我们没挪桌子，只把等座的位置往里移了一点，走道就通了。画图还好，我更想弄明白大家为什么往同一个地方挤。'
  },
  method: {
    question:'你怎么知道挪完桌子更好用？',
    reply:'我和同桌在两次午休各数了十分钟，看有多少人坐下。不过第一次下雨，第二次没下雨，我不敢说全是桌子的功劳。',
    example:'同桌说干脆买条长凳。我想先比一比，只挪现有桌椅能多出几个位置，和添长凳比值不值。'
  },
  team: {
    question:'你和同学商量时，谁最反对？',
    reply:'负责收书的同学反对。他说挪完桌子就不好推书车。我让他走了一遍，再请坐窗边的同学说说会不会换座。',
    example:'我最喜欢听两边说为什么，再试个大家都能接受的摆法。可我这两周还总在物理受力图上卡住，可能得先顾这件事。'
  }
}

export const interpretations = {
  drawing:'听起来你最喜欢画布局？',
  behavior:'听起来你更想弄明白大家会不会换地方坐？',
  example:'能再举个例子，讲讲你最想弄清哪件事吗？'
}

export const proposals = {
  sketch:{card:'space',label:'画两种窗边摆法',output:'窗边座位两种摆法的简图'},
  observe:{card:'space',label:'观察一次阅读角动线',output:'一张动线便签，记下等座位置和一处堵点'},
  cost:{card:'economics',label:'比较两种改法的成本',output:'现有桌椅和添长凳的成本、座位数对照'},
  study:{card:'study',label:'先重做两道物理错题',output:'两道物理错题的订正记录和卡住的步骤'}
} as const

export type Opening = keyof typeof openings
export type Interpretation = keyof typeof interpretations
export type Proposal = keyof typeof proposals
export type Interview = {opening:Opening; interpretation?:Interpretation; proposed?:Proposal; scope?:Proposal; revision?:string}

export function interpretationReply(opening: Opening, interpretation: Interpretation) {
  const example = openings[opening].example
  const reply = interpretation === 'drawing' ? '画图只是让我能跟别人讲清楚。' : interpretation === 'behavior' && opening !== 'window' ? '换不换座只是我想看的一个结果。' : ''
  return reply + example + ' 我没主动告诉妈妈，她一听到我画图就会问是不是想换专业。我想先自己试一下。'
}

export function availableProposals({opening,interpretation}: Interview): readonly Proposal[] {
  if (!interpretation) return []
  if (opening === 'method' || (opening === 'team' && interpretation === 'example')) return ['observe','cost','study']
  return ['sketch','observe','study']
}

export function proposalReply(proposal: Proposal) {
  if (proposal === 'sketch') return '模拟考后第 3 周，我有一次十分钟的午休可以观察。两张图那周画不完，第 4 周才有一整段时间。'
  if (proposal === 'observe') return '第 3 周或第 4 周都可以找一次午休，十分钟够了。要是没下雨，我就记当天的走法，并标明天气。'
  if (proposal === 'cost') return '模拟考之后，我能用一次午休列两种摆法的账。新长凳的价钱如果没问到，我会先留空。'
  return '我想先把受力图那两道错题重做一遍，第 1 周能腾出一段时间。探索等考完，我们下次再谈。'
}
