import test from 'node:test'
import assert from 'node:assert/strict'
import { assess } from '../src/assessment.ts'
import { readCluePair } from '../src/content.ts'
import { apply, newGame, occupying, planGaps, resumeRun } from '../src/game.ts'
import type { Action, Game } from '../src/game.ts'
import { monthlyTaskSuggestion, nextStep } from '../src/guide.ts'
import { canOpenPanel, canTalkToFamily } from '../src/unlocks.ts'

function play(actions: Action[], from = newGame()) {
  return actions.reduce(apply, from)
}

function afterConversation(actions: Action[] = []) {
  return play([
    {type:'intro'}, {type:'student',choice:'open'},
    {type:'parent',choice:'concern'}, ...actions, {type:'openPlan'}
  ])
}

function finishEconomics(game: Game) {
  return play([
    {type:'verify',id:'economics'},{type:'route',id:'economics'},
    {type:'place',card:'economics',start:1,lane:'student'},{type:'place',card:'check',start:1,lane:'planner'},{type:'place',card:'review',start:4,lane:'student'},
    {type:'confirmAction'},{type:'deliver',mode:'explore'}
  ], game)
}

test('zero paid actions reach B, and replays preserve the balance without paying a second reward', () => {
  const first = play([{type:'deliver', mode:'draft'},{type:'readLetter'},{type:'furniture',id:'lamp'},{type:'restart'}], afterConversation())
  const second = play([
    {type:'intro'}, {type:'student',choice:'open'},{type:'parent',choice:'lock'},
    {type:'openPlan'},{type:'deliver',mode:'draft'},{type:'readLetter'}
  ], first)
  assert.equal(first.profile.coins,10)
  assert.equal(second.run.ending,'C')
  assert.equal(second.profile.coins,10)
  assert.deepEqual(Object.keys(second.profile.letters),['B','C'])
  assert.throws(() => apply(second,{type:'deliver',mode:'draft'}),/封存/)
})

test('optional research shares two preparation slots and required communication can finish without slots', () => {
  const prepared = play([{type:'intro'},{type:'bookTeacher'},{type:'file',id:'grades'},{type:'readTeacher'}])
  assert.equal(prepared.run.ap,0)
  assert.throws(() => apply(prepared,{type:'file',id:'family'}),/用完/)
  const submitted = play([
    {type:'student',choice:'open'},{type:'deepen'},{type:'openPlan'},
    {type:'place',card:'space',start:1,lane:'student'},{type:'confirmAction'},{type:'deliver',mode:'explore'}
  ],prepared)
  assert.equal(submitted.run.ap,0)
  assert.equal(submitted.run.ending,'A')
  assert.equal(submitted.run.parent,null)
})

test('comparing the family questionnaire and grades saves a workload question even with no time slots left', () => {
  const exhausted = play([
    {type:'intro'}, {type:'file',id:'grades'}, {type:'pin',id:'grades'},
    {type:'file',id:'family'}, {type:'pin',id:'family'}
  ])
  const compared = play([
    {type:'link',a:'family',b:'grades'}, {type:'link',a:'grades',b:'family'}
  ], exhausted)
  assert.deepEqual(compared.run.links,['workload'])
  assert.equal(compared.run.ap,0)
  assert.equal(compared.run.log.length, exhausted.run.log.length + 1)
  assert.match(compared.run.log.at(-1)?.response ?? '', /考试和作业/)
})

test('a link requires pinned evidence, and an unlinked pair still has a contextual reading', () => {
  const dayOne = play([
    {type:'intro'}, {type:'file',id:'grades'}, {type:'pin',id:'grades'},
    {type:'file',id:'project'}
  ])
  assert.throws(() => apply(dayOne,{type:'link',a:'grades',b:'project'}), /已经摘录/)
  const compared = play([{type:'pin',id:'project'},{type:'link',a:'grades',b:'project'}], dayOne)
  assert.deepEqual(compared.run.links,[])
  assert.match(readCluePair('project','grades')?.note ?? '', /哪道题最想继续弄明白/)
})

test('lesson columns reject collisions, closed windows and spanning two weeks', () => {
  const third = afterConversation([{type:'deepen'}])
  assert.throws(() => apply(third,{type:'place',card:'space',start:2,lane:'student'}),/连续两格/)
  assert.throws(() => apply(third,{type:'place',card:'school',start:0,lane:'student'}),/陈老师的备考说明/)
  assert.throws(() => apply(third,{type:'place',card:'review',start:1,lane:'student'}),/家庭窗口/)
  const placed = apply(third,{type:'place',card:'space',start:1,lane:'student'})
  assert.throws(() => apply(placed,{type:'place',card:'study',start:2,lane:'student'}),/已有安排/)
})

