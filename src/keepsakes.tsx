import { interpretationReply, interpretations, openings, proposalReply, proposals } from './interview'
import { useState } from 'react'
import { Archive, ArrowRight, BookHeart, BookOpen, CalendarDays, Check, ClipboardList, Coins, ExternalLink, LampDesk, Leaf, LockKeyhole, Mail, Map, NotebookPen, Pin, Sprout } from 'lucide-react'
import { assess } from './assessment'
import { endings, furniture, mockNote, routes, teacherClue, teacherNote, ucas } from './content'
import type { Ending, Furniture, Route } from './content'
import { endingLine, primaryAction, teacherLetter, writeLetter } from './game'
import type { Screen } from './main'
import { Summary } from './plan'
import { responseParticipants } from './outcome'
import { Conversation } from './dialogue'
import { canOpenPanel } from './unlocks'
import type { DialogueLine } from './dialogue'

function RouteNotes() {
  return <div className="math-notes" aria-label="林露的两种最短路线解法">
    <figure>
      <figcaption>逐条列举</figcaption>
      <p>每条路线恰好向右两步、向下两步，共六种顺序。</p>
      <ul className="route-patterns" aria-label="六条最短路线">
        {['右右下下','右下右下','右下下右','下右右下','下右下右','下下右右'].map(pattern=><li key={pattern}>{pattern}</li>)}
      </ul>
    </figure>
    <figure>
      <figcaption>逐格累加</figcaption>
      <p>每格的走法数是左边和上边的走法数相加。</p>
      <table className="route-grid" aria-label="从左上角到各格的最短路线数">
        <tbody>{[[1,1,1],[1,2,3],[1,3,6]].map((row,y)=><tr key={y}>{row.map((count,x)=><td key={x}>{count}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  </div>
}

export function Bulletin({game, act, go}: Screen) {
  const r = game.run
  if (r.ending) {
    const ending = endings[r.ending]
    return <>
      <article className="letter-paper">
        <div className="postmark"><Mail size={24}/><span>森林邮递</span></div>
        <small>寄自林露 · {r.monthly && r.ending === 'A' ? '行动完成后' : '本次预约后'} · {r.readLetter ? '已收录' : '新来信'}</small>
        <h3>{ending.letter}</h3>
        {r.readLetter ? <>
          <p>猫咪老师：</p><p className="letter-text">{writeLetter(r)}</p>
          {r.monthly && r.ending === 'A' && primaryAction(r)?.card === 'space' && r.interview?.scope !== 'observe' && <RouteNotes/>}
          <p className="signature">林露</p>
        </> : <button className="button primary" onClick={() => act({type:'readLetter'})}><Mail size={17}/> 拆开林露的信</button>}
      </article>
      {r.readLetter && r.ending !== 'A' && <div className="callout action-note">
        <div><strong>{r.ending === 'C' ? '下次先向双方澄清，再听林露说完。' : '下次先聊林露愿意尝试的一件事。'}</strong><p>{r.pinnedNext ? '这条待办已收进本案。' : '可以给自己留一张下次会谈的便笺。'}</p></div>
        <button className="button secondary" disabled={r.pinnedNext} onClick={() => act({type:'pinNext'})}><Pin size={16}/>{r.pinnedNext ? '已贴上' : '贴上待办'}</button>
      </div>}
      <div className="button-row split">
        <button className="button secondary" onClick={() => go('feedback')}>回看{responseParticipants(r)}的回应</button>
        {r.readLetter && <button className="button secondary" onClick={() => go('collection')}><BookHeart size={17}/> 查看纪念册</button>}
        {r.readLetter
          ? <button className="button primary" onClick={() => go('followup')}>{r.followup?.plan ? '回看第二章' : r.followup ? '继续第二章' : '开启第二章'}<ArrowRight size={17}/></button>
          : <button className="button primary" onClick={() => go('closet')}>布置事务所<ArrowRight size={17}/></button>}
      </div>
    </>
  }
  return <>
    {r.intro && !r.bookedTeacher && <div className="paper">
      <span className="paper-tag">可选准备</span><h3>调取陈老师的备考说明</h3>
      <p>学校备考说明里有正式预估和可联系学校的时间。</p>
      <button className="button primary" disabled={!r.ap} onClick={() => act({type:'bookTeacher'})}><Mail size={17}/> 调取说明 · 1 个时段</button>
    </div>}
    {teacherLetter(r) && <div className="paper">
      <span className="paper-tag">{r.readTeacher ? '已读' : '新来信'}</span><h3>陈老师的备考说明</h3>
      {r.readTeacher ? <>
        <p>{teacherNote}</p>
        <button className="button secondary" disabled={r.pinned.includes('teacher')} onClick={() => act({type:'pin',id:'teacher'})}><Pin size={16}/>{r.pinned.includes('teacher') ? '已摘录' : `摘录「${teacherClue}」`}</button>
      </> : <button className="button primary" onClick={() => act({type:'readTeacher'})}>阅读陈老师的备考说明</button>}
    </div>}
    {!r.intro && <div className="empty"><Mail size={32}/><p>接待林露后可以查看和本次预约有关的校内通知。</p></div>}
    {r.intro && <div className="paper">
      <span className="paper-tag">{r.readMock ? '已读' : '学校通知'}</span><h3>模拟考短通知</h3>
      {r.readMock ? <p>{mockNote}{r.readTeacher ? ' 与陈老师的备考说明一致。' : ''}</p> : <button className="button primary" onClick={() => act({type:'readMock'})}>打开模拟考通知</button>}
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
    <p className="muted">购买后立即摆进房间；收回和再次摆放免费，收回不退款。</p>
    <div className="furniture-grid">
      {all.map(id => {
        const item = furniture[id]
        const Icon = props[id]
        const owned = p.owned.includes(id)
        const placed = p.placed.includes(id)
        return <div className="furniture-card" key={id}>
          <button className={`furniture-preview furniture-${id}`} aria-label={`查看${item.title}说明`} aria-expanded={preview === id} onClick={() => setPreview(preview === id ? null : id)}><Icon size={40}/><small>查看说明</small></button>
          <strong>{item.title}</strong><small>{placed ? '已摆放' : owned ? '已拥有' : `${item.price} 松果币`}</small>
          <button className="button secondary" disabled={!p.rewarded || (!owned && p.coins < item.price)} onClick={() => act({type:'furniture',id})}>{placed ? `收回${item.title}` : owned ? `摆放${item.title}` : `购买${item.title}`}</button>
          {!owned && p.rewarded && p.coins < item.price && <small className="muted">还差 {item.price-p.coins} 松果币</small>}
        </div>
      })}
    </div>
    {preview && <div className={`decor-preview furniture-${preview}`}>
      {preview === 'lamp' ? <LampDesk size={31}/> : preview === 'shelf' ? <BookOpen size={31}/> : <Pin size={31}/>}
      <div><strong>{furniture[preview].title}</strong><p>{furniture[preview].detail}</p></div>
    </div>}
    <div className="button-row split">
      <button className="button secondary" onClick={() => go('ledger')}><Coins size={17}/> 查看收支明细</button>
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
    {!collected.length && <p className="muted">还没有收录来信。去信箱打开林露的留信后，就能在这里重读。</p>}
    {!!collected.length && <div className="document-grid">
      {(['A','B','C'] as Ending[]).map(id => <button className={`document-tile ${picked === id ? 'selected' : ''}`} key={id} disabled={!p.letters[id]} onClick={() => setPicked(id)}>
        {p.letters[id] ? <Map size={23}/> : <LockKeyhole size={22}/>}<strong>{p.letters[id] ? endings[id].letter : '未收录的来信'}</strong><small>{p.letters[id] ? '林露 · 已收录' : '完成一条故事分支'}</small>
      </button>)}
    </div>}
    {picked && <article className="letter-paper"><h3>{endings[picked].letter}</h3><p className="letter-text">{p.letters[picked]}</p></article>}
    {restart && <div className="callout"><p>从第一天重新安排此次委托。已收录的来信、松果币和家具会保留。</p><div className="button-row left"><button className="button secondary" onClick={() => setRestart(false)}>取消重玩</button><button className="button primary" onClick={() => {if(act({type:'restart'})) go(null)}}>确认重玩首关</button></div></div>}
    <div className="button-row split">
      {r.ending && !r.readLetter && <button className="button primary" onClick={() => go('mail')}>去读本次来信<ArrowRight size={17}/></button>}
      {r.readLetter && !restart && <button className="button secondary" onClick={() => setRestart(true)}>重玩首关</button>}
    </div>
  </>
}

function HandBook() {
  return <>
    <div className="paper">
      <h3>阶段成绩与预估成绩</h3>
      <p>校内阶段成绩反映当前测评表现。UCAS 所说的预估成绩，由学校或学院根据表现判断可能取得的成绩。</p>
      <a href={ucas.grades} target="_blank" rel="noreferrer">UCAS · 预估成绩 <ExternalLink size={14}/></a>
    </div>
    <div className="paper">
      <h3>课程样例如何使用</h3>
      <p>林露计划 2027 年入学。可以从下列课程样例入手，查清高数要求、额外考试和申请节点，再向她的学校确认供课、预估成绩和校内截止时间。</p>
      <ul>{(Object.keys(routes) as Route[]).map(id => <li key={id}><a href={routes[id].source} target="_blank" rel="noreferrer">{routes[id].title} <ExternalLink size={14}/></a></li>)}</ul>
      <a href={ucas.dates} target="_blank" rel="noreferrer">UCAS · 申请日期 <ExternalLink size={14}/></a>
    </div>
  </>
}

export function Research({game,act,go,focus}: Screen) {
  const r=game.run
  const [tab,setTab]=useState<'samples'|'manual'>(focus==='manual'?'manual':'samples')
  const [sample,setSample]=useState<Route | null>(null)
  return <>
    <nav className="tab-strip" aria-label="规划红宝书内容">
      <button className={tab==='samples'?'chosen':''} aria-pressed={tab==='samples'} onClick={()=>setTab('samples')}><NotebookPen size={16}/> 课程核验</button>
      <button className={tab==='manual'?'chosen':''} aria-pressed={tab==='manual'} onClick={()=>setTab('manual')}><BookOpen size={16}/> 申请手册</button>
    </nav>
    {tab==='manual' ? <HandBook/> : <>
      <p className="soft-note"><BookOpen size={18}/><span>{r.ending ? '本案核验记录已归档，可重读课程笔记。' : !r.intro ? '接待后可以核验课程样例。浏览样例及来源不占时段。' : `本次准备剩余 ${r.ap} 个时段。核验新样例用 1 个时段，重读免费。`}</span></p>
      <div className="document-grid samples">
        {(Object.keys(routes) as Route[]).map(id=><button key={id} className={`document-tile ${sample===id?'selected':''}`} aria-expanded={sample===id} onClick={()=>setSample(sample===id?null:id)}>
          <BookOpen size={21}/><strong>{routes[id].title}</strong><small>{r.verified.includes(id)?'已核验 · 可重读':routes[id].year}</small>
        </button>)}
      </div>
      {sample && <section className="paper file-paper">
        <span className="paper-tag">{routes[sample].year}</span><h3>{routes[sample].title}</h3>
        <p><b>课程页面</b> · {routes[sample].finding}</p>
        <p><b>对林露待查</b> · {routes[sample].pending}</p>
        <small className="muted">查阅于 2026-11-17 · <a href={routes[sample].source} target="_blank" rel="noreferrer">打开官方课程页面 <ExternalLink size={13}/></a></small>
        {r.verified.includes(sample) ? <p className="soft-note" role="status"><Check size={17}/> 已存入规划笔记，可在月度计划中安排相应路线。</p> : !r.ending && <div className="button-row left"><button className="button primary" disabled={!r.intro || !r.ap} onClick={()=>act({type:'verify',id:sample})}><NotebookPen size={16}/>{`核验${routes[sample].label}样例 · 1 个时段`}</button></div>}
        {!r.ending && !r.verified.includes(sample) && <p className="muted">{!r.intro?'先接待林露，再进行核验。':!r.ap?'本次准备时段已用完，可以重读资料，或在草案中注明待核实。':''}</p>}
      </section>}
      {canOpenPanel(game,'plan') && <div className="button-row"><button className="button secondary" onClick={()=>go('plan')}><CalendarDays size={17}/> {r.ending?'查看月度计划':'打开月度计划'}<ArrowRight size={17}/></button></div>}
    </>}
  </>
}

export function Ledger({game,go}: Screen) {
  const p=game.profile
  const purchases=p.owned.filter(id=>furniture[id].price>0)
  const expense=purchases.reduce((total,id)=>total+furniture[id].price,0)
  const income=p.coins+expense
  return <>
    <div className="ledger-balance"><Coins size={30}/><div><small>可用松果币</small><strong>{p.coins}</strong></div><span>用于购置事务所家具</span></div>
    <div className="ledger-totals"><div>累计收入<strong>+{income}</strong></div><div>家具支出<strong>−{expense}</strong></div></div>
    <h3 className="section-title">收支明细</h3>
    {!p.rewarded ? <p className="empty">还没有收支。完成首次委托后，会在这里记下结算奖励。</p> : <ul className="ledger-entries">
      <li><span><strong>首份委托结算</strong><small>首次交付获得，重玩不重复发放</small></span><b className="income">+{income}</b></li>
      {purchases.map(id=><li key={id}><span><strong>购入{furniture[id].title}</strong><small>家具已拥有，收回与再次摆放免费</small></span><b>−{furniture[id].price}</b></li>)}
      {p.owned.includes('shelf') && <li><span><strong>木制书架</strong><small>首份委托赠礼</small></span><b>赠送</b></li>}
    </ul>}
    <div className="button-row"><button className="button secondary" onClick={()=>go('closet')}><LampDesk size={17}/> 去布置事务所<ArrowRight size={17}/></button></div>
  </>
}

export function Report({game, go, openDetail}: Screen) {
  const r = game.run
  if (!r.ending) return <div className="empty"><Archive size={29}/><p>草案交付后，可以在这里回看本局。</p></div>
  const result = assess(r)
  const interview = r.interview
  const interviewMessages: DialogueLine[] = []
  if (interview) {
    interviewMessages.push({speaker:'猫咪规划师',text:openings[interview.opening].question},{speaker:'林露',text:openings[interview.opening].reply})
    if (interview.interpretation) interviewMessages.push({speaker:'猫咪规划师',text:interpretations[interview.interpretation]},
      {speaker:'林露',text:interpretationReply(interview.opening,interview.interpretation)})
    if (interview.proposed) interviewMessages.push({speaker:'猫咪规划师',text:`要不要试试「${proposals[interview.proposed].label}」？`},
      {speaker:'林露',text:proposalReply(interview.proposed)})
  }
  return <>
    {interview && <section className="paper">
      <h3>这次怎样改了安排</h3>
      {interview.revision && <p>{interview.revision}</p>}
      <button className="button secondary" onClick={event=>openDetail({
        title:'私谈聊天记录',
        body:<Conversation context="林露 · 仅内部" lines={interviewMessages}/>
      },event.currentTarget)}>回看私谈</button>
    </section>}
    <h3 className="section-title"><ClipboardList size={18}/> 六维专业复盘</h3>
    <div className="report-top"><div><strong>{r.monthly ? (r.ending==='A'?'新手关通过':r.ending==='C'?'需要澄清承诺或授权':'行动待确认') : '综合复盘'}</strong><p>依据本次操作和交付记录。</p></div>{result.score !== null && <div><strong>{result.score}</strong><small> / 100</small></div>}</div>
    {result.serious && <p className="warning" role="status"><LockKeyhole size={16}/> 严重风险记录：在授权范围之外转述了学生私谈原话。</p>}
    {r.repaired && <p className="soft-note"><Check size={16}/> 保留了对家长的原承诺和回拨更正记录。</p>}
    <div className="report-grid">
      {result.details.map(({label,weight,score,evidence}) => <details className="report-dim" key={label}>
        <summary><span><strong>{label}</strong>{weight !== null && <small>权重 {weight}%</small>}</span><b>{score ?? (evidence.every(([yes])=>yes === null) ? '本次未评估' : '')}</b></summary>
        {score !== null && <div className="bar"><i style={{width:`${score}%`}}/></div>}
        <ul>{evidence.map(([yes,description]) => <li key={description} className={yes ? '' : 'muted'}>{yes ? <Check size={14}/> : <Leaf size={14}/>}<span>{yes ? '' : yes === null ? '本次未评估 · ' : '本次未做到 · '}{description}</span></li>)}</ul>
      </details>)}
    </div>
    <details className="report-dim annex"><summary><strong><ClipboardList size={16}/> 回看已交付记录</strong></summary><Summary game={game} internal/></details>
    <details className="report-dim annex"><summary><strong><LockKeyhole size={16}/> 事务所行动记录 · 仅内部</strong></summary>
      <ol className="log-list">{r.log.map((entry,i) => {
        const delivered=entry.label==='交出第一份草案' || entry.label==='交付月度沟通记录'
        const interviewReply=entry.private && interviewMessages.some(line=>line.speaker==='林露' && line.text===entry.response)
        const speaker=delivered ? endingLine(r).speaker : interviewReply ? '林露' : ({'接待林露和妈妈':'林妈妈','和林露单独聊聊':'林露','补谈林露':'林露','确认行动约定':'林露','询问行动约定':'林露','接林妈妈的电话':'林妈妈','与林妈妈确认':'林妈妈','给家里预留复盘窗口':'林妈妈','回拨并澄清方向待定':'林妈妈'} as Record<string,string>)[entry.label]
        const response=delivered ? endingLine(r).text : entry.response
        return <li key={i}><small>{r.monthly?'本次预约':`第 ${entry.day} 日`} {entry.private ? '· 私谈' : ''}</small><strong>{entry.label}</strong>{response && (speaker ? <button className="button secondary" onClick={event=>openDetail({
          title:'内部会谈记录',
          body:<Conversation context={speaker} lines={[{speaker,text:response}]}/>
        },event.currentTarget)}>查看会谈消息</button> : <p>{response}</p>)}</li>
      })}</ol>
    </details>
    <div className="button-row split">
      <button className="button secondary" onClick={() => go('feedback')}>查看{responseParticipants(r)}的回应</button>
      <button className="button primary" onClick={() => go(null)}><Sprout size={17}/> 回到事务所</button>
    </div>
  </>
}
