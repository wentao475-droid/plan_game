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
  grades: { title: '阶段成绩单', kind: '校内材料', preview: '四门 A-Level 科目的近期校内测评成绩。', text: '数学 A、物理 B、化学 B、经济 A。以上是校内阶段测评，正式预估成绩待学校出具。林露在 IGCSE 阶段修过数学和附加数学，实考成绩单待补。', clue: '数学阶段测评为 A，正式预估待出' },
  project: { title: '数学活动笔记', kind: '课外活动', preview: '林露的竞赛记录，以及她在校内数学社写下的两道题。', text: '竞赛记录：2025 年 10 月 UKMT SMC 金奖，11 月 AMC 12B 82 分。数学社笔记里还夹着一张画成方格的校园地图和两组抛硬币的数据。林露在方格图旁写着：「换一种数法，为什么还是一样？」', clue: '林露记下了校园路线的两种数法和两组抛硬币数据' },
  family: { title: '家庭问卷', kind: '线上问卷', preview: '林妈妈想问本科数学学什么，以及现在要不要加高数。', text: '林妈妈写道：「她说想读数学，我还没弄明白本科都学些什么，毕业后能做什么。她现在有四门课，听说申请数学要考虑高数。学校怎么排课还没问，眼看又要模考，我怕她一下子忙不过来。」', clue: '妈妈想了解本科数学，也担心加高数和模考撞在一起' }
} satisfies Record<FileId, {title: string; kind: string; preview: string; text: string; clue: string}>

export const teacherNote = '林露的正式预估成绩还没出。接下来第 2 周是年级模拟考，建议把那周留给备考和考试。第 1 周可以来找我，问一下预估成绩什么时候出。高数能不能加、什么时候加，要和教务确认。'
export const teacherClue = '正式预估待学校出具'
export const mockNote = '全年级通知：未来第 2 周安排校内模拟考。林露的试做和会谈安排到其他周。规划师可以在这一周继续核对课程资料。'

export const clueLinks = {
  workload: {
    title: '待确认：备考与探索时间',
    note: '妈妈担心备考时间。阶段成绩只能说明林露最近考得怎样，光看分数还不知道她有多少空余时间。和妈妈通话时，可以问清最近有哪些考试和作业要优先安排。'
  },
  interests: {
    title: '私谈话题：林露最想弄懂哪道题',
    note: '妈妈关心本科数学和选课。林露在数学社记下了两道具体的题，可以先问她哪道题做完以后还想接着想。'
  },
  grades: {
    title: '学业记录：阶段成绩与正式预估',
    note: '数学 A 来自这次校内测评。老师还没出正式预估，规划时把两项分开记。'
  }
} satisfies Record<ClueLink, {title: string; note: string}>

const cluePairs: Readonly<Partial<Record<string, ClueLink | {note: string}>>> = {
  'family/grades': 'workload',
  'family/project': 'interests',
  'grades/teacher': 'grades',
  'grades/project': {
    note: '成绩单记录了近期测评表现，数学活动笔记记录了她尝试过的题。可以在私谈中问她哪道题最想继续弄明白。'
  },
  'family/teacher': {
    note: '妈妈关心备考时间，老师这条便签说的是正式预估还没出。要安排试做，可以先看回信里哪周是模拟考，再问家庭有哪些时间方便。'
  },
  'project/teacher': {
    note: '和林露聊聊她在数学社做过的题，再向陈老师确认正式预估什么时候出。'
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
    pending: '核对 2027 入学的选课要求，重点看高数要求、是否有额外考试，再问学校何时能确认高数排课。'
  },
  economics: {
    label: '统计应用', title: 'LSE · BSc Mathematics, Statistics and Business', year: '2027 入学示例', source: 'https://www.lse.ac.uk/study-at-lse/undergraduate/bsc-mathematics-statistics-and-business',
    finding: '课程结合数学与统计，并通过项目学习它们在商业中的应用。',
    pending: '核对 2027 入学的选课要求和申请时间线，下次和林露一起看课程里有哪些统计课。'
  }
} satisfies Record<Route, {label:string; title:string; year:string; source:string; finding:string; pending:string}>

export const cards = {
  study: {title:'学科学习计划', short:'学科复习', planningTopic:{category:'academic',topic:'studyPlan'}, owner:'林露', lane:'student', steps:'先不看答案，重做一道模拟卷里的错题。对照解析后，在复习记录上圈出卡住的那一步。', seats:1},
  space: {title:'专业探索 · 数学推理', short:'专业探索·数学推理', planningTopic:{category:'enrichment',topic:'exploration'}, owner:'林露', lane:'student', steps:'在校园方格地图上，从校门到图书馆，横竖各走两步，只能向右或向下。先列出所有最短路线，再逐格累加，写下为什么两种方法答案一样。需要同一周连续两格。', seats:2},
  economics: {title:'专业探索 · 统计应用', short:'专业探索·统计应用', planningTopic:{category:'enrichment',topic:'exploration'}, owner:'林露', lane:'student', steps:'用同一枚硬币抛两组，每组十次，记录正面次数。比较两组的正面比例，写下这些数据能说明什么，以及还需要什么数据。', seats:1},
  school: {title:'学习情况跟进', short:'学业跟进', planningTopic:{category:'academic',topic:'progress'}, owner:'猫咪与林露', lane:'both', steps:'一起向陈老师确认学校何时及如何出具正式预估成绩。有学校说明时可安排第 1 周。', seats:1},
  check: {title:'申请要求核验', short:'申请核验', planningTopic:{category:'application',topic:'information'}, owner:'猫咪', lane:'planner', steps:'为一条路线核对目标入学年份、课程要求、额外准备和 UCAS 申请时间线。由规划师独立完成。', seats:1},
  review: {title:'阶段性规划复盘', short:'家庭复盘', planningTopic:null, owner:'猫咪、林露与妈妈', lane:'both', steps:'先完成专业探索和申请要求核验，再一起回看结果。约过家庭窗口时可选第 3 周。', seats:1}
} satisfies Record<CardId, {title:string; short:string; planningTopic:PlanningTopic | null; owner:string; lane:PlanLane | 'both'; steps:string; seats:number}>

