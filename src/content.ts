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
  project: { title: '数学夏令营记录', kind: '课外活动', preview: '林露目前唯一登记的课外活动。记录附有方格路线和硬币实验的练习。', text: '林露参加过一次数学夏令营。她在方格路线题旁写了两种数法，也记录了小组的硬币实验。她习惯先独立思考，再把写下来的想法给同桌看。', clue: '林露在数学夏令营尝试过数路线和概率实验' },
  family: { title: '家庭问卷', kind: '线上问卷', preview: '林妈妈在线填写的备考与专业方向问题。', text: '林妈妈写道：「她喜欢数学，但除了那个夏令营，平时没参加什么课外活动。我想知道以后能做什么，也怕现在探索会占掉备考时间。」', clue: '妈妈想了解数学能做什么，也担心备考时间' }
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
    title: '私谈话题：夏令营里最想再试的一件事',
    note: '妈妈想知道学数学以后能做什么。林露在营地接触过推理和概率，可以先私下问她哪个问题到现在还在想。'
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
    note: '成绩单说的是近期学业表现，夏令营记录的是她尝试过的事。可以在私谈中问她哪道题最想继续弄明白。'
  },
  'family/teacher': {
    note: '妈妈关心备考时间，老师这条便签说的是正式预估还没出。要安排试做，可以先看回信里哪周是模拟考，再问家庭有哪些时间方便。'
  },
  'project/teacher': {
    note: '夏令营的故事可以用来开启私谈。老师的便签提醒你正式预估待查。这两条各自能帮你准备一个问题。'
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
    label: '数学', title: 'UCL · Mathematics BSc', year: '2027 入学示例', source: 'https://www.ucl.ac.uk/study/prospective-students/undergraduate/courses/mathematics-bsc',
    finding: '课程的核心内容包括代数、分析和应用数学。',
    pending: '继续核对目标入学年份的学科要求和申请时间线。方格题是探索兴趣的练习。'
  },
  economics: {
    label: '统计应用', title: 'LSE · BSc Mathematics, Statistics and Business', year: '2027 入学示例', source: 'https://www.lse.ac.uk/study-at-lse/undergraduate/bsc-mathematics-statistics-and-business',
    finding: '课程结合数学与统计，并通过项目学习它们在商业中的应用。',
    pending: '继续核对目标入学年份的学科要求、学校供课情况和申请时间线。'
  }
} satisfies Record<Route, {label:string; title:string; year:string; source:string; finding:string; pending:string}>

export const cards = {
  study: {title:'学科学习计划', short:'学科复习', planningTopic:{category:'academic',topic:'studyPlan'}, owner:'林露', lane:'student', steps:'给数学、经济和物理留出一段复习时间，记下一处错题或一项有效的复习方法。', seats:1},
  space: {title:'专业探索 · 数学推理', short:'专业探索·数学推理', planningTopic:{category:'enrichment',topic:'exploration'}, owner:'林露', lane:'student', steps:'用枚举和逐格累加两种方法数最短路线，写下它们为什么得出同一答案。需要同一周连续两格。', seats:2},
  economics: {title:'专业探索 · 统计应用', short:'专业探索·统计应用', planningTopic:{category:'enrichment',topic:'exploration'}, owner:'林露', lane:'student', steps:'用两组硬币实验观察比例怎样波动，记下数据能回答的问题和一项局限。', seats:1},
  school: {title:'学习情况跟进', short:'学业跟进', planningTopic:{category:'academic',topic:'progress'}, owner:'猫咪与林露', lane:'both', steps:'一起向陈老师确认学校何时及如何出具正式预估成绩。有学校说明时可安排第 1 周。', seats:1},
  check: {title:'申请要求核验', short:'申请核验', planningTopic:{category:'application',topic:'information'}, owner:'猫咪', lane:'planner', steps:'为一条路线核对目标入学年份、课程要求、额外准备和 UCAS 申请时间线。由规划师独立完成。', seats:1},
  review: {title:'阶段性规划复盘', short:'家庭复盘', planningTopic:null, owner:'猫咪、林露与妈妈', lane:'both', steps:'先完成专业探索和申请要求核验，再一起回看结果。约过家庭窗口时可选第 3 周。', seats:1}
} satisfies Record<CardId, {title:string; short:string; planningTopic:PlanningTopic | null; owner:string; lane:PlanLane | 'both'; steps:string; seats:number}>

