import { chapterTwoTitle } from './chapter-two'
import { FollowupPanel } from './followup'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Armchair, ArrowRight, BookHeart, BookOpen, CalendarDays, Check, ChevronRight, CircleHelp, ClipboardList, Clock3, Coins, LampDesk, Laptop, Leaf, LockKeyhole, Mail, MessageCircle, Moon, Pause, PawPrint, Play, Settings, Sprout, Sun, Sunset, X } from 'lucide-react'
import { endings } from './content'
import { apply, newGame, primaryAction, spent, teacherLetter } from './game'
import type { Action, Game } from './game'
import { nextStep } from './guide'
import type { GuideFocus } from './guide'
import { load, save } from './storage'
import { Desk, Reception } from './work'
import { Plan, DeliveryPanel } from './plan'
import { Bulletin, Closet, Collection, Ledger, Research, Report } from './keepsakes'
import { modules } from './modules'
import type { Panel } from './modules'
import { Feedback } from './feedback'
import { CaseLibrary } from './case-library'
import { OfficeScene } from './office-scene'
import { dayPeriods } from './daylight'
import { canOpenPanel, canTalkToFamily, feedbackSeen, studentHeard } from './unlocks'
import './styles.css'
import './office-scene.css'

export type { Panel } from './modules'
export type Go = (panel: Panel | null, focus?: GuideFocus) => void
export type Act = (action: Action) => boolean
type Detail = {title: string; body: ReactNode | ((screen: Screen) => ReactNode)}
export type Screen = {game: Game; act: Act; go: Go; focus?: GuideFocus; openDetail: (detail: Detail, opener: HTMLElement) => void}

function Overlay({panel, close, children, run, active = true, title}: {panel: Panel | 'detail'; close: () => void; children: ReactNode; run:Game['run']; active?: boolean; title?: string}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const purposeId = useId()
  const module = panel === 'detail' ? null : modules[panel]
  const period=dayPeriods[run.ending && !run.monthly ? 0 : spent(run)]
  useLayoutEffect(() => {
    if (!active) return
    const node = dialog.current
    node?.showModal()
    return () => { if (node?.open) node.close() }
  }, [active])
  return <dialog ref={dialog} className={`overlay overlay-${panel}`} data-module={panel} aria-labelledby={titleId} aria-describedby={module ? purposeId : undefined} onCancel={e => {e.preventDefault(); close()}} onClick={e => {if (e.target === e.currentTarget) close()}}>
    <div className="dialog-surface">
      <header className="dialog-head">
        <div>{module && <div className="eyeline">{module.group}</div>}<h2 id={titleId}>{title ?? module?.title}</h2></div>
        <button className="icon-btn" aria-label="关闭面板" onClick={close}><X size={21}/></button>
      </header>
      {module && <div className="module-context">
        <p id={purposeId} className="module-purpose">{module.purpose}</p>
        <span className="module-time" key={period.time} role="status" aria-live="polite">{run.ending?'本次沟通已结束':'本次预约'} · {period.label} {period.time}</span>
      </div>}
      {children}
    </div>
  </dialog>
}