export const planLaneLabels = {student:'林露', planner:'规划师'} satisfies Record<PlanLane, string>

export const dialogue = {
  intro: [
    ['林妈妈', '老师好，林露想 2027 年去英国读数学。我主要想问，现在四门课已经排满了，要不要再加高数？学校很快就要模考，我怕她顾不过来。'],
    ['林露', '我还想先搞清楚，大学里的数学跟现在做的题差在哪儿。我带了本笔记，有两道题想请你看看。'],
    ['旁白', '2026 年 1 月，林露和妈妈第一次来做升学规划。她把数学笔记放在桌上。先看看她提交的资料，再和她单独聊。']
  ],
  student: '我拿到 SMC 金奖的时候挺开心的。后来在数学社做了两道题，有一道做完我回家还在想。要说大学想学哪块，我还真说不上来。',
  studentReplies: {
    grades:'数学那张卷子，我最容易卡在概率题。模拟考前我想先重做两道错题，把卡住的步骤写下来。',
    engaged:'数学社做实验时，同一枚硬币抛两组，第一组十次里七次正面，第二组只有五次。我想知道，多抛几组会不会更接近一半。',
    open:'数学社有道题，把校园画成方格，问从校门到图书馆有几条最短路线。我回家又数了一遍，还是想知道为什么能一格一格加。',
    linked:'我想弄清楚方格里的走法为什么能一个格子一个格子推出来。模拟考以后，我能腾一点时间自己试。',
    default:'好……先聊数学吧。可我还没想好想学哪一部分。'
  },
  private: '我愿意试试数学推理，也想看看统计怎么用。笔记本先留在这儿吧。我怕妈妈以为我已经选定了专业。',
  parent: '老师，我其实还有个问题。大学学数学每天都在做什么？和用数据做分析有多大关系？她现在四门课都在上，真要加高数的话，有时间吗？',
  parentReplies: {
    questionnaire:'考前还要做一套数学模拟卷，周末她答应把概率错题订正完。考完可以试一件小的，下次碰面我们一起看看她做出来的东西。',
    concern:'这两周课内作业已经排得很满了。我最担心的是模拟考前又加一堆任务。能把哪周复习、哪周试一小题写给我看看吗？',
    informed:'行，先让她考完试。高数能不能排进去，我去问学校。下次见面，我们再拿她做过的题和课程一起看。',
    unsure:'你说可以先探索，可具体哪周做什么？我还是想早点把专业定下来。',
    lock:'好，那我回去就跟她说，数学专业已经定了。'
  },
  followStudent:'我想试试把地图上的一段路封起来，看两种方法还会不会算出同一个数。硬币的数据我也想再比一比。模拟考之后，我可以先挑一个做。',
  familyWindow:'那第三周或者第四周晚饭后都行。先试一小件，到时候一起看。',
  correction:'好，我会和林露说清楚，前面那个方向还没有定。请把备考和下次碰面的时间一起留在草案上。'
}

export const endings = {
  A: {title:'第一张地图', subtitle:'林露已确认一项月度行动，下次带着成果见面。', letter:'门前的小路', text:'上次聊完，我又翻了数学社那本笔记。我在还想弄明白的那道题旁贴了张便签，下次想带来一起看。'},
  B: {title:'未寄出的草稿', subtitle:'这次的沟通记录已保存在系统里，下次可以从待确认的事项接着聊。', letter:'折起来的问候', text:'我把几句想问的话写进了卡片。下次见面，我们可以先聊聊我真正想试的那件事吗？'},
  C: {title:'走错的岔路', subtitle:'这次谈话留下了一个结。好在还有一个重新开口的机会。', letter:'改约便笺', text:'我想先单独再聊一次。我们可以把上次会上说过的话从头理一理吗？'}
} satisfies Record<Ending, {title:string; subtitle:string; letter:string; text:string}>
export const furniture = {
  shelf:{title:'木制书架', detail:'首份委托赠礼。摆放后为事务所添一排书和装饰。', price:0},
  lamp:{title:'琥珀桌灯', detail:'给黄昏的规划桌添一点蜜色的光。', price:20},
  board:{title:'软木便笺板', detail:'把事务所的便笺整理在窗边。', price:20}
} satisfies Record<Furniture, {title:string; detail:string; price:number}>
