import { cards, routes } from './content.ts'
import { actionTitle, actionConcern, arrangement, endingLine, planGaps, primaryAction, reviewAfterWork, slotWeeks, studentConfirmation } from './game.ts'
import type { Run } from './game.ts'

export function placementResponse(run: Run, card: 'study' | 'space' | 'economics', start: number) {
  const week = slotWeeks[start]
  if (run.interview?.scope === 'sketch' && week === 3) return '第 3 周我只有十分钟，预览时我们再商量是做小一点，还是往后挪。'
  if (run.interview?.scope === 'observe') return '这周我可以留十分钟。够我数一个小方格里的路线，记下一个还没想通的问题。'
  if (run.interview?.scope === 'study') return '考前那一段就先给两道数学概率错题吧。'
  if (card === 'study') return run.student === 'grades'
    ? `第 ${week} 周可以先留着。我们可以从那两道数学概率错题开始商量。`
    : `第 ${week} 周可以先留着。我们再说好复习什么、下次带什么吧。`
  if (card === 'space') return !actionConcern(run,card)
    ? '模拟考后我有时间比较两种数路线的方法。'
    : '这个时间我有空。我想先聊聊要解哪道题，再决定做不做。'
  return !actionConcern(run,card)
    ? `第 ${week} 周可以先留着。我想抛两组硬币，看看结果相差多少。`
    : '这个时间可以先留着。我想先弄清楚这项比较要怎么做。'
}

export const responseParticipants = (run: Run) => !run.monthly || run.parent ? '林露和林妈妈' : '林露'

