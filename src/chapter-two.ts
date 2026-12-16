import { primaryAction } from './game.ts'
import type { Run } from './game.ts'

export type SchoolReply = 'provisional' | 'undecided'
export type Followup = {
  review?: 'listen' | 'rush'
  schoolReply?: SchoolReply
  plan?: 'focused' | 'pending'
}

export const schoolForm = '周五前，学校要收下月导师小组的摸底表。填一个暂定方向，可以参加该方向的小组项目；填「待探索」，这个月先做个人探索。每人只能选一项，表格用于校内分组。'

export const schoolReplies = {
  provisional: {
    reply:'我同意先填一个方向试听。请在备注里写「暂定，只用于这次分组」，也跟妈妈说清楚。',
    record:'周五前填一个暂定方向，注明只用于校内分组。本月可以参加该方向的导师小组。'
  },
  undecided: {
    reply:'那我填「待探索」。这个月少一次导师小组的机会，但我想先试完，再用做出来的东西和妈妈谈。',
    record:'周五前填「待探索」，本月走个人探索，把这次成果带到下一次家庭沟通。'
  }
} as const
export const chapterTwoTitle = '林露的第二页'

export function followupStory(run: Run) {
  if (run.ending === 'C') return {
    opening: run.delivery === 'disclose'
      ? '我看到你读了信。我们能先说清楚，上次哪些话被转述了吗？我想自己决定，下次哪些内容可以告诉妈妈。'
      : '上次说的专业还没定，对吧？妈妈看到学校的表，以为直接照上次的记录填就行。我想先把这个误会说清楚。',
    reply: '谢谢你愿意先处理这件事。我同意你告诉妈妈「专业还待探索」。我的私谈内容请先留在这里。',
    direction: '数学',
    task: '第 3 周用十分钟整理一份感兴趣的数学问题清单',
    output: '一个我自己选的问题，以及为什么想了解它'
  }
  if (run.ending === 'B') return {
    opening: '上次的记录我还留着。有些安排我当时没想清楚。模拟考刚结束，报名表上却要我先写一个方向。我怕填了以后，大家又把它当成我答应了。',
    reply: '第三周我能留十分钟。我想先从夏令营那道方格题开始，下次也有东西可聊。',
    direction: '数学',
    task: '第 3 周画一个小方格，试数最短路线',
    output: '一张路线便签和一个还想问的问题'
  }
  const card = primaryAction(run)?.card
  if (card === 'economics') return {
    opening: '上次两组硬币数据差得挺多。我想知道，多做几组以后，正面占比还会不会跳来跳去。',
    reply: '我可以沿用上次的记录表。每组用相同次数，这样我知道该比较什么。',
    direction: '统计应用',
    task: '第 3 周再做两组同样次数的抛掷实验',
    output: '四组正面占比的小表和一句关于波动的观察'
  }
  if (card === 'space') return {
    opening: '我把上次的方格便签带回来了。如果中间那格不能走，原来的六条路线会剩几条？',
    reply: '我想先列一遍，再用逐格累加核对。这样下次我能说清楚哪些路线被挡住了。',
    direction: '数学',
    task: '第 3 周用两种方法数绕过中间格的最短路线',
    output: '一张标了禁行格的图和两种解法的对照'
  }
  return {
    opening: '上次我把卡住的那一步标出来了。这次做新题时，我还是差点漏掉条件。我想试试怎么早点发现。',
    reply: '我可以拿一道新题试试。先圈出会改变答案的条件，再对照自己列的结果。',
    direction: '数学',
    task: '第 3 周用一张条件清单重做一道概率题',
    output: '一道订正题和一条自己总结的检查方法'
  }
}
