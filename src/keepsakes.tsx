import { useState } from 'react'
import { Archive, ArrowRight, BookHeart, BookOpen, Check, ClipboardList, Coins, ExternalLink, LampDesk, Leaf, LockKeyhole, Mail, Map, Pin, Sprout } from 'lucide-react'
import { assess } from './assessment'
import { endings, furniture, mockNote, routes, teacherClue, teacherNote, ucas } from './content'
import type { Ending, Furniture, Route } from './content'
import { teacherLetter, writeLetter } from './game'
import type { Screen } from './main'
import { Summary } from './plan'

export function Bulletin({game, act, go}: Screen) {
  const r = game.run
  if (r.ending) {
    const ending = endings[r.ending]
    return <>
      <article className="letter-paper">
        <div className="postmark"><Mail size={24}/><span>森林邮递</span></div>
        <small>寄自林露 · {r.readLetter ? '已收录' : '新来信'}</small>
        <h3>{ending.letter}</h3>
        {r.readLetter ? <>
          <p>猫咪老师：</p><p className="letter-text">{writeLetter(r)}</p><p className="signature">林露</p>
        </> : <button className="button primary" onClick={() => act({type:'readLetter'})}><Mail size={17}/> 拆开林露的信</button>}
      </article>
      {r.readLetter && r.ending !== 'A' && <div className="callout action-note">
        <div><strong>{r.ending === 'C' ? '下次先向双方澄清，再听林露说完。' : '下次先聊林露愿意尝试的一件事。'}</strong><p>{r.pinnedNext ? '这条待办已收进本案。' : '可以给自己留一张下次会谈的便笺。'}</p></div>
        <button className="button secondary" disabled={r.pinnedNext} onClick={() => act({type:'pinNext'})}><Pin size={16}/>{r.pinnedNext ? '已贴上' : '贴上待办'}</button>
      </div>}
      <div className="button-row split">
        <button className="button secondary" onClick={() => go('collection')}><BookHeart size={17}/> 打开纪念册</button>
        <button className="button primary" onClick={() => go('closet')}>布置事务所<ArrowRight size={17}/></button>
      </div>
    </>
  }
  return <>
    {r.day === 1 && <div className="paper">
      <span className="paper-tag">今天截止</span><h3>给陈老师留个预约</h3>
      <p>想知道林露的模拟考和预估成绩怎么安排，可以请学校回一封信。今天寄出，明早就到。</p>
      <button className="button primary" disabled={!r.intro || !r.ap || r.bookedTeacher} onClick={() => act({type:'bookTeacher'})}><Mail size={17}/>{r.bookedTeacher ? '已预约 · 明早回信' : '预约陈老师 · 1 个时段'}</button>
      {!r.intro && <p className="muted">接下委托后可以寄出。</p>}
    </div>}
    {teacherLetter(r) && <div className="paper">
      <span className="paper-tag">{r.readTeacher ? '已读' : '新来信'}</span><h3>陈老师的回信</h3>
      {r.readTeacher ? <>
        <p>{teacherNote}</p>
        <button className="button secondary" disabled={r.pinned.includes('teacher')} onClick={() => act({type:'pin',id:'teacher'})}><Pin size={16}/>{r.pinned.includes('teacher') ? '已摘录' : `摘录「${teacherClue}」`}</button>
      </> : <button className="button primary" onClick={() => act({type:'readTeacher'})}>阅读陈老师的回信</button>}
    </div>}
    {r.day === 2 && !teacherLetter(r) && <div className="empty"><Mail size={32}/><p>信箱空着。今天仍能从林露和妈妈那里听到更多情况。</p></div>}
    {r.day === 3 && <div className="paper">
      <span className="paper-tag">{r.readMock ? '已读' : '学校通知'}</span><h3>模拟考短通知</h3>
      {r.readMock ? <p>{mockNote}{r.readTeacher ? ' 与陈老师回信一致。' : ''}</p> : <button className="button primary" onClick={() => act({type:'readMock'})}>打开模拟考通知</button>}
    </div>}
    <div className="button-row"><button className="button secondary" onClick={() => go(null)}>回到事务所</button></div>
  </>
}

export function Closet({game, act, go}: Screen) {
  const p = game.profile
  const [preview, setPreview] = useState<Furniture | null>(null)
  const all = Object.keys(furniture) as Furniture[]
  const props = {shelf:BookOpen,lamp:LampDesk,board:Pin}
  return <>
    <div className="soft-note"><Coins size={19}/> 余额 {p.coins} 松果币 {p.rewarded ? '· 首次委托奖励已发放' : '· 完成首次委托后开放布置'}</div>
    <div className="furniture-grid">
      {all.map(id => {
        const item = furniture[id]
        const Icon = props[id]
        const owned = p.owned.includes(id)
        const placed = p.placed.includes(id)
        return <div className="furniture-card" key={id}>
          <button className={`furniture-preview furniture-${id}`} aria-label={`预览${item.title}`} aria-pressed={preview === id} onClick={() => setPreview(preview === id ? null : id)}><Icon size={40}/></button>
          <strong>{item.title}</strong><small>{placed ? '已摆放' : owned ? '已拥有' : `${item.price} 松果币`}</small>
          <button className="button secondary" disabled={!p.rewarded || (!owned && p.coins < item.price)} onClick={() => act({type:'furniture',id})}>{placed ? '收回' : owned ? '摆放' : '购买并摆放'}</button>
        </div>
      })}
    </div>
    {preview && <div className={`decor-preview furniture-${preview}`}>
      {preview === 'lamp' ? <LampDesk size={31}/> : preview === 'shelf' ? <BookOpen size={31}/> : <Pin size={31}/>}
      <div><strong>{furniture[preview].title}</strong><p>{furniture[preview].detail}</p></div>
    </div>}
    <div className="button-row split">
      {p.rewarded && <button className="button secondary" onClick={() => go('handbook')}><BookOpen size={17}/> 查看英国本科手册</button>}
      <button className="button primary" onClick={() => go(null)}>看一眼事务所<ArrowRight size={17}/></button>
    </div>
  </>
}