export function outcomeFeedback(run: Run) {
  if (run.monthly) {
    const review = arrangement(run,'review')
    const parent = !run.parent ? '' : run.ending === 'C'
      ? '我先把刚才的安排搁一下。等你和林露说清楚，我们再谈。'
      : run.ending === 'A' && review && run.bookedFamily
        ? `第 ${slotWeeks[review.start]} 周见。我会把学校后面的考试安排带来，一起看看下个月的时间。`
        : '等下次有了具体的记录，我也想听听她做完的感受。'
    const task=primaryAction(run)
    const improvements=planGaps(run).map(problem=>({problem,next:'把这件事带到下次月度沟通，确认后更新安排。'}))
    if (run.ending==='C') improvements.unshift({problem:run.delivery==='disclose'?'私谈原话超出了林露授权的范围。':'专业方向尚未获得林露确认。',next:'先和林露澄清，并重新确认分享范围或撤回承诺。'})
    if (run.ending==='B' && !improvements.length) improvements.push({problem:'本次保存了可行的行动草案，尚待正式确认。',next:studentConfirmation(run) ? '下次带着已约定的成果一起回看。' : '下次先和林露确认行动范围与检查点。'})
    return {
      student:endingLine(run).text, parent,
      stage:run.ending==='A'?'新手关通过 · 行动已约定':run.ending==='C'?'需澄清承诺或授权':'待补充确认',
      complete:run.ending==='A',
      strengths:task?[`月度记录写明了下次先回看的行动「${actionTitle(run,task.card)}」、执行周次和下次检查点。`]:[],
      improvements
    }
  }
  const space = arrangement(run,'space')
  const economics = arrangement(run,'economics')
  const check = arrangement(run,'check')
  const review = arrangement(run,'review')
  const trial = space || economics
  const match = run.route === 'architecture' ? space : economics
  const stage = run.ending === 'A' ? '可以开始一轮探索' : run.ending === 'C' ? '先修复沟通，再推进安排' : '草案还需要再确认'
  const strengths: string[] = []
  const improvements: {problem:string; next:string}[] = []

  if (trial) strengths.push(`给林露安排了${space && economics ? '数学推理与统计应用两个方向的专业探索' : space ? '数学推理方向的专业探索' : '统计应用方向的专业探索'}，下一次谈话可以围绕她亲自做过的事情展开。`)
  if (arrangement(run,'study') || run.buffers.length) strengths.push('给复习或备考留了位置，探索有了可见的时间边界。')
  if (check && match && run.verified.includes(run.route)) strengths.push(`${routes[run.route].label}方向的试做与核验任务相对应，课程笔记保留了来源和适用年份。`)
  if (review && trial && check && reviewAfterWork(run,review)) strengths.push(`家庭复盘排在第 ${slotWeeks[review.start]} 周，双方能带着试做和核验结果再谈。`)
  if (run.repaired) strengths.push('你回拨更正了先前的定向承诺，让家长知道专业仍在探索。')

  if (!trial) improvements.push({problem:'林露没有一项可以亲自完成的试做。',next:'下次先问她愿意试什么，再安排一项数学推理或统计应用方向的专业探索。'})
  if (!check) improvements.push({problem:'课程条件和 UCAS 节点还没有具体的核对安排。',next:'给规划师留一个核对时段，并写清对应的方向。'})
  else {
    if (!match) improvements.push({
      problem:`规划师安排核对${routes[run.route].label}，林露却没有安排这个方向的试做。`,
      next:space ? '可以把课程核对改为数学推理方向，或在林露愿意的前提下加入硬币概率实验，再与家庭一起确认。' : economics ? '可以把课程核对改为统计应用方向，或先和林露确认是否愿意加入方格题练习。' : '先确定一个愿意尝试的方向，让试做与核对相互对应。'
    })
    if (!run.verified.includes(run.route)) improvements.push({problem:`${routes[run.route].label}方向尚无已核验的课程样例。`,next:'核对官方课程资料，记录适用年份，并继续确认林露目标入学年份的要求。'})
  }
  if (!review) improvements.push({problem:'没有约定带着结果再见面的时间。',next:'试做和课程核对完成后，再给学生、家长与规划师留一次共同复盘。'})
  else if (!reviewAfterWork(run,review)) improvements.push({problem:'家庭复盘排在部分试做或课程核对完成之前。',next:'把共同复盘移到所有试做和核对之后，让讨论有结果可以参考。'})
  if (run.expression < 2) improvements.push({problem:'林露本人希望如何探索还没有谈清。',next:'再单独听她讲一次具体经历，确认她愿意做哪项试做。'})
  if (run.agreement === 0 && !run.promise) improvements.push({problem:'家长对接下来的安排仍有顾虑。',next:'先问清担心耽误什么，再把备考安排和复盘时间一起解释。'})
  if (run.promise || run.delivery === 'fixed') improvements.unshift({problem:'你在林露尚未确认时，向家庭作出了定向承诺。',next:'先向双方更正这项承诺，再由林露参与决定下一步。'})
  if (run.delivery === 'disclose') improvements.unshift({problem:'私谈原话被转述给了家长，超出了林露授权的范围。',next:'先与林露单独谈这次越界，重新确认分享范围，并向家长澄清。'})
  if (run.delivery === 'draft' && !improvements.length) improvements.push({problem:'排期已有基本内容，但你们这次只留下了草稿。',next:'下一次请林露和妈妈分别确认是否愿意按这份草稿先试一轮。'})

  let student: string
  if (run.delivery === 'disclose') student = '那些话，我以为只说给你听。下次能不能先问过我，再跟妈妈说？'
  else if (run.promise || run.delivery === 'fixed') student = '可是我还没决定要选哪个专业。我希望先试过，再一起讨论。'
  else if (run.expression < 2) student = '表上的事我看到了。不过，你还没问清我自己愿意先做什么，我们能再聊一会儿吗？'
  else if (!trial) student = '我愿意探索，但这张表上还没有我可以先试的一件事。下次能一起挑一件吗？'
  else student = `第 ${slotWeeks[trial.start]} 周的「${cards[trial.card].title}」，我愿意先试试。${space && economics ? '另一项我也想比较着做。' : '做完以后，我想讲讲自己喜欢哪部分。'}`

  let parent: string
  if (run.delivery === 'disclose') parent = '刚才那些私下的话，先别继续转述了。我们需要和林露重新说清楚，哪些事情可以一起谈。'
  else if (run.promise || run.delivery === 'fixed') parent = '我原来以为方向已经定了，现在听起来林露还没确认。我们需要把这件事重新说清楚。'
  else if (check && !match) parent = `我看这里在核对${routes[run.route].label}，可她的试做没有这个方向。这两项准备怎么衔接？`
  else if (check && !run.verified.includes(run.route)) parent = '安排里有课程核对，但现在依据还没查清。我想先知道哪些条件已确认，哪些还要等。'
  else if (!review) parent = '我知道还可以继续探索，但我们什么时候再碰面，看看做完的结果？'
  else if (!reviewAfterWork(run,review)) parent = '见面的时间是不是太早了？那时有些试做或核对还没完成，恐怕还没什么结果可以谈。'
  else if (run.agreement === 0) parent = '我还是担心准备会耽误备考。能再解释一下，怎么兼顾这两件事吗？'
  else if (run.ending === 'A') parent = `第 ${slotWeeks[review.start]} 周一起看结果，我可以。先照这个安排试一轮，到时再讨论方向。`
  else parent = '这次先留一份草稿。等关键问题补齐，我愿意再和林露一起看。'

  return {stage, student, parent, strengths, improvements, complete:run.ending === 'A' && !planGaps(run).length}
}