function Office({game, go, blocked, motionPaused, reducedMotion, departed, onDepartureComplete, dismissUnlockIntro}: Pick<Screen,'game' | 'go'> & {
  blocked:boolean; motionPaused:boolean; reducedMotion:boolean; departed:boolean;
  onDepartureComplete:()=>void; dismissUnlockIntro:()=>void;
}) {
  const {run: r, profile: p} = game
  const [visible, setVisible] = useState(() => !document.hidden)
  const running = !motionPaused && !reducedMotion && visible && !blocked
  const appointmentClosed = feedbackSeen(r)
  const leaving = appointmentClosed && !departed
  const phase = r.ending && !r.monthly ? 0 : spent(r)
  const period = dayPeriods[phase]
  const TimeIcon = phase===2 ? Moon : phase===1 ? Sunset : Sun
  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange',updateVisibility)
    return () => {
      document.removeEventListener('visibilitychange',updateVisibility)
    }
  }, [])
  const step = nextStep(r)
  const planAvailable = !leaving && canOpenPanel(game,'plan')
  const entrance = !leaving && (step.panel==='reception' || step.panel==='desk' || step.panel==='mail' || (step.panel==='plan' && planAvailable)) ? step.panel : null
  const newMail = canOpenPanel(game,'mail') && (r.ending ? !r.readLetter : !r.readMock || (teacherLetter(r) && !r.readTeacher))
  return <section className="office-area" aria-label="事务所房间">
    <div className={`stage day-${r.day}${r.ending ? ' epilogue' : ''}`}
      data-running={running} data-motion={reducedMotion ? 'reduced' : 'full'} data-work-phase={phase}>
      <OfficeScene running={running} motion={!motionPaused && !reducedMotion} blocked={blocked} appointmentClosed={appointmentClosed} onDepartureComplete={onDepartureComplete}
        hasMail={newMail} finalLetterAvailable={!leaving && appointmentClosed} furniture={p.placed} phase={phase} entrance={entrance} entranceLabel={step.button}
        handbookAvailable={!leaving && canOpenPanel(game,'handbook')} planAvailable={planAvailable}
        casesAvailable={!leaving && canOpenPanel(game,'cases')}
        onEnter={target => go(target,target==='handbook'?'manual':target===entrance ? step.focus : undefined)}/>
      <div className="scene-heading">
        <div className="eyeline"><Leaf size={14}/> 松枝巷 · {r.followup ? '第二章' : '第一章'}</div>
        <h1>{r.followup ? chapterTwoTitle : '小鹿的秘密'}</h1>
        <div className="scene-day"><CalendarDays size={14}/>{r.followup ? (r.followup.plan ? '第二次月度沟通 · 已记录' : '第二次月度沟通 · 回看上次行动') : appointmentClosed ? '月度沟通 · 预约结束' : r.ending ? '月度沟通 · 交付后回应' : r.student ? '月度沟通 · 确认本月安排' : '月度沟通 · 会谈准备'}</div>
        <div className="day-period" role="status" aria-live="polite" aria-atomic="true">
          <div><TimeIcon size={18}/><strong>{period.label}</strong><time>{period.time}</time><span className="period-track" aria-hidden="true">{dayPeriods.map((entry,i)=><i key={entry.time} className={i<=phase?'passed':''}/>)}</span></div>
          <small>{appointmentClosed ? '林露向你道别，本次记录已归档' : r.ending ? '记录已交付，等待完成道别' : period.note}</small>
        </div>
      </div>
      {!leaving && canOpenPanel(game,'agenda') && <nav className="scene-tools" aria-label="事务所快捷入口">
        <button className="scene-tool module-daily" onClick={() => go('agenda')}>
          <Clock3 size={20}/><span>本次预约</span>
          <small>{appointmentClosed ? '本次预约已结束' : r.ending ? '本案已交付' : `准备剩余 ${r.ap} / 2 时段`}</small>
        </button>
      </nav>}
      {leaving ? <div className="scene-guide" role="status"><strong>林露向你道别</strong></div> :
      appointmentClosed && !p.unlockIntroSeen ? <div className="scene-guide unlock-intro" aria-label="事务所功能已开放">
        <div>
          <strong>事务所功能已开放</strong>
          <ul>
            <li><b>纪念册</b> 收录并重读林露的来信</li>
            <li><b>布置</b> 用松果币购买家具，也可摆放或收回已有家具</li>
            <li><b>账本</b> 查看松果币余额和收支</li>
          </ul>
        </div>
        <button className="button secondary" onClick={dismissUnlockIntro}>知道了</button>
      </div> : <div className="scene-guide" aria-label="当前目标" aria-live="polite">
        <div><strong>{step.title}</strong><p>{step.detail}</p></div>
        {!entrance && <button className="button primary" onClick={() => go(step.panel,step.focus)}>
          {step.button}<ArrowRight size={17}/>
        </button>}
      </div>}
    </div>
  </section>
}

