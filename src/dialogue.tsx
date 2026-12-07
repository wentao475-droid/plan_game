import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react'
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

export function DialogueBox({speaker,text,context,compact=false,children}: DialogueLine & {context?:string; compact?:boolean; children?:ReactNode}) {
  return <section className={`dialogue-box${compact?' dialogue-compact':''}${speaker==='旁白'?' dialogue-narration':''}`} aria-label={`${speaker}的对话`}>
    <CharacterAvatar speaker={speaker}/>
    <div className="dialogue-content"><div className="dialogue-nameplate"><strong>{speaker}</strong>{context && <small>{context}</small>}</div>
      {text && <p className="dialogue-text">{text}</p>}{children}
    </div>
  </section>
}

function SpokenLine({line,onNext,hasNext,children}: {line:DialogueLine; onNext:()=>void; hasNext:boolean; children?:ReactNode}) {
  const [shown,setShown]=useState(0)
  const timerRef=useRef<number | undefined>(undefined)
  const text=Array.from(line.text)
  const done=shown>=text.length
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
    if(preference.matches){setShown(text.length);return}
    let count=0
    setShown(0)
    const timer=window.setInterval(()=>{count+=2;setShown(Math.min(count,text.length));if(count>=text.length) window.clearInterval(timer)},35)
    timerRef.current=timer
    const reveal=()=>{if(preference.matches){window.clearInterval(timer);setShown(text.length)}}
    preference.addEventListener('change',reveal)
    return ()=>{window.clearInterval(timer);preference.removeEventListener('change',reveal)}
  },[line.text,text.length])
  return <>
    <div className="dialogue-current" data-revealed={done}>
      <DialogueBox speaker={line.speaker} text="">
        <div className="dialogue-typewriter">
          <p className="dialogue-text dialogue-measure" aria-hidden="true">{line.text}</p>
          <p className="dialogue-text" aria-hidden="true">{text.slice(0,shown).join('')}{!done && <span className="dialogue-caret"/>}</p>
          <p className="sr-only" aria-live="polite" aria-atomic="true">{line.speaker}：{line.text}</p>
        </div>
        {(!done || hasNext) && <button className="dialogue-advance" onClick={()=>{
          if(done) onNext()
          else {window.clearInterval(timerRef.current);setShown(text.length)}
        }}>{done?'继续':'显示完整台词'}<ChevronRight size={17}/></button>}
      </DialogueBox>
    </div>
    {children && <div className={done?'dialogue-actions-ready':'dialogue-actions-pending'} aria-hidden={!done}>{children}</div>}
  </>
}

export function Conversation({lines,context,children}: {lines:DialogueLine[]; context:string; children?:ReactNode}) {
  const [index,setIndex]=useState(0)
  const current=Math.min(index,lines.length-1)
  const line=lines[current]
  return <div className="conversation" aria-label={context}>
    <div className="conversation-meta"><span>{context}</span><span>{current+1} / {lines.length}</span></div>
    <SpokenLine key={`${current}-${line.speaker}-${line.text}`} line={line} hasNext={current<lines.length-1} onNext={()=>setIndex(current+1)}>
      {current===lines.length-1 && children && <div className="dialogue-options"><div className="dialogue-options-label"><CharacterAvatar speaker="猫咪规划师"/><span>猫咪规划师 · 选择下一步</span></div>{children}</div>}
    </SpokenLine>
    {current>0 && <button className="dialogue-back" onClick={()=>setIndex(current-1)}><ChevronLeft size={15}/> 上一句</button>}
  </div>
}
