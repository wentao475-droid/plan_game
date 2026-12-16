import type { Followup, SchoolReply } from './chapter-two.ts'
import { availableProposals, interpretationReply, interpretations, openings, proposalReply, proposals } from './interview.ts'
import type { Interpretation, Interview, Opening, Proposal } from './interview.ts'
import { cards, dialogue, endings, files, furniture, planLaneLabels, readCluePair, routes as courseRoutes, teacherClue, teacherNote } from './content.ts'
import type { CardId, Clue, ClueLink, Ending, FileId, Furniture, PlanLane, Route } from './content.ts'

type StudentChoice = keyof typeof dialogue.studentReplies
type ParentChoice = 'concern' | 'questionnaire' | 'explore' | 'lock'
export type Share = 'private' | 'summary'
export type Delivery = 'explore' | 'draft' | 'fixed' | 'disclose'
export type Placement = { card: CardId; start: number }
export type Entry = { day: number; label: string; response?: string; private?: boolean }
export type Run = ReturnType<typeof newRun>
export type Profile = ReturnType<typeof newProfile>
export type Game = { version: 1; run: Run; profile: Profile }
export type Action =
  | { type: 'intro' | 'bookTeacher' | 'readTeacher' | 'readMock' | 'deepen' | 'bookFamily' | 'repairParent' | 'openPlan' | 'confirmAction' | 'markMock' | 'readLetter' | 'pinNext' | 'restart' | 'dismissUnlockIntro' }
  | { type: 'tutorial'; step: TutorialStep }
  | { type:'interviewOpen'; choice:Opening }
  | { type:'interviewInterpret'; choice:Interpretation }
  | { type:'interviewPropose'; choice:Proposal }
  | { type:'negotiateSketch'; choice:'observe' | 'later' }
  | { type: 'priority'; card: StudentAction }
  | { type: 'file'; id: FileId }
  | { type: 'pin'; id: Clue }
  | { type: 'link'; a: Clue; b: Clue }
  | { type: 'student'; choice: StudentChoice }
  | { type: 'share'; value: Share }
  | { type: 'parent'; choice: ParentChoice }
  | { type: 'verify' | 'route'; id: Route }
  | { type: 'startFollowup' }
  | { type: 'reviewFollowup'; choice: 'listen' | 'rush' }
  | { type: 'answerFollowupSchool'; choice: SchoolReply }
  | { type: 'planFollowup'; choice: 'focused' | 'pending' }
  | { type: 'place'; card: CardId; start: number; lane: PlanLane }
  | { type: 'remove'; card: CardId }
  | { type: 'buffer'; start: number }
  | { type: 'deliver'; mode: Delivery; route?: Route }
  | { type: 'furniture'; id: Furniture }

type TutorialStep = 'studentHeard' | 'research' | 'family' | 'preview' | 'feedbackSeen'

function newRun() {
  return {
    tutorial: [] as TutorialStep[],
    monthly: true as true | undefined, priority: null as StudentAction | null | undefined,
    confirmedAction: null as (Placement & {output:string; response:string}) | null | undefined,
    sharedSummary: false,
    interview: undefined as Interview | undefined,
    day: 1 as 1 | 2 | 3, ap: 2, intro: false,
    opened: [] as FileId[], pinned: [] as Clue[], links: [] as ClueLink[],
    bookedTeacher: false, readTeacher: false, readMock: false,
    student: null as StudentChoice | null, expression: 0 as 0 | 1 | 2, deepened: false,
    share: null as Share | null,
    parent: null as ParentChoice | null, agreement: 0 as 0 | 1 | 2, parentConcern: false,
    bookedFamily: false, repaired: false, promise: false,
    verified: [] as Route[], planOpened: false, placement: [] as Placement[], route: 'architecture' as Route,
    buffers: [] as number[], markMock: false,
    ending: null as Ending | null, delivery: null as Delivery | null, fixedRoute: null as Route | null,
    followup: undefined as Followup | undefined,
    readLetter: false, pinnedNext: false, log: [] as Entry[]
  }
}

