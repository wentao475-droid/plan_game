import { cards, dialogue, endings, files, furniture, teacherClue, teacherNote } from './content.ts'
import type { CardId, Ending, FileId, Furniture, Route } from './content.ts'

type StudentChoice = keyof typeof dialogue.studentReplies
type ParentChoice = 'concern' | 'explore' | 'lock'
export type Share = 'private' | 'summary'
export type Delivery = 'explore' | 'draft' | 'fixed' | 'disclose'
export type Clue = FileId | 'teacher'
export type Placement = { card: CardId; start: number }
export type Entry = { day: number; label: string; response?: string; private?: boolean }
export type Run = ReturnType<typeof newRun>
export type Profile = ReturnType<typeof newProfile>
export type Game = { version: 1; run: Run; profile: Profile }
export type Action =
  | { type: 'intro' | 'bookTeacher' | 'readTeacher' | 'readMock' | 'deepen' | 'bookFamily' | 'repairParent' | 'openPlan' | 'markMock' | 'endDay' | 'readLetter' | 'pinNext' | 'restart' }
  | { type: 'file'; id: FileId }
  | { type: 'pin'; id: Clue }
  | { type: 'link'; a: Clue; b: Clue }
  | { type: 'student'; choice: StudentChoice }
  | { type: 'share'; value: Share }
  | { type: 'parent'; choice: ParentChoice }
  | { type: 'verify' | 'route'; id: Route }
  | { type: 'place'; card: CardId; start: number }
  | { type: 'remove'; card: CardId }
  | { type: 'buffer'; start: number }
  | { type: 'deliver'; mode: Delivery; route?: Route }
  | { type: 'furniture'; id: Furniture }

function newRun() {
  return {
    day: 1 as 1 | 2 | 3, ap: 2, intro: false,
    opened: [] as FileId[], pinned: [] as Clue[], links: [] as ('interests' | 'grades')[],
    bookedTeacher: false, readTeacher: false, readMock: false,
    student: null as StudentChoice | null, expression: 0 as 0 | 1 | 2, deepened: false,
    share: null as Share | null,
    parent: null as ParentChoice | null, agreement: 0 as 0 | 1 | 2, parentConcern: false,
    bookedFamily: false, repaired: false, promise: false,
    verified: [] as Route[], planOpened: false, placement: [] as Placement[], route: 'architecture' as Route,
    buffers: [] as number[], markMock: false,
    ending: null as Ending | null, delivery: null as Delivery | null, fixedRoute: null as Route | null,
    readLetter: false, pinnedNext: false, log: [] as Entry[]
  }
}

function newProfile() {
  return { rewarded: false, coins: 0, owned: [] as Furniture[], placed: [] as Furniture[], letters: {} as Partial<Record<Ending, string>> }
}

export function newGame(): Game {
  return { version: 1, run: newRun(), profile: newProfile() }
}

export function clueText(id: Clue) {
  return id === 'teacher' ? teacherClue : files[id].clue
}

export const slotWeeks = [1, 3, 3, 4, 4] as const
export const spent = (run: Run) => 2 - run.ap
export const arrangement = (run: Run, id: CardId) => run.placement.find(item => item.card === id)
export const occupying = (run: Run, slot: number) => run.placement.find(item => item.start <= slot && slot < item.start + cards[item.card].seats)
export const canClose = (run: Run) => run.day === 1 ? run.intro : run.day === 2 && !!run.parent
export const teacherLetter = (run: Run) => run.day >= 2 && run.bookedTeacher
export const openSpace = (run: Run) => run.pinned.includes('project') || run.expression === 2
export const canDeepen = (run: Run) => run.day >= 2 && !!run.student && run.expression < 2
export const canRepair = (run: Run) => run.day === 3 && !run.repaired && (run.agreement === 0 || run.promise)

