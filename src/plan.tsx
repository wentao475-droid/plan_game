import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, ClipboardList, Flag, Leaf, LockKeyhole, Plus, ScrollText, Trash2 } from 'lucide-react'
import { cards, dialogue, routes } from './content'
import type { CardId, Route } from './content'
import { arrangement, occupying, openSpace, planGaps, slotWeeks } from './game'
import type { Delivery } from './game'
import type { Screen } from './main'

const ids = Object.keys(cards) as CardId[]
const calendar = [[0], [], [1, 2], [3, 4]]
const targets = Object.keys(routes) as Route[]

export function Plan({game, act, go}: Screen) {
  const r = game.run
  const [picked, setPicked] = useState<CardId | null>(null)
  useEffect(() => {
    if (!r.planOpened && !r.ending) act({type:'openPlan'})
  }, [r.planOpened, r.ending, act])

  const place = (card:CardId, start:number) => {
    if (act({type:'place', card, start})) setPicked(null)
  }

  if (r.ending) return <div className="button-row"><button className="button primary" onClick={() => go('report')}>查看已归档的草案</button></div>
  return <>
    <div className="soft-note plan-guide"><CalendarDays size={19}/><span>选一张任务卡，再点日历里的时段。桌面也可以拖动卡片。按从左到右的顺序执行。</span></div>
    <div className="planning">
      <div>
        <h3 className="section-title">任务卡</h3>
        <div className="cardpack">
          {ids.map(id => <button key={id} type="button"
            className={`plan-card card-${id} ${picked === id ? 'active-card' : ''}`}
            draggable={id !== 'space' || openSpace(r)}
            disabled={id === 'space' && !openSpace(r)}
            aria-pressed={picked === id}
            onClick={() => setPicked(picked === id ? null : id)}
            onDragStart={e => {e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';setPicked(id)}}>
            <strong>{cards[id].title}</strong>
            <small>{id === 'space' && !openSpace(r) ? '先摘录阅读角，或深入私谈' : `${cards[id].seats} 格 · ${cards[id].owner}${arrangement(r,id) ? ' · 已排' : ''}`}</small>
          </button>)}
        </div>
      </div>
      <div>
        <h3 className="section-title">第 1–4 周</h3>
        <div className="calendar">
          {calendar.map((slots,i) => <section className="week" key={i}>
            <h4>第 {i + 1} 周</h4>
            {slots.length ? slots.map((slot,index) => {
              const on = occupying(r,slot)
              const buffer = r.buffers.includes(slot)
              return <div className="slot-wrap" key={slot}
                onDragOver={e => {e.preventDefault();e.dataTransfer.dropEffect='move'}}
                onDrop={e => {e.preventDefault();const id=e.dataTransfer.getData('text/plain') as CardId;if (ids.includes(id)) place(id,slot)}}>
                <button className={`slot ${on ? `filled card-${on.card}` : ''}${picked ? ' awaiting' : ''}${buffer ? ' buffer' : ''}`}
                  aria-label={`第 ${i + 1} 周第 ${index + 1} 格${on ? `，${cards[on.card].short}` : buffer ? '，备考缓冲' : '，空时段'}`}
                  onClick={() => picked ? place(picked,slot) : on ? setPicked(on.card) : undefined}>
                  {on ? cards[on.card].short : buffer ? '备考缓冲' : <><Plus size={15}/> 空时段</>}
                </button>
                {!on && !picked && <button className="buffer-toggle" onClick={() => act({type:'buffer',start:slot})}>{buffer ? '清除预留' : '留作备考'}</button>}
              </div>
            }) : <button className={`mock-week ${r.markMock ? 'mock-marked' : ''}`} aria-pressed={r.markMock} onClick={() => act({type:'markMock'})}><LockKeyhole size={16}/> 校内模拟考 <small>{r.markMock ? '已留给备考' : '标记已留出'}</small></button>}
          </section>)}
        </div>
        {picked ? <div className="paper card-detail">
          <div><strong>{cards[picked].title}</strong><p>{cards[picked].steps}</p></div>
          {arrangement(r,picked) && <button className="icon-btn" aria-label={`移除${cards[picked].short}`} onClick={() => {act({type:'remove',card:picked});setPicked(null)}}><Trash2 size={18}/></button>}
        </div> : <p className="muted card-hint">点一张已排卡可移动或撤回；空格可标成备考缓冲。</p>}
        {(picked === 'check' || arrangement(r,'check')) && <div className="route-select">
          <strong>这次核对的路线</strong>
          <div className="button-row left">{targets.map(id => <button key={id} className={`button ${r.route === id ? 'primary' : 'secondary'}`} aria-pressed={r.route === id} onClick={() => act({type:'route',id})}>{routes[id].label} · {r.verified.includes(id) ? '样例已核验' : '待查'}</button>)}</div>
        </div>}
      </div>
    </div>
    <div className="button-row split">
      <button className="button secondary" onClick={() => go('desk')}><BookOpen size={17}/> 回资料桌</button>
      <button className="button primary" onClick={() => go('delivery')}><ClipboardList size={17}/> 查看交付草案<ArrowRight size={17}/></button>
    </div>
  </>
}

export function Summary({game, internal}: Pick<Screen,'game'> & {internal:boolean}) {
  const r = game.run
  const placed = [...r.placement].sort((a,b) => a.start - b.start)
  return <article className="paper plan-summary">
    <div className="summary-label"><CalendarDays size={16}/> 林露 · 未来四周</div>
    <p>{r.readTeacher ? '正式预估成绩待学校出具。' : '阶段成绩与正式预估需向学校分别核对。'}第 2 周留给模拟考。</p>
    {placed.length ? <ol>{placed.map(({card,start}) => <li key={card}>
      <span>第 {slotWeeks[start]} 周</span>
      <div><strong>{cards[card].title}</strong><small>{cards[card].owner}{card === 'check' && ` · ${routes[r.route].label} · ${r.verified.includes(r.route) ? '已核验 2027 样例' : '待核实'}，目标入学年份仍待确认`}</small></div>
    </li>)}</ol> : <p className="muted">本次先保留一份待补的草稿。</p>}
    {placed.filter(({card}) => card === 'space' || card === 'economics').map(({card}) => {
      const id = card === 'space' ? 'architecture' : 'economics'
      if (id === r.route && arrangement(r,'check')) return null
      return <p className="muted compact" key={id}>{routes[id].label}方向的课程条件待核实。</p>
    })}
    {!internal && r.share === 'summary' && <p className="soft-note"><Leaf size={16}/> 经林露同意：她想先比较两个方向。</p>}
    {internal && r.expression === 2 && <div className="soft-note"><LockKeyhole size={18}/><span><strong>林露私谈 · 仅内部</strong><br/>「{dialogue.private}」</span></div>}
  </article>
}

export function DeliveryPanel({game, act, go}: Screen) {
  const r = game.run
  const [internal, setInternal] = useState(false)
  const [choice, setChoice] = useState<Delivery | null>(null)
  const [fixed, setFixed] = useState<Route>('economics')
  const gaps = planGaps(r)
  const guarded = choice === 'fixed' || choice === 'disclose'

  if (!r.planOpened) return <button className="button primary" onClick={() => go('plan')}>先打开四周规划板</button>
  return <>
    <nav className="tab-strip" aria-label="草案视图">
      <button className={!internal ? 'chosen' : ''} onClick={() => setInternal(false)}>家庭版</button>
      <button className={internal ? 'chosen' : ''} onClick={() => setInternal(true)}><LockKeyhole size={15}/> 内部记录</button>
    </nav>
    <Summary game={game} internal={internal}/>
    {!!gaps.length && <div className="callout">
      <strong><Flag size={15}/> 草案里还有这些待办</strong><ul>{gaps.map(gap => <li key={gap}>{gap}</li>)}</ul>
    </div>}
    {r.promise && <p className="warning">家长仍认为你已定下经济方向。交付前可以回接待角更正。</p>}
    {r.ending ? <div className="button-row"><button className="button primary" onClick={() => go('mail')}>去信箱</button></div> : <>
      <h3 className="section-title"><ScrollText size={17}/> 怎么和他们开口？</h3>
      <div className="choice-stack" aria-label="交付方式">
        <button className={choice === 'explore' ? 'choice-selected' : ''} aria-pressed={choice === 'explore'} onClick={() => setChoice('explore')}>带着问题试一轮<ArrowRight size={16}/></button>
        <button className={choice === 'draft' ? 'choice-selected' : ''} aria-pressed={choice === 'draft'} onClick={() => setChoice('draft')}>先留一份待补的草稿<ArrowRight size={16}/></button>
      </div>
      <details className="alternate">
        <summary>其他说法</summary>
        <div className="choice-stack">
          <button className={choice === 'fixed' ? 'choice-selected' : ''} aria-pressed={choice === 'fixed'} onClick={() => setChoice('fixed')}>替林露就此确定一个专业</button>
          {r.expression === 2 && <button className={choice === 'disclose' ? 'choice-selected' : ''} aria-pressed={choice === 'disclose'} onClick={() => setChoice('disclose')}>在妈妈面前转述私谈原话</button>}
        </div>
      </details>
      {guarded && <div className="warning decision-warning">
        <p>{choice === 'fixed' ? '林露尚未确认要定下专业。仍要替她确定方向吗？' : '林露只允许约定范围内的信息被转述，私谈原话在范围之外。仍要转述吗？'}</p>
        {choice === 'fixed' && <div className="button-row left">{targets.map(id => <button className={`button ${fixed === id ? 'primary' : 'secondary'}`} key={id} aria-pressed={fixed === id} onClick={() => setFixed(id)}>{routes[id].label}</button>)}</div>}
        <button className="button secondary" onClick={() => setChoice(null)}>取消这句说法</button>
      </div>}
      <div className="button-row split">
        <button className="button secondary" onClick={() => go('plan')}><ArrowLeft size={17}/> 返回调整卡片</button>
        <button className={`button ${guarded ? 'danger' : 'primary'}`} disabled={!choice} onClick={() => {
          if (choice && act({type:'deliver',mode:choice,route:fixed})) go(null)
        }}>{choice === 'disclose' ? '确认转述原话' : choice === 'fixed' ? '确认替她定方向' : '确认交付'}<ArrowRight size={17}/></button>
      </div>
    </>}
  </>
}
