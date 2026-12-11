export const openings = {
  window: {
    question:'你带来的笔记里，哪道题做完以后还想过？',
    reply:'数学社把校园画成了方格。从校门到图书馆要向右两格、向下两格，题目问有几条最短路线。我先一条条画，后来发现，到一个路口只可能从左边或上边过来。',
    example:'我回家又在图上封了一个路口，路线一下就少了。我想弄清楚为什么能把两个数加起来。'
  },
  method: {
    question:'笔记上有两组抛硬币的数据，你当时在比较什么？',
    reply:'我们轮流抛的是同一枚硬币。我们组十次里有七次正面，隔壁组只有五次。我就想，怎么换一组人，结果就差了两次？',
    example:'老师说，光看这二十次，很难判断硬币有没有偏。我想再抛几组，看看每次十下算出来的正面比例能差多远。'
  },
  team: {
    question:'在数学社，遇到一道卡住的题，你通常会怎么办？',
    reply:'我会先自己画几步，再拿给同桌看。做校园路线那题，他问我有没有把同一条路数两次，我才发现我这样画有点容易数乱。',
    example:'我想下次把写过的过程带来，和你对一下。其实最近数学卷也有两道概率题老是算错，模拟考前我想先把那两题弄懂。'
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
  if (proposal === 'observe') return '第 3 周或第 4 周都可以找一次午休。十分钟够我在方格纸上画个简化版的校园地图，数完路线再记一个没弄懂的问题。'
  if (proposal === 'cost') return '模拟考之后，我能用一次午休拿同一枚硬币抛两组，每组十次。下次我把原始记录带来，一起看看两组差多少。'
  return '我想先把概率那两道错题重做一遍，第 1 周能腾出一段时间。探索等考完，我们下次再谈。'
}