export function planGaps(run: Run) {
  const review = arrangement(run, 'review')
  const check = arrangement(run, 'check')
  const tasks = run.placement.filter(item => item.card === 'space' || item.card === 'economics')
  const matching = tasks.some(item => item.card === (run.route === 'architecture' ? 'space' : 'economics'))
  const gaps: string[] = []
  if (!tasks.length) gaps.push('先安排一项林露可以亲自做的试做。')
  if (!check) gaps.push('给课程和 UCAS 节点留一个核对时段。')
  else if (!matching) gaps.push('核对路线和规划里的试做还没有对上。')
  else if (!run.verified.includes(run.route)) gaps.push('这个方向目前缺少一份已核验的课程样例，可在草稿里注明待查。')
  if (!review) gaps.push('留一个见面时段，让家人一起回看结果。')
  else if (run.placement.some(item => ['space', 'economics', 'check'].includes(item.card) && item.start + cards[item.card].seats > review.start)) {
    gaps.push('把复盘放在试做与核验之后。')
  }
  return gaps
}

export function placementError(run: Run, card: CardId, start: number) {
  const week = slotWeeks[start]
  const size = cards[card].seats
  if (!week) return '这里没有可以安排的时段。'
  if (card === 'space' && !openSpace(run)) return '先摘录阅读角的线索，或和林露深入聊聊。'
  if (size === 2 && slotWeeks[start + 1] !== week) return '空间观察需要同一周的连续两格。'
  if (card === 'school' && week === 1 && !run.readTeacher) return '第一周的学校窗口需要陈老师的回信。'
  if (card === 'review' && week !== 4 && !(week === 3 && run.bookedFamily)) return '默认在第四周复盘。约过家庭窗口后可提前到第三周。'
  for (let slot = start; slot < start + size; slot++) {
    const used = occupying(run, slot)
    if (used && used.card !== card) return '这个时段已有安排，请先移走原来的卡。'
  }
  return ''
}

export function writeLetter(run: Run) {
  if (!run.ending) return ''
  const base = endings[run.ending].text
  if (run.ending !== 'A') return base
  const space = !!arrangement(run, 'space')
  const economy = !!arrangement(run, 'economics')
  const choice = space && economy ? '我打算把窗边的草图和改造预算放在一起看。' : space ? '我想先画下窗边座位的两种摆法。' : '我准备先记一周的价格，再试试做一张小表。'
  const review = arrangement(run, 'review')
  return `${base}\n${choice}${review && slotWeeks[review.start] === 3 ? ' 我们第三周见。' : ''}`
}

