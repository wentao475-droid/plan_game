import type { PlanningTopic } from './planning-topics.ts'

export type FileId = 'grades' | 'project' | 'family'
export type Clue = FileId | 'teacher'
export type ClueLink = 'interests' | 'grades' | 'workload'
export type Route = 'architecture' | 'economics'
export type CardId = 'study' | 'space' | 'economics' | 'school' | 'check' | 'review'
export type PlanLane = 'student' | 'planner'
export type Ending = 'A' | 'B' | 'C'
export type Furniture = 'shelf' | 'lamp' | 'board'

export const files = {
  grades: { title: '阶段成绩单', kind: '校内材料', preview: '三门课的近期校内测评成绩。', text: '数学 A　·　经济 A　·　物理 B。「校内阶段测评」一栏已更新，正式预估成绩一栏仍为空。', clue: 'A / A / B 是校内阶段成绩' },
  project: { title: '阅读角活动记录', kind: '公开活动', preview: '活动记录附有一张标出窗户、桌椅和走道的布局草图。', text: '活动老师记下：林露主动观察靠窗座位如何被使用，两次调整桌子的摆法。草图上的注记是「走道再宽一点」。', clue: '林露主动观察并调整阅读角布局' },
  family: { title: '家庭问卷', kind: '线上问卷', preview: '林妈妈在线填写的备考与专业方向问题。', text: '林妈妈写道：「我想早些弄清楚经济方向要准备什么。她的课已经够多了，我担心再试别的会占掉备考时间。」', clue: '妈妈希望了解经济，也担心备考时间' }
} satisfies Record<FileId, {title: string; kind: string; preview: string; text: string; clue: string}>

export const teacherNote = '林露的正式预估成绩还没出。未来第 2 周是学校的模拟考周，先把那周留给她。如果要核对预估安排，第 1 周可以联系我。'
export const teacherClue = '正式预估待学校出具'
export const mockNote = '全年级通知：未来第 2 周安排校内模拟考。林露的试做和会谈安排到其他周。规划师可以在这一周继续核对课程资料。'

export const clueLinks = {
  workload: {
    title: '待确认：备考与探索时间',
    note: '妈妈担心备考时间。阶段成绩只能说明林露最近考得怎样，光看分数还不知道她有多少空余时间。和妈妈通话时，可以问清最近有哪些考试和作业要优先安排。'
  },
  interests: {
    title: '私谈话题：阅读角的动线',
    note: '妈妈希望先了解经济，林露在阅读角主动做过空间调整。单独见面时，可以问她为什么要挪桌子，听听她自己在意什么。'
  },
  grades: {
    title: '学业记录：阶段成绩与正式预估',
    note: 'A / A / B 是这次校内阶段成绩。老师还没出正式预估，规划时把这两项分开记。'
  }
} satisfies Record<ClueLink, {title: string; note: string}>

const cluePairs: Readonly<Partial<Record<string, ClueLink | {note: string}>>> = {
  'family/grades': 'workload',
  'family/project': 'interests',
  'grades/teacher': 'grades',
  'grades/project': {
    note: '成绩单说的是近期学业表现，阅读角记录的是她做过的事。想知道林露喜欢哪部分，可以在私谈中问她当时为什么调整座位。'
  },
  'family/teacher': {
    note: '妈妈关心备考时间，老师这条便签说的是正式预估还没出。要安排试做，可以先看回信里哪周是模拟考，再问家庭有哪些时间方便。'
  },
  'project/teacher': {
    note: '阅读角的故事可以用来开启私谈。老师的便签提醒你正式预估待查。这两条各自能帮你准备一个问题。'
  }
}

export function readCluePair(a: Clue, b: Clue): {note: string; link?: ClueLink} | undefined {
  const pair = cluePairs[[a, b].sort().join('/')]
  return typeof pair === 'string' ? {note: clueLinks[pair].note, link: pair} : pair
}

export const ucas = {
  grades: 'https://www.ucas.com/advisers/help-and-training/guides-resources-and-training/application-overview/predicted-grades-what-you-need-to-know-for-entry-this-year',
  dates: 'https://www.ucas.com/applying/applying-to-university/dates-and-deadlines-for-uni-applications'
}
export const routes = {
  architecture: {
    label: '建筑', title: 'UCL · Architecture BSc', year: '2027 入学示例', source: 'https://www.ucl.ac.uk/study/prospective-students/undergraduate/courses/architecture-bsc',
    finding: '课程要求在收到邀请后提交创意作品集。',
    pending: '核对林露目标入学年份的完整资格、作品集要求和时间线。阅读角草图可用于试做探索。'
  },
  economics: {
    label: '经济', title: 'LSE · BSc Economics', year: '2027 入学示例', source: 'https://www.lse.ac.uk/study-at-lse/undergraduate/bsc-economics',
    finding: '课程列出具体数学要求及 TMUA 要求，并说明如何看待进阶数学及学校供课情况。',
    pending: '核对林露目标入学年份的学科及考试要求、学校供课和报名时间。'
  }
} satisfies Record<Route, {label:string; title:string; year:string; source:string; finding:string; pending:string}>

