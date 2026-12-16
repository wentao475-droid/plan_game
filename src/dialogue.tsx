import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import './dialogue.css'

export type DialogueLine = {speaker:string; text:string}

export function CharacterAvatar({speaker}: {speaker:string}) {
  const cat=speaker==='猫咪规划师'
  const mother=speaker==='林妈妈'
  const narrator=speaker==='旁白'
  const fur=cat?'#edb077':mother?'#c79978':'#d7b08b'
  return <div className={`character-avatar avatar-${cat?'cat':mother?'mother':narrator?'narrator':'student'}`}>
    {narrator ? <MessageCircle size={36} aria-hidden="true"/> : <svg viewBox="0 0 120 130" role="img" aria-label={`${speaker}的头像`}>
      <path d="M18 130Q18 94 60 94T102 130" fill={cat?'#b3c29c':mother?'#d8a79c':'#9db6a0'}/>
      <path d="M43 99L60 114L77 99" fill="#fff1d9"/>
      {cat ? <>
        <path d="M23 45L23 10Q24 5 30 10L48 32M73 32L94 9Q100 5 99 14L99 48" fill={fur} stroke="#d59a6c" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M29 32L29 17L41 32M81 32L93 17L93 35" fill="#e8b2a1"/>
      </> : <>
        <ellipse cx="25" cy="34" rx="13" ry="26" transform="rotate(-38 25 34)" fill={fur}/>
        <ellipse cx="95" cy="34" rx="13" ry="26" transform="rotate(38 95 34)" fill={fur}/>
        <ellipse cx="24" cy="33" rx="7" ry="18" transform="rotate(-38 24 33)" fill="#f3d9ba"/>
        <ellipse cx="96" cy="33" rx="7" ry="18" transform="rotate(38 96 33)" fill="#f3d9ba"/>
      </>}
      <path d="M16 65Q13 28 60 28Q107 28 104 65Q111 101 60 105Q9 101 16 65" fill={fur}/>
      <ellipse cx="60" cy="87" rx="29" ry="17" fill="#fff0d7"/>
      <ellipse cx="29" cy="78" rx="10" ry="6" fill="#e5a493"/>
      <ellipse cx="91" cy="78" rx="10" ry="6" fill="#e5a493"/>
      {[42,78].map(x=><g key={x}><ellipse cx={x} cy="65" rx="6" ry="9" fill="#553e32"/><ellipse cx={x-2} cy="62" rx="2" ry="3" fill="#fff9ed"/><circle cx={x+2} cy="69" r="1.3" fill="#f5d5a9"/></g>)}
      <path d="M35 50Q41 46 47 49M73 49Q79 46 85 50" fill="none" stroke="#a47c58" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M55 80Q60 77 65 80L60 85Z" fill={cat?'#bd8074':'#795543'}/>
      <path d="M60 85V90Q54 96 49 90M60 90Q66 96 71 90" fill="none" stroke="#98715b" strokeWidth="2" strokeLinecap="round"/>
      {cat ? <>
        <path d="M48 33L51 42M60 31V41M72 33L69 42M14 79L35 83M15 89L35 88M85 83L106 79M85 88L105 89" stroke="#c88d58" strokeWidth="3" strokeLinecap="round"/>
      </> : <g fill="#fff0d4"><ellipse cx="43" cy="38" rx="3" ry="4"/><ellipse cx="54" cy="35" rx="3" ry="4"/><ellipse cx="66" cy="35" rx="3" ry="4"/><ellipse cx="77" cy="38" rx="3" ry="4"/></g>}
      {(cat || mother) && <g fill="none" stroke={cat?'#927044':'#a17d6c'} strokeWidth="2.5"><circle cx="41" cy="66" r="14"/><circle cx="79" cy="66" r="14"/><path d="M55 65Q60 61 65 65M17 62L27 64M93 64L103 62"/></g>}
      {mother ? <g fill="#fff1dc"><circle cx="20" cy="91" r="3"/><circle cx="100" cy="91" r="3"/>{[40,48,56,64,72,80].map((x,i)=><circle key={x} cx={x} cy={109+Math.sin(i/5*Math.PI)*7} r="3"/>)}</g> : !cat && <g fill="#d79289"><path d="M24 30Q12 13 14 34Q16 42 24 35Q37 46 37 28Q34 20 24 30"/><circle cx="24" cy="33" r="4" fill="#f4d5bc"/></g>}
    </svg>}
  </div>
}

function DialogueBox({speaker,text}: DialogueLine) {
  const outgoing = speaker === '猫咪规划师'
  return <div className={`chat-message${outgoing?' chat-outgoing':''}${speaker==='旁白'?' chat-narration':''}`}>
    {speaker!=='旁白' && <CharacterAvatar speaker={speaker}/>}
    <div className="chat-message-content">
      <div className="chat-sender"><strong>{speaker}</strong></div>
      <p className="chat-bubble">{text}</p>
    </div>
  </div>
}

let messageAudio: AudioContext | undefined

