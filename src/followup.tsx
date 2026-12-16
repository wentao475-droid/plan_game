import { ArrowRight, Check } from 'lucide-react'
import { chapterTwoTitle, followupStory, schoolForm, schoolReplies } from './chapter-two'
import { Conversation } from './dialogue'
import type { ChatChoice, DialogueLine } from './dialogue'
import type { Screen } from './main'

export function FollowupPanel({game,act,go}: Screen) {
  const r=game.run
  const followup=r.followup
  const story=followupStory(r)
  const schoolReply=followup?.schoolReply
  const listen=followup?.review==='listen'
  const choices: ChatChoice[] = followup?.plan ? [] : schoolReply ? [
    {text:`我们约好${story.task}。下次先看：${story.output}。`,send:()=>act({type:'planFollowup',choice:'focused'})},
    {text:'表格先按约定回覆，具体行动下次再确认。',send:()=>act({type:'planFollowup',choice:'pending'})}
  ] : listen ? [
    {text:`先填「暂定${story.direction}」，占一个导师小组名额。我们备注只用于这次分组。`,send:()=>act({type:'answerFollowupSchool',choice:'provisional'})},
    {text:'填「待探索」。这个月先做一次个人探索，等你有了感受再谈方向。',send:()=>act({type:'answerFollowupSchool',choice:'undecided'})}
  ] : [
    {text:r.ending==='C' ? '我们先更正上次的记录，再由你决定哪些内容可以告诉妈妈。' : '先看看你做过的事。哪一段让你想继续，哪一段只是觉得自己应该做？',
      send:()=>act({type:'reviewFollowup',choice:'listen'})},
    ...(!followup?.review ? [{text:'先照妈妈的意思填，等报上名再谈。',send:()=>act({type:'reviewFollowup',choice:'rush'})}] : [])
  ]
  let lines: DialogueLine[]
  if (followup?.plan) lines=[{speaker:'林露',text:followup.plan==='focused'
    ? `好。下次妈妈问我为什么选这个方向的时候，我想先给她看：${story.output}。`
    : '表我会照刚才说的填。至于这个月要做什么，我们还没有约好，请把这一条写成待确认。'}]
  else if (schoolReply) lines=[{speaker:'林露',text:schoolReplies[schoolReply].reply}]
  else if (listen) lines=[
    {speaker:'林露',text:story.reply},
    {speaker:'林妈妈',text:'我不知道怎么帮她比较方向。填了小组，至少有老师带。可要是她只因为我着急才填，我也想听她自己说。'},
    {speaker:'林露',text:'我这个月只腾得出一段时间。我愿意试，但能不能先说清楚，这一格填了以后意味着什么？'}
  ]
  else if (followup?.review==='rush') lines=[
    {speaker:'林露',text:'那先别交。我上次点头，是因为你们都在等我回答。要是这次又照着填，我还是只能说「都行」。'},
    {speaker:'林妈妈',text:'好，表还没交。你先说，哪一件事让你觉得像是我们替你选了？'}
  ]
  else lines=[
    {speaker:'旁白',text:schoolForm},
    {speaker:'林妈妈',text:'同学们已经在报项目了。她就参加过一次数学夏令营，我担心错过这个月，又要等。数学她考得不错，先填数学行不行？'},
    {speaker:'林露',text:story.opening},
    {speaker:'林露',text:'我喜欢做数学题。可妈妈问我想不想读数学，我分不清自己是真的想选，还是只选了最不会答错的那个。'}
  ]
  return <Conversation context={`第二章 · ${chapterTwoTitle}`} lines={lines} choices={choices}>
    {followup?.plan && <div className="paper">
      <strong><Check size={15}/> 第二次月度沟通已记录</strong>
      {schoolReply && <p>{schoolReplies[schoolReply].record}</p>}
      <p>{followup.plan==='focused' ? story.task : '行动、时间和成果留待下次确认。'}</p>
      {followup.plan==='focused' && <p>下次先看 · {story.output}</p>}
      <button className="button secondary" onClick={()=>go(null)}>回到事务所<ArrowRight size={17}/></button>
    </div>}
  </Conversation>
}