type StudentAction = 'study' | 'space' | 'economics'
export const tutorialGoal = '和林露约定一项她愿意做、排得下、下次能回看的行动。'
export const studentActions: readonly StudentAction[] = ['study','space','economics']

export function resumeRun(run: Run): Run {
  if (run.monthly || run.ending) return run
  return {...run, monthly:true, day:1, priority:null}
}

function newProfile() {
  return { rewarded: false, coins: 0, owned: [] as Furniture[], placed: [] as Furniture[], letters: {} as Partial<Record<Ending, string>>, unlockIntroSeen: undefined as true | undefined }
}

export function newGame(): Game {
  return { version: 1, run: newRun(), profile: newProfile() }
}

export function clueText(id: Clue) {
  return id === 'teacher' ? teacherClue : files[id].clue
}

// Slot 5 opens the planner's second week while preserving the slot IDs in existing saves.
export const slotWeeks = [1, 3, 3, 4, 4, 2] as const
export const calendarWeeks = [[0], [5], [1, 2], [3, 4]]
const calendarOrder = calendarWeeks.flat()
const planLanes = ['student','planner'] as const
export const spent = (run: Run) => 2 - run.ap
export const arrangement = (run: Run, id: CardId) => run.placement.find(item => item.card === id)
export const usesLane = (card: CardId, lane: PlanLane) => cards[card].lane === 'both' || cards[card].lane === lane
export const taskSeats = (run: Run, card: CardId) => card === 'space' && run.interview?.scope === 'observe' ? 1 : cards[card].seats
export const occupying = (run: Run, slot: number, lane: PlanLane) => run.placement.find(item => usesLane(item.card,lane) && item.start <= slot && slot < item.start + taskSeats(run,item.card))
export const teacherLetter = (run: Run) => run.bookedTeacher && (!!run.monthly || run.day >= 2)
export const openSpace = (run: Run) => run.pinned.includes('project') || run.expression === 2
export const canDeepen = (run: Run) => !run.interview && !!run.student && run.expression < 2
export const canRepair = (run: Run) => !!run.parent && !run.repaired && (run.agreement === 0 || run.promise)

export function primaryAction(run: Run) {
  const scheduled = run.placement.map(item=>item.card).filter(isStudentAction)
  const card = run.priority ?? (scheduled.length === 1 || !run.monthly || run.ending === 'A' ? scheduled[0] : undefined)
  if (!card) return undefined
  const placement = arrangement(run,card)
  return placement && {card,start:placement.start}
}

function isStudentAction(card: CardId): card is StudentAction {
  return studentActions.some(id=>id===card)
}

function scopedProposal(run: Run, card: CardId) {
  const scope = run.interview?.scope
  return scope && proposals[scope].card === card ? proposals[scope] : undefined
}

export function actionTitle(run: Run, card: CardId) {
  return scopedProposal(run,card)?.label ?? cards[card].title
}

export function sketchCounteroffer(run: Run) {
  const task = primaryAction(run)
  return run.interview?.scope === 'sketch' && task?.card === 'space' && slotWeeks[task.start] === 3 ? task : undefined
}

export function actionOutput(run: Run, card: StudentAction) {
  const proposal = scopedProposal(run,card)
  if (proposal) return proposal.output
  if (card === 'study') return run.student === 'grades' ? '两道数学概率错题的订正记录和卡住的步骤' : '一份复习记录，写下一处错题或一项有效方法'
  if (card === 'space') return '一页方格路线解题笔记和两种方法的比较'
  return '两组抛掷记录和一条关于随机波动的发现'
}

export function actionSteps(run: Run, card: CardId) {
  const proposal = scopedProposal(run,card)
  if (proposal) return `${proposal.label}。回看成果：${proposal.output}。`
  return card === 'study' && run.student === 'grades'
    ? '重做两道数学概率错题，并记下卡住的步骤。'
    : cards[card].steps
}

export function studentConfirmation(run: Run) {
  const task = primaryAction(run)
  const agreed = run.confirmedAction
  if (task && agreed?.card === task.card && agreed.start === task.start && agreed.output === actionOutput(run,task.card)) return agreed
  return undefined
}

