import { useEffect, useRef, useState } from 'react'
import { Armchair, BookOpen, CalendarDays, FolderOpen, Laptop, Mailbox } from 'lucide-react'
import * as THREE from 'three'
import { createOfficeWorld } from './office-world'
import type { SceneTarget } from './office-world'
import type { Furniture } from './content'
import { modules } from './modules'

type SceneProps = {
  running:boolean
  motion:boolean
  blocked:boolean
  appointmentClosed:boolean
  onDepartureComplete:()=>void
  hasMail:boolean
  finalLetterAvailable:boolean
  furniture:Furniture[]
  phase:number
  entrance:SceneTarget | null
  entranceLabel:string
  handbookAvailable:boolean
  planAvailable:boolean
  casesAvailable:boolean
  onEnter:(target:SceneTarget)=>void
}

const targetIcons = {reception:Armchair,desk:Laptop,mail:Mailbox,handbook:BookOpen,plan:CalendarDays,cases:FolderOpen}

export function OfficeScene(props:SceneProps) {
  const host=useRef<HTMLDivElement>(null)
  const labels=useRef<Partial<Record<SceneTarget,HTMLButtonElement>>>({})
  const state=useRef(props)
  state.current=props
  const controls=useRef<{enter:(target:SceneTarget)=>void; wake:()=>void; reset:()=>void} | null>(null)
  const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading')
  const previousBlocked=useRef(props.blocked)

  useEffect(()=>{
    const container=host.current
    if(!container) return
    let renderer:THREE.WebGLRenderer
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
    } catch {
      setStatus('fallback')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5))
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=THREE.PCFSoftShadowMap
    renderer.toneMapping=THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.05
    renderer.outputColorSpace=THREE.SRGBColorSpace
    renderer.domElement.setAttribute('aria-hidden','true')
    container.appendChild(renderer.domElement)
    const world=createOfficeWorld()
    const camera=new THREE.OrthographicCamera(-8,8,6,-6,0.1,100)
    const overviewPosition=new THREE.Vector3(10,9.5,14)
    const overviewTarget=new THREE.Vector3(0,1.5,0)
    const viewTarget=overviewTarget.clone()
    camera.position.copy(overviewPosition)
    camera.lookAt(viewTarget)
    const pointer=new THREE.Vector2(0,0)
    const raycaster=new THREE.Raycaster()
    const projection=new THREE.Vector3()
    let frame=0
    let previousTime=0
    let elapsed=0
    let departure=state.current.appointmentClosed ? 1 : 0
    let departureReported=false
    let selected:SceneTarget | null=null
    let hovered:SceneTarget | null=null
    let transitionStart=0
    let transition=false
    let pendingEntry:SceneTarget | null=null
    let disposed=false
    let contextLost=false
    let firstFrame=true

    const updateLabels=()=>{
      const {width,height}=container.getBoundingClientRect()
      for(const [target,point] of Object.entries(world.anchors)){
        const label=labels.current[target as SceneTarget]
        if(!label) continue
        projection.copy(point).project(camera)
        label.style.setProperty('--object-x',`${(projection.x*0.5+0.5)*width}px`)
        label.style.top=`${(-projection.y*0.5+0.5)*height}px`
      }
    }

    const isAvailable=(target: SceneTarget) => target===state.current.entrance ||
      (target==='handbook' && state.current.handbookAvailable) || (target==='plan' && state.current.planAvailable) ||
      (target==='cases' && state.current.casesAvailable) || (target==='mail' && state.current.finalLetterAvailable)
    const render=(now:number)=>{
      frame=0
      if(disposed || contextLost) return
      const delta=previousTime ? Math.min((now-previousTime)/1000,0.1) : 0
      previousTime=now
      if(state.current.running) elapsed+=delta
      if (!state.current.appointmentClosed) {
        departure=0
        departureReported=false
      }
      else if (!state.current.motion) departure=1
      else if (state.current.running) departure=Math.min(1,departure+delta/2.1)
      const focus=selected ? world.focuses[selected] : overviewTarget
      const destinationPosition=overviewPosition.clone().add(focus.clone().sub(overviewTarget).multiplyScalar(0.55))
      if(state.current.motion && !state.current.blocked && !selected){
        destinationPosition.x+=pointer.x*0.6
        destinationPosition.y+=pointer.y*0.25
      }
      const blend=state.current.motion ? 1-Math.exp(-delta*7) : 1
      viewTarget.lerp(focus,blend)
      camera.position.lerp(destinationPosition,blend)
      camera.zoom=THREE.MathUtils.lerp(camera.zoom,selected?1.28:1,blend)
      camera.lookAt(viewTarget)
      camera.updateProjectionMatrix()
      world.update(elapsed,pointer.x,state.current.hasMail,state.current.furniture,state.current.phase,departure,state.current.finalLetterAvailable)
      container.dataset.student=departure===1?'away':departure>0?'leaving':'seated'
      renderer.render(world.scene,camera)
      updateLabels()
      if (departure===1 && !departureReported) {
        departureReported=true
        state.current.onDepartureComplete()
      }
      if(firstFrame){
        firstFrame=false
        setStatus('ready')
      }
      if(transition && now-transitionStart>430){
        transition=false
        const target=pendingEntry
        pendingEntry=null
        if(target && isAvailable(target)) state.current.onEnter(target)
      }
      if(state.current.running || transition) frame=requestAnimationFrame(render)
    }
    const wake=()=>{
      if(!frame && !disposed && !contextLost) frame=requestAnimationFrame(render)
    }
    const reset=()=>{
      selected=null
      container.dataset.camera='overview'
      pendingEntry=null
      transition=state.current.motion
      transitionStart=performance.now()
      wake()
    }
    const enter=(target:SceneTarget)=>{
      if(state.current.blocked || pendingEntry || !isAvailable(target)) return
      selected=target
      container.dataset.camera=target
      if(!state.current.motion){
        state.current.onEnter(target)
      }else{
        pendingEntry=target
        transition=true
        transitionStart=performance.now()
      }
      wake()
    }

    const resize=()=>{
      const {width,height}=container.getBoundingClientRect()
      if(!width || !height) return
      renderer.setSize(width,height,false)
      const aspect=width/height
      const halfHeight=Math.max(5.7,(aspect<1?7:7.8)/aspect)
      camera.left=-halfHeight*aspect
      camera.right=halfHeight*aspect
      camera.top=halfHeight
      camera.bottom=-halfHeight
      camera.updateProjectionMatrix()
      wake()
    }
    const hit=(event:PointerEvent)=>{
      const bounds=container.getBoundingClientRect()
      pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1)
      raycaster.setFromCamera(pointer,camera)
      const intersections=raycaster.intersectObjects(world.clickable,true)
      for(const intersection of intersections){
        let object:THREE.Object3D | null=intersection.object
        let target:SceneTarget | null=null
        let visible=true
        while(object){
          if(!object.visible) visible=false
          if(object.userData.target) target=object.userData.target
          object=object.parent
        }
        if(visible && target) return isAvailable(target) ? target : null
      }
      return null
    }
    const move=(event:PointerEvent)=>{
      if(state.current.blocked) return
      hovered=hit(event)
      container.style.cursor=hovered?'pointer':'default'
      for(const [target,label] of Object.entries(labels.current)){
        label?.classList.toggle('object-hover',target===hovered)
      }
      if(state.current.motion) wake()
    }
    const leave=()=>{
      pointer.set(0,0)
      hovered=null
      container.style.cursor='default'
      Object.values(labels.current).forEach(label=>label?.classList.remove('object-hover'))
      wake()
    }
    const click=(event:PointerEvent)=>{
      const target=hit(event)
      if(target) enter(target)
    }
    const lost=(event:Event)=>{
      event.preventDefault()
      contextLost=true
      cancelAnimationFrame(frame)
      frame=0
      setStatus('fallback')
    }

    controls.current={enter,wake,reset}
    const observer=new ResizeObserver(resize)
    observer.observe(container)
    container.addEventListener('pointermove',move)
    container.addEventListener('pointerleave',leave)
    container.addEventListener('pointerup',click)
    renderer.domElement.addEventListener('webglcontextlost',lost)
    resize()
    return ()=>{
      disposed=true
      cancelAnimationFrame(frame)
      observer.disconnect()
      container.removeEventListener('pointermove',move)
      container.removeEventListener('pointerleave',leave)
      container.removeEventListener('pointerup',click)
      renderer.domElement.removeEventListener('webglcontextlost',lost)
      world.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      controls.current=null
    }
  }, [])

  useEffect(()=>{
    if (status==='fallback' && props.appointmentClosed) props.onDepartureComplete()
  },[status,props.appointmentClosed,props.onDepartureComplete])

  useEffect(()=>{
    if(previousBlocked.current && !props.blocked) controls.current?.reset()
    previousBlocked.current=props.blocked
    controls.current?.wake()
  },[props.blocked,props.running,props.motion,props.appointmentClosed,props.hasMail,props.finalLetterAvailable,props.furniture,props.phase,props.entrance,props.handbookAvailable,props.planAvailable,props.casesAvailable])

  const entrances = new Map<SceneTarget,string>()
  if (props.entrance) entrances.set(props.entrance,props.entranceLabel)
  if (props.finalLetterAvailable && !entrances.has('mail')) entrances.set('mail','重读林露的来信')
  if (props.handbookAvailable) entrances.set('handbook',modules.handbook.title)
  if (props.casesAvailable) entrances.set('cases',modules.cases.title)
  if (props.planAvailable) entrances.set('plan',modules.plan.title)

  return <div className={`office-three scene-${status}`} data-scene={status}>
    <div className="three-canvas" ref={host}/>
    {status==='fallback' && !props.appointmentClosed && <img className="room-fallback" src="/art/office.jpg" alt="森林事务所"/>}
    {status==='fallback' && props.appointmentClosed && <div className="room-closed-fallback" aria-hidden="true"/>}
    {status==='loading' && <div className="scene-loading"><span className="loading-paw"/>正在打开事务所…</div>}
    <nav className="object-labels" aria-label="事务所里的物品">
      {[...entrances].map(([target,label])=>{
        const Icon=targetIcons[target]
        return <button key={target} ref={node=>{if(node) labels.current[target]=node;else delete labels.current[target]}}
          aria-label={label} className={`hotspot object-${target}${target===props.entrance?' hotspot-next':''}${target==='mail'&&props.hasMail?' has-mail':''}`}
          onClick={()=>status==='ready'?controls.current?.enter(target):props.onEnter(target)}>
          <Icon size={19}/><strong>{label}</strong>
          {target==='mail' && props.hasMail && <span className="new-dot" aria-label="有新信"/>}
        </button>
      })}
    </nav>
  </div>
}
