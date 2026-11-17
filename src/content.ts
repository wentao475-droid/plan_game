export type FileId = 'grades' | 'project' | 'family'
export type Route = 'architecture' | 'economics'
export type CardId = 'study' | 'space' | 'economics' | 'school' | 'check' | 'review'
export type Ending = 'A' | 'B' | 'C'
export type Furniture = 'shelf' | 'lamp' | 'board'

export const chapters = ['新来的小鹿', '笔记本里的秘密', '第一份升学地图']
export const dayNotes = [
  '开门铃响了。林露和妈妈在接待区等你。',
  '林露今天回来了。给她留一点只属于自己的时间。',
  '四周的规划纸已经摊开。把课业、试做和下一次见面排进日历。'
]
export const files = {
  grades: { title: '阶段成绩单', kind: '校内材料', preview: '夹着三门课的近期测评成绩。', text: '数学 A　·　经济 A　·　物理 B。页眉印着「校内阶段测评」。这份文件没有填写正式预估成绩。', clue: 'A / A / B 是校内阶段成绩' },
  project: { title: '阅读角活动记录', kind: '公开活动', preview: '一张标着窗户、桌椅和走道的小草图。', text: '活动老师记下：林露主动观察靠窗座位如何被使用，两次调整桌子的摆法。草图上的注记是「走道再宽一点」。', clue: '林露主动观察并调整阅读角布局' },
  family: { title: '家庭问卷', kind: '家庭提供', preview: '妈妈填了最想先了解的问题。', text: '林妈妈写道：「我想早些弄清楚经济方向要准备什么。她的课已经够多了，我担心再试别的会占掉备考时间。」', clue: '妈妈希望了解经济，也担心备考时间' }
} satisfies Record<FileId, {title: string; kind: string; preview: string; text: string; clue: string}>

export const teacherNote = '林露的正式预估成绩还没出。未来第 2 周是学校的模拟考周，先把那周留给她。你昨天留了口信，我们可以在第 1 周一起核对预估安排。'
export const teacherClue = '正式预估待学校出具'
export const mockNote = '全年级通知：未来第 2 周安排校内模拟考。事务所暂不在这一周安排试做、核验或会谈。'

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
  study: {title:'保留学业节奏', short:'学业复习', owner:'林露', steps:'给数学、经济和物理留出一段复习时间。模拟考后再复看。', seats:1},
  space: {title:'做一次空间观察', short:'空间观察', owner:'林露', steps:'观察一个小空间并画一份布局草图。需要同一周连续两格。', seats:2},
  economics: {title:'试一道经济小题', short:'经济小题', owner:'林露', steps:'比较阅读角两种改造方案的成本和取舍，记下一件想追问的事。', seats:1},
  school: {title:'核对预估安排', short:'学校核对', owner:'猫咪与林露', steps:'向陈老师确认学校何时及如何出具正式预估成绩。有回信时可约第 1 周。', seats:1},
  check: {title:'核对课程与 UCAS 节点', short:'课程核验', owner:'猫咪', steps:'为一条路线核对目标入学年份、课程要求、额外准备和申请时间线。', seats:1},
  review: {title:'带着结果再见一次', short:'家庭复盘', owner:'猫咪、林露与妈妈', steps:'先做试做和核验，再一起看结果。约过家庭窗口时可选第 3 周。', seats:1}
} satisfies Record<CardId, {title:string; short:string; owner:string; steps:string; seats:number}>

export const dialogue = {
  intro: [
    ['林妈妈', '你好，我们想早点准备英国本科。她现在念 A-Level，数学、经济和物理都在学。能不能先按经济方向准备？'],
    ['林露', '……你好。'],
    ['旁白', '林露把一本蓝色笔记本往怀里挪了一点。文件袋在桌上，你们约好明天单独聊。']
  ],
  student: '我也不讨厌经济……只是我还不知道，以后想做什么。',
  studentReplies: {
    engaged:'小卖部换了定价之后，我和同桌记了两星期卖出去多少。看数字变来变去还挺有意思。',
    open:'去年我帮忙挪过学校阅读角的桌椅。每次下雨，总有人挤到窗边……其实也没什么啦。',
    linked:'下雨的时候，大家还是往窗边挤。我想看看把桌子转个方向，会不会多些人愿意坐下。我也想知道大学里学的建筑，跟这件事差多远。',
    default:'好……那就先聊经济吧。'
  },
  private: '我愿意试试两边，但笔记本先留在这儿。我怕妈妈以为我已经决定换专业了。',
  parent: '老师，经济方案有头绪了吗？她最近功课不少，我们怕时间来不及。',
  parentReplies: {
    concern:'我最担心的是试了半天，把模拟考和后面的准备都耽误了。你能排给我看看吗？',
    informed:'如果能先看清课业这块，再留出一个复盘日期，那我可以等等。',
    unsure:'你说可以先探索，可具体哪周做什么？我还是想早点把专业定下来。',
    lock:'好，那我回去就跟她说，经济方向已经定了。'
  },
  followStudent:'谢谢你愿意再听一次。其实我很想做个小空间试试，也还想了解经济。我不急着现在定下来。',
  familyWindow:'那第三周或者第四周晚饭后都行。先试一小件，到时候一起看。',
  correction:'好，我会和林露说清楚，前面那个方向还没有定。请把备考和下次碰面的时间一起留在草案上。'
}

export const endings = {
  A: {title:'第一张地图', subtitle:'一家人同意先试做，再带着结果碰面。', letter:'门前的小路', text:'回家路上，我画了一张事务所附近的小地图。那条绕过花店的路，很适合边走边想。谢谢你留了一点让我自己试的时间。'},
  B: {title:'未寄出的草稿', subtitle:'你们暂时没有定下方向，桌上留着一份可以再开的草稿。', letter:'折起来的问候', text:'我把几句想问的话写进了卡片。下次见面，我们可以先聊聊我真正想试的那件事吗？'},
  C: {title:'走错的岔路', subtitle:'这次谈话留下了一个结。好在还有一个重新开口的机会。', letter:'改约便笺', text:'我想先单独再聊一次。我们可以把上次会上说过的话从头理一理吗？'}
} satisfies Record<Ending, {title:string; subtitle:string; letter:string; text:string}>
export const furniture = {
  shelf:{title:'木制书架', detail:'让英国本科手册在办公室有个位置。', price:0},
  lamp:{title:'琥珀桌灯', detail:'给黄昏的规划桌添一点蜜色的光。', price:20},
  board:{title:'软木便笺板', detail:'把林露的回信留在窗边。', price:20}
} satisfies Record<Furniture, {title:string; detail:string; price:number}>