export function actionConcern(run: Run, card: CardId) {
  if (run.interview && isStudentAction(card)) return scopedProposal(run,card) ? '' : '先在私谈中与林露谈清这项任务。'
  if (card === 'space' && run.expression < 2) return '数学推理探索的意愿还没有谈清。可以和林露补谈，或调整行动。'
  if (card === 'economics' && run.expression < 2 && run.student !== 'engaged') return '林露尚未确认愿意尝试统计探索。可以和她补谈，或调整行动。'
  return ''
}

export function learnerConcern(run: Run) {
  if (!primaryAction(run)) return '先安排一项林露可以在下次沟通前完成的行动。'
  return run.placement.map(({card})=>actionConcern(run,card)).find(Boolean) ?? ''
}

export function courseRecords(run: Run) {
  const check = arrangement(run,'check')
  return (['architecture','economics'] as const).flatMap(id => {
    const scheduled = !!check && run.route === id
    const explored = id === 'architecture' ? !!arrangement(run,'space') && run.interview?.scope !== 'observe' : !!arrangement(run,'economics')
    const verified = run.verified.includes(id)
    return scheduled || explored || verified ? [{id,scheduled,verified}] : []
  })
}

export const protectsMock = (run: Run) => !run.placement.some(({card,start}) =>
  usesLane(card,'student') && (slotWeeks[start] === 2 || ((card === 'space' || card === 'economics') && slotWeeks[start] < 3))
)

export function scheduleOrder(slot: number) {
  return calendarOrder.indexOf(slot)
}

export function reviewAfterWork(run: Run, review: Placement) {
  return run.placement.every(item => {
    if (run.monthly ? item.card === 'review' : item.card !== 'space' && item.card !== 'economics' && item.card !== 'check') return true
    return scheduleOrder(item.start + taskSeats(run,item.card) - 1) < scheduleOrder(review.start)
  })
}

function explorationRoutes(run: Run): Route[] {
  const routes: Route[] = []
  if (arrangement(run,'space') && run.interview?.scope !== 'observe') routes.push('architecture')
  if (arrangement(run,'economics')) routes.push('economics')
  return routes
}

export function suggestedRouteCorrection(run: Run) {
  if (!arrangement(run,'check')) return undefined
  const routes = explorationRoutes(run)
  return routes.includes(run.route) ? undefined : routes[0]
}

export function planGaps(run: Run) {
  const review = arrangement(run, 'review')
  const check = arrangement(run, 'check')
  const gaps: string[] = []
  if (run.monthly) {
    const concern = learnerConcern(run)
    if (!primaryAction(run) && run.placement.filter(({card})=>isStudentAction(card)).length > 1) gaps.push('请选择下次见面先看哪项成果。')
    else if (concern) gaps.push(concern)
    else if (!(run.ending && run.confirmedAction === undefined) && !studentConfirmation(run)) gaps.push('请让林露确认这项行动、执行周次和要带来的成果。')
    if (!protectsMock(run)) gaps.push('把专业探索移到模拟考之后，先给备考留出时间。')
    const correction = suggestedRouteCorrection(run)
    if (correction) gaps.push(`申请核验目前选了「${courseRoutes[run.route].label}」，请改为与专业探索对应的「${courseRoutes[correction].label}」。`)
    if (review && !run.bookedFamily) gaps.push('共同复盘还需要和林妈妈确认时间。也可以改为下次月度沟通时回看。')
    if (review && !reviewAfterWork(run,review)) gaps.push('把共同复盘排在约定行动完成之后。')
    return gaps
  }
  const routes = explorationRoutes(run)
  if (!routes.length) gaps.push('先安排一项林露可以亲自做的试做。')
  if (!check) gaps.push('给课程和 UCAS 节点留一个核对时段。')
  else if (!routes.includes(run.route)) gaps.push('核对路线和规划里的试做还没有对上。')
  else if (!run.verified.includes(run.route)) gaps.push('这个方向目前缺少一份已核验的课程样例，可在草稿里注明待查。')
  if (!review) gaps.push('留一个见面时段，让家人一起回看结果。')
  else if (!reviewAfterWork(run, review)) {
    gaps.push('把复盘放在试做与核验之后。')
  }
  return gaps
}

