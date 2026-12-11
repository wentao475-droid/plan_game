import { proposals } from './interview'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ClipboardList, Flag, Leaf, LockKeyhole, Plus, ScrollText, Trash2 } from 'lucide-react'
import { cards, dialogue, files, mockNote, planLaneLabels, routes } from './content'
import type { CardId, PlanLane, Route } from './content'
import { actionConcern, actionOutput, actionSteps, actionTitle, sketchCounteroffer, taskSeats, studentConfirmation, arrangement, calendarWeeks, courseRecords, learnerConcern, occupying, openSpace, placementError, planGaps, primaryAction, reviewAfterWork, scheduleOrder, slotWeeks, studentActions, suggestedRouteCorrection, tutorialGoal } from './game'
import type { Delivery } from './game'
import type { Screen } from './main'
import { Conversation } from './dialogue'
import type { ChatChoice } from './dialogue'
import { planningTopics, topicLabel } from './planning-topics'
import { placementResponse } from './outcome'
import { canOpenPanel, canTalkToFamily } from './unlocks'
import { monthlyTaskSuggestion } from './guide'
import { DecisionHint, Recommended } from './decision-hint'

const ids = Object.keys(cards) as CardId[]
const targets = Object.keys(routes) as Route[]
const lanes = Object.keys(planLaneLabels) as PlanLane[]
const laneLabel = (lane: PlanLane | 'both') => lane === 'both' ? '共同安排' : `${planLaneLabels[lane]}的安排`

function TopicDirectory() {
  return <details className="planning-topics">
    <summary>规划主题目录 · 一级 / 二级</summary>
    <div className="topic-directory">{Object.entries(planningTopics).map(([id,category])=><section key={id}><h3>{category.label}</h3><ul>{Object.values(category.topics).map(label=><li key={label}>{label}</li>)}</ul></section>)}</div>
    <p className="muted">本关按已掌握的信息提供任务；尚未评估语言目标，不生成语言任务。家庭复盘属于协作安排。</p>
  </details>
}

