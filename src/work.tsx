import { availableProposals, interpretationReply, interpretations, openings, proposalReply, proposals } from './interview'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, ChevronRight, CircleCheck, Files, FileText, Laptop, Link2, LockKeyhole, NotebookPen, Pin } from 'lucide-react'
import { clueLinks, dialogue, files, readCluePair } from './content'
import type { Clue, FileId } from './content'
import { canDeepen, canRepair, clueText, tutorialGoal } from './game'
import { fileToReview, hasNewCluePair } from './guide'
import type { Screen } from './main'
import { Conversation } from './dialogue'
import { canTalkToFamily, studentHeard } from './unlocks'
import { DecisionHint, Recommended } from './decision-hint'

export function Reception({game, act, go, focus}: Screen) {
  const r = game.run
  const familyAvailable = canTalkToFamily(r)
  const [guest, setGuest] = useState<'student'|'parent'>(focus === 'parent' ? 'parent' : 'student')
  if (r.ending) return <div className="empty"><BookOpen size={29}/><p>本次会谈已经收尾。你可以重读本次月度沟通的回应。</p><button className="button primary" onClick={() => go('feedback')}>回看沟通回应</button></div>
  if (!r.intro) return <Conversation context="初次来访 · 接待角" lines={dialogue.intro.map(([speaker,text])=>({speaker,text}))}>
    <div className="button-row"><button className="button primary" onClick={() => {if (act({type:'intro'})) go('desk','project')}}><Laptop size={17}/> 查看规划信息表<ArrowRight size={17}/></button></div>
  </Conversation>
  const parentLine = r.parent === 'explore' ? r.parentConcern ? dialogue.parentReplies.informed : dialogue.parentReplies.unsure : r.parent ? dialogue.parentReplies[r.parent] : null
  const selectingParent = guest === 'parent' && familyAvailable
  const hasProjectQuestion = r.links.includes('interests') || r.pinned.includes('project') || r.opened.includes('project')
  const shouldDeepen = canDeepen(r) && r.student !== 'engaged' && r.student !== 'grades'
  const studentLines = [{speaker:'林露',text:r.student ? r.deepened ? dialogue.followStudent : dialogue.studentReplies[r.student] : dialogue.student}]
  const interview = r.interview
  const interviewReply = interview?.scope && interview.proposed ? proposalReply(interview.proposed)
    : interview?.interpretation ? interpretationReply(interview.opening,interview.interpretation)
    : interview ? openings[interview.opening].reply : ''
  if (interview) studentLines[0] = {speaker:'林露',text:interviewReply}
  if(r.expression===2 && !interview) studentLines.push({speaker:'林露',text:dialogue.private})
  return <>
    {familyAvailable && <nav className="tab-strip" aria-label="会谈对象">
      <button className={!selectingParent ? 'chosen' : ''} aria-pressed={!selectingParent} onClick={() => setGuest('student')}>林露 · 私谈</button>
      <button className={selectingParent ? 'chosen' : ''} aria-pressed={selectingParent} disabled={!r.student} onClick={() => setGuest('parent')}>林妈妈 · 家庭确认</button>
    </nav>}
    {!selectingParent ? <Conversation key={`student-${r.student ?? 'question'}-${r.deepened}`} context={interview ? `林露 · 私谈第 ${interview.interpretation ? 3 : 2} 轮` : '林露 · 单独会谈'} lines={studentLines}>
      {!r.student && <>
        <DecisionHint>{hasProjectQuestion ? '带着阅读角记录，从一个细节问起。' : '林露提到曾和同学挪过阅读角的桌椅。你想从哪句话问起？'}</DecisionHint>
        <div className="choice-stack" aria-label="第一轮 · 从哪儿问起">
          {(Object.keys(openings) as (keyof typeof openings)[]).map(choice=><button key={choice} onClick={()=>act({type:'interviewOpen',choice})}>{openings[choice].question}<ChevronRight size={16}/></button>)}
        </div>
        <details className="alternate"><summary>从学业或其他经历问起</summary><div className="choice-stack">
          <button className={!hasProjectQuestion ? 'guide-target' : ''} onClick={() => act({type:'student',choice:'open'})}>最近做哪件事最投入？<span className="choice-aside">{!hasProjectQuestion && <Recommended/>}<ChevronRight size={16}/></span></button>
          {r.opened.includes('grades') && <button onClick={() => act({type:'student',choice:'grades'})}>物理阶段测评后，模拟考前最想补哪一块？<ChevronRight size={16}/></button>}
          <button onClick={() => act({type:'student',choice:'engaged'})}>问她喜欢经济里的什么<ChevronRight size={16}/></button>
          <button onClick={() => act({type:'student',choice:'default'})}>先把经济当作默认方向聊<ChevronRight size={16}/></button>
        </div></details>
      </>}
      {interview && !interview.interpretation && <div className="choice-stack" aria-label="第二轮 · 说出你的理解">
        {(Object.keys(interpretations) as (keyof typeof interpretations)[]).map(choice=><button key={choice} onClick={()=>act({type:'interviewInterpret',choice})}>{interpretations[choice]}<ChevronRight size={16}/></button>)}
      </div>}
      {interview?.interpretation && !interview.scope && <div className="choice-stack" aria-label="第三轮 · 谈任务范围">
        {availableProposals(interview).map(choice=><button key={choice} onClick={()=>act({type:'interviewPropose',choice})}>{proposals[choice].label}<ChevronRight size={16}/></button>)}
      </div>}
      {!interview && r.expression === 2 && !r.share && <>
        <DecisionHint>建议选<strong>「私谈保留在事务所」</strong>。林露想暂时把笔记本留在这里。若需要和妈妈同步，只分享她同意转述的概要。</DecisionHint>
        <div className="button-row left">
          <button className="button primary" onClick={() => act({type:'share',value:'private'})}>私谈保留在事务所<Recommended/></button>
          <button className="button secondary" onClick={() => act({type:'share',value:'summary'})}>只转述想比较方向</button>
        </div>
      </>}
      {r.share && <p className="soft-note"><LockKeyhole size={16}/> {r.share === 'summary' ? '只可转述「想先比较两个方向」。' : '已约定把私谈留在事务所。'}</p>}
      {canDeepen(r) && <div className="callout action-note"><div><strong>再留一会儿，听她说完</strong><p>{shouldDeepen ? '刚才听到了线索。再问她本月愿意试什么，才知道该排哪一项。' : '还可以追问她愿不愿意多试一个方向。'}</p></div><button className={`button ${shouldDeepen?'primary':'secondary'}`} onClick={() => act({type:'deepen'})}>确认意愿与可用时间{shouldDeepen && <Recommended/>}</button></div>}
      {r.student && (!interview || interview.scope) && <div className="button-row">
        <button className={`button ${shouldDeepen || (!interview && r.expression===2 && !r.share)?'secondary':'primary'}`} onClick={() => {
          if (studentHeard(r) || act({type:'tutorial',step:'studentHeard'})) go('plan')
        }}>安排月度计划<ArrowRight size={17}/></button>
      </div>}
    </Conversation> : <Conversation key={`parent-${r.parent ?? 'question'}-${r.bookedFamily}-${r.repaired}`} context="林妈妈 · 家庭确认" lines={[{speaker:'林妈妈',text:r.repaired && !r.bookedFamily ? dialogue.correction : r.bookedFamily ? dialogue.familyWindow : parentLine ?? dialogue.parent}]}>
      {!r.parent && <>
        <DecisionHint>先选<strong>「问最担心耽误什么」</strong>。{r.links.includes('workload') ? '问卷和成绩单都说明了备考的背景，具体要为考试和作业留多少时间，可以直接问妈妈。' : '先把备考顾虑问清，才知道探索能留多少时间。'}</DecisionHint>
        <div className="choice-stack">
          <button className="guide-target" onClick={() => act({type:'parent',choice:'concern'})}>问最担心耽误什么<span className="choice-aside"><Recommended/><ChevronRight size={16}/></span></button>
          {r.opened.includes('family') && <button onClick={() => act({type:'parent',choice:'questionnaire'})}>问卷里提到怕影响备考，模拟考前有哪些安排要保留？<ChevronRight size={16}/></button>}
          <button onClick={() => act({type:'parent',choice:'explore'})}>说明现阶段可以留一份探索草案<ChevronRight size={16}/></button>
          <button onClick={() => act({type:'parent',choice:'lock'})}>先替林露定下经济<ChevronRight size={16}/></button>
        </div>
      </>}
      {r.parent && !r.bookedFamily && <div className="callout action-note">
        <div><strong>一起看一眼空日历</strong><p>{r.promise ? '妈妈按已经定下方向来安排，只愿第四周碰面。' : '聊清试做规模，预留第三周的家庭复盘窗口。'}</p></div>
        <button className={`button ${r.promise?'secondary':'primary'}`} disabled={r.promise} onClick={() => act({type:'bookFamily'})}>确认家庭复盘时间{!r.promise && <Recommended/>}</button>
      </div>}
      {canRepair(r) && <div className="callout action-note"><div><strong>再和妈妈对一次口径</strong><p>{r.promise ? '妈妈以为专业已经定下。先说明这次只约定一项月度行动，专业方向仍在探索。' : '说明哪些事情还待确认，再谈备考安排。'}</p></div><button className={`button secondary${r.promise?' guide-target':''}`} onClick={() => act({type:'repairParent'})}>当场澄清{r.promise && <Recommended/>}</button></div>}
      {r.parent && <div className="button-row">
        <button className="button secondary" onClick={() => go(null)}>回到事务所</button>
        <button className="button primary" onClick={() => go('plan')}>去月度计划<ArrowRight size={17}/></button>
      </div>}
    </Conversation>}
  </>
}