export const cards = {
  study: {title:'学科学习计划', short:'学科复习', planningTopic:{category:'academic',topic:'studyPlan'}, owner:'林露', lane:'student', steps:'给数学、经济和物理留出一段复习时间，记下一处错题或一项有效的复习方法。', seats:1},
  space: {title:'专业探索 · 建筑方向', short:'专业探索·建筑', planningTopic:{category:'enrichment',topic:'exploration'}, owner:'林露', lane:'student', steps:'通过观察一个小空间并绘制布局草图，初步体验建筑与空间设计。需要同一周连续两格。', seats:2},
  economics: {title:'专业探索 · 经济方向', short:'专业探索·经济', planningTopic:{category:'enrichment',topic:'exploration'}, owner:'林露', lane:'student', steps:'通过比较阅读角两种改造方案的成本和取舍，初步体验经济分析，记下一件想追问的事。', seats:1},
  school: {title:'学习情况跟进', short:'学业跟进', planningTopic:{category:'academic',topic:'progress'}, owner:'猫咪与林露', lane:'both', steps:'一起向陈老师确认学校何时及如何出具正式预估成绩。有学校说明时可安排第 1 周。', seats:1},
  check: {title:'申请要求核验', short:'申请核验', planningTopic:{category:'application',topic:'information'}, owner:'猫咪', lane:'planner', steps:'为一条路线核对目标入学年份、课程要求、额外准备和 UCAS 申请时间线。由规划师独立完成。', seats:1},
  review: {title:'阶段性规划复盘', short:'家庭复盘', planningTopic:null, owner:'猫咪、林露与妈妈', lane:'both', steps:'先完成专业探索和申请要求核验，再一起回看结果。约过家庭窗口时可选第 3 周。', seats:1}
} satisfies Record<CardId, {title:string; short:string; planningTopic:PlanningTopic | null; owner:string; lane:PlanLane | 'both'; steps:string; seats:number}>

export const planLaneLabels = {student:'林露', planner:'规划师'} satisfies Record<PlanLane, string>

export const dialogue = {
  intro: [
    ['林妈妈', '你好，我们想早点准备英国本科。她现在念 A-Level，数学、经济和物理都在学。能不能先按经济方向准备？'],
    ['林露', '……你好。'],
    ['旁白', '林露把蓝色笔记本往怀里挪了一点。她的规划信息表和相关资料已提交到系统。先在电脑上查看，再和她单独聊。']
  ],
  student: '我也不讨厌经济……只是我还不知道，以后想做什么。',
  studentReplies: {
    grades:'物理那张卷子，我最容易卡在受力分析。模拟考前我想先重做两道错题，把卡住的步骤写下来。',
    engaged:'小卖部换了定价之后，我和同桌记了两星期卖出去多少。看数字变来变去还挺有意思。',
    open:'去年我帮忙挪过学校阅读角的桌椅。每次下雨，总有人挤到窗边……其实也没什么啦。',
    linked:'下雨的时候，大家还是往窗边挤。我想看看把桌子转个方向，会不会多些人愿意坐下。模拟考之后，我能抽时间画张简图。',
    default:'好……那就先聊经济吧。'
  },
  private: '我愿意试试两边，但笔记本先留在这儿。我怕妈妈以为我已经决定换专业了。',
  parent: '老师，经济方案有头绪了吗？她最近功课不少，我们怕时间来不及。',
  parentReplies: {
    questionnaire:'模拟考前她还有物理作业，周末也要订正错题。探索放到考试后吧，先留一小段时间给她试。',
    concern:'我最担心的是试了半天，把模拟考和后面的准备都耽误了。你能排给我看看吗？',
    informed:'如果能先看清课业这块，再留出一个复盘日期，那我可以等等。',
    unsure:'你说可以先探索，可具体哪周做什么？我还是想早点把专业定下来。',
    lock:'好，那我回去就跟她说，经济方向已经定了。'
  },
  followStudent:'谢谢你愿意再听一次。其实我很想做个小空间试试，也还想了解经济。我不急着现在定下来。模拟考之后，我可以挑一件小事试试。',
  familyWindow:'那第三周或者第四周晚饭后都行。先试一小件，到时候一起看。',
  correction:'好，我会和林露说清楚，前面那个方向还没有定。请把备考和下次碰面的时间一起留在草案上。'
}

export const endings = {
  A: {title:'第一张地图', subtitle:'林露已确认一项月度行动，下次带着成果见面。', letter:'门前的小路', text:'回家路上，我画了一张事务所附近的小地图。那条绕过花店的路，很适合边走边想。谢谢你留了一点让我自己试的时间。'},
  B: {title:'未寄出的草稿', subtitle:'这次的沟通记录已保存在系统里，下次可以从待确认的事项接着聊。', letter:'折起来的问候', text:'我把几句想问的话写进了卡片。下次见面，我们可以先聊聊我真正想试的那件事吗？'},
  C: {title:'走错的岔路', subtitle:'这次谈话留下了一个结。好在还有一个重新开口的机会。', letter:'改约便笺', text:'我想先单独再聊一次。我们可以把上次会上说过的话从头理一理吗？'}
} satisfies Record<Ending, {title:string; subtitle:string; letter:string; text:string}>
export const furniture = {
  shelf:{title:'木制书架', detail:'首份委托赠礼。为申请资料添一个位置，摆放后可从书架进入资料库。', price:0},
  lamp:{title:'琥珀桌灯', detail:'给黄昏的规划桌添一点蜜色的光。', price:20},
  board:{title:'软木便笺板', detail:'把林露的回信留在窗边。', price:20}
} satisfies Record<Furniture, {title:string; detail:string; price:number}>