function Agenda({game, go}: Pick<Screen,'game' | 'go'>) {
  const r = game.run
  const step = nextStep(r)
  const tasks: {label:string; note:string; panel:Panel; done?:boolean; focus?:GuideFocus; icon:typeof Armchair}[] = [
    {label:'查看规划信息表',note:'可选准备 · 研读每份资料用 1 个时段',panel:'desk',done:r.opened.length>0,icon:Laptop},
    {label:'和林露单独聊聊',note:'本次预约 · 免费',panel:'reception',done:studentHeard(r),icon:Armchair},
    {label:'与林妈妈确认',note:'有家庭配合事项时进行',panel:'reception',focus:'parent',done:!!r.parent,icon:MessageCircle},
    {label:'查看学校通知',note:'信箱 · 了解模拟考安排',panel:'mail',done:r.readMock,icon:Mail},
    {label:modules.handbook.title,note:'核验申请要求',panel:'handbook',done:r.verified.length>0,icon:BookOpen},
    {label:'安排月度计划',note:'安排执行时间和下次回看的成果',panel:'plan',done:!!primaryAction(r),icon:CalendarDays},
    {label:'确认与交付',note:'确认下次检查点后交付',panel:'delivery',icon:ClipboardList}
  ]

  if (r.ending && !feedbackSeen(r)) return <aside className="agenda" aria-label="预约结果">
    <p>记录已交付，先听完人物对本月安排的回应。</p>
    <button className="button primary" onClick={()=>go('feedback')}>继续听沟通回应<ArrowRight size={17}/></button>
  </aside>

  if (r.ending) return <aside className="agenda ending-agenda" aria-label="预约结果">
    <div className="agenda-cap"><BookHeart size={15}/> 预约结果</div>
    <h2>{endings[r.ending].title}</h2>
    <p>{endings[r.ending].subtitle}</p>
    <div className="letter-seal"><Mail size={40}/><Sprout size={19}/></div>
    <p className="muted">{r.readLetter ? '林露的来信已收进纪念册。' : '窗边的信箱竖起了小旗。'}</p>
    <button className="button primary wide" onClick={() => go('mail')}>{r.readLetter ? '重读林露的信' : '打开信箱'}<ArrowRight size={18}/></button>
    <div className="ending-tools">
      <button className="button secondary" onClick={() => go('feedback')}><MessageCircle size={16}/> 本次沟通反馈</button>
      <button className="button secondary" onClick={() => go('plan')}><CalendarDays size={16}/> 月度沟通记录</button>
      <button className="button secondary" onClick={() => go('closet')}><LampDesk size={16}/> 布置事务所</button>
      <button className="button secondary" onClick={() => go('report')}><ClipboardList size={16}/> 专业复盘</button>
      <button className="button secondary" onClick={()=>go('handbook','manual')}><BookOpen size={16}/> {modules.handbook.title}</button>
    </div>
  </aside>

  return <aside className="agenda" aria-label="本次预约">
    <p className="muted">准备、会谈和交付都在本次预约内完成。</p>
    <div className="daily-time">
      <div><strong>准备时段 · {dayPeriods[spent(r)].label}</strong><small>{dayPeriods[spent(r)].time} · 剩余 {r.ap} / 2</small></div>
      {[0,1].map(i => <span className={i < spent(r) ? 'time-chip used' : 'time-chip'} key={i} aria-label={i < spent(r) ? '已使用' : '可用'}><PawPrint size={19}/></span>)}
    </div>
    <div className="next-step" aria-label="下一步">
      <div className="next-label"><Sprout size={14}/> 下一步</div>
      <strong>{step.title}</strong>
      <p>{step.detail}</p>
      <button className="button primary wide" onClick={() => go(step.panel, step.focus)}>{step.button}<ArrowRight size={17} className="push"/></button>
    </div>
    <div className="task-list">
      {tasks.filter(({panel,focus})=>canOpenPanel(game,panel) && (panel!==step.panel || focus!==step.focus) && (focus!=='parent' || canTalkToFamily(r))).map(({label,note,panel,done,focus,icon:Icon}) => <button className="task" key={label} onClick={() => go(panel,focus)}>
        <span className={done ? 'task-icon task-done' : 'task-icon'}>{done ? <Check size={16}/> : <Icon size={16}/>}</span>
        <span><strong>{done ? `回看 · ${label}` : label}</strong><small>{note}</small></span><ChevronRight size={15}/>
      </button>)}
    </div>
  </aside>
}

