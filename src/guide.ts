import { readCluePair } from './content.ts'
import type { FileId } from './content.ts'
import { primaryAction } from './game.ts'
import type { Run } from './game.ts'
import type { Panel } from './modules'
import { feedbackSeen, studentHeard } from './unlocks.ts'

export type GuideFocus = FileId | 'clues' | 'samples' | 'manual' | 'parent' | 'plan-repair'
type Step = { panel: Panel; title: string; detail: string; button: string; focus?: GuideFocus }

export function fileToReview(run: Run) {
  const notes: FileId[] = ['project', 'family', 'grades']
  return notes.find(id => run.opened.includes(id) && !run.pinned.includes(id))
    ?? (run.ap ? notes.find(id => !run.opened.includes(id)) : undefined)
}

export function hasNewCluePair(run: Run) {
  return run.pinned.some((first, index) => run.pinned.slice(index + 1).some(second => {
    const link = readCluePair(first, second)?.link
    return link !== undefined && !run.links.includes(link)
  }))
}

export function monthlyTaskSuggestion(run: Run) {
  if (run.student === 'engaged') return {
    card:'economics',
    reason:'林露对硬币实验的结果感到好奇，可以让她比较两组数据，想想随机波动。'
  } as const
  if (run.expression === 2) return {
    card:'space',
    reason:'林露还在想从校门到图书馆的方格题，可以先比较两种数路线的方法。'
  } as const
  return {
    card:'study',
    reason:'林露的探索意愿还没谈清。第 2 周有模拟考，可以先为备考留出复习时间。'
  } as const
}

export function nextStep(run: Run): Step {
  if (run.ending) {
    if (feedbackSeen(run) && !run.readLetter) return {panel:'mail',title:'林露在信箱留了一封信',detail:'拆开后，第一封来信会收入学生纪念册。',button:'打开林露的留信'}
    if (run.readLetter) return {panel:'followup',
      title:run.followup?.plan ? '第二次月度沟通已记录' : '林露约了下次沟通',
      detail:run.followup?.plan ? '回看林露确认的安排和下次要看的成果。' : '带着上次的来信，听听她想接着做什么。',
      button:run.followup?.plan ? '回看第二章' : run.followup ? '继续第二章' : '开启第二章'}
    return {panel:'feedback',title:'本次预约已交付',detail:'回看林露对本月安排的回应。',button:'回看沟通回应'}
  }
  if (!run.student) {
    if (!run.intro) return {panel:'reception', title:'门铃响了', detail:'林露和妈妈在接待角等你。', button:'接待林露'}
    if (!run.pinned.length && (run.ap || run.opened.length)) return {panel:'desk', focus:fileToReview(run) ?? 'project', title:'规划信息表已提交', detail:'三份资料都可预览。选一份准备会谈，也可以保留时段直接去见林露。', button:'查看规划信息表'}
    return {panel:'reception', title:run.pinned.length ? '带着线索和林露聊聊' : '开始本月沟通', detail:'问问她这个月想做什么，以及备考前后有多少时间。', button:'和林露聊聊'}
  }
  if (!studentHeard(run)) return {panel:'reception',title:'听完林露的回应',detail:'她正在说这次愿意尝试什么。',button:'继续与林露沟通'}
  if (!run.planOpened || (!primaryAction(run) && !run.tutorial?.includes('preview'))) return {panel:'plan', title:run.planOpened ? '安排林露的月度行动' : '月度计划已开放', detail:'点右墙计划板上方的「月度计划」，排好时间，选定下次见面先回看的成果。', button:'月度计划'}
  if (!primaryAction(run)) return {panel:'delivery', title:'记录待确认的事项', detail:'可以先交付这次讨论的内容，留待下次确认本月行动。', button:'继续待确认记录'}
  return {panel:'delivery', title:'确认本次月度沟通记录', detail:'核对行动、日历和下次要看的成果，再交付记录。', button:'确认与交付'}
}