export function Collection({game, act, go}: Screen) {
  const {run:r,profile:p} = game
  const [picked, setPicked] = useState<Ending | null>(null)
  const [restart, setRestart] = useState(false)
  const collected = Object.keys(p.letters) as Ending[]
  return <>
    <div className="student-folder"><div className="portrait portrait-lin"/><div><strong>林露的来信</strong><p>已收集 {collected.length} / 3 封</p></div><BookHeart size={23} className="push"/></div>
    {!collected.length && <p className="muted">结案后的次晨，信箱里会收到她寄来的第一封信。</p>}
    <div className="document-grid">
      {(['A','B','C'] as Ending[]).map(id => <button className={`document-tile ${picked === id ? 'selected' : ''}`} key={id} disabled={!p.letters[id]} onClick={() => setPicked(id)}>
        {p.letters[id] ? <Map size={23}/> : <LockKeyhole size={22}/>}<strong>{p.letters[id] ? endings[id].letter : '未收录的来信'}</strong><small>{p.letters[id] ? '林露 · 已收录' : '完成一条故事分支'}</small>
      </button>)}
    </div>
    {picked && <article className="letter-paper"><h3>{endings[picked].letter}</h3><p className="letter-text">{p.letters[picked]}</p></article>}
    {restart && <div className="callout"><p>从第一天重新安排此次委托。已收录的来信、松果币和家具会保留。</p><button className="button primary" onClick={() => {if(act({type:'restart'})) go(null)}}>确认重玩首关</button></div>}
    <div className="button-row split">
      {r.ending && !r.readLetter && <button className="button primary" onClick={() => go('mail')}>去读本次来信<ArrowRight size={17}/></button>}
      {r.readLetter && !restart && <button className="button secondary" onClick={() => setRestart(true)}>重玩首关</button>}
      {p.rewarded && <button className="button secondary" onClick={() => go('handbook')}>打开申请手册</button>}
    </div>
  </>
}

export function HandBook({game}: Screen) {
  if (!game.profile.rewarded) return <div className="empty"><LockKeyhole size={26}/><p>完成首关后，申请手册会放进书架。</p></div>
  return <>
    <div className="paper">
      <h3>阶段成绩与预估成绩</h3>
      <p>校内阶段成绩反映当前测评表现。UCAS 所说的预估成绩，由学校或学院根据表现判断可能取得的成绩。</p>
      <a href={ucas.grades} target="_blank" rel="noreferrer">UCAS · 预估成绩 <ExternalLink size={14}/></a>
    </div>
    <div className="paper">
      <h3>课程样例如何使用</h3>
      <p>先确认具体院校、课程和入学年份，再核对科目、额外材料或考试，以及学校内部与 UCAS 的申请节点。下面是 2027 入学样例。林露的实际入学年份与申请资格仍待核实。</p>
      <ul>{(Object.keys(routes) as Route[]).map(id => <li key={id}><a href={routes[id].source} target="_blank" rel="noreferrer">{routes[id].title} <ExternalLink size={14}/></a></li>)}</ul>
      <a href={ucas.dates} target="_blank" rel="noreferrer">UCAS · 申请日期 <ExternalLink size={14}/></a>
    </div>
  </>
}

export function Report({game, go}: Screen) {
  const r = game.run
  if (!r.ending) return <div className="empty"><Archive size={29}/><p>草案交付后，可以在这里回看本局。</p></div>
  const result = assess(r)
  return <>
    <div className="report-top"><div><strong>综合复盘</strong><p>本案记录取自你做过的行动与交付草案。</p></div><div><strong>{result.score}</strong><small> / 100</small></div></div>
    {result.serious && <p className="warning" role="status"><LockKeyhole size={16}/> 严重风险记录：在授权范围之外转述了学生私谈原话。</p>}
    {r.repaired && <p className="soft-note"><Check size={16}/> 保留了对家长的原承诺和回拨更正记录。</p>}
    <div className="report-grid">
      {result.details.map(({label,weight,score,evidence}) => <details className="report-dim" key={label}>
        <summary><span><strong>{label}</strong><small>权重 {weight}%</small></span><b>{score}</b></summary>
        <div className="bar"><i style={{width:`${score}%`}}/></div>
        <ul>{evidence.map(([yes,description]) => <li key={description} className={yes ? '' : 'muted'}>{yes ? <Check size={14}/> : <Leaf size={14}/>}<span>{yes ? '' : '本局未观察到 · '}{description}</span></li>)}</ul>
      </details>)}
    </div>
    <details className="report-dim annex"><summary><strong><ClipboardList size={16}/> 回看交付草案</strong></summary><Summary game={game} internal/></details>
    <details className="report-dim annex"><summary><strong><LockKeyhole size={16}/> 事务所行动记录 · 仅内部</strong></summary>
      <ol className="log-list">{r.log.map((entry,i) => <li key={i}><small>第 {entry.day} 日 {entry.private ? '· 私谈' : ''}</small><strong>{entry.label}</strong>{entry.response && <p>{entry.response}</p>}</li>)}</ol>
    </details>
    <div className="button-row split">
      <button className="button secondary" onClick={() => go('collection')}><BookHeart size={17}/> 林露纪念册</button>
      <button className="button primary" onClick={() => go(null)}><Sprout size={17}/> 回到事务所</button>
    </div>
  </>
}
