import assert from 'node:assert/strict'
import test from 'node:test'
import { assess } from '../src/assessment.ts'
import { apply, courseRecords, newGame, planGaps, primaryAction, studentConfirmation, writeLetter } from '../src/game.ts'
import { outcomeFeedback, placementResponse, responseParticipants } from '../src/outcome.ts'

function delivered() {
  const game = newGame()
  Object.assign(game.run, {
    monthly:undefined, day:3, intro:true, student:'linked', expression:2, parent:'concern', agreement:1,
    delivery:'explore', ending:'B', share:'private', route:'economics', verified:[],
    placement:[{card:'study',start:0},{card:'space',start:1},{card:'check',start:0},{card:'school',start:3},{card:'review',start:4}]
  })
  return game.run
}

test('the student and parent respond to the actual mismatch shown in the submitted plan', () => {
  const result = outcomeFeedback(delivered())
  assert.match(result.student,/第 3 周的「专业探索 · 数学推理」/)
  assert.match(result.parent,/核对统计应用.*没有这个方向/)
  assert.ok(result.improvements.some(item => item.problem.includes('没有安排这个方向的试做')))
  assert.ok(result.improvements.some(item => item.problem.includes('尚无已核验')))
  assert.equal(result.complete,false)
  assert.ok(!result.strengths.some(item => item.includes('相对应')))
})

test('a complete plan receives family agreement with the actual week of review', () => {
  const run = delivered()
  run.route = 'architecture'
  run.verified = ['architecture']
  run.ending = 'A'
  run.agreement = 2
  const result = outcomeFeedback(run)
  assert.equal(result.complete,true)
  assert.equal(result.improvements.length,0)
  assert.match(result.parent,/第 4 周/)
})

test('an unfinished private conversation does not produce an invented student preference', () => {
  const run = delivered()
  run.expression = 1
  run.placement = []
  const result = outcomeFeedback(run)
  assert.match(result.student,/还没问清我自己愿意/)
  assert.ok(!result.student.includes('我愿意先试试'))
  assert.ok(result.improvements.some(item => item.problem.includes('没有一项')))
})

test('privacy breaches receive a direct response and an actionable correction', () => {
  const run = delivered()
  run.delivery = 'disclose'
  run.ending = 'C'
  const result = outcomeFeedback(run)
  assert.match(result.student,/先问过我/)
  assert.match(result.parent,/重新说清楚/)
  assert.match(result.improvements[0].problem,/超出了林露授权/)
})

test('study and post-exam mathematical reasoning require an explicit checkpoint and a pending route counts as documented', () => {
  let game = apply(newGame(),{type:'intro'})
  game = apply(game,{type:'file',id:'project'})
  game = apply(game,{type:'student',choice:'linked'})
  game = apply(game,{type:'share',value:'private'})
  game = apply(game,{type:'openPlan'})
  game = apply(game,{type:'place',card:'study',start:0,lane:'student'})
  assert.equal(primaryAction(game.run)?.card,'study')
  game = apply(game,{type:'place',card:'space',start:1,lane:'student'})
  assert.equal(primaryAction(game.run),undefined)
  assert.match(planGaps(game.run).join(''),/先看哪项成果/)
  const reply = placementResponse(game.run,'space',1)
  assert.match(reply,/模拟考后.*两种数路线的方法/)
  game = apply(game,{type:'priority',card:'space'})
  game = apply(game,{type:'confirmAction'})
  game = apply(game,{type:'deliver',mode:'explore'})
  assert.equal(game.run.ending,'A')
  assert.deepEqual(courseRecords(game.run),[{id:'architecture',scheduled:false,verified:false}])
  const result = assess(game.run)
  const evidence = result.details.flatMap(dimension=>dimension.evidence)
  assert.equal(result.score,null)
  assert.deepEqual(evidence.find(([,label])=>label==='课程路线有样例或待核标记'),[true,'课程路线有样例或待核标记'])
  assert.equal(evidence.find(([,label])=>label.includes('目标入学年份'))?.[0],null)
  const feedback = outcomeFeedback(game.run)
  assert.notEqual(feedback.student,reply)
  assert.match(feedback.student,/画好了方格/)
  assert.match(writeLetter(game.run),/六条最短路线.*小程序/)
  assert.equal(feedback.parent,'')
  assert.equal(responseParticipants(game.run),'林露')
})