function App() {
  const [initial] = useState(load)
  const [game, setGame] = useState(initial.game)
  const current = useRef(game)
  const savedSession = useRef<{game:Game; warning:string} | null>(null)
  const [warning, setWarning] = useState(initial.warning)
  const [{panel, focus}, setView] = useState<{panel: Panel | null; focus?: GuideFocus}>({panel:initial.game.run.ending && !feedbackSeen(initial.game.run) ? 'feedback' : null})
  const [message, setMessage] = useState('')
  const [departed, setDeparted] = useState(() => feedbackSeen(initial.game.run))
  const onDepartureComplete = useCallback(() => setDeparted(true), [])
  const [detail, setDetail] = useState<Detail | null>(null)
  const detailOpener = useRef<HTMLElement | null>(null)
  const openDetail: Screen['openDetail'] = (next, opener) => {
    detailOpener.current = opener
    setDetail(next)
  }
  const closeDetail = () => {
    const opener = detailOpener.current
    detailOpener.current = null
    setDetail(null)
    requestAnimationFrame(() => opener?.focus())
  }
  const [motionPaused, setMotionPaused] = useState(() => {
    try { return localStorage.getItem('little-advisory-office:motion-paused') === 'true' }
    catch { return false }
  })
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReducedMotion(preference.matches)
    preference.addEventListener('change',update)
    return ()=>preference.removeEventListener('change',update)
  },[])
  const go: Go = (next, focus) => {
    const game = current.current
    if (next && !canOpenPanel(game,next)) return
    if (next==='reception' && focus==='parent' && !canTalkToFamily(game.run)) return
    if (next==='followup' && !game.run.followup && !act({type:'startFollowup'})) return
    setMessage('')
    setDetail(null)
    setView({panel:next, focus})
  }
  const act: Act = action => {
    try {
      const next = apply(current.current, action)
      current.current = next
      setGame(next)
      if (action.type==='restart') setDeparted(false)
      setMessage('')
      if (!savedSession.current) setWarning(save(next) ? '' : '浏览器目前无法保存。刷新页面后，本局进度会丢失。')
      return true
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '现在不能执行这项操作。')
      return false
    }
  }
  const r = game.run
  const p = game.profile
  function switchSession(next: Game, nextPanel: Panel | null, nextWarning = '') {
    current.current = next
    setGame(next)
    setDeparted(feedbackSeen(next.run))
    setWarning(nextWarning)
    setMessage('')
    setDetail(null)
    setView({panel:nextPanel})
  }

  function previewChapter(chapter: 1 | 2) {
    const saved = savedSession.current ?? {game:current.current, warning}
    let preview = newGame()
    if (chapter === 2) {
      const actions: Action[] = [
        {type:'intro'}, {type:'student',choice:'open'}, {type:'openPlan'}, {type:'deliver',mode:'draft'}
      ]
      preview = saved.game.run.ending ? saved.game : actions.reduce(apply,preview)
      preview = apply(apply(preview,{type:'readLetter'}),{type:'startFollowup'})
      preview.run.followup = {}
      preview.profile.unlockIntroSeen = true
    }
    savedSession.current = saved
    switchSession(preview,chapter===2 ? 'followup' : null)
  }

  function returnToSave() {
    const saved = savedSession.current
    if (!saved) return
    savedSession.current = null
    switchSession(saved.game,saved.game.run.ending && !feedbackSeen(saved.game.run) ? 'feedback' : null,saved.warning)
  }

  const screen: Screen = {game,act,go,focus,openDetail}
  return <>
    <header className="masthead">
      <div className="mast-inner">
        <div className="brand"><div className="brand-icon"><PawPrint size={24}/></div><div><strong>小小升学事务所</strong><small>{savedSession.current ? '章节试玩' : 'THE LITTLE ADVISORY OFFICE'}</small></div></div>
        <nav className="toolbar" aria-label="事务所经营与选项">
          {departed && canOpenPanel(game,'collection') && <button className="header-btn module-collection" aria-label="学生纪念册" onClick={() => go('collection')}><BookHeart size={19}/><span>纪念册</span></button>}
          {departed && canOpenPanel(game,'closet') && <button className="header-btn module-decor" aria-label="布置事务所" onClick={() => go('closet')}><LampDesk size={19}/><span>布置</span></button>}
          {departed && canOpenPanel(game,'ledger') && <button className="header-btn module-ledger" onClick={() => go('ledger')} aria-label={`经营账本，余额 ${p.coins} 松果币`}><Coins size={18}/><span>账本 <strong>{p.coins}</strong></span></button>}
          <button className="header-btn module-settings" aria-label="游戏设置" onClick={() => go('settings')}><Settings size={19}/><span>设置</span></button>
        </nav>
      </div>
    </header>
    <main className="main-shell immersive-office">
      {warning && <p className="warning storage-warning" role="status">{warning}</p>}
      <Office game={game} go={go} blocked={panel !== null} motionPaused={motionPaused} reducedMotion={reducedMotion} departed={departed}
        onDepartureComplete={onDepartureComplete} dismissUnlockIntro={()=>act({type:'dismissUnlockIntro'})}/>
    </main>
    {panel && <Overlay key={focus ? `${panel}-${focus}` : panel} panel={panel} active={!detail} close={() => go(null)} run={r}>
      <div className="dialog-body">
        {panel === 'reception' && <Reception {...screen}/>}
        {panel === 'desk' && <Desk {...screen}/>}
        {panel === 'mail' && <Bulletin {...screen}/>}
        {panel === 'plan' && <Plan {...screen}/>}
        {panel === 'delivery' && <DeliveryPanel {...screen}/>}
        {panel === 'collection' && <Collection {...screen}/>}
        {panel === 'closet' && <Closet {...screen}/>}
        {panel === 'handbook' && <Research {...screen}/>}
        {panel === 'cases' && <CaseLibrary openDetail={openDetail}/>}
        {panel === 'ledger' && <Ledger {...screen}/>}
        {panel === 'report' && <Report {...screen}/>}
        {panel === 'followup' && <FollowupPanel {...screen}/>}
        {panel === 'feedback' && <Feedback {...screen}/>}
        {panel === 'agenda' && <Agenda game={game} go={go}/>}
        {panel === 'settings' && <>
          <section className="paper" aria-labelledby="chapter-settings">
            <h3 id="chapter-settings">章节选择</h3>
            <p>随时试玩任一章节。试玩进度与正式存档分开，刷新页面会回到正式存档。</p>
            <div className="button-row left">
              <button className="button secondary" onClick={() => previewChapter(1)}>第一章 · 小鹿的秘密</button>
              <button className="button secondary" onClick={() => previewChapter(2)}>第二章 · {chapterTwoTitle}</button>
              {savedSession.current && <button className="button primary" onClick={returnToSave}>返回正式进度</button>}
            </div>
          </section>
          <div className="setting-row"><div><strong>场景动效</strong><p>控制角色、植物、热气和镜头过渡。打开工作面板时背景自动暂停。</p><small>{reducedMotion ? '系统已开启「减少动态效果」，场景动效已暂停。' : '系统开启「减少动态效果」时优先遵循系统设置。'}</small></div>
            <button className={`button ${motionPaused || reducedMotion ? 'secondary' : 'primary'}`} disabled={reducedMotion} aria-label="场景动效" aria-pressed={!motionPaused && !reducedMotion} onClick={() => {
              const paused = !motionPaused
              setMotionPaused(paused)
              try { localStorage.setItem('little-advisory-office:motion-paused',String(paused)) }
              catch { /* Keep this visit's setting when storage is unavailable. */ }
            }}>{motionPaused || reducedMotion ? <Play size={17}/> : <Pause size={17}/>}动效{motionPaused || reducedMotion ? '已关闭' : '已开启'}</button>
          </div>
          <button className="module-link" onClick={() => go('help')}><CircleHelp size={23}/><span><strong>操作指南</strong><small>各功能区用途、时段规则与核心操作</small></span><ChevronRight size={18}/></button>
        </>}
        {panel === 'help' && <>
          <div className="module-directory">
            {(['reception','desk','handbook','plan','mail','agenda','collection','closet','ledger'] as const).filter(id=>canOpenPanel(game,id)).map(id => <button className="module-link" key={id} onClick={() => go(id)}><span><strong>{modules[id].title}</strong><small>{modules[id].purpose}</small></span><ChevronRight size={17}/></button>)}
          </div>
          <div className="help-grid">
            {r.intro && <p><Clock3 size={20}/><span><strong>安排工作</strong>本次预约有两个准备时段。研读新资料或调取老师说明各用一个时段。</span></p>}
            <p><Armchair size={20}/><span><strong>跟人聊聊</strong>先与学生沟通。需要家庭配合时再确认，沟通不消耗时段。</span></p>
            {canOpenPanel(game,'plan') && <p><CalendarDays size={20}/><span><strong>制定月度计划</strong>学生沟通后，选卡再点时段。确认执行时间、责任人和下次回看的成果。</span></p>}
            <p><LockKeyhole size={20}/><span><strong>保留私谈</strong>默认仅在内部工作记录查看私谈。转述前可向林露确认。</span></p>
          </div>
        </>}
        {message && <p className="warning inline-message" role="alert">{message}</p>}
      </div>
    </Overlay>}
    {detail && <Overlay panel="detail" title={detail.title} close={closeDetail} run={r}>
      <div className="dialog-body">{typeof detail.body==='function' ? detail.body(screen) : detail.body}</div>
      <div className="button-row dialog-actions"><button className="button primary" onClick={closeDetail}>返回</button></div>
    </Overlay>}
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
