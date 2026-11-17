import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Armchair, ArrowRight, BookHeart, CalendarDays, Check, ChevronRight, CircleHelp, ClipboardList, Clock3, Coins, FolderOpen, LampDesk, Leaf, LockKeyhole, Mail, Mailbox, Moon, PawPrint, Sprout, Sun, X } from 'lucide-react'
import { chapters, dayNotes, endings } from './content'
import { apply, canClose, canRepair, endingLine, spent, teacherLetter } from './game'
import type { Action, Game } from './game'
import { load, save } from './storage'
import { Desk, Reception } from './work'
import { Plan, DeliveryPanel } from './plan'
import { Bulletin, Closet, Collection, HandBook, Report } from './keepsakes'
import './styles.css'

export type Panel = 'reception' | 'desk' | 'mail' | 'plan' | 'delivery' | 'close' | 'collection' | 'closet' | 'handbook' | 'report' | 'help'
export type Go = (panel: Panel | null) => void
export type Act = (action: Action) => boolean
export type Screen = {game: Game; act: Act; go: Go}

const region = {
  reception: { label:'接待角', note:'见学生 · 接家长电话', icon:Armchair },
  desk: { label:'规划桌', note:'翻档案 · 整理四周计划', icon:LampDesk },
  mail: { label:'树屋信箱', note:'读回信 · 收集明信片', icon:Mailbox }
}
const panels = {
  reception:['接待角','来坐一会儿'], desk:['规划桌','文件与线索'], mail:['树屋信箱','森林邮递'],
  plan:['四周规划板','第一份升学地图'], delivery:['交付草案','与林露和妈妈见面'], close:['准备收工','今日营业'],
  collection:['学生纪念册','林露篇'], closet:['布置事务所','家具与摆件'], handbook:['英国本科申请手册','书架'],
  report:['本次工作记录','六维复盘'], help:['事务所使用指南','玩法']
} satisfies Record<Panel, string[]>

function Overlay({panel, close, children}: {panel: Panel; close: () => void; children: ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => { if (node?.open) node.close() }
  }, [])
  return <dialog ref={dialog} className={`overlay overlay-${panel}`} aria-labelledby="panel-title" onCancel={e => {e.preventDefault(); close()}} onClick={e => {if (e.target === e.currentTarget) close()}}>
    <div className="dialog-surface">
      <header className="dialog-head">
        <div><div className="eyeline">{panels[panel][1]}</div><h2 id="panel-title">{panels[panel][0]}</h2></div>
        <button className="icon-btn" aria-label="关闭面板" onClick={close}><X size={21}/></button>
      </header>
      {children}
    </div>
  </dialog>
}

function Office({game, go}: Pick<Screen,'game' | 'go'>) {
  const {run: r, profile: p} = game
  const newMail = (teacherLetter(r) && !r.readTeacher) || (r.day === 3 && !r.readMock && !r.ending) || (!!r.ending && !r.readLetter)
  return <section className="office-area" aria-label="事务所房间">
    <div className={`stage day-${r.day}${r.ending ? ' epilogue' : ''}`}>
      <img className="room-art" src="/art/office.jpg" alt="森林事务所里，戴圆眼镜的虎斑猫坐在木桌后，小鹿抱着蓝色本子坐在接待椅上。"/>
      <div className="room-shade" />
      <div className="room-sign"><Leaf size={14}/> 松枝巷 · 事务所</div>
      <div className="room-time"><Sun size={15}/> {r.ending ? '次晨' : ['清晨','午后','傍晚'][spent(r)]}</div>
      {p.placed.includes('lamp') && <div className="placed-lamp"><LampDesk size={28}/></div>}
      {p.placed.includes('board') && <button className="placed-board" aria-label="查看便笺板" onClick={() => go('collection')}><Mail size={27}/></button>}
      {p.placed.includes('shelf') && <button className="placed-shelf" aria-label="打开木制书架上的手册" onClick={() => go('handbook')}><BookHeart size={20}/></button>}
      {(Object.keys(region) as (keyof typeof region)[]).map(key => {
        const item = region[key]
        const Icon = item.icon
        return <button key={key} className={`hotspot spot-${key}`} onClick={() => go(key)}>
          <Icon size={17}/>{item.label}{key === 'mail' && newMail && <span className="new-dot" aria-label="有新信"/>}
        </button>
      })}
    </div>
    <nav className="location-list" aria-label="工作区">
      {(Object.keys(region) as (keyof typeof region)[]).map(key => {
        const {icon:Icon,label,note} = region[key]
        return <button key={key} className="location" onClick={() => go(key)}>
          <span className={`location-icon location-${key}`}><Icon size={20}/></span>
          <span><strong>{label}</strong><small>{note}</small></span><ChevronRight className="location-arrow" size={17}/>
        </button>
      })}
    </nav>
  </section>
}