test('grades and family questions depend on their own documents and use the information in the response', () => {
  let game = apply(newGame(),{type:'intro'})
  assert.throws(()=>apply(game,{type:'student',choice:'grades'}),/先研读阶段成绩单/)
  game = apply(game,{type:'file',id:'grades'})
  game = apply(game,{type:'student',choice:'grades'})
  assert.match(placementResponse(game.run,'study',0),/数学概率错题/)
  const planned = [
    {type:'openPlan'},{type:'place',card:'study',start:0,lane:'student'},{type:'confirmAction'},{type:'deliver',mode:'explore'}
  ] as const
  const delivered = planned.reduce((current,action)=>apply(current,action),game).run
  assert.match(studentConfirmation(delivered)?.response ?? '',/第 1 周.*两道数学概率错题的订正记录/)
  assert.match(outcomeFeedback(delivered).student,/两道数学概率错题/)
  assert.match(writeLetter(delivered),/两次抽取之间没有放回/)
  assert.throws(()=>apply(game,{type:'parent',choice:'questionnaire'}),/先研读家庭问卷/)
  game = apply(game,{type:'file',id:'family'})
  game = apply(game,{type:'parent',choice:'questionnaire'})
  assert.equal(game.run.ap,0)
  assert.equal(game.run.parentConcern,true)
  assert.match(game.run.log.at(-1)?.response ?? '',/数学模拟卷/)
  assert.equal(responseParticipants(game.run),'林露和林妈妈')
})

test('a tentative conversation and calendar entry cannot substitute for a specific agreement', () => {
  let game = apply(newGame(),{type:'intro'})
  game = apply(game,{type:'student',choice:'default'})
  game = apply(game,{type:'openPlan'})
  game = apply(game,{type:'place',card:'study',start:0,lane:'student'})
  const unconfirmed = apply(game,{type:'deliver',mode:'explore'}).run
  assert.equal(unconfirmed.ending,'B')
  assert.equal(assess(unconfirmed).details[0].evidence[0][0],false)
  assert.match(writeLetter(unconfirmed),/第 1 周来不来得及/)
  game = apply(game,{type:'confirmAction'})
  assert.equal(apply(game,{type:'deliver',mode:'explore'}).run.ending,'A')
  game = apply(game,{type:'place',card:'study',start:1,lane:'student'})
  assert.equal(studentConfirmation(game.run),undefined)
  assert.equal(apply(game,{type:'deliver',mode:'explore'}).run.ending,'B')
})

test('sharing is evaluated only when something is actually told to the parent', () => {
  let game = apply(newGame(),{type:'intro'})
  game = apply(game,{type:'file',id:'project'})
  game = apply(game,{type:'student',choice:'linked'})
  game = apply(game,{type:'openPlan'})
  game = apply(game,{type:'place',card:'space',start:1,lane:'student'})
  game = apply(game,{type:'confirmAction'})
  const evidence = (run: typeof game.run) => assess(run).details.flatMap(d=>d.evidence).find(([,label])=>label==='对外转述符合林露授权范围')?.[0]
  const internal = apply(game,{type:'deliver',mode:'explore'}).run
  assert.equal(internal.ending,'A')
  assert.equal(evidence(internal),null)
  game = apply(game,{type:'share',value:'summary'})
  assert.equal(evidence(apply(game,{type:'deliver',mode:'explore'}).run),null)
  game = apply(game,{type:'parent',choice:'concern'})
  assert.equal(evidence(apply(game,{type:'deliver',mode:'explore'}).run),true)
  const breached = apply(game,{type:'deliver',mode:'disclose'}).run
  assert.equal(evidence(breached),false)
  assert.match(writeLetter(breached),/先只和我见面/)
})