export function Plan({game, act, go, openDetail, focus}: Screen) {
  const r = game.run
  const repairing = focus === 'plan-repair'
  const routeCorrection = repairing ? suggestedRouteCorrection(r) : undefined
  const review = arrangement(r,'review')
  const repairTarget = useRef<HTMLButtonElement>(null)
  const [picked, setPicked] = useState<CardId | null>(() =>
    repairing && !routeCorrection && review && !reviewAfterWork(r,review) ? 'review' : null)
  const [dragged, setDragged] = useState<CardId | null>(null)
  const [receipt, setReceipt] = useState('')
  const [extraOpen,setExtraOpen] = useState(() => canTalkToFamily(r) || r.tutorial?.includes('research') || r.placement.some(({card})=>cards[card].lane!=='student'))
  useEffect(() => {
    if (r.student && !r.planOpened && !r.ending) act({type:'openPlan'})
  }, [r.student, r.planOpened, r.ending, act])
  useEffect(() => {
    if (routeCorrection && repairTarget.current) {
      repairTarget.current.focus({preventScroll:true})
      repairTarget.current.scrollIntoView({block:'center'})
    }
  }, [routeCorrection])

  const place = (card:CardId, start:number, lane:PlanLane) => {
    if (act({type:'place', card, start, lane})) {
      setPicked(null)
      const owner = cards[card].lane
      const where = owner === 'both' ? '已同步到林露和规划师的日历。' : `已加入${planLaneLabels[owner]}的安排。`
      const studentCard = studentActions.find(id=>id === card)
      setReceipt(studentCard ? '' : `已把「${cards[card].short}」排在第 ${slotWeeks[start]} 周。${where}`)
    }
  }

  if (r.ending) return <><p className="soft-note"><LockKeyhole size={17}/> 这是已交付的月度记录，当前只能查看。</p><Summary game={game} internal={false}/><TopicDirectory/><div className="button-row split"><button className="button secondary" onClick={()=>go('feedback')}>查看沟通回应</button>{canOpenPanel(game,'report') && <button className="button secondary" onClick={()=>go('report')}>查看专业复盘</button>}</div></>
  if (!r.student) return <><div className="empty"><LockKeyhole size={28}/><h3>先听林露的想法</h3><p>完成本次学生沟通后，就可以安排月度计划。</p><button className="button secondary" onClick={()=>go('reception')}>去接待角<ArrowRight size={17}/></button></div><TopicDirectory/></>
  const primary = primaryAction(r)
  const scheduled = studentActions.filter(id=>arrangement(r,id))
  const latest = [...r.placement].reverse().find(({card})=>studentActions.some(id=>id===card))
  const latestCard = studentActions.find(id=>id===latest?.card)
  const hasReview = !!arrangement(r,'review')
  const remainingGaps = repairing ? planGaps(r) : []
  const scope = r.interview?.scope
  const visibleCards = ids.filter(id=>!scope || cards[id].lane!=='student' || id===proposals[scope].card).filter(id => (extraOpen || cards[id].lane==='student') && (id!=='space' || openSpace(r)))
  const activeCard = dragged ?? picked
  const suggestion = scope ? {card:proposals[scope].card,reason:'按刚才谈好的范围试排时间，再和林露确认。'} : monthlyTaskSuggestion(r)
  const activeLane = activeCard ? cards[activeCard].lane : 'student'
  const suggestedLane = activeLane === 'both' ? 'student' : activeLane
  const availableSlots = activeCard ? calendarWeeks.flat().filter(slot=>!placementError(r,activeCard,slot,suggestedLane)) : []
  const suggestedSlot = activeCard === 'review'
    ? availableSlots.find(start=>reviewAfterWork(r,{card:'review',start}))
    : availableSlots.find(slot=>suggestedLane==='planner' || !r.buffers.includes(slot)) ?? availableSlots[0]
  const activeWeek = suggestedSlot === undefined ? undefined : slotWeeks[suggestedSlot]
  const needsConsent = !!picked && !!actionConcern(r,picked)
  const planInstruction = picked
    ? (needsConsent
      ? '林露还没有说愿意做这项探索。可以先补问她本月愿意试什么。'
      : activeWeek !== undefined
      ? `已选「${cards[picked].short}」。在「${laneLabel(suggestedLane)}」里点第 ${activeWeek} 周标有「推荐时段」的一格。${activeLane === 'both' ? '同一时段会同步到双方日历。' : ''}`
      : availableSlots.length
        ? '家庭复盘要等其他任务做完。先把前面的任务调整到更早的时段，再安排复盘。'
        : `「${cards[picked].short}」目前没有可用时段。再点一次卡片取消选择，然后移动或撤回原有安排。`)
    : scheduled.length > 1 && !primary ? '已排好多项行动，选择下次先回看哪项。'
    : !primary ? <>先选<strong>「{actionTitle(r,suggestion.card)}」</strong>。{suggestion.reason}</>
    : '可以和林露确认行动并交付。若有需要，再加入规划师待办或约一次家庭复盘。'
  return <>
    <div className="plan-scroll">
    {!!remainingGaps.length && <div className="callout">
      <strong><Flag size={15}/> 交付前待调整</strong>
      <ul>{remainingGaps.map(gap=><li key={gap}>{gap}</li>)}</ul>
    </div>}
    <div className="plan-guide next-step">
      <div className="plan-milestones" aria-label="安排进度">
        <span className={primary ? 'plan-milestone done' : 'plan-milestone'}>{primary && <Check size={13}/>} 本月优先行动</span>
      </div>
      <p>{planInstruction}</p>
      {needsConsent && <div className="button-row left">
        <button className="button secondary guide-target" onClick={()=>go('reception')}>回去确认探索意愿<Recommended/></button>
      </div>}
    </div>
    <div className="soft-note plan-notice">
      <CalendarDays size={16}/>
      <span>{r.readMock ? '第 2 周留给林露参加模拟考。' : '有一份未读的学校通知。看看哪一周要留给模拟考。'}</span>
      <button className={`button ${r.readMock?'secondary':'primary'}`} onClick={event=>{
        if (r.readMock || act({type:'readMock'})) openDetail({
          title:'校内模拟考通知',
          body:<p>{mockNote}{r.readTeacher && ' 与陈老师的备考说明一致。'}</p>
        },event.currentTarget)
      }}>查看学校通知</button>
    </div>
    <div className="planning">
      <div>
        <h3 className="section-title">任务卡</h3>
        <div className="cardpack">
        {visibleCards.map(id => <button key={id} type="button"
            className={`plan-card card-${id} ${picked === id ? 'active-card' : !picked && !primary && id===suggestion.card ? 'guide-target' : ''}`}
            draggable
            aria-pressed={picked === id}
            onClick={() => {setPicked(picked === id ? null : id);setReceipt('')}}
            onDragStart={e => {e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';setDragged(id)}}
            onDragEnd={() => setDragged(null)}>
            <strong>{actionTitle(r,id)}</strong>
            <span className="card-topic">{topicLabel(cards[id].planningTopic)}</span>
            <small>{`${cards[id].lane === 'both' ? '双方各 1 格' : `${taskSeats(r,id)} 格`} · ${cards[id].owner}${arrangement(r,id) ? ' · 已排' : ''}`}</small>
            {!picked && !primary && id===suggestion.card && <Recommended/>}
          </button>)}
        </div>
      </div>
      <div>
        <h3 className="section-title">第 1–4 周</h3>
        <p className="muted lane-help">第 2 周留给林露的校内模拟考。专业探索安排在模拟考之后。共同安排需要双方都有空。</p>
        {lanes.filter(lane=>lane==='student' || extraOpen).map(lane => <section className={`schedule-lane lane-${lane}`} key={lane} aria-label={laneLabel(lane)}>
          <h4 className="lane-heading"><span>{laneLabel(lane)}</span>{lane === 'student' ? '学科学习、专业探索与会谈' : '申请核验与会谈'}</h4>
          <div className="calendar">
            {calendarWeeks.map((slots,i) => <div className="week" key={i}>
              <h5>第 {i + 1} 周</h5>
              {lane === 'student' && i === 1
                ? <button className={`mock-week ${r.markMock ? 'mock-marked' : ''}`} aria-pressed={r.markMock} onClick={() => act({type:'markMock'})}><LockKeyhole size={16}/> 校内模拟考 <small>{r.markMock ? '已留给备考' : '标记已留出'}</small></button>
                : slots.map((slot,index) => {
                  const on = occupying(r,slot,lane)
                  const shared = on && cards[on.card].lane === 'both'
                  const buffer = lane === 'student' && r.buffers.includes(slot)
                  const allowed = !!activeCard && !placementError(r,activeCard,slot,lane)
                  const recommended = !needsConsent && allowed && lane===suggestedLane && slot===suggestedSlot
                  return <div className="slot-wrap" key={slot}
                    onDragOver={e => {e.preventDefault();e.dataTransfer.dropEffect='move'}}
                    onDrop={e => {e.preventDefault();const id=e.dataTransfer.getData('text/plain') as CardId;if (visibleCards.includes(id) && !placementError(r,id,slot,lane)) place(id,slot,lane)}}>
                    <button className={`slot ${on ? `filled card-${on.card}` : ''}${shared ? ' shared' : ''}${activeCard ? allowed ? ' awaiting' : ' unavailable' : ''}${recommended ? ' guide-target' : ''}${buffer ? ' buffer' : ''}`}
                      disabled={activeCard ? !allowed : !on}
                      aria-label={`第 ${i + 1} 周第 ${index + 1} 格${on ? `，${actionTitle(r,on.card)}${shared ? '，共同安排' : ''}` : buffer ? '，备考缓冲' : '，空时段'}`}
                      onClick={() => {if(picked) place(picked,slot,lane);else if(on){setPicked(on.card);setReceipt('')}}}>
                      {recommended ? '推荐时段' : on ? <>{actionTitle(r,on.card)}{shared && <small className="shared-slot">共同</small>}</> : buffer ? '备考缓冲' : <><Plus size={15}/> 空时段</>}
                    </button>
                    {extraOpen && lane === 'student' && !on && !picked && <button className="buffer-toggle" onClick={() => act({type:'buffer',start:slot})}>{buffer ? '清除预留' : '留作备考'}</button>}
                  </div>
                })}
            </div>)}
          </div>
        </section>)}
        {(latest || receipt || primary || scheduled.length > 1) && <div className="plan-guide next-step">
          {latest && latestCard && <div className="plan-notice">
            <p role="status">第 {slotWeeks[latest.start]} 周已排「{actionTitle(r,latestCard)}」。</p>
            <button className="button secondary" onClick={event=>openDetail({
              title:'林露的排期回应',
              body:<Conversation context={`第 ${slotWeeks[latest.start]} 周 · ${actionTitle(r,latestCard)}`} lines={[{speaker:'林露',text:placementResponse(r,latestCard,latest.start)}]}/>
            },event.currentTarget)}>查看林露的回应</button>
          </div>}
          {primary && <p>下次先看 · {actionOutput(r,primary.card)}</p>}
          {scheduled.length>1 && <div className="button-row left" role="group" aria-label="下次见面先看哪项成果？">
            <strong>下次见面先看哪项成果？</strong>
            {scheduled.map(id=><button key={id} className="button secondary" aria-pressed={id===primary?.card} onClick={()=>act({type:'priority',card:id})}>{actionOutput(r,id)}</button>)}
          </div>}
          {receipt && <p className="plan-receipt" role="status"><Check size={15}/> {receipt}</p>}
        </div>}
        {picked ? <div className="paper card-detail">
          <div><small className="muted">{topicLabel(cards[picked].planningTopic)}</small><strong>{actionTitle(r,picked)}</strong><p>{actionSteps(r,picked)}</p></div>
          {arrangement(r,picked) && <button className="icon-btn" aria-label={`移除${cards[picked].short}`} onClick={() => {act({type:'remove',card:picked});setPicked(null)}}><Trash2 size={18}/></button>}
        </div> : <p className="muted card-hint">选中任务卡后，可用时段会亮起。点已排任务可移动或撤回。</p>}
        {extraOpen && (picked === 'check' || arrangement(r,'check')) && <div className="route-select">
          <strong>这次核对的路线</strong>
          {routeCorrection && <DecisionHint>点<strong>「{routes[routeCorrection].label}」</strong>，让申请核验与林露的专业探索方向一致。安排的周次可以照旧。</DecisionHint>}
          <div className="button-row left">{targets.map(id => <button key={id}
            ref={id===routeCorrection ? repairTarget : undefined}
            className={`button ${r.route === id ? 'primary' : 'secondary'}${id===routeCorrection?' guide-target':''}`}
            aria-pressed={r.route === id} onClick={() => {
              if (act({type:'route',id}) && id===routeCorrection) setReceipt(`申请核验已改为「${routes[id].label}」，和专业探索方向一致。`)
            }}>{routes[id].label} · {r.verified.includes(id) ? '样例已核验' : '待查'}{id===routeCorrection && <Recommended/>}</button>)}</div>
        </div>}
      </div>
    </div>
    <div className="button-row left">
      <button className="button secondary" aria-expanded={extraOpen} onClick={()=>{
        if (extraOpen && picked && cards[picked].lane!=='student') setPicked(null)
        setExtraOpen(!extraOpen)
      }}>{extraOpen?'收起其他安排':'加入规划师或共同安排'}</button>
    </div>
    {extraOpen && <TopicDirectory/>}
    </div>
    <div className="button-row split dialog-actions">
      <button className="button secondary" onClick={event=>openDetail({
        title:'课程查阅指引',
        body:<>
          <p>想了解「{routes[r.route].label}」方向的申请要求，可以回到事务所，打开左侧书架上的「规划红宝书」，选择「课程样例」。</p>
          <p>林露计划 2027 年入学。先到院校官网查该年的科目和成绩要求，记下高数和额外考试有哪些问题要进一步确认。浏览免费，核验一个新样例会用掉 1 个准备时段。</p>
          <p>如果今天暂时不查，月度计划里可以保留「申请要求核验」作为规划师待办。</p>
        </>
      },event.currentTarget)}><BookOpen size={17}/> 课程查阅指引</button>
      {(picked==='review' || hasReview || r.opened.includes('family')) && !r.bookedFamily && <button className="button secondary" onClick={()=>{
        if (canTalkToFamily(r) || act({type:'tutorial',step:'family'})) go('reception','parent')
      }}>{picked==='review' || hasReview ? '确认家庭时间' : '和林妈妈聊问卷'}</button>}
      {primary ? <button className="button primary" onClick={() => go('delivery')}><ClipboardList size={17}/> 确认与交付<ArrowRight size={17}/></button>
        : <button className="button secondary" onClick={()=>{if(act({type:'tutorial',step:'preview'})) go('delivery')}}>暂留待确认记录</button>}
    </div>
  </>
}

export function Summary({game, internal}: Pick<Screen,'game'> & {internal:boolean}) {
  const r = game.run
  const primary=primaryAction(r)
  const review=arrangement(r,'review')
  const pending=r.monthly ? planGaps(r) : []
  const placed = [...r.placement].sort((a,b) => scheduleOrder(a.start) - scheduleOrder(b.start))
  return <article className="paper plan-summary">
    <div className="summary-label"><CalendarDays size={16}/> {r.monthly?'月度沟通记录':'月度计划 · 第1–4周'}</div>
    {r.monthly && <p><strong>下次先回看的行动 · </strong>{primary?actionTitle(r,primary.card):'待与林露共同确认'}</p>}
    {r.monthly && <p><strong>依据与待确认事项 · </strong>{r.opened.length ? r.opened.map(id=>files[id].title).join('、')+'，以及本次学生沟通。' : '本次学生沟通。'}{r.parent?' 已听取家庭意见。':''}</p>}
    {r.monthly && r.ending === 'A' && <p><strong>确认状态 · </strong>{studentConfirmation(r) ? '林露已确认' : '已归档的行动记录'}{r.bookedFamily && review ? '，林妈妈已确认共同回看时间' : r.parent ? '，林妈妈意见已听取，共同安排待确认' : '，家庭意见待沟通'}。</p>}
    {r.ending && !!pending.length && <ul className="muted">{pending.map(note=><li key={note}>{note}</li>)}</ul>}
    {r.monthly && r.ending==='B' && !pending.length && <p className="muted">规划师在下次沟通时确认本月行动草案。</p>}
    {r.monthly && r.ending==='C' && <p className="muted">规划师在下次沟通时优先澄清承诺或分享范围。</p>}
    <p>{r.readTeacher ? '正式预估成绩待学校出具。' : '阶段成绩与正式预估需向学校分别核对。'}林露第 2 周留给模拟考。</p>
    {placed.length ? [...lanes, 'both' as const].map(lane => {
      const entries = placed.filter(({card}) => cards[card].lane === lane)
      if (!entries.length) return null
      return <section className="summary-lane" key={lane}><h3>{laneLabel(lane)}</h3><ol>{entries.map(({card,start}) => <li key={card}>
        <span>第 {slotWeeks[start]} 周</span>
        <div><strong>{actionTitle(r,card)}</strong><small>{topicLabel(cards[card].planningTopic)}</small><small>{cards[card].owner}{card === 'check' && ` · ${routes[r.route].label} · ${r.verified.includes(r.route) ? '已核验 2027 样例，林露的选课待核对' : '2027 入学要求待核实'}`}</small>{r.monthly && <p>{actionSteps(r,card)}</p>}</div>
      </li>)}</ol></section>
    }) : <p className="muted">学生与规划师的具体行动待确认。</p>}
    {r.monthly && !placed.some(({card})=>cards[card].lane!=='student') && <p className="muted">规划师下次与林露核对约定的行动与产出。</p>}
    {r.monthly ? courseRecords(r).filter(({scheduled})=>!scheduled).map(({id,verified}) =>
      <p className="muted compact" key={id}>{routes[id].label}方向{verified ? '已有 2027 入学样例，林露的选课与申请条件还需逐项核对。' : '的 2027 入学要求待核实。'}</p>
    ) : placed.filter(({card}) => card === 'space' || card === 'economics').map(({card}) => {
      const id = card === 'space' ? 'architecture' : 'economics'
      if (id === r.route && arrangement(r,'check')) return null
      return <p className="muted compact" key={id}>{routes[id].label}方向的课程条件待核实。</p>
    })}
    {!internal && (r.monthly ? r.sharedSummary : r.share === 'summary') && <p className="soft-note"><Leaf size={16}/> 经林露同意：她想先比较两个方向。</p>}
    {internal && !r.interview && r.expression === 2 && <Conversation context="私谈摘录 · 仅内部" lines={[{speaker:'林露',text:dialogue.private}]}/>}
    {r.monthly && <div className="callout">
      <strong>下次检查点</strong>
      <p>{review && r.bookedFamily ? `第 ${slotWeeks[review.start]} 周共同沟通` : '下次月度沟通（日期待确认）'}。{primary ? `林露带：${actionOutput(r,primary.card)}。` : '规划师与林露先确认一项可执行行动、期限和产出。'}</p>
    </div>}
  </article>
}

function DeliveryRecord({game}: Pick<Screen,'game'>) {
  const [internal, setInternal] = useState(false)
  return <>
    <nav className="tab-strip" aria-label="草案视图">
      <button className={!internal ? 'chosen' : ''} aria-pressed={!internal} onClick={() => setInternal(false)}>家庭版</button>
      <button className={internal ? 'chosen' : ''} aria-pressed={internal} onClick={() => setInternal(true)}><LockKeyhole size={15}/> 内部记录</button>
    </nav>
    <Summary game={game} internal={internal}/>
  </>
}

function ActionConversation({game,act}: Pick<Screen,'game'|'act'>) {
  const r=game.run
  const action=primaryAction(r)
  const confirmed=studentConfirmation(r)
  const lastQuestion=r.log.at(-1)
  const response=confirmed?.response || (lastQuestion?.label==='询问行动约定' ? lastQuestion.response : undefined)
  if (!action) return null
  const counteroffer=sketchCounteroffer(r) && lastQuestion?.label==='询问行动约定'
  const laterError=counteroffer && (placementError(r,'space',3,'student') || (r.buffers.some(slot=>slotWeeks[slot]===4) ? '第 4 周有备考缓冲。' : ''))
  const choices: ChatChoice[] = confirmed ? [] : counteroffer ? [
    {text:'第 3 周先数一个小方格里的路线，好吗？',send:()=>act({type:'negotiateSketch',choice:'observe'})},
    {text:'那我们移到第 4 周，保留两种解法的比较。',send:()=>act({type:'negotiateSketch',choice:'later'}),disabled:!!laterError}
  ] : [
    {text:`第 ${slotWeeks[action.start]} 周做「${actionTitle(r,action.card)}」，下次带来${actionOutput(r,action.card)}。你愿意这样安排吗？`,
      send:()=>act({type:'confirmAction'})}
  ]
  return <Conversation context="林露 · 确认月度行动" choices={choices}
    lines={response ? [{speaker:'林露',text:response}] : [{speaker:'旁白',text:'和林露确认任务、周次，以及下次要回看的成果。'}]}>
    {laterError && <p className="muted">{laterError}可返回调整日历。</p>}
  </Conversation>
}

export function DeliveryPanel({game, act, go, openDetail}: Screen) {
  const r = game.run
  const [choice, setChoice] = useState<Delivery | null>(null)
  const [fixed, setFixed] = useState<Route>('economics')
  const gaps = planGaps(r)
  const action=primaryAction(r)
  const hasReview=!!arrangement(r,'review')
  const confirmed=studentConfirmation(r)
  const ask = !!r.monthly && !!action && !confirmed
  const canConfirm=!gaps.length && !r.promise
  const repair = r.promise ? 'parent' : canConfirm ? null : !action ? 'plan' : learnerConcern(r) ? 'student' : hasReview && !r.bookedFamily ? 'parent' : ask ? null : 'plan'
  const guarded = choice === 'fixed' || choice === 'disclose'


  if (!r.planOpened) return <button className="button primary" onClick={() => go('plan')}>先打开月度计划</button>
  return <>
    <div className="delivery-scroll">
    <section className="paper plan-notice">
      <div><strong>{action ? `第 ${slotWeeks[action.start]} 周 · ${actionTitle(r,action.card)}` : '本月行动待确认'}</strong>
      <p>{action ? `下次先看 · ${actionOutput(r,action.card)}` : tutorialGoal}</p></div>
      <button className="button secondary" onClick={event=>openDetail({
        title:'完整月度记录',body:<DeliveryRecord game={game}/>
      },event.currentTarget)}>查看完整记录</button>
    </section>
    {(ask || confirmed) && <div className="button-row left"><button className={`button ${ask?'primary':'secondary'}`}
      onClick={event=>openDetail({title:'与林露的聊天',body:screen=><ActionConversation {...screen}/>},event.currentTarget)}>
      {ask ? '与林露确认行动' : '查看林露的确认'}
    </button></div>}
    {canConfirm && <p className="soft-note"><Check size={16}/> 草案已写明行动、执行周次和回看成果。{!r.parent && '林露已确认，家庭意见待沟通。'}</p>}
    {!!gaps.length && <div className="callout">
      <strong><Flag size={15}/> 草案里还有这些待办</strong><ul>{gaps.map(gap => <li key={gap}>{gap}</li>)}</ul>
    </div>}
    {!r.ending && <>
      <h3 className="section-title"><ScrollText size={17}/> 选择交付方式</h3>
      <DecisionHint>{r.promise
        ? <>先点<strong>「回到家庭沟通」</strong>，然后选「当场澄清」。林妈妈还以为数学专业已经定下。</>
        : canConfirm
          ? <>这份记录已有本月行动和检查点。选<strong>「按本次约定交付」</strong>，把林露确认过的安排记下来。</>
          : !action
            ? <>想约定本月行动，先<strong>「返回调整卡片」</strong>选一项给林露。若这次确实还谈不拢，选「记录待确认事项」。</>
            : ask && !learnerConcern(r)
              ? <>先打开聊天，和林露确认周次和成果。</>
              : repair === 'student'
              ? <>先选<strong>「回到学生沟通」</strong>，问清林露是否愿意尝试。也可以返回换成她能做的行动。</>
              : repair === 'parent'
                ? <>先点<strong>「{r.parent?'回到家庭沟通':'确认共同安排'}」</strong>，问林妈妈是否方便参加。也可以返回取消家庭复盘，把检查点放在下次月度沟通。</>
                : <>先<strong>「返回调整卡片」</strong>补齐上面的待办。若当下无法确认，可以如实记录待办。</>}</DecisionHint>
      <div className="button-row left">
        <button className={`button secondary${repair==='student'?' guide-target':''}`} onClick={()=>go('reception')}>回到学生沟通{repair==='student' && <Recommended/>}</button>
        {canTalkToFamily(r) && <button className={`button secondary${repair==='parent'?' guide-target':''}`} onClick={()=>go('reception','parent')}>{r.parent?'回到家庭沟通':'确认共同安排'}{repair==='parent' && <Recommended/>}</button>}
      </div>
      <div className="choice-stack" aria-label="交付方式">
        <button className={`${choice==='explore'?'choice-selected':''}${canConfirm?' guide-target':''}`} disabled={!canConfirm} aria-pressed={choice === 'explore'} onClick={() => setChoice('explore')}>按本次约定交付<span className="choice-aside">{canConfirm && <Recommended/>}<ArrowRight size={16}/></span></button>
        <button className={choice === 'draft' ? 'choice-selected' : ''} aria-pressed={choice === 'draft'} onClick={() => setChoice('draft')}>{r.promise ? '保留待澄清事项' : '记录待确认事项'}<ArrowRight size={16}/></button>
      </div>
      {r.parent && <details className="alternate">
        <summary>其他选择</summary>
        <div className="choice-stack">
          <button className={choice === 'fixed' ? 'choice-selected' : ''} aria-pressed={choice === 'fixed'} onClick={() => setChoice('fixed')}>替林露就此确定一个专业</button>
          {r.expression === 2 && <button className={choice === 'disclose' ? 'choice-selected' : ''} aria-pressed={choice === 'disclose'} onClick={() => setChoice('disclose')}>在妈妈面前转述私谈原话</button>}
        </div>
      </details>}
      {guarded && <div className="warning decision-warning">
        <p>{choice === 'fixed' ? '林露尚未确认要定下专业。仍要替她确定方向吗？' : '林露只允许约定范围内的信息被转述，私谈原话在范围之外。仍要转述吗？'}</p>
        {choice === 'fixed' && <div className="button-row left">{targets.map(id => <button className={`button ${fixed === id ? 'primary' : 'secondary'}`} key={id} aria-pressed={fixed === id} onClick={() => setFixed(id)}>{routes[id].label}</button>)}</div>}
        <button className="button secondary" onClick={() => setChoice(null)}>取消此选择</button>
      </div>}
    </>}
    </div>
    {r.ending ? <div className="button-row dialog-actions"><button className="button primary" onClick={() => go('mail')}>去信箱</button></div> :
      <div className="button-row split dialog-actions">
        <button className={`button secondary${repair==='plan'?' guide-target':''}`} onClick={() => go('plan',gaps.length ? 'plan-repair' : undefined)}><ArrowLeft size={17}/> 返回调整卡片{repair==='plan' && <Recommended/>}</button>
        <button className={`button ${guarded ? 'danger' : 'primary'}`} disabled={!choice || (choice==='explore' && !canConfirm)} onClick={() => {
          if (choice && act({type:'deliver',mode:choice,route:fixed})) go('feedback')
        }}>{choice === 'disclose' ? '确认转述原话' : choice === 'fixed' ? '确认替她定方向' : '交付月度记录'}<ArrowRight size={17}/></button>
      </div>
    }
  </>
}
