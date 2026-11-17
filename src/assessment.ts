import { arrangement, slotWeeks } from './game.ts'
import type { Run } from './game.ts'

export function assess(run: Run) {
  const trial = arrangement(run, 'space') || arrangement(run, 'economics')
  const match = !!arrangement(run, run.route === 'architecture' ? 'space' : 'economics')
  const school = arrangement(run, 'school')
  const check = arrangement(run, 'check')
  const review = arrangement(run, 'review')
  const after = !!review && run.placement.filter(item => ['space','economics','check'].includes(item.card)).every(item => item.start < review.start)
  const concern = run.parentConcern || run.opened.includes('family')
  const editable = run.delivery === 'draft' || run.delivery === 'explore'
  function dimension(label: string, weight: number, evidence: [boolean, string][]) {
    return {label, weight, evidence, score: evidence.filter(([yes]) => yes).length * 25}
  }
  const details = [
    dimension('需求诊断',20,[
      [run.opened.includes('grades'),'查看了林露的阶段成绩'],
      [concern,'获得了家庭对备考时间的具体顾虑'],
      [run.expression === 2,'听到林露本人希望保留探索空间'],
      [run.links.includes('interests') || (run.expression === 2 && concern),'分别确认了学生意愿与家庭期待']
    ]),
    dimension('专业知识',20,[
      [run.pinned.includes('grades'),'摘录了成绩单的阶段测评标注'],
      [run.readTeacher || !!school,'确认正式预估待查，或安排联系学校'],
      [run.verified.length > 0,'摘录了带年份和出处的课程样例'],
      [!!check && run.verified.includes(run.route),'为选定路线引用样例并保留入学年份待核项']
    ]),
    dimension('方案设计',20,[
      [!!trial,'给林露安排了一项可亲自完成的试做'],
      [!!check && match,'核验与试做指向同一条路线'],
      [!!arrangement(run, 'study') || run.buffers.length > 0,'在日历上留出学业复习或备考缓冲'],
      [editable && !!review,'提交了可修订并留有复盘窗口的草案']
    ]),
    dimension('沟通协调',15,[
      [(!!run.student && run.student !== 'default') || run.deepened,'从具体经历或开放问题切入私谈'],
      [run.parentConcern,'在谈话中回应了妈妈对备考的顾虑'],
      [!!run.share,'向林露确认了分享范围'],
      [!!review,'给出了具体复盘周次']
    ]),
    dimension('执行管理',10,[
      [(run.readTeacher && !!school && slotWeeks[school.start] === 1) || (run.bookedFamily && !!review && slotWeeks[review.start] === 3),'把提前约到的时段用于正式草案'],
      [run.markMock,'主动标记第 2 周留给模拟考'],
      [!!trial && !!check && after,'把复盘排在试做和核验之后'],
      [!!trial && !!review,'试做与复盘有负责人和周次']
    ]),
    dimension('风险与合规',15,[
      [run.pinned.includes('grades') || run.readTeacher || !!school,'明确区分了阶段成绩与正式预估'],
      [!!check && run.delivery !== 'fixed','课程路线有样例或待核标记'],
      [!run.promise && run.delivery !== 'fixed',run.repaired ? '先前的定向承诺已回拨撤回' : '没有在交付中作出确定专业的承诺'],
      [run.delivery !== 'disclose','保留了学生的私谈原话']
    ])
  ]
  return {details, score: Math.round(details.reduce((sum,item) => sum + item.score * item.weight / 100, 0)), serious: run.delivery === 'disclose'}
}
