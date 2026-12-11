import { availableProposals, interpretationReply, interpretations, openings, proposalReply, proposals } from './interview'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, ChevronRight, CircleCheck, Files, FileText, Laptop, Link2, LockKeyhole, NotebookPen, Pin } from 'lucide-react'
import { clueLinks, dialogue, files, readCluePair } from './content'
import type { Clue, FileId } from './content'
import { canDeepen, canRepair, clueText, tutorialGoal } from './game'
import { fileToReview, hasNewCluePair } from './guide'
import type { Screen } from './main'
import { Conversation } from './dialogue'
import type { ChatChoice } from './dialogue'
import type { Action } from './game'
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
  const reply = (text:string, action:Action, recommended=false): ChatChoice => ({text,send:()=>act(action),recommended})
  const choices: ChatChoice[] = []
  const moreChoices: ChatChoice[] = []
  if (!r.student) {
    for (const choice of Object.keys(openings) as (keyof typeof openings)[]) {
      choices.push(reply(openings[choice].question,{type:'interviewOpen',choice}))
    }
    moreChoices.push(reply('最近做哪件事最投入？',{type:'student',choice:'open'},!hasProjectQuestion))
    if (r.opened.includes('grades')) moreChoices.push(reply('数学阶段测评后，模拟考前最想补哪一块？',{type:'student',choice:'grades'}))
    moreChoices.push(reply('数学社的硬币实验，你最想弄清什么？',{type:'student',choice:'engaged'}))
    moreChoices.push(reply('那我们就先按数学专业准备吧。',{type:'student',choice:'default'}))
  } else if (interview && !interview.interpretation) {
    for (const choice of Object.keys(interpretations) as (keyof typeof interpretations)[]) {
      choices.push(reply(interpretations[choice],{type:'interviewInterpret',choice}))
    }
  } else if (interview && !interview.scope) {
    for (const choice of availableProposals(interview)) {
      choices.push(reply(`要不要试试「${proposals[choice].label}」？`,{type:'interviewPropose',choice}))
    }
  }
  const needsSharing = !interview && r.expression===2 && !r.share
  if (needsSharing) {
    choices.push(reply('这段私谈先留在事务所。',{type:'share',value:'private'},true))
    choices.push(reply('我只转述你想比较两个方向。',{type:'share',value:'summary'}))
  }
  if (canDeepen(r)) {
    choices.push(reply('这个月你愿意先试什么，大概能留出多少时间？',{type:'deepen'},shouldDeepen))
  }

  const parentChoices: ChatChoice[] = []
  if (!r.parent) {
    parentChoices.push(reply('您最担心什么会被耽误？',{type:'parent',choice:'concern'},true))
    if (r.opened.includes('family')) parentChoices.push(reply('问卷里提到怕影响备考，模拟考前有哪些安排要保留？',{type:'parent',choice:'questionnaire'}))
    parentChoices.push(reply('本科数学会练习把一个结论证明清楚，也有方向会用数据回答问题，比如抽查一批产品的合格情况。考完先请林露挑一道小题试试，好吗？',{type:'parent',choice:'explore'}))
    parentChoices.push(reply('那我们就替林露定下数学专业吧。',{type:'parent',choice:'lock'}))
  }
  if (r.parent && !r.bookedFamily && !r.promise) {
    parentChoices.push(reply('我们约个时间，一起回看林露做的结果好吗？',{type:'bookFamily'},true))
  }
  if (canRepair(r)) parentChoices.push(reply('我来澄清一下，目前专业方向还没有确定。',{type:'repairParent'},r.promise))

  return <>
    {familyAvailable && <nav className="tab-strip" aria-label="会谈对象">
      <button className={!selectingParent ? 'chosen' : ''} aria-pressed={!selectingParent} onClick={() => setGuest('student')}>林露 · 私谈</button>
      <button className={selectingParent ? 'chosen' : ''} aria-pressed={selectingParent} disabled={!r.student} onClick={() => setGuest('parent')}>林妈妈 · 家庭确认</button>
    </nav>}
    <div hidden={selectingParent}><Conversation context="林露 · 单独会谈" lines={studentLines} choices={choices} moreChoices={moreChoices}>
      {!r.student && <DecisionHint>{hasProjectQuestion ? '翻开数学活动笔记，从她记下的一道题问起。' : '林露带了数学社的笔记。可以请她挑一道印象最深的题讲讲。'}</DecisionHint>}
      {needsSharing && <DecisionHint>林露想暂时把笔记本留在这里。需要和妈妈同步时，只分享她同意转述的概要。</DecisionHint>}
      {r.share && <p className="soft-note"><LockKeyhole size={16}/> {r.share === 'summary' ? '只可转述「想先比较两个方向」。' : '已约定把私谈留在事务所。'}</p>}
      {r.student && (!interview || interview.scope) && <div className="button-row">
        <button className={`button ${shouldDeepen || needsSharing?'secondary':'primary'}`} onClick={() => {
          if (studentHeard(r) || act({type:'tutorial',step:'studentHeard'})) go(null)
        }}>结束本轮沟通<ArrowRight size={17}/></button>
      </div>}
    </Conversation></div>
    {familyAvailable && <div hidden={!selectingParent}><Conversation context="林妈妈 · 家庭确认" choices={parentChoices}
      lines={[{speaker:'林妈妈',text:r.repaired && !r.bookedFamily ? dialogue.correction : r.bookedFamily ? dialogue.familyWindow : parentLine ?? dialogue.parent}]}>
      {!r.parent && <DecisionHint>{r.links.includes('workload') ? '问卷和成绩单提供了背景。可以问林妈妈，具体要给备考留多少时间。' : '先把备考顾虑问清，才知道探索能留多少时间。'}</DecisionHint>}
      {r.parent && <div className="button-row">
        <button className="button secondary" onClick={() => go(null)}>回到事务所</button>
        <button className="button primary" onClick={() => go('plan')}>去月度计划<ArrowRight size={17}/></button>
      </div>}
    </Conversation></div>}
  </>
}