function Agenda({game, go}: Pick<Screen,'game' | 'go'>) {
  const r = game.run
  const tasks: {label:string; note:string; panel:Panel; done?:boolean; icon:typeof Armchair}[] = []
  if (r.day === 1) {
    tasks.push({label:'接待林露和妈妈',note:'接待角 · 免费',panel:'reception',done:r.intro,icon:Armchair})
    tasks.push({label:'整理来访档案',note:'规划桌 · 每份 1 个时段',panel:'desk',done:r.opened.length > 0,icon:FolderOpen})
    tasks.push({label:'给陈老师留预约',note:r.bookedTeacher ? '明早送达' : '今天截止 · 1 个时段',panel:'mail',done:r.bookedTeacher,icon:Mail})
  } else if (r.day === 2) {
    if (teacherLetter(r)) tasks.push({label:'读陈老师的回信',note:'树屋信箱 · 免费',panel:'mail',done:r.readTeacher,icon:Mail})
    tasks.push({label:'和林露单独聊聊',note:'接待角 · 免费',panel:'reception',done:!!r.student,icon:Armchair})
    tasks.push({label:'接家长的来电',note:'私谈之后 · 免费',panel:'reception',done:!!r.parent,icon:Clock3})
  } else {
    tasks.push({label:'查看模拟考通知',note:'树屋信箱 · 免费',panel:'mail',done:r.readMock,icon:Mail})
    tasks.push({label:'核对课程样例',note:'规划桌 · 每份 1 个时段',panel:'desk',done:r.verified.length > 0,icon:FolderOpen})
    tasks.push({label:'打开四周规划板',note:'安排试做与见面',panel:'plan',done:r.planOpened,icon:CalendarDays})
    if (canRepair(r)) tasks.push({label:'回拨给林妈妈',note:'接待角 · 1 个时段',panel:'reception',icon:Armchair})
  }

  if (r.ending) return <aside className="agenda ending-agenda" aria-label="本案结局">
    <div className="agenda-cap"><BookHeart size={15}/> 本案结局</div>
    <h2>{endings[r.ending].title}</h2>
    <p>{endings[r.ending].subtitle}</p>
    <blockquote className="closing-line"><p>「{endingLine(r).text}」</p><cite>{endingLine(r).speaker}</cite></blockquote>
    <div className="letter-seal"><Mail size={40}/><Sprout size={19}/></div>
    <p className="muted">{r.readLetter ? '林露的来信已收进纪念册。' : '天刚亮，窗边的信箱竖起了小旗。'}</p>
    <button className="button primary wide" onClick={() => go('mail')}>{r.readLetter ? '重读林露的信' : '打开信箱'}<ArrowRight size={18}/></button>
    <div className="ending-tools">
      <button className="button secondary" onClick={() => go('closet')}><LampDesk size={16}/> 布置事务所</button>
      <button className="button secondary" onClick={() => go('report')}><ClipboardList size={16}/> 工作记录</button>
    </div>
  </aside>

  return <aside className="agenda" aria-label="今日排班">
    <div className="agenda-cap"><CalendarDays size={15}/> 今日排班 <span>第 {r.day} 天 / 共 3 天</span></div>
    <h2>{chapters[r.day - 1]}</h2>
    <p className="agenda-copy">{dayNotes[r.day - 1]}</p>
    <div className="daily-time">
      <div><strong>今日时段</strong><small>剩余 {r.ap} / 2</small></div>
      {[0,1].map(i => <span className={i < spent(r) ? 'time-chip used' : 'time-chip'} key={i} aria-label={i < spent(r) ? '已使用' : '可用'}><PawPrint size={19}/></span>)}
    </div>
    <div className="task-list">
      {tasks.map(({label,note,panel,done,icon:Icon}) => <button className="task" key={label} onClick={() => go(panel)}>
        <span className={done ? 'task-icon task-done' : 'task-icon'}>{done ? <Check size={16}/> : <Icon size={16}/>}</span>
        <span><strong>{label}</strong><small>{note}</small></span><ChevronRight size={15}/>
      </button>)}
    </div>
    <div className="agenda-bottom">
      <button className="button primary wide" onClick={() => go(r.day === 3 ? (r.planOpened ? 'delivery' : 'plan') : 'close')}>
        {r.day === 3 ? <ClipboardList size={17}/> : <Moon size={17}/>}
        {r.day === 3 ? '查看交付草案' : '准备收工'}
        <ArrowRight size={17} className="push"/>
      </button>
      <small>必要会谈与收工不占用时段</small>
    </div>
  </aside>
}

