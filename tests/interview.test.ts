import assert from 'node:assert/strict'
import test from 'node:test'
import { actionTitle, apply, arrangement, newGame, occupying, planGaps, studentConfirmation, writeLetter } from '../src/game.ts'
import type { Action } from '../src/game.ts'
import { availableProposals, interpretationReply } from '../src/interview.ts'
import { canOpenPanel } from '../src/unlocks.ts'

function play(actions: Action[], game = newGame()) {
  return actions.reduce(apply,game)
}

const opened = play([{type:'intro'},{type:'file',id:'project'},{type:'interviewOpen',choice:'window'}])
const understood = apply(opened,{type:'interviewInterpret',choice:'drawing'})
const sketch = play([
  {type:'interviewPropose',choice:'sketch'},{type:'tutorial',step:'studentHeard'},{type:'openPlan'},
  {type:'place',card:'space',start:1,lane:'student'}
],understood)

test('student interview requires listening and interpretation before proposal and planning', () => {
  assert.equal(canOpenPanel(opened,'plan'),false)
  assert.equal(canOpenPanel(understood,'plan'),false)
  assert.throws(()=>apply(opened,{type:'openPlan'}),/完成本次学生沟通/)
  assert.throws(()=>apply(opened,{type:'interviewPropose',choice:'sketch'}),/补充/)
  assert.match(interpretationReply('window','drawing'),/画格子只是.*为什么能把两个数加起来/)
  assert.deepEqual(availableProposals(understood.run.interview!),['sketch','observe','study'])
  assert.throws(()=>apply(understood,{type:'interviewPropose',choice:'cost'}),/可提议/)
  const finished = apply(understood,{type:'interviewPropose',choice:'sketch'})
  assert.equal(finished.run.planOpened,false)
  assert.equal(canOpenPanel(finished,'plan'),true)
})

test('a week-three full comparison gets a counteroffer and agreeing to a short grid exercise releases the second slot', () => {
  assert.throws(()=>apply(sketch,{type:'negotiateSketch',choice:'observe'}),/待协商/)
  const asked = apply(sketch,{type:'confirmAction'})
  assert.match(asked.run.log.at(-1)?.response ?? '',/十分钟/)
  assert.equal(studentConfirmation(asked.run),undefined)
  assert.equal(apply(asked,{type:'deliver',mode:'explore'}).run.ending,'B')
  const smaller = apply(asked,{type:'negotiateSketch',choice:'observe'})
  assert.equal(occupying(smaller.run,2,'student'),undefined)
  assert.equal(actionTitle(smaller.run,'space'),'用小方格找路线规律')
  assert.match(studentConfirmation(smaller.run)?.response ?? '',/第 3 周.*方格便签/)
  assert.deepEqual(planGaps(smaller.run),[])
  const result = apply(smaller,{type:'deliver',mode:'explore'}).run
  assert.equal(result.ending,'A')
  assert.match(writeLetter(result),/六条最短路线.*中间/)
})

test('keeping the two-method comparison moves the task to week four and reconfirms the exact output', () => {
  const asked = apply(sketch,{type:'confirmAction'})
  const later = apply(asked,{type:'negotiateSketch',choice:'later'})
  assert.equal(arrangement(later.run,'space')?.start,3)
  assert.equal(occupying(later.run,4,'student')?.card,'space')
  assert.match(studentConfirmation(later.run)?.response ?? '',/第 4 周.*方格路线解题笔记/)
  const blocked = play([{type:'buffer',start:3},{type:'confirmAction'}],sketch)
  assert.throws(()=>apply(blocked,{type:'negotiateSketch',choice:'later'}),/备考缓冲/)
})

test('the same event leads to probability experiment or pre-exam maths revision based on the follow-up', () => {
  for (const [opening,choice,card,start,output] of [
    ['method','cost','economics',1,/抛掷记录.*随机波动/],
    ['team','study','study',0,/两道数学概率错题/]
  ] as const) {
    const game = play([
      {type:'intro'},{type:'file',id:'project'},{type:'interviewOpen',choice:opening},
      {type:'interviewInterpret',choice:'example'},{type:'interviewPropose',choice},
      {type:'openPlan'},{type:'place',card,start,lane:'student'},{type:'confirmAction'},
      {type:'deliver',mode:'explore'}
    ])
    assert.equal(game.run.ending,'A')
    assert.equal(game.run.parent,null)
    assert.match(studentConfirmation(game.run)?.output ?? '',output)
  }
})
