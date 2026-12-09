export const openings = {
  window: {
    question:'夏令营里，有哪道题你回家以后还在想？',
    reply:'有一道数走方格最短路线的题。我先一条条画，后来发现知道相邻两个格子的走法，就能推到下一个格子。这个发现我记了很久。',
    example:'我回家还试了封住一个格子。答案一下就变了。我想弄清楚为什么能把两个数加起来，而不是背一个公式。'
  },
  method: {
    question:'夏令营有没有用数学回答一个实际问题？',
    reply:'我们用抛硬币讨论概率。我那组抛十次有七次正面，隔壁组刚好五次。我当时有点意外，原来两组都认真做了，结果也会不一样。',
    example:'我想比较每抛十次时比例会怎么变。老师说做了二十次也不能凭这一组数据判断硬币公不公平，我想弄懂这句话。'
  },
  team: {
    question:'小组解题时，你更习惯怎么参与？',
    reply:'我不太敢当场讲，就把想法写在纸上递给同桌。他愿意先看完，再问我哪一步最确定。后来我也跟他说了一点。',
    example:'我更愿意先自己写，再和一个人讨论。课外我也只参加过那次夏令营。模拟考前，我想先把老是做错的概率题弄明白。'
  }
}

export const interpretations = {
  drawing:'听起来你喜欢弄清一种解法为什么成立？',
  behavior:'听起来你想用数据看看自己的猜想靠不靠谱？',
  example:'能再举个例子，讲讲你最想弄清哪件事吗？'
}

export const proposals = {
  sketch:{card:'space',label:'比较两种数路线的方法',output:'一页方格路线解题笔记和两种方法的比较'},
  observe:{card:'space',label:'用小方格找路线规律',output:'一张方格便签，记下路线数和一个问题'},
  cost:{card:'economics',label:'做一次硬币概率小实验',output:'两组抛掷记录和一条关于随机波动的发现'},
  study:{card:'study',label:'先重做两道数学概率错题',output:'两道数学概率错题的订正记录和卡住的步骤'}
} as const

export type Opening = keyof typeof openings
export type Interpretation = keyof typeof interpretations
export type Proposal = keyof typeof proposals
export type Interview = {opening:Opening; interpretation?:Interpretation; proposed?:Proposal; scope?:Proposal; revision?:string}

export function interpretationReply(opening: Opening, interpretation: Interpretation) {
  const example = openings[opening].example
  const reply = interpretation === 'drawing' ? '画格子只是让我理清楚思路。' : interpretation === 'behavior' && opening !== 'window' ? '数据是一种办法，我也想先弄清楚自己在问什么。' : ''
  return reply + example + ' 这件事我还没主动和妈妈聊过。我想先自己动手试一次，再决定怎么说。'
}

export function availableProposals({opening,interpretation}: Interview): readonly Proposal[] {
  if (!interpretation) return []
  if (opening === 'method' || (opening === 'team' && interpretation === 'example')) return ['observe','cost','study']
  return ['sketch','observe','study']
}

export function proposalReply(proposal: Proposal) {
  if (proposal === 'sketch') return '模拟考后第 3 周，我只有一次十分钟的午休。完整比较两种解法来不及，第 4 周才有一整段时间。'
  if (proposal === 'observe') return '第 3 周或第 4 周都可以找一次午休，十分钟够我数一个小方格里的路线，把没弄懂的问题也记下来。'
  if (proposal === 'cost') return '模拟考之后，我能用一次午休抛两组硬币，每组十次。记录实际结果，再想想两组为什么可能不一样。'
  return '我想先把概率那两道错题重做一遍，第 1 周能腾出一段时间。探索等考完，我们下次再谈。'
}