export function placementError(run: Run, card: CardId, start: number, lane: PlanLane) {
  const week = slotWeeks[start]
  const {lane:assignedLane} = cards[card]
  const size = taskSeats(run,card)
  if (run.interview && isStudentAction(card) && !scopedProposal(run,card)) return '先在私谈中提出这项任务。'
  if (run.interview?.scope === 'study' && card === 'study' && week !== 1) return '林露希望第 1 周完成错题订正，赶在模拟考前。'
  if (!week) return '这里没有可以安排的时段。'
  if (assignedLane !== 'both' && assignedLane !== lane) return `这张卡由${planLaneLabels[assignedLane]}独立完成，请放到对应的时间线。`
  if (week === 2 && usesLane(card,'student')) return '林露第 2 周要参加校内模拟考，这项任务需要改到其他周。'
  if (card === 'space' && !openSpace(run)) return '先摘录数学活动笔记里的线索，或和林露深入聊聊。'
  if (run.monthly && (card === 'space' || card === 'economics') && week<3) return '请把专业探索排在模拟考之后。'
  if (size === 2 && slotWeeks[start + 1] !== week) return '比较两种数学解法需要同一周的连续两格。'
  if (card === 'school' && week === 1 && !run.readTeacher) return '请先阅读陈老师的备考说明，确认第一周的学校窗口。'
  if (card === 'review' && week !== 4 && !(week === 3 && run.bookedFamily)) return '默认在第四周复盘。约过家庭窗口后可提前到第三周。'
  for (const participant of planLanes) {
    if (!usesLane(card, participant)) continue
    for (let slot = start; slot < start + size; slot++) {
      const used = occupying(run, slot, participant)
      if (used && used.card !== card) return `${planLaneLabels[participant]}在这个时段已有安排，请改选时段。`
    }
  }
  return ''
}

export function writeLetter(run: Run) {
  if (!run.ending) return ''
  if (run.monthly) {
    const task = primaryAction(run)
    if (run.ending === 'C') return run.delivery === 'disclose'
      ? '下次能不能先只和我见面？我想知道那天哪些话告诉了妈妈，也想重新说清楚，哪些可以转述，哪些留在事务所。'
      : '我想先确认一件事。上次提到的专业还没定下来，对吧？如果妈妈已经听到了那个决定，能不能先和她更正，再问问我想试什么？'
    if (run.ending === 'B') {
      if (!task) return '我看到草稿还空着一块。下次能先问我模拟考前后哪一周有空，以及愿意做哪一件小事吗？'
      if (!studentConfirmation(run)) return `我把「${cards[task.card].title}」圈在草稿上了。下次先一起看看第 ${slotWeeks[task.start]} 周来不来得及，再说好要带什么。`
      return '我们说好的行动我记下来了。下次能先看看草稿里还没确认的安排，再把回看的时间定下来吗？'
    }
    if (run.interview?.scope === 'observe') return '我带回了一张方格便签。只向右或向下走，横竖各走两步时，我数出六条最短路线。要是中间不让走，还剩几条？下次我想从这里接着试。'
    if (task?.card === 'space') return '我把两种解法都写在附件里了。逐条列举和逐格累加都数出六条最短路线。我想，逐格累加是不是也能写成一个小程序？下次我想先讲清楚，为什么左边和上边的路线数可以直接相加。'
    if (task?.card === 'economics') return '我带回了两组抛硬币的记录。第一组十次有七次正面，第二组只有四次。这点数据还不能判断硬币有没有偏。我现在有点明白，做抽样检查时为什么要考虑样本大小。下次我想多做几组，看比例怎么变。'
    if (run.student === 'grades' || run.interview?.scope === 'study') return '我带回了两道数学概率错题的订正记录。第一道卡在列出所有结果，第二道忘了两次抽取之间没有放回。我把卡住的那一步都圈起来了，下次可以摊开一起看。'
    return '我把复习记录夹在信里了。我先不看解析重做了一题，再对着答案标出卡住的步骤。下次想和你一起看看，怎么早点发现自己漏了条件。'
  }
  const base = endings[run.ending].text
  if (run.ending !== 'A') return base
  const space = !!arrangement(run, 'space')
  const economy = !!arrangement(run, 'economics')
  const priority = primaryAction(run)?.card
  const choice = run.monthly && priority==='study' ? '我先按商定的范围复习，下次带着复习记录和一个想继续了解的问题来。' : !run.monthly && space && economy ? '我想把方格题的两种解法和硬币实验放在一起比较。' : (run.monthly ? priority === 'space' : space) ? '我想先比较两种数最短路线的方法。' : run.monthly ? '我准备先整理两组硬币实验的结果。' : '我准备先记录两组硬币实验，再做一张小表。'
  const review = arrangement(run, 'review')
  return `${base}\n${choice}${review && slotWeeks[review.start] === 3 ? ' 我们第三周见。' : ''}`
}

