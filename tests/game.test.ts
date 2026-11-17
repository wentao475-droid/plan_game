import test from 'node:test'
import assert from 'node:assert/strict'
import { assess } from '../src/assessment.ts'
import { apply, newGame, planGaps } from '../src/game.ts'
import type { Action, Game } from '../src/game.ts'

function play(actions: Action[], from = newGame()) {
  return actions.reduce(apply, from)
}

function untilDayThree(actions: Action[] = []) {
  return play([
    {type:'intro'}, {type:'endDay'}, {type:'student',choice:'open'},
    {type:'parent',choice:'concern'}, ...actions, {type:'endDay'},{type:'openPlan'}
  ])
}

function finishEconomics(game: Game, fixParent = false) {
  return play([
    ...(fixParent ? [{type:'repairParent'} as const] : []),
    {type:'verify',id:'economics'},{type:'route',id:'economics'},
    {type:'place',card:'economics',start:0},{type:'place',card:'check',start:1},{type:'place',card:'review',start:4},
    {type:'deliver',mode:'explore'}
  ], game)
}

test('zero paid actions reach B, and replays preserve the balance without paying a second reward', () => {
  const first = play([{type:'deliver', mode:'draft'},{type:'readLetter'},{type:'furniture',id:'lamp'},{type:'restart'}], untilDayThree())
  const second = play([
    {type:'intro'}, {type:'endDay'}, {type:'student',choice:'open'},{type:'parent',choice:'lock'},
    {type:'endDay'},{type:'openPlan'},{type:'deliver',mode:'draft'},{type:'readLetter'}
  ], first)
  assert.equal(first.profile.coins,10)
  assert.equal(second.run.ending,'C')
  assert.equal(second.profile.coins,10)
  assert.deepEqual(Object.keys(second.profile.letters),['B','C'])
  assert.throws(() => apply(second,{type:'deliver',mode:'draft'}),/封存/)
})

test('all optional work shares a two-slot daily budget, while the teacher appointment arrives next morning', () => {
  const dayOne = play([{type:'intro'},{type:'bookTeacher'},{type:'file',id:'grades'}])
  assert.equal(dayOne.run.ap,0)
  assert.throws(() => apply(dayOne,{type:'file',id:'family'}),/用完/)
  assert.throws(() => apply(dayOne,{type:'readTeacher'}),/还没到/)
  const dayTwo = play([{type:'endDay'},{type:'readTeacher'}],dayOne)
  assert.equal(dayTwo.run.ap,2)
  assert.ok(dayTwo.run.readTeacher)
})

test('lesson columns reject collisions, closed windows and spanning two weeks', () => {
  const third = untilDayThree([{type:'deepen'}])
  assert.throws(() => apply(third,{type:'place',card:'space',start:2}),/连续两格/)
  assert.throws(() => apply(third,{type:'place',card:'school',start:0}),/陈老师的回信/)
  assert.throws(() => apply(third,{type:'place',card:'review',start:1}),/家庭窗口/)
  const placed = apply(third,{type:'place',card:'space',start:1})
  assert.throws(() => apply(placed,{type:'place',card:'study',start:2}),/已有安排/)
})

test('a corrected promise permits family agreement and still appears in the work record', () => {
  const third = play([
    {type:'intro'}, {type:'endDay'}, {type:'student',choice:'open'},
    {type:'deepen'},{type:'share',value:'private'},{type:'parent',choice:'lock'},
    {type:'endDay'}, {type:'openPlan'}
  ])
  const result = finishEconomics(third,true)
  assert.equal(result.run.ending,'A')
  assert.equal(result.run.ap,0)
  assert.ok(result.run.repaired)
  assert.ok(result.run.log.some(event => event.response?.includes('经济方向已经定了')))
  assert.deepEqual(planGaps(result.run),[])
})

test('sharing a summary does not authorize private quotes, and a breach is flagged regardless of plan', () => {
  const third = untilDayThree([{type:'deepen'},{type:'share',value:'summary'}])
  const result = apply(third,{type:'deliver',mode:'disclose'})
  assert.equal(result.run.ending,'C')
  assert.equal(assess(result.run).serious,true)
  assert.equal(assess(result.run).details.length,6)
})