test('independent work runs in parallel and preserves the student’s own study buffer', () => {
  const third = afterConversation()
  const parallel = play([
    {type:'place',card:'study',start:0,lane:'student'},
    {type:'place',card:'check',start:0,lane:'planner'}
  ], third)
  assert.equal(occupying(parallel.run,0,'student')?.card,'study')
  assert.equal(occupying(parallel.run,0,'planner')?.card,'check')
  const moved = play([
    {type:'buffer',start:1},
    {type:'place',card:'check',start:1,lane:'planner'}
  ], parallel)
  assert.deepEqual(moved.run.buffers,[1])
  assert.throws(() => apply(moved,{type:'place',card:'check',start:2,lane:'student'}), /规划师独立完成/)
  assert.throws(() => apply(moved,{type:'place',card:'school',start:1,lane:'student'}), /规划师在这个时段已有安排/)
})

test('the exam week is reserved for the student and advisor research still counts before review', () => {
  const third = afterConversation([{type:'deepen'}])
  const filled = play([
    {type:'verify',id:'architecture'},{type:'bookFamily'},
    {type:'place',card:'study',start:0,lane:'student'},
    {type:'place',card:'space',start:1,lane:'student'},
    {type:'place',card:'school',start:3,lane:'student'},
    {type:'place',card:'review',start:4,lane:'planner'}
  ], third)
  assert.throws(() => apply(filled,{type:'place',card:'school',start:5,lane:'planner'}), /模拟考/)
  const scheduled = play([{type:'place',card:'check',start:5,lane:'planner'},{type:'priority',card:'space'},{type:'confirmAction'}],filled)
  assert.equal(occupying(scheduled.run,4,'student')?.card,'review')
  assert.equal(occupying(scheduled.run,4,'planner')?.card,'review')
  assert.equal(scheduled.run.placement.length,5)
  assert.deepEqual(planGaps(scheduled.run),[])
  const result = apply(scheduled,{type:'deliver',mode:'explore'})
  assert.equal(result.run.ending,'A')
  const execution = assess(result.run).details.find(dimension => dimension.label === '执行管理')
  assert.ok(execution?.evidence.find(([,description]) => description === '行动避开已有冲突，检查点能看到结果')?.[0])
})

test('a corrected promise permits family agreement and still appears in the work record', () => {
  const third = play([
    {type:'intro'}, {type:'student',choice:'open'},
    {type:'deepen'},{type:'share',value:'private'},{type:'parent',choice:'lock'},
    {type:'openPlan'}
  ])
  const result = finishEconomics(play([{type:'repairParent'},{type:'bookFamily'}],third))
  assert.equal(result.run.ending,'A')
  assert.equal(result.run.ap,1)
  assert.ok(result.run.repaired)
  assert.ok(result.run.log.some(event => event.response?.includes('数学专业已经定了')))
  assert.deepEqual(planGaps(result.run),[])
})

test('sharing a summary does not authorize private quotes, and a breach is flagged regardless of plan', () => {
  const third = afterConversation([{type:'deepen'},{type:'share',value:'summary'}])
  const result = apply(third,{type:'deliver',mode:'disclose'})
  assert.equal(result.run.ending,'C')
  assert.equal(assess(result.run).serious,true)
  assert.equal(assess(result.run).details.length,6)
})


test('exam-first and economics-first can each confirm an action in one appointment', () => {
  for (const [choice,card,start] of [['default','study',0],['engaged','economics',1]] as const) {
    const game=play([
      {type:'intro'},{type:'student',choice},{type:'openPlan'},
      {type:'place',card,start,lane:'student'},{type:'confirmAction'},{type:'deliver',mode:'explore'}
    ])
    assert.equal(game.run.ending,'A')
    assert.equal(game.run.parent,null)
    assert.equal(game.run.ap,2)
  }
})

test('a family checkpoint requires confirmation, but it can be removed or left pending', () => {
  const plan=play([
    {type:'intro'},{type:'student',choice:'engaged'},{type:'openPlan'},
    {type:'place',card:'economics',start:1,lane:'student'},
    {type:'place',card:'review',start:3,lane:'planner'}
  ])
  assert.match(planGaps(plan.run).join(''),/林妈妈确认/)
  assert.equal(apply(plan,{type:'deliver',mode:'draft'}).run.ending,'B')
  const confirmed=play([{type:'parent',choice:'concern'},{type:'bookFamily'},{type:'confirmAction'},{type:'deliver',mode:'explore'}],plan)
  assert.equal(confirmed.run.ending,'A')
})

test('unfinished saves retain prior evidence and budgets; completed records keep their archive format', () => {
  const old={...afterConversation().run,monthly:undefined,day:3 as const,ap:1}
  assert.equal(resumeRun(old).ap,1)
  assert.equal(resumeRun(old).student,'open')
  assert.equal(resumeRun(old).monthly,true)
  const archive={...old,ending:'B' as const}
  assert.equal(resumeRun(archive),archive)
})