export function endingLine(run: Run) {
  if (run.monthly && run.ending==='A') {
    const task = primaryAction(run)
    const card = task?.card
    const text = run.interview?.scope === 'observe' ? '十分钟够我数一个小方格里的路线。我还想写下一个下次能接着问的问题。'
      : card === 'space' ? '我刚在笔记本上画好了方格。下次我想试着用自己的话，解释两种解法为什么算得一样。'
      : card === 'economics' ? '我先把每组的次数写在记录表上。这样看到两组结果不同时，就知道该从哪里比较。'
      : (run.student === 'grades' || run.interview?.scope === 'study') ? '我把那两道数学概率错题夹好了。重做时我会把卡住的步骤圈出来，下次带给你看。'
      : '我刚在复习本上留了一栏，准备把反复做错的题记下来。下次可以一起看看我哪里卡住了。'
    return {speaker:'林露',text}
  }
  if (run.ending === 'A') {
    const review = arrangement(run, 'review')
    const week = review && slotWeeks[review.start] === 3 ? '第三周' : '第四周'
    return { speaker:'林妈妈', text:`那就先照这张表试一试。${week}见面，我也想听听你做完觉得怎样。` }
  }
  if (run.ending === 'C') return {
    speaker:'林露',
    text:run.delivery === 'disclose' ? '那些话，我以为只说给你听。我们改天再聊吧。' : '可是我还没说我选好了……我想先回去想一想。'
  }
  return { speaker:'林露', text:'这份可以先留在这里吗？下次见面，我还有一件事想和你说。' }
}