export const planLaneLabels = {student:'林露', planner:'规划师'} satisfies Record<PlanLane, string>

export const dialogue = {
  intro: [
    ['林妈妈', '你好，林露现在读 A-Level，最喜欢数学。她只参加过一次数学夏令营，平时话也不多。我们想先弄清楚，她以后学数学能做什么。'],
    ['林露', '……你好。'],
    ['旁白', '林露把蓝色笔记本往怀里挪了一点。她的规划信息表和相关资料已提交到系统。先在电脑上查看，再和她单独聊。']
  ],
  student: '我喜欢做数学题。可是一说以后要做什么，我就不知道怎么回答了。课外……我也只去过一次数学夏令营。',
  studentReplies: {
    grades:'数学那张卷子，我最容易卡在概率题。模拟考前我想先重做两道错题，把卡住的步骤写下来。',
    engaged:'夏令营抛硬币时，我们两组得到的结果差得挺多。我想知道怎样判断，是偶然碰巧，还是硬币真的不一样。',
    open:'夏令营有道数方格路线的题。我回家又数了一遍。别人好像都没再想这题……我也没和他们说。',
    linked:'我想弄清楚方格里的走法为什么能一个格子一个格子推出来。模拟考以后，我能腾一点时间自己试。',
    default:'好……先聊数学吧。可我还没想好想学哪一部分。'
  },
  private: '我愿意试试数学推理，也想看看统计怎么用。笔记本先留在这儿吧。我怕妈妈以为我已经选定了专业。',
  parent: '老师，学数学有哪些方向可以了解？她最近功课不少，我们怕时间来不及。',
  parentReplies: {
    questionnaire:'模拟考前她还有数学模拟卷，周末也要订正错题。探索放到考试后吧，先留一小段时间给她试。',
    concern:'我最担心的是试了半天，把模拟考和后面的准备都耽误了。你能排给我看看吗？',
    informed:'如果能先看清课业这块，再留出一个复盘日期，那我可以等等。',
    unsure:'你说可以先探索，可具体哪周做什么？我还是想早点把专业定下来。',
    lock:'好，那我回去就跟她说，数学专业已经定了。'
  },
  followStudent:'谢谢你愿意再听一次。其实我很想把夏令营的方格题再做深一点，也想了解数据分析。我不急着现在定下来。模拟考之后，我可以挑一件小事试试。',
  familyWindow:'那第三周或者第四周晚饭后都行。先试一小件，到时候一起看。',
  correction:'好，我会和林露说清楚，前面那个方向还没有定。请把备考和下次碰面的时间一起留在草案上。'
}

export const endings = {
  A: {title:'第一张地图', subtitle:'林露已确认一项月度行动，下次带着成果见面。', letter:'门前的小路', text:'上次聊完，我把数学夏令营的笔记翻了出来。以前我只记得自己没在小组里讲几句话。谢谢你问我后来还在想哪道题。'},
  B: {title:'未寄出的草稿', subtitle:'这次的沟通记录已保存在系统里，下次可以从待确认的事项接着聊。', letter:'折起来的问候', text:'我把几句想问的话写进了卡片。下次见面，我们可以先聊聊我真正想试的那件事吗？'},
  C: {title:'走错的岔路', subtitle:'这次谈话留下了一个结。好在还有一个重新开口的机会。', letter:'改约便笺', text:'我想先单独再聊一次。我们可以把上次会上说过的话从头理一理吗？'}
} satisfies Record<Ending, {title:string; subtitle:string; letter:string; text:string}>
export const furniture = {
  shelf:{title:'木制书架', detail:'首份委托赠礼。摆放后为事务所添一排书和装饰。', price:0},
  lamp:{title:'琥珀桌灯', detail:'给黄昏的规划桌添一点蜜色的光。', price:20},
  board:{title:'软木便笺板', detail:'把林露的回信留在窗边。', price:20}
} satisfies Record<Furniture, {title:string; detail:string; price:number}>
