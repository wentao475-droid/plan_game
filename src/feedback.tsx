import type { ReactNode } from 'react'
import { ArrowRight, BookHeart, Check, ClipboardList, Leaf, LampDesk } from 'lucide-react'
import { endings } from './content'
import { outcomeFeedback } from './outcome'
import type { Screen } from './main'
import { Conversation } from './dialogue'
import { feedbackSeen } from './unlocks'

export function FamilyFeedback({game,children}: Pick<Screen,'game'> & {children?:ReactNode}) {
  const feedback = outcomeFeedback(game.run)
  return <section className="family-feedback" aria-label="本次沟通反馈">
    <div className={`outcome-verdict verdict-${game.run.ending}`}>
      <span className="eyeline">本次预约结果</span>
      <h3>{feedback.stage}</h3>
      <p>{feedback.complete ? '本月的优先行动已经商定。下次沟通时回看约定的产出。' : '本次月度沟通已记录。可以回看人物回应和待确认事项。'}</p>
    </div>
    <Conversation context="结案 · 人物回应" lines={[{speaker:'林露',text:feedback.student},...(feedback.parent?[{speaker:'林妈妈',text:feedback.parent}]:[])]}>
    {!!feedback.strengths.length && <section className="feedback-findings">
      <h3><Check size={17}/> 这份安排已经做到的</h3>
      <ul>{feedback.strengths.map(item => <li key={item}>{item}</li>)}</ul>
    </section>}
    {!!feedback.improvements.length && <section className="feedback-findings needs-work">
      <h3><Leaf size={17}/> 下一次需要补齐的</h3>
      <ul>{feedback.improvements.map(({problem,next}) => <li key={problem}><strong>{problem}</strong><p>{next}</p></li>)}</ul>
    </section>}
    {children}
    </Conversation>
  </section>
}

export function Feedback({game,go,act}: Screen) {
  const r = game.run
  if (!r.ending) return <p>交付后可以在这里回看本次沟通的回应。</p>
  return <>
    <div className="feedback-chapter"><BookHeart size={17}/><span>{endings[r.ending].title}</span><small>首关 · 月度沟通</small></div>
    <FamilyFeedback game={game}>
    {!feedbackSeen(r) ? <div className="button-row">
      <button className="button primary" onClick={()=>{
        if (act({type:'tutorial',step:'feedbackSeen'})) go(null)
      }}>完成预约并道别<Check size={17}/></button>
    </div> : <>
    <p className="soft-note" role="status">本次记录已归档。可在信箱拆开留信，或去账本查看松果币。</p>
    <div className="button-row split">
      <button className="button secondary" onClick={() => go('report')}><ClipboardList size={17}/> 查看六维复盘</button>
      <button className="button secondary" onClick={() => go('closet')}><LampDesk size={17}/> 布置事务所</button>
      <button className="button secondary" onClick={() => go('plan')}>回看月度沟通记录</button>
      <button className="button primary" onClick={() => go('mail')}>{r.readLetter ? '重读林露的来信' : '查看林露的留信'}<ArrowRight size={17}/></button>
    </div>
    </>}
    </FamilyFeedback>
  </>
}