const fileQuestions: Record<FileId,string> = {
  project:'和林露聊数学社里最想继续做的一道题',
  grades:'问林露模拟考前最想补哪一块',
  family:'问林妈妈模拟考前有哪些安排要保留'
}

const noteUses: Record<FileId, string> = {
  project:'现在可以问林露，哪道数学社的题回家后还在想。',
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
      <div><strong>林露</strong><p>A-Level Year 12 · 计划 2027 年赴英读本科</p><small>选课 · 数学、物理、化学、经济<br/>意向 · 数学或数学相关专业<br/>雅思 · 2025 年 12 月总分 6.0，小分待补</small></div>
      <span className="paper-tag">已提交</span>
    </div>
    <h3 className="section-title"><Files size={18}/> 已提交资料</h3>
    {!r.ending && <p className="muted">本次还剩 {r.ap} 个准备时段。研读一份新资料用 1 个时段，预览、重读和摘录免费。</p>}
    {firstFile && <p className="soft-note">{tutorialGoal}</p>}
    {!r.ending && r.ap > 0 && <DecisionHint>推荐从<strong>「数学活动笔记」</strong>开始。想先了解学业可以看成绩单，想了解妈妈为什么问高数可以看问卷。也可以先会谈，留一个时段核验课程。</DecisionHint>}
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
      {!r.ending && <p className="muted">{readyToCompare && !first && r.pinned.includes('project') && r.pinned.includes('family') && !r.links.includes('interests') ? '对照「数学活动笔记」和「家庭问卷」，看看下一轮分别可以问林露和妈妈什么。' : r.pinned.length < 2 ? '再摘录一张便签就能对照。' : first ? '选第二张便签，看看它们能帮你问清什么。' : '点两张便签，准备一个想问清的问题。对照免费，也可以稍后再做。'}</p>}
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