test('onboarding opens the next tool after its event and retains office rewards on replay', () => {
  const entrance = newGame()
  assert.equal(nextStep(entrance.run).panel,'reception')
  for (const panel of ['desk','agenda','plan','mail','ledger','closet','collection'] as const) assert.equal(canOpenPanel(entrance,panel),false,panel)
  assert.equal(canOpenPanel(entrance,'handbook'),true)

  const arrived = play([{type:'intro'},{type:'file',id:'project'}],entrance)
  assert.equal(nextStep(arrived.run).panel,'desk')
  const pinned = apply(arrived,{type:'pin',id:'project'})
  assert.equal(canOpenPanel(pinned,'agenda'),true)
  const talking = apply(pinned,{type:'student',choice:'linked'})
  assert.equal(canOpenPanel(talking,'plan'),false)
  const planning = play([{type:'tutorial',step:'studentHeard'},{type:'openPlan'}],talking)
  assert.equal(canTalkToFamily(planning.run),false)
  assert.equal(canOpenPanel(planning,'delivery'),false)
  const pending = apply(planning,{type:'tutorial',step:'preview'})
  assert.equal(nextStep(pending.run).panel,'delivery')
  const ready = apply(planning,{type:'place',card:'study',start:0,lane:'student'})
  assert.equal(canOpenPanel(ready,'delivery'),true)
  const delivered = play([{type:'confirmAction'},{type:'deliver',mode:'explore'}],ready)
  assert.equal(nextStep(delivered.run).panel,'feedback')
  assert.equal(canOpenPanel(delivered,'report'),false)
  assert.equal(canOpenPanel(delivered,'ledger'),false)
  const closed = apply(delivered,{type:'tutorial',step:'feedbackSeen'})
  assert.equal(nextStep(closed.run).panel,'mail')
  assert.equal(canOpenPanel(closed,'report'),true)
  assert.equal(canOpenPanel(closed,'ledger'),true)
  assert.equal(canOpenPanel(closed,'collection'),true)
  assert.deepEqual(closed.profile.letters,{})
  const replay = play([{type:'dismissUnlockIntro'},{type:'readLetter'},{type:'restart'}],closed)
  assert.equal(replay.profile.unlockIntroSeen,true)
  for (const panel of ['collection','ledger','closet'] as const) assert.equal(canOpenPanel(replay,panel),false,panel)
  assert.equal(replay.profile.coins,closed.profile.coins)
  assert.deepEqual(replay.profile.letters,apply(closed,{type:'readLetter'}).profile.letters)
  assert.equal(canOpenPanel(replay,'plan'),false)
})

test('saves from before onboarding keep access to completed actions', () => {
  const previous = play([{type:'deliver',mode:'draft'}],afterConversation())
  Reflect.deleteProperty(previous.run,'tutorial')
  assert.equal(nextStep(previous.run).panel,'mail')
  assert.equal(canOpenPanel(previous,'report'),true)
  assert.equal(canOpenPanel(previous,'ledger'),true)
  assert.equal(canOpenPanel(previous,'collection'),true)
})

test('the suggested monthly action follows what the student has shared', () => {
  const conversations: {actions: Action[]; card: 'study' | 'economics' | 'space'; start: number}[] = [
    {actions:[{type:'student',choice:'open'}],card:'study',start:0},
    {actions:[{type:'student',choice:'engaged'}],card:'economics',start:1},
    {actions:[{type:'student',choice:'open'},{type:'deepen'}],card:'space',start:1},
    {actions:[{type:'file',id:'project'},{type:'pin',id:'project'},{type:'student',choice:'linked'}],card:'space',start:1},
  ]
  for (const {actions,card,start} of conversations) {
    const game = play([{type:'intro'},...actions,{type:'openPlan'}])
    assert.equal(monthlyTaskSuggestion(game.run).card,card)
    const planned = apply(game,{type:'place',card,start,lane:'student'})
    assert.deepEqual(planGaps(apply(planned,{type:'confirmAction'}).run),[])
  }
})

test('chapter two opens after the letter and retains the first appointment', () => {
  const first = apply(afterConversation(),{type:'deliver',mode:'draft'})
  assert.equal(canOpenPanel(first,'followup'),false)
  assert.throws(()=>apply(first,{type:'startFollowup'}),/先在信箱/)
  const followup = play([{type:'readLetter'},{type:'startFollowup'}],first)
  assert.equal(canOpenPanel(followup,'followup'),true)
  assert.throws(()=>apply(followup,{type:'planFollowup',choice:'focused'}),/先回看/)
  const completed = play([
    {type:'reviewFollowup',choice:'rush'},
    {type:'reviewFollowup',choice:'listen'},
    {type:'answerFollowupSchool',choice:'undecided'},
    {type:'planFollowup',choice:'focused'}
  ],followup)
  assert.equal(completed.run.ending,first.run.ending)
  assert.deepEqual(completed.run.placement,first.run.placement)
  assert.equal(completed.run.followup?.schoolReply,'undecided')
  assert.equal(completed.run.followup?.plan,'focused')
  assert.equal(apply(completed,{type:'startFollowup'}).run.followup?.plan,'focused')
})