function App() {
  const [initial] = useState(load)
  const [game, setGame] = useState(initial.game)
  const current = useRef(game)
  const [warning, setWarning] = useState(initial.warning)
  const [panel, changePanel] = useState<Panel | null>(null)
  const [message, setMessage] = useState('')
  const go: Go = next => {setMessage('');changePanel(next)}
  const act: Act = action => {
    try {
      const next = apply(current.current, action)
      current.current = next
      setGame(next)
      setMessage('')
      setWarning(save(next) ? '' : '浏览器目前无法保存。刷新页面后，本局进度会丢失。')
      return true
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '现在不能执行这项操作。')
      return false
    }
  }
  const r = game.run
  const p = game.profile
  const screen: Screen = {game,act,go}
  return <>
    <header className="masthead">
      <div className="mast-inner">
        <div className="brand"><div className="brand-icon"><PawPrint size={24}/></div><div><strong>小小升学事务所</strong><small>THE LITTLE ADVISORY OFFICE</small></div></div>
        <div className="toolbar">
          <button className="header-btn" aria-label="纪念册" onClick={() => go('collection')}><BookHeart size={19}/><span>纪念册</span></button>
          <button className="header-btn" onClick={() => go('closet')} aria-label={`布置事务所，余额 ${p.coins} 松果币`}><Coins size={18}/><strong>{p.coins}</strong><span className="wallet-label">松果币</span></button>
          <button className="header-btn help-btn" aria-label="玩法说明" onClick={() => go('help')}><CircleHelp size={20}/></button>
        </div>
      </div>
    </header>
    <main className="main-shell">
      <div className="chapter-head">
        <div><div className="eyeline"><Sprout size={15}/> 第一章</div><h1>小鹿的秘密</h1></div>
        <div className="chapter-progress" aria-label={r.ending ? '已完成三日营业' : `目前第 ${r.day} 天`}>
          {[1,2,3].map(day => <span className={r.day === day && !r.ending ? 'current-day' : (r.day > day || r.ending ? 'past-day' : '')} key={day}><i/>{['第一日','第二日','第三日'][day - 1]}</span>)}
        </div>
      </div>
      {warning && <p className="warning" role="status">{warning}</p>}
      <div className="office-layout"><Office game={game} go={go}/><Agenda game={game} go={go}/></div>
      <footer className="foot"><span><Sprout size={14}/> 森林事务所</span><span><span className="saved-dot"/>{warning ? '暂时未保存' : '进度保存在此浏览器'}</span></footer>
    </main>
    {panel && <Overlay key={panel} panel={panel} close={() => go(null)}>
      <div className="dialog-body">
        {panel === 'reception' && <Reception {...screen}/>}
        {panel === 'desk' && <Desk {...screen}/>}
        {panel === 'mail' && <Bulletin {...screen}/>}
        {panel === 'plan' && <Plan {...screen}/>}
        {panel === 'delivery' && <DeliveryPanel {...screen}/>}
        {panel === 'collection' && <Collection {...screen}/>}
        {panel === 'closet' && <Closet {...screen}/>}
        {panel === 'handbook' && <HandBook {...screen}/>}
        {panel === 'report' && <Report {...screen}/>}
        {panel === 'close' && <>
          <p>{canClose(r) ? `今天还剩 ${r.ap} 个时段。拉上窗帘后，明天会重新有两个时段。` : '还有人在等你。完成接待角的必要会谈后就能收工。'}</p>
          {r.day === 1 && !r.bookedTeacher && <p className="callout">陈老师的预约窗口今晚关闭。未查看的档案明天仍能调查。</p>}
          {r.day === 2 && <p className="callout">今天的家庭预约在关门时关闭。明天还能补谈或回拨。</p>}
          <div className="button-row">
            <button className="button secondary" onClick={() => go(canClose(r) ? null : 'reception')}>{canClose(r) ? '再留一会儿' : '去接待角'}</button>
            <button className="button primary" disabled={!canClose(r)} onClick={() => {if(act({type:'endDay'})) go(null)}}><Moon size={17}/> 收工，进入下一天</button>
          </div>
        </>}
        {panel === 'help' && <>
          <div className="help-grid">
            <p><Clock3 size={20}/><span><strong>安排工作</strong>每天有两个时段。调查、约老师和额外回访各用一格。</span></p>
            <p><Armchair size={20}/><span><strong>跟人聊聊</strong>跟着接待角的来访和电话推进故事。必要会谈免费。</span></p>
            <p><CalendarDays size={20}/><span><strong>试排四周</strong>第三天拖动卡片，或在选卡后点击时段。每张卡有自己的时间窗。</span></p>
            <p><LockKeyhole size={20}/><span><strong>保留私谈</strong>默认仅在内部工作记录查看私谈。转述前可向林露确认。</span></p>
          </div>
        </>}
        {message && <p className="warning inline-message" role="alert">{message}</p>}
      </div>
    </Overlay>}
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
