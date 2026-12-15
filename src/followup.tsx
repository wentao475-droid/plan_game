import { ArrowRight, Check } from 'lucide-react'
import { chapterTwoTitle, followupStory } from './chapter-two'
import { Conversation } from './dialogue'
import type { ChatChoice } from './dialogue'
import type { Screen } from './main'

export function FollowupPanel({game,act,go}: Screen) {
  const r=game.run
  const followup=r.followup
  const story=followupStory(r)
  const choices: ChatChoice[] = followup?.plan ? [] : followup?.review==='listen' ? [
    {text:`我们约好${story.task}。下次先看：${story.output}。`,recommended:true,send:()=>act({type:'planFollowup',choice:'focused'})},
    {text:'这次先记下你的想法，具体行动下次再确认。',send:()=>act({type:'planFollowup',choice:'pending'})}
  ] : [
    {text:r.ending==='C' ? '我们先更正上次的记录，再由你决定哪些内容可以告诉妈妈。' : '我们先回看上次的记录。你最想接着聊哪一部分？',
      recommended:true,send:()=>act({type:'reviewFollowup',choice:'listen'})},
    ...(!followup?.review ? [{text:'我们先定专业，再回看上次的事。',send:()=>act({type:'reviewFollowup',choice:'rush'})}] : [])
  ]
  const text=followup?.plan==='focused' ? `好，这件事我愿意试。下次我会带来：${story.output}。`
    : followup?.plan==='pending' ? '好，我会保留这份记录。下次见面，我们再确认我能做什么，以及什么时候做。'
    : followup?.review==='listen' ? story.reply
    : followup?.review==='rush' ? '我还没准备好定专业。我们能先说完上次的事吗？'
    : story.opening
  return <Conversation context={`第二章 · ${chapterTwoTitle}`} lines={[{speaker:'林露',text}]} choices={choices}>
    {followup?.plan && <div className="paper">
      <strong><Check size={15}/> 第二次月度沟通已记录</strong>
      <p>{followup.plan==='focused' ? story.task : '行动、时间和成果留待下次确认。'}</p>
      {followup.plan==='focused' && <p>下次先看 · {story.output}</p>}
      <button className="button secondary" onClick={()=>go(null)}>回到事务所<ArrowRight size={17}/></button>
    </div>}
  </Conversation>
}
