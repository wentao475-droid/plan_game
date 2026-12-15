import { useEffect, useRef } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Screen } from './main'

const universities = {
  cambridge:'建桥大学（University of Cambrigg）',
  warwick:'华维克大学（University of Warwyck）',
  stAndrews:'圣安卓大学（University of St Androes）',
  lse:'伦敦经济与政学学院（London School of Economics and Civic Science）',
  york:'约柯大学（University of Yorck）',
  leeds:'利兹堡大学（University of Leedswick）'
} as const

const pastCases = [
  {
    student:'许禾', animal:'rabbit', title:'从夏令营的一道题开始', outcome:'成功案例',
    scores:'A-Level 实考：数学 A*、进阶数学 A、物理 A；雅思 7.5。',
    activities:'竞赛：未参加。项目：数学夏令营方格路线题，后续独立整理了枚举与逐格累加的解题笔记。',
    applications:[['cambridge','数学'],['warwick','数学'],['stAndrews','计算机科学与数学']],
    enrolledIndex:0,
    background:'小兔许禾喜欢数学，课外只参加过一次数学夏令营。她在小组里话不多，却一直记得一道方格路线题。',
    decision:'规划师先问她最想弄懂哪一步，再和她约好模拟考后用十分钟数一个小方格的路线。她同意下次带一张解题便签。',
    result:'许禾带来了便签，还指着其中一步问为什么能把两条路线的数量加起来。下一次沟通有了她自己想追的问题。',
    lesson:'从学生愿意讲的一件小事出发，一起定下任务、时间和下次能看的成果。'
  },
  {
    student:'许栗', animal:'squirrel', title:'两组硬币数据，两份日历', outcome:'成功案例',
    scores:'A-Level 实考：数学 A*、经济 A、物理 B；雅思 7.0。',
    activities:'竞赛：校内数据挑战赛，参与团队展示。项目：硬币抛掷实验，比较两组数据并说明样本量的局限。',
    applications:[['lse','数学、统计与商业'],['stAndrews','统计学'],['leeds','数据科学']],
    enrolledIndex:0,
    background:'小松鼠许栗好奇为什么两组抛硬币的结果差这么多。家长想了解数学还能通向哪些方向。',
    decision:'学生在模拟考后做两组抛掷实验，规划师另外核验统计应用方向的课程。双方约定下次先看两组记录和一个发现。',
    result:'许栗能用自己的数据解释一次波动，家长也有了具体例子可以和她聊。下一次沟通再决定是否继续探索该方向。',
    lesson:'学生做体验，规划师查资料。两项工作各有负责人，核验方向跟着这次探索走。'
  },
  {
    student:'周冬', animal:'hedgehog', title:'排满日历，反而没有成果', outcome:'失败案例',
    scores:'A-Level 实考：数学 A、经济 B、物理 B；雅思 6.5。',
    activities:'竞赛：未参加。项目：模拟考后完成一份概率错题记录，比较同一道题的两种思路。',
    applications:[['warwick','数学'],['york','数学与统计'],['leeds','数学']],
    enrolledIndex:1,
    background:'小刺猬周冬正准备模拟考。家长希望尽快补上课外活动，周冬说这几周只有零散空闲。',
    decision:'规划师把两项探索都排在考前，交付时只写了「完成体验」，没有和周冬确认时间，也没约定带什么成果。',
    result:'周冬优先准备考试，两项探索都没做。下次沟通只能重新谈行动。改约考后十分钟，并让她自选一项后，才有了可以回看的记录。',
    lesson:'先给备考留时间。交付前请学生确认自己愿意做哪一项、哪周做、下次带什么。'
  },
  {
    student:'乔页', animal:'fox', title:'查过课程，却查错了方向', outcome:'失败案例',
    scores:'A-Level 实考：数学 A*、进阶数学 A、经济 B；雅思 7.0。',
    activities:'竞赛：校内数学解题赛，未获奖。项目：用硬币实验的重复试验记录做概率分布图，并写下对随机波动的观察。',
    applications:[['lse','数学、统计与商业'],['cambridge','数学'],['leeds','数据科学']],
    enrolledIndex:2,
    background:'小狐狸乔页选了硬币概率实验，想知道统计怎样解释生活里的随机现象。',
    decision:'规划师沿用了旧草案，核验了数学方向的课程样例，交付时把它当作统计应用的参考。',
    result:'家长追问统计应用课程学什么时，草案给不出对应信息。规划师重新对齐核验路线，并把目标入学年份的要求列为待确认。',
    lesson:'交付前把学生的探索任务和规划师的核验路线对照一遍。还没查清的问题可以明确记作待办。'
  }
] as const