function playSendSound() {
  if (!window.AudioContext) return
  const audio = messageAudio ??= new AudioContext()
  void audio.resume().then(() => {
    const start = audio.currentTime
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    tone.type = 'sine'
    tone.frequency.setValueAtTime(620,start)
    tone.frequency.exponentialRampToValueAtTime(940,start+0.055)
    volume.gain.setValueAtTime(0.001,start)
    volume.gain.exponentialRampToValueAtTime(0.09,start+0.015)
    volume.gain.exponentialRampToValueAtTime(0.001,start+0.12)
    tone.connect(volume).connect(audio.destination)
    tone.start(start)
    tone.stop(start+0.13)
  }).catch(() => { /* Chat still works when audio playback is unavailable. */ })
}

export type ChatChoice = {text:string; send:()=>boolean; recommended?:boolean; disabled?:boolean}

export function Conversation({lines,context,choices,moreChoices,children}: {
  lines:DialogueLine[]; context:string; choices?:ChatChoice[]; moreChoices?:ChatChoice[]; children?:ReactNode
}) {
  const [draft,setDraft]=useState('')
  const [history,setHistory]=useState<DialogueLine[]>([])
  const [sentFrom,setSentFrom]=useState('')
  const [replyCount,setReplyCount]=useState<number | null>(null)
  const scroll=useRef<HTMLDivElement>(null)
  const input=useRef<HTMLTextAreaElement>(null)
  const inputId=useId()
  const draftHintId=useId()
  const scene=JSON.stringify(lines)
  const fresh=scene===sentFrom ? [] : lines
  const messages=[...history,...(replyCount===null ? fresh : fresh.slice(0,replyCount))]
  const nextReply=replyCount===null ? undefined : fresh[replyCount]
  const typingSpeaker=nextReply && nextReply.speaker!=='旁白' ? nextReply.speaker : undefined
  const replyDelay=nextReply ? Math.min(900,380+nextReply.text.length*5) : 0

  useEffect(()=>{
    if (replyCount===null) return
    if (!replyDelay) {
      setReplyCount(null)
      return
    }
    const timer=window.setTimeout(()=>setReplyCount(replyCount+1),replyDelay)
    return ()=>window.clearTimeout(timer)
  },[scene,replyCount,replyDelay])
  const options=[...(choices ?? []),...(moreChoices ?? [])]
  const selected=options.find(option=>!option.disabled && option.text===draft.trim())

  useLayoutEffect(()=>{
    const log=scroll.current
    if (log) log.scrollTop=log.scrollHeight
  },[scene,messages.length,typingSpeaker])

  function send() {
    if (replyCount!==null || !selected || !selected.send()) return
    playSendSound()
    setReplyCount(0)
    setHistory([...messages,{speaker:'猫咪规划师',text:selected.text}])
    setSentFrom(scene)
    setDraft('')
  }

  const replyOptions=(items:ChatChoice[])=>items.map(option=><button key={option.text} type="button"
    className="chat-choice" aria-pressed={option===selected} disabled={option.disabled || replyCount!==null}
    onClick={()=>{setDraft(option.text);input.current?.focus()}}>
    {option.text}{option.recommended && <small aria-hidden="true">推荐</small>}
  </button>)

  return <section className="conversation" aria-label={context}>
    <div className="chat-heading"><MessageCircle size={17} aria-hidden="true"/><strong>{context}</strong></div>
    <div className="chat-log" role="log" aria-label="聊天记录" ref={scroll} tabIndex={0}>
      {messages.map((line,index)=><DialogueBox key={index} {...line}/>)}
      {typingSpeaker && <div className="chat-message">
        <CharacterAvatar speaker={typingSpeaker}/>
        <div className="chat-message-content">
          <div className="chat-sender"><strong>{typingSpeaker}</strong><span>正在输入</span></div>
          <div className="chat-bubble chat-typing" aria-hidden="true"><i/><i/><i/></div>
        </div>
      </div>}
    </div>
    {options.length>0 && <form className="chat-composer" onSubmit={event=>{event.preventDefault();send()}}>
      <div className="chat-choices" aria-label="选择回复">
        {replyOptions(choices ?? [])}
        {!!moreChoices?.length && <details><summary>其他回复</summary>{replyOptions(moreChoices)}</details>}
      </div>
      <div className="chat-compose-row">
        <label className="sr-only" htmlFor={inputId}>回复草稿</label>
        <textarea id={inputId} ref={input} rows={2} value={draft} disabled={replyCount!==null} placeholder="点选一句回复，或输入选项中的话"
          onChange={event=>setDraft(event.target.value)} aria-describedby={draft.trim() && !selected ? draftHintId : undefined}
          onKeyDown={event=>{
            if (event.key==='Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode!==229) {
              event.preventDefault()
              send()
            }
          }}/>
        <button type="submit" className="button primary" disabled={!selected || replyCount!==null}><Send size={16}/> 发送</button>
      </div>
      {draft.trim() && !selected && <p id={draftHintId} className="chat-hint">请选择或输入一条可用回复。</p>}
    </form>}
    {children && replyCount===null && <div className="chat-actions">{children}</div>}
  </section>
}