export function apply(game: Game, action: Action): Game {
  const next = structuredClone(game)
  const { run: r, profile: p } = next
  const record = (label: string, response?: string, privateEntry?: boolean) => r.log.push({day: r.day, label, response, private: privateEntry})
  const expect = (ok: unknown, reason: string) => { if (!ok) throw new Error(reason) }
  const pay = () => {
    expect(r.ap > 0, '本次准备时段已经用完。会谈和整理记录仍可进行。')
    r.ap--
  }

  if (action.type === 'restart') {
    expect(r.ending && r.readLetter, '先读完林露的信，就能开始新的尝试。')
    return {...next, run: newRun()}
  }
  if (action.type === 'startFollowup' || action.type === 'reviewFollowup' || action.type === 'answerFollowupSchool' || action.type === 'planFollowup') {
    expect(r.ending && r.readLetter, '先在信箱读完林露的来信。')
    if (action.type === 'startFollowup') {
      r.followup ??= {}
    } else {
      const followup = r.followup
      if (!followup || followup.plan) throw new Error('这次沟通当前无法修改。')
      if (action.type === 'reviewFollowup') {
        expect(followup.review !== 'listen', '已经回看过上次的记录。')
        followup.review = action.choice
      } else {
        expect(followup.review === 'listen', '请先回看上次的记录。')
        if (action.type === 'answerFollowupSchool') {
          expect(!followup.schoolReply, '学校摸底表的回覆已记录。')
          followup.schoolReply = action.choice
        } else {
          expect(followup.schoolReply, '请先和林露商量怎么填学校的摸底表。')
          followup.plan = action.choice
        }
      }
    }
    return next
  }
  if (action.type === 'dismissUnlockIntro') {
    expect(r.ending, '结束本次预约后开放事务所功能。')
    p.unlockIntroSeen = true
    return next
  }
  if (action.type === 'readLetter') {
    if (r.ending && !r.readLetter) {
      if (r.monthly) p.letters[r.ending] = writeLetter(r)
      else p.letters[r.ending] ??= writeLetter(r)
      r.readLetter = true
    }
    return next
  }
  if (action.type === 'pinNext') {
    expect(r.readLetter, '请先读林露的信。')
    r.pinnedNext = true
    return next
  }
  if (action.type === 'furniture') {
    expect(p.rewarded, '第一次委托完成后可以布置事务所。')
    if (!p.owned.includes(action.id)) {
      const price = furniture[action.id].price
      expect(p.coins >= price, '现在的松果币还不够。')
      p.coins -= price
      p.owned.push(action.id)
    }
    p.placed = p.placed.includes(action.id) ? p.placed.filter(id => id !== action.id) : [...p.placed, action.id]
    return next
  }
  if (action.type === 'tutorial') {
    const {step} = action
    if (step === 'feedbackSeen') {
      expect(r.ending, '交付后可以完成本次预约。')
    } else {
      expect(r.student && !r.ending, '请先和林露沟通。')
      if (step === 'research' || step === 'preview') expect(r.planOpened, '请先打开月度计划。')
      if (step === 'family') expect(r.planOpened, '请先打开月度计划，确认需要家长配合的事项。')
    }
    r.tutorial ??= []
    if (!r.tutorial.includes(step)) r.tutorial.push(step)
    return next
  }
  expect(!r.ending, '草案已交出，本次工作记录已经封存。')

  switch (action.type) {
    case 'intro':
      if (!r.intro) {
        r.intro = true
        record('接待林露和妈妈', dialogue.intro[0][1])
      }
      break
    case 'file':
      expect(r.intro, '先接待今天的客人。')
      if (!r.opened.includes(action.id)) {
        pay()
        r.opened.push(action.id)
        record(`研读${files[action.id].title}`)
      }
      break
    case 'pin':
      expect(action.id === 'teacher' ? r.readTeacher : r.opened.includes(action.id), '先查看这份资料。')
      if (!r.pinned.includes(action.id)) {
        r.pinned.push(action.id)
        record('摘录线索', clueText(action.id))
      }
      break
    case 'link': {
      expect(action.a !== action.b && r.pinned.includes(action.a) && r.pinned.includes(action.b), '请选两张已经摘录的便签。')
      const pair = readCluePair(action.a, action.b)
      if (!pair?.link) break
      if (!r.links.includes(pair.link)) {
        r.links.push(pair.link)
        record('连接档案线索', pair.note)
      }
      break
    }
    case 'bookTeacher':
      expect(r.intro && !r.bookedTeacher, '接待后可以调取老师的说明，每次预约只需调取一次。')
      pay()
      r.bookedTeacher = true
      record('调取陈老师的说明', '学校备考说明已放入信箱。')
      break
    case 'readTeacher':
      expect(teacherLetter(r), '老师的信还没到。')
      if (!r.readTeacher) {
        r.readTeacher = true
        record('读陈老师的回信', teacherNote)
      }
      break
    case 'readMock':
      expect(r.intro, '接待后可以查看模拟考通知。')
      r.readMock = true
      break
    case 'interviewOpen':
      expect(r.monthly && r.intro && !r.student, '先接待林露，再开始单独会谈。')
      r.student = 'open'
      r.interview = {opening:action.choice}
      record(openings[action.choice].question,openings[action.choice].reply,true)
      break
    case 'interviewInterpret': {
      const interview = r.interview
      if (!interview || interview.interpretation) throw new Error('先听林露讲她在数学社做题的经历。')
      interview.interpretation = action.choice
      record(interpretations[action.choice],interpretationReply(interview.opening,action.choice),true)
      break
    }
    case 'interviewPropose': {
      const interview = r.interview
      if (!interview?.interpretation || interview.scope || !availableProposals(interview).includes(action.choice)) throw new Error('先听完林露的补充，再选一项可提议的任务。')
      interview.proposed = action.choice
      interview.scope = action.choice
      r.expression = 2
      record(proposals[action.choice].label,proposalReply(action.choice),true)
      break
    }
    case 'student':
      expect(r.intro && !r.student, '请先接待林露。本次私谈只能确认一次开场话题。')
      expect(action.choice !== 'linked' || r.links.includes('interests') || r.pinned.includes('project') || r.opened.includes('project'), '先研读数学活动笔记。')
      expect(action.choice !== 'grades' || r.opened.includes('grades'), '先研读阶段成绩单。')
      r.student = action.choice
      r.expression = action.choice === 'linked' ? 2 : action.choice === 'default' ? 0 : 1
      record('和林露单独聊聊', dialogue.studentReplies[action.choice], true)
      break
    case 'deepen':
      expect(canDeepen(r), '已经听到林露想尝试什么。')
      r.expression = 2
      r.deepened = true
      record('补谈林露', dialogue.followStudent, true)
      break
    case 'share':
      expect(r.expression === 2 && !r.share, '已经确认过分享范围。')
      expect(!r.interview || action.value === 'private', '这次私谈只保留在事务所。')
      r.share = action.value
      record('确认私谈分享范围', action.value === 'summary' ? '只分享想比较两个方向的概要。' : '私谈保留在事务所。', true)
      break
    case 'parent':
      expect(r.student && !r.parent, '请先和林露见面。')
      expect(action.choice !== 'questionnaire' || r.opened.includes('family'), '先研读家庭问卷。')
      r.parent = action.choice
      r.promise = action.choice === 'lock'
      r.parentConcern = action.choice === 'concern' || action.choice === 'questionnaire' || (action.choice === 'explore' && r.opened.includes('family'))
      r.agreement = r.parentConcern ? 1 : 0
      record('与林妈妈确认', dialogue.parentReplies[action.choice === 'explore' ? (r.parentConcern ? 'informed' : 'unsure') : action.choice])
      break
    case 'bookFamily':
      expect(r.parent && !r.bookedFamily, '请先与林妈妈沟通，或查看已确认的家庭时间。')
      expect(!r.promise, '妈妈目前按已经定下方向来安排，只愿第四周碰面。')
      r.bookedFamily = true
      r.parentConcern = true
      r.agreement = 1
      record('给家里预留复盘窗口', dialogue.familyWindow)
      break
    case 'repairParent':
      expect(canRepair(r), '目前无需回拨更正。')
      r.repaired = true
      r.promise = false
      r.parentConcern = true
      r.agreement = 1
      record('回拨并澄清方向待定', dialogue.correction)
      break
    case 'openPlan':
      expect(r.student && (!r.interview || r.interview.scope), '先和林露完成本次学生沟通。')
      r.planOpened = true
      break
    case 'verify':
      expect(r.intro, '接待后可以核验课程资料。')
      if (!r.verified.includes(action.id)) {
        pay()
        r.verified.push(action.id)
        record('摘录官方课程样例', action.id === 'architecture' ? 'UCL 数学样例 · 2027 入学' : 'LSE 统计应用样例 · 2027 入学')
      }
      break
    case 'negotiateSketch': {
      const task = sketchCounteroffer(r)
      if (!task || !r.interview || !r.planOpened || r.log.at(-1)?.label !== '询问行动约定') throw new Error('本次安排没有待协商的方格题任务。')
      if (action.choice === 'observe') {
        r.interview.scope = 'observe'
        r.interview.revision = '第 3 周保留十分钟，先用小方格找路线规律。'
      } else {
        const start = 3
        const reason = placementError(r,'space',start,'student')
        expect(!reason,reason)
        expect(!r.buffers.some(slot=>slotWeeks[slot] === 4), '第 4 周已有备考缓冲，请先调整日历。')
        r.placement = r.placement.map(item=>item.card === 'space' ? {...item,start} : item)
        r.interview.revision = '两种解法的比较移到第 4 周，留出连续两格。'
      }
      r.confirmedAction = null
      record('调整数学探索任务',r.interview.revision,true)
      return apply(next,{type:'confirmAction'})
    }
    case 'confirmAction': {
      const task = primaryAction(r)
      if (!r.monthly || !r.planOpened || !task || !r.student) throw new Error('先安排一项行动并选定下次回看的成果。')
      const output = actionOutput(r,task.card)
      if (studentConfirmation(r)) break
      if (sketchCounteroffer(r)) {
        record('询问行动约定','第 3 周我只有十分钟，能先数一个小方格里的路线吗？如果要比较两种解法，可以移到第 4 周。',true)
        break
      }
      const concern = actionConcern(r,task.card)
      if (concern) {
        record('询问行动约定','这件事我还没想好，能先聊聊我愿意试什么吗？',true)
        break
      }
      const response = `第 ${slotWeeks[task.start]} 周我可以做「${actionTitle(r,task.card)}」。下次见面我会带来：${output}。`
      r.confirmedAction = {...task,output,response}
      record('确认行动约定',response,true)
      break
    }
    case 'place':
    case 'remove':
    case 'route':
    case 'buffer':
    case 'markMock':
    case 'priority':
      expect(r.planOpened, '先打开月度计划。')
      if (action.type === 'place') {
        const reason = placementError(r, action.card, action.start, action.lane)
        expect(!reason, reason)
        if (r.monthly && isStudentAction(action.card) && !arrangement(r,action.card)) r.priority = null
        r.placement = [...r.placement.filter(p => p.card !== action.card), {card:action.card, start:action.start}]
        if (action.card === 'review' && r.tutorial && !r.tutorial.includes('family')) r.tutorial.push('family')
        if (usesLane(action.card,'student')) {
          r.buffers = r.buffers.filter(slot => slot < action.start || slot >= action.start + taskSeats(r,action.card))
        }
      } else if (action.type === 'remove') {
        r.placement = r.placement.filter(p => p.card !== action.card)
        if (r.priority === action.card) r.priority = null
      } else if (action.type === 'priority') {
        expect(arrangement(r,action.card), '先把这项行动排入学生日历。')
        r.priority = action.card
      } else if (action.type === 'route') {
        r.route = action.id
      } else if (action.type === 'buffer') {
        expect(slotWeeks[action.start] && slotWeeks[action.start] !== 2 && !occupying(r, action.start, 'student'), '请选择林露的空时段。')
        r.buffers = r.buffers.includes(action.start) ? r.buffers.filter(slot => slot !== action.start) : [...r.buffers, action.start]
      } else {
        r.markMock = !r.markMock
      }
      if (!studentConfirmation(r)) r.confirmedAction = null
      break
    case 'deliver': {
      expect(r.student && r.planOpened, '先和林露沟通并打开月度计划。')
      expect(!['disclose','fixed'].includes(action.mode) || r.parent, '请先与林妈妈沟通。')
      expect(action.mode !== 'disclose' || r.expression === 2, '这次没有可转述的私谈原话。')
      expect(action.mode !== 'fixed' || action.route, '请选择你要确定的方向。')
      if (r.monthly) r.confirmedAction ??= null
      r.delivery = action.mode
      r.fixedRoute = action.mode === 'fixed' ? action.route ?? null : null
      const risk = r.promise || action.mode === 'fixed' || action.mode === 'disclose'
      const joined = action.mode === 'explore' && planGaps(r).length === 0
      r.ending = risk ? 'C' : joined ? 'A' : 'B'
      if (r.monthly && r.parent && r.share === 'summary' && r.ending === 'A') {
        r.sharedSummary = true
        record('向林妈妈转述获准概要','林露想先比较两个方向。')
      }
      if (r.ending === 'A' && (!r.monthly || r.bookedFamily)) r.agreement = 2
      const line = endingLine(r)
      record('交付月度沟通记录', `${line.speaker}：「${line.text}」`)
      if (!p.rewarded) {
        p.rewarded = true
        p.coins += 30
        p.owned.push('shelf')
      }
      break
    }
  }
  return next
}