const fileQuestions: Record<FileId,string> = {
  project:'和林露聊阅读角的动线',
  grades:'问林露模拟考前最想补哪一块',
  family:'问林妈妈模拟考前有哪些安排要保留'
}

const noteUses: Record<FileId, string> = {
  project:'现在可以问林露为什么调整阅读角。和家庭问卷对照，还能看出她和家人各自关心什么。',
  family:'家长的备考顾虑已记下。可以和林露的活动或阶段成绩放在一起对照。',
  grades:'阶段成绩已记下。可以和家庭问卷对照，也可以等老师回信后核对预估。'
}

export function Desk({game, act, go, focus}: Screen) {
  const r = game.run
  const firstFile = !r.opened.length && !r.student && !r.ending
  const [active, setActive] = useState<FileId | null>(focus === 'grades' || focus === 'project' || focus === 'family' ? focus : firstFile ? 'project' : null)
  const [first, setFirst] = useState<Clue | null>(null)
  const [comparison, setComparison] = useState<string | null>(null)
  const cluesSection = useRef<HTMLHeadingElement>(null)
  const recommendedFile = fileToReview(r)
  const readyToCompare = hasNewCluePair(r)
  useEffect(() => {
    const target = focus === 'clues' ? cluesSection.current : null
    if (!target) return
    const frame = requestAnimationFrame(() => {
      target.focus({preventScroll:true})
      target.scrollIntoView({block:'start'})
    })
    return () => cancelAnimationFrame(frame)
  }, [focus])
  if (!r.intro) return <div className="empty"><LockKeyhole size={27}/><p>接待林露后，可以在电脑上查看她提交的规划信息表。</p><button className="button primary" onClick={() => go('reception')}>去接待林露</button></div>
  const connect = (id: Clue) => {
    setComparison(null)
    if (!first) setFirst(id)
    else if (id === first) setFirst(null)
    else {
      const pair = readCluePair(first, id)
      if (pair?.link) act({type:'link', a:first, b:id})
      else if (pair) setComparison(pair.note)
      setFirst(null)
    }
  }
  return <>
    <div className="student-folder planning-record">
      <div className="portrait portrait-lin"/>
      <div><strong>林露</strong><p>A-Level Year 12 · 英国本科方向</p><small>数学 · 经济 · 物理</small></div>
      <span className="paper-tag">已提交</span>
    </div>
    <h3 className="section-title"><Files size={18}/> 已提交资料</h3>
    {!r.ending && <p className="muted">本次还剩 {r.ap} 个准备时段。研读一份新资料用 1 个时段，预览、重读和摘录免费。</p>}
    {firstFile && <p className="soft-note">{tutorialGoal}</p>}
    {!r.ending && r.ap > 0 && <DecisionHint>推荐从<strong>「阅读角活动记录」</strong>开始。想先了解学业可以看成绩单，想了解家庭顾虑可以看问卷。也可以先会谈，留一个时段核验课程。</DecisionHint>}
    {!r.ending && !active && recommendedFile && !readyToCompare && <p className="soft-note"><NotebookPen size={17}/> {r.opened.includes(recommendedFile) ? `打开${files[recommendedFile].title}，把已找到的信息摘录下来。` : `可以先看${files[recommendedFile].title}。看看这份资料能帮你问清什么。`}</p>}
    <div className="document-grid">
      {(Object.keys(files) as FileId[]).map(id => <button className={`document-tile ${active === id ? 'selected' : !active && recommendedFile === id && !readyToCompare && !r.ending ? 'guide-target' : ''}`} key={id} onClick={() => setActive(active === id ? null : id)} aria-expanded={active === id}>
        <FileText size={22}/><strong>{files[id].title}</strong><small>{r.opened.includes(id) ? '已研读 · 可重读' : files[id].kind}</small><small>{files[id].preview}</small><small>{r.opened.includes(id) ? '已解锁 · ' : '研读后 · '}{fileQuestions[id]}</small>{!r.opened.length && !r.ending && id === 'project' && <Recommended/>}
      </button>)}
    </div>
    {active && <section className="paper record-preview">
      <h3>{files[active].title}</h3>
      <p>{r.opened.includes(active) ? files[active].text : files[active].preview}</p>
      {!r.opened.includes(active) && !r.ending && <button className="button primary" disabled={!r.ap} onClick={() => act({type:'file',id:active})}>研读{files[active].title} · 1 个时段</button>}
      {r.opened.includes(active) && !r.ending && (r.pinned.includes(active) ? <>
        <p className="soft-note" role="status"><CircleCheck size={17}/><span><strong>已摘录 · </strong>{noteUses[active]}</span></p>
        {readyToCompare && <button className="button secondary" onClick={() => go('desk','clues')}>去对照两张便签<ArrowRight size={16}/></button>}
      </> : <>
        <p className="muted">把这句关键信息保存到电子线索板，稍后会谈时可以用。</p>
        <button className="button primary" onClick={() => act({type:'pin',id:active})}><Pin size={16}/>{`摘录「${files[active].clue}」`}</button>
      </>)}
    </section>}
    {!!r.pinned.length && <>
      <h3 className="section-title guide-anchor" ref={cluesSection} tabIndex={-1}><Link2 size={18}/> 线索板</h3>
      {!r.ending && <p className="muted">{readyToCompare && !first && r.pinned.includes('project') && r.pinned.includes('family') && !r.links.includes('interests') ? '试着点选「阅读角活动记录」和「家庭问卷」摘出的两张便签，看看林露做的事和妈妈关心的事有什么差别。' : r.pinned.length < 2 ? '再摘录一张便签就能对照。' : first ? '选第二张便签，看看它们能帮你问清什么。' : '点两张便签，准备一个想问清的问题。对照免费，也可以稍后再做。'}</p>}
      <div className="clues">{r.pinned.map(id => {
        const link = first ? readCluePair(first,id)?.link : undefined
        return <button key={id} className={first === id ? 'picked' : link && !r.links.includes(link) ? 'guide-target' : ''} aria-pressed={first === id} disabled={!!r.ending} onClick={() => connect(id)}><Pin size={15}/>{clueText(id)}</button>
      })}</div>
      <div aria-live="polite">
        {comparison && <p className="soft-note"><Link2 size={17}/> {comparison}</p>}
        {r.links.map(id => <div className="soft-note" key={id}><CircleCheck size={17}/><div><strong>{clueLinks[id].title}</strong><p>{clueLinks[id].note}</p></div></div>)}
      </div>
    </>}
    {!r.ending && <div className="button-row">
      <button className={`button ${r.pinned.length || !r.ap ? 'primary' : 'secondary'}`} onClick={() => go('reception')}>{r.student ? '回到月度沟通' : r.opened.length ? '带着线索和林露聊聊' : '直接开始会谈'}<ArrowRight size={17}/></button>
    </div>}
  </>
}
