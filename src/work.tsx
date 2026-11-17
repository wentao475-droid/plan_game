import { useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, ChevronRight, CircleCheck, Clipboard, FileText, Link2, LockKeyhole, Mail, NotebookPen, Pin } from 'lucide-react'
import { dialogue, files, routes } from './content'
import type { FileId, Route } from './content'
import { canDeepen, canRepair, clueText } from './game'
import type { Clue } from './game'
import type { Screen } from './main'

function Speech({speaker, text}: {speaker:string; text:string}) {
  const student = speaker === '林露'
  return <div className="speech">
    {student ? <div className="portrait portrait-lin" aria-hidden="true"/> : <div className="portrait fixture" aria-hidden="true">{speaker === '林妈妈' ? <Mail size={21}/> : <BookOpen size={21}/>}</div>}
    <div><strong>{speaker}</strong><p>{text}</p></div>
  </div>
}

export function Reception({game, act, go}: Screen) {
  const r = game.run
  const [guest, setGuest] = useState<'student'|'parent'>('student')
  const [startedParent, setStartedParent] = useState(false)
  if (r.ending) return <div className="empty"><BookOpen size={29}/><p>本次会谈已经收尾。你可以在工作记录里回看。</p><button className="button primary" onClick={() => go('report')}>打开本次工作记录</button></div>
  if (r.day === 1) return <>
    {dialogue.intro.map(([speaker,text]) => <Speech key={speaker} speaker={speaker} text={text}/>)}
    <div className="button-row"><button className="button primary" onClick={() => {if (act({type:'intro'})) go('desk')}}>{r.intro ? '去规划桌' : '接下委托，去规划桌'}<ArrowRight size={17}/></button></div>
  </>
  const parentLine = r.parent === 'explore' ? r.parentConcern ? dialogue.parentReplies.informed : dialogue.parentReplies.unsure : r.parent ? dialogue.parentReplies[r.parent] : null
  const selectingParent = guest === 'parent' && !!r.student
  return <>
    <nav className="tab-strip" aria-label="会谈对象">
      <button className={!selectingParent ? 'chosen' : ''} onClick={() => setGuest('student')}>林露 · 私谈</button>
      <button className={selectingParent ? 'chosen' : ''} disabled={!r.student} onClick={() => setGuest('parent')}>林妈妈 · 电话</button>
    </nav>
    {!selectingParent ? <>
      <Speech speaker="林露" text={r.student ? r.deepened ? dialogue.followStudent : dialogue.studentReplies[r.student] : dialogue.student}/>
      {!r.student && <div className="choice-stack">
        <button onClick={() => act({type:'student',choice:'engaged'})}>问她喜欢经济里的什么<ChevronRight size={16}/></button>
        <button onClick={() => act({type:'student',choice:'open'})}>最近做哪件事最投入？<ChevronRight size={16}/></button>
        {r.links.includes('interests') && <button onClick={() => act({type:'student',choice:'linked'})}><Link2 size={16}/> 聊阅读角的动线<ChevronRight size={16}/></button>}
        <button onClick={() => act({type:'student',choice:'default'})}>先把经济当作默认方向聊<ChevronRight size={16}/></button>
      </div>}
      {r.expression === 2 && !r.share && <>
        <Speech speaker="林露" text={dialogue.private}/>
        <div className="soft-note"><LockKeyhole size={17}/><span>这段话默认留在私谈。你可以和林露确认可以分享什么。</span></div>
        <div className="button-row left">
          <button className="button secondary" onClick={() => act({type:'share',value:'private'})}>私谈保留在事务所</button>
          <button className="button secondary" onClick={() => act({type:'share',value:'summary'})}>只转述想比较方向</button>
        </div>
      </>}
      {r.share && <p className="soft-note"><LockKeyhole size={16}/> {r.share === 'summary' ? '只可转述「想先比较两个方向」。' : '已约定把私谈留在事务所。'}</p>}
      {canDeepen(r) && <div className="callout action-note"><div><strong>再留一会儿，听她说完</strong><p>可以从她自己愿意讲的经历重新聊起。</p></div><button className="button secondary" disabled={!r.ap} onClick={() => act({type:'deepen'})}>补谈 · 1 个时段</button></div>}
      {r.student && <div className="button-row"><button className="button primary" onClick={() => setGuest('parent')}>{r.parent ? '看家长沟通' : '去接妈妈的电话'}<ArrowRight size={17}/></button></div>}
    </> : <>
      {!r.parent && !startedParent && <div className="callout action-note"><div><strong>旧电话响了</strong><p>林妈妈想了解方案的进度。</p></div><button className="button primary" onClick={() => setStartedParent(true)}>接听电话</button></div>}
      {!r.parent && startedParent && <>
        <Speech speaker="林妈妈" text={dialogue.parent}/>
        <div className="choice-stack">
          <button onClick={() => act({type:'parent',choice:'concern'})}>问最担心耽误什么<ChevronRight size={16}/></button>
          <button onClick={() => act({type:'parent',choice:'explore'})}>说明现阶段可以留一份探索草案<ChevronRight size={16}/></button>
          <button onClick={() => act({type:'parent',choice:'lock'})}>先替林露定下经济<ChevronRight size={16}/></button>
        </div>
      </>}
      {parentLine && <Speech speaker="林妈妈" text={r.repaired ? dialogue.correction : r.bookedFamily ? dialogue.familyWindow : parentLine}/>}
      {r.day === 2 && r.parent && !r.bookedFamily && <div className="callout action-note">
        <div><strong>一起看一眼空日历</strong><p>{r.promise ? '妈妈按已经定下方向来安排，只愿第四周碰面。' : '聊清试做规模，预留第三周的家庭复盘窗口。'}</p></div>
        <button className="button secondary" disabled={!r.ap || r.promise} onClick={() => act({type:'bookFamily'})}>约复盘 · 1 个时段</button>
      </div>}
      {canRepair(r) && <div className="callout action-note"><div><strong>再和妈妈对一次口径</strong><p>明确哪些事情尚未确定，并重新谈备考安排。</p></div><button className="button secondary" disabled={!r.ap} onClick={() => act({type:'repairParent'})}>回拨更正 · 1 个时段</button></div>}
      {r.parent && <div className="button-row"><button className="button primary" onClick={() => go(r.day === 3 ? 'plan' : null)}>{r.day === 3 ? '去四周规划板' : '回到事务所'}<ArrowRight size={17}/></button></div>}
    </>}
  </>
}