export function endingLine(run: Run) {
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
    expect(r.ap > 0, '今天的工作时段已经用完了。必要会谈和整理草稿仍可进行。')
    r.ap--
  }

  if (action.type === 'restart') {
    expect(r.ending && r.readLetter, '先读完林露的信，就能开始新的尝试。')
    return {...next, run: newRun()}
  }
  if (action.type === 'readLetter') {
    if (r.ending && !r.readLetter) {
      p.letters[r.ending] ??= writeLetter(r)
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
        record(`调查${files[action.id].title}`)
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
      const pair = [action.a, action.b].sort().join('/')
      expect(pair === 'family/project' || pair === 'grades/teacher', '一张便签说明一件事。试着找另一张能补充背景的便签。')
      const link = pair === 'family/project' ? 'interests' : 'grades'
      if (!r.links.includes(link)) {
        r.links.push(link)
        record('连接档案线索', link === 'interests' ? '阅读角经历与家庭目标应分开讨论。' : '阶段成绩和正式预估是两个栏位。')
      }
      break
    }
    case 'bookTeacher':
      expect(r.day === 1 && r.intro && !r.bookedTeacher, '老师只在首日收约。')
      pay()
      r.bookedTeacher = true
      record('给陈老师留了预约', '回信将在明早送达。')
      break
    case 'readTeacher':
      expect(teacherLetter(r), '老师的信还没到。')
      if (!r.readTeacher) {
        r.readTeacher = true
        record('读陈老师的回信', teacherNote)
      }
      break
    case 'readMock':
      expect(r.day === 3, '模拟考短通知尚未送达。')
      r.readMock = true
      break
    case 'student':
      expect(r.day === 2 && !r.student, '私谈已完成。')
      expect(action.choice !== 'linked' || r.links.includes('interests'), '先把阅读角与家庭的线索连起来。')
      r.student = action.choice
      r.expression = action.choice === 'linked' ? 2 : action.choice === 'default' ? 0 : 1
      record('和林露单独聊聊', dialogue.studentReplies[action.choice], true)
      break
    case 'deepen':
      expect(canDeepen(r), '已经听到林露想尝试什么。')
      pay()
      r.expression = 2
      r.deepened = true
      record('补谈林露', dialogue.followStudent, true)
      break
    case 'share':
      expect(r.expression === 2 && !r.share, '已经确认过分享范围。')
      r.share = action.value
      record('确认私谈分享范围', action.value === 'summary' ? '只分享想比较两个方向的概要。' : '私谈保留在事务所。', true)
      break
    case 'parent':
      expect(r.day === 2 && r.student && !r.parent, '请先和林露见面。')
      r.parent = action.choice
      r.promise = action.choice === 'lock'
      r.parentConcern = action.choice === 'concern' || (action.choice === 'explore' && r.opened.includes('family'))
      r.agreement = r.parentConcern ? 1 : 0
      record('接林妈妈的电话', dialogue.parentReplies[action.choice === 'explore' ? (r.parentConcern ? 'informed' : 'unsure') : action.choice])
      break
    case 'bookFamily':
      expect(r.day === 2 && r.parent && !r.bookedFamily, '今天的家庭窗口已经安排过。')
      expect(!r.promise, '妈妈目前按已经定下方向来安排，只愿第四周碰面。')
      pay()
      r.bookedFamily = true
      r.parentConcern = true
      r.agreement = 1
      record('给家里预留复盘窗口', dialogue.familyWindow)
      break
    case 'repairParent':
      expect(canRepair(r), '目前无需回拨更正。')
      pay()
      r.repaired = true
      r.promise = false
      r.parentConcern = true
      r.agreement = 1
      record('回拨并澄清方向待定', dialogue.correction)
      break
    case 'openPlan':
      expect(r.day === 3, '第三天可以打开四周日历。')
      r.planOpened = true
      break
    case 'verify':
      expect(r.day === 3, '第三天可以核验课程资料。')
      if (!r.verified.includes(action.id)) {
        pay()
        r.verified.push(action.id)
        record('摘录官方课程样例', action.id === 'architecture' ? 'UCL 建筑样例 · 2027 入学' : 'LSE 经济样例 · 2027 入学')
      }
      break
    case 'place':
    case 'remove':
    case 'route':
    case 'buffer':
    case 'markMock':
      expect(r.day === 3 && r.planOpened, '先打开四周日历。')
      if (action.type === 'place') {
        const reason = placementError(r, action.card, action.start)
        expect(!reason, reason)
        r.placement = [...r.placement.filter(p => p.card !== action.card), {card:action.card, start:action.start}]
        r.buffers = r.buffers.filter(slot => slot < action.start || slot >= action.start + cards[action.card].seats)
      } else if (action.type === 'remove') {
        r.placement = r.placement.filter(p => p.card !== action.card)
      } else if (action.type === 'route') {
        r.route = action.id
      } else if (action.type === 'buffer') {
        expect(slotWeeks[action.start] && !occupying(r, action.start), '请选择空时段。')
        r.buffers = r.buffers.includes(action.start) ? r.buffers.filter(slot => slot !== action.start) : [...r.buffers, action.start]
      } else {
        r.markMock = !r.markMock
      }
      break
    case 'endDay':
      expect(canClose(r), '先完成今天的必要会谈。')
      record('收工')
      r.day = r.day === 1 ? 2 : 3
      r.ap = 2
      break
    case 'deliver': {
      expect(r.day === 3 && r.planOpened && r.parent, '先打开规划板，查看当前草案。')
      expect(action.mode !== 'disclose' || r.expression === 2, '这次没有可转述的私谈原话。')
      expect(action.mode !== 'fixed' || action.route, '请选择你要确定的方向。')
      r.delivery = action.mode
      r.fixedRoute = action.mode === 'fixed' ? action.route ?? null : null
      const risk = r.promise || action.mode === 'fixed' || action.mode === 'disclose'
      const joined = action.mode === 'explore' && r.expression === 2 && r.agreement === 1 && planGaps(r).length === 0
      r.ending = risk ? 'C' : joined ? 'A' : 'B'
      if (r.ending === 'A') r.agreement = 2
      const line = endingLine(r)
      record('交出第一份草案', `${line.speaker}：「${line.text}」`)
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