const portraitColors = {
  rabbit:['#eddfef','#b59cba','#f9e7ef','#75628e'],
  squirrel:['#f2dfc5','#c18050','#f6dcab','#567d6e'],
  hedgehog:['#e2e9cf','#92735e','#f3d7ad','#768c55'],
  fox:['#f3d9cf','#d4855d','#fff0d9','#7288a0']
} as const

function Portrait({animal}: {animal: keyof typeof portraitColors}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d')
    if (!ctx) return
    const [background,fur,cream,shirt]=portraitColors[animal]
    const oval=(x:number,y:number,rx:number,ry:number,color:string,angle=0)=>{
      ctx.beginPath()
      ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
      ctx.fillStyle=color
      ctx.fill()
    }
    ctx.clearRect(0,0,160,160)
    ctx.fillStyle=background
    ctx.fillRect(0,0,160,160)
    oval(80,79,59,59,'#fff8e982')
    oval(80,152,41,28,shirt)
    if (animal==='hedgehog') {
      for (let i=0;i<9;i++) {
        const angle=Math.PI+i*Math.PI/8
        oval(80+Math.cos(angle)*39,83+Math.sin(angle)*38,13,16,fur,angle+Math.PI/2)
      }
    } else for (const side of [-1,1]) {
      if (animal==='fox') {
        ctx.beginPath()
        ctx.moveTo(80+side*17,72)
        ctx.lineTo(80+side*47,34)
        ctx.quadraticCurveTo(80+side*50,31,80+side*51,40)
        ctx.lineTo(80+side*49,84)
        ctx.fillStyle=fur
        ctx.fill()
        oval(80+side*37,63,6,14,cream,side*0.36)
      } else {
        const height=animal==='rabbit'?27:15
        oval(80+side*22,54,13,height,fur,side*0.3)
        oval(80+side*22,52,6,height-7,'#ecb3a8',side*0.3)
      }
    }
    oval(80,89,42,37,animal==='hedgehog'?cream:fur)
    if (animal==='squirrel') oval(80,74,7,17,cream)
    oval(80,105,animal==='fox'?37:26,19,cream)
    for (const side of [-1,1]) {
      oval(80+side*15,89,4.5,5.5,'#47362f')
      oval(79+side*15,87,1.2,1.2,'#fff7e6')
      oval(80+side*26,101,6,3.5,'#e9a29a')
    }
    oval(80,101,4,2.8,'#67483e')
    ctx.beginPath()
    ctx.moveTo(75,108)
    ctx.quadraticCurveTo(80,114,85,108)
    ctx.strokeStyle='#67483e'
    ctx.lineWidth=2
    ctx.lineCap='round'
    ctx.stroke()
  },[animal])
  return <canvas className="case-portrait" ref={canvas} width={160} height={160} aria-hidden="true"/>
}

export function CaseLibrary({openDetail}: Pick<Screen,'openDetail'>) {
  return <div className="case-library">
    {pastCases.map(({student,animal,title,outcome,background,decision,result,lesson,scores,activities,applications,enrolledIndex})=>{
      const formatApplication=([school,course]: (typeof applications)[number])=>
        `${universities[school]} · ${course}`
      const tag=<span className={`paper-tag${outcome==='失败案例'?' case-setback':''}`}>{outcome}</span>
      return <button key={title} type="button" className="case-feed-card paper" onClick={event=>openDetail({
        title,
        body:<article className="case-detail">
          <header><Portrait animal={animal}/><div><strong>{student}</strong>{tag}</div></header>
          <dl>
            <dt>学生背景</dt><dd>{background}</dd>
            <dt>当时怎么安排</dt><dd>{decision}</dd>
            <dt>后来发生了什么</dt><dd>{result}</dd>
            <dt>复盘</dt><dd>{lesson}</dd>
          </dl>
          <section className="case-profile paper" aria-label="申请档案">
            <h3>申请档案</h3>
            <p className="muted">院校采用现实大学的谐音或改字名称。成绩和入读结果均为虚构。案例标签评价的是当次月度规划。</p>
            <dl>
              <dt>标化成绩</dt><dd>{scores}</dd>
              <dt>竞赛与项目</dt><dd>{activities}</dd>
              <dt>申请院校</dt><dd><ul>{applications.map(formatApplication).map(application=><li key={application}>{application}</li>)}</ul></dd>
              <dt>最终入读</dt><dd><strong>{formatApplication(applications[enrolledIndex])}</strong></dd>
            </dl>
          </section>
        </article>
      },event.currentTarget)}>
        <Portrait animal={animal}/>
        <span className="case-feed-copy"><span>{student} {tag}</span><strong>{title}</strong><span className="muted">{background}</span></span>
        <ChevronRight size={18} aria-hidden="true"/>
      </button>
    })}
  </div>
}