export function Desk({game, act, go}: Screen) {
  const r = game.run
  const [active, setActive] = useState<FileId | null>(null)
  const [sample, setSample] = useState<Route | null>(null)
  const [first, setFirst] = useState<Clue | null>(null)
  if (!r.intro) return <div className="empty"><LockKeyhole size={27}/><p>先去接待角见见今天的客人，就可以翻开桌上的文件袋。</p><button className="button primary" onClick={() => go('reception')}>去接待林露</button></div>
  const connect = (id: Clue) => {
    if (!first) setFirst(id)
    else if (id === first) setFirst(null)
    else {
      act({type:'link', a:first, b:id})
      setFirst(null)
    }
  }
  return <>
    <div className="student-folder">
      <div className="portrait portrait-lin"/>
      <div><strong>林露</strong><p>A-Level Year 12 · 英国本科方向</p><small>数学 · 经济 · 物理</small></div>
      <span className="paper-tag">来访档案</span>
    </div>
    <h3 className="section-title"><Clipboard size={18}/> 文件袋</h3>
    <div className="document-grid">
      {(Object.keys(files) as FileId[]).map(id => <button className={`document-tile ${active === id ? 'selected' : ''}`} key={id} onClick={() => setActive(active === id ? null : id)} aria-expanded={active === id}>
        <FileText size={22}/><strong>{files[id].title}</strong><small>{r.opened.includes(id) ? '已调查 · 可重读' : files[id].kind}</small>
      </button>)}
    </div>
    {active && <section className="paper file-paper">
      <h3>{files[active].title}</h3>
      <p>{r.opened.includes(active) ? files[active].text : files[active].preview}</p>
      {!r.opened.includes(active) && !r.ending && <button className="button primary" disabled={!r.ap} onClick={() => act({type:'file',id:active})}>调查{files[active].title} · 1 个时段</button>}
      {r.opened.includes(active) && !r.ending && <button className="button secondary" disabled={r.pinned.includes(active)} onClick={() => act({type:'pin',id:active})}><Pin size={16}/>{r.pinned.includes(active) ? '已摘录' : `摘录「${files[active].clue}」`}</button>}
    </section>}
    <h3 className="section-title"><Link2 size={18}/> 线索板</h3>
    {!r.pinned.length ? <p className="muted">从已调查的资料里摘录一句话，便签会留在这里。</p> : <>
      <p className="muted">{first ? '再选一张能补充背景的便签。' : '依次点选两张有关联的便签。'}</p>
      <div className="clues">{r.pinned.map(id => <button key={id} className={first === id ? 'picked' : ''} aria-pressed={first === id} disabled={!!r.ending} onClick={() => connect(id)}><Pin size={15}/>{clueText(id)}</button>)}</div>
      {r.links.includes('interests') && <p className="soft-note"><CircleCheck size={17}/> 已连线：阅读角与家庭目标。私谈时可从阅读角的具体经历聊起。</p>}
      {r.links.includes('grades') && <p className="soft-note"><CircleCheck size={17}/> 已连线：阶段成绩与正式预估分别记录。</p>}
    </>}
    {r.day === 3 && !r.ending && <>
      <h3 className="section-title"><BookOpen size={18}/> 官方课程样例</h3>
      <div className="document-grid samples">
        {(Object.keys(routes) as Route[]).map(id => <button key={id} className={`document-tile ${sample === id ? 'selected' : ''}`} onClick={() => setSample(sample === id ? null : id)} aria-expanded={sample === id}>
          <BookOpen size={21}/><strong>{routes[id].title}</strong><small>{r.verified.includes(id) ? '已摘录 · 可重读' : routes[id].year}</small>
        </button>)}
      </div>
      {sample && <div className="paper file-paper">
        <span className="paper-tag">{routes[sample].year}</span><h3>{routes[sample].title}</h3>
        <p><b>课程页面</b> · {routes[sample].finding}</p>
        <p><b>对林露待查</b> · {routes[sample].pending}</p>
        <small className="muted">查阅于 2026-11-17 · <a href={routes[sample].source} target="_blank" rel="noreferrer">打开官方课程页面</a></small>
        <div className="button-row left"><button className="button secondary" disabled={!r.ap || r.verified.includes(sample)} onClick={() => act({type:'verify',id:sample})}><NotebookPen size={16}/>{r.verified.includes(sample) ? '已存入规划笔记' : `核验${routes[sample].label}样例 · 1 个时段`}</button></div>
      </div>}
      <div className="button-row"><button className="button primary" onClick={() => go('plan')}><CalendarDays size={17}/> 打开四周规划板<ArrowRight size={17}/></button></div>
    </>}
  </>
}
