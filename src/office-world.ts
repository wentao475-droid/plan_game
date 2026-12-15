import * as THREE from 'three'
import { createCharacter } from './office-characters'
import { createModels, paintTexture, palette, printCard } from './office-models'
import type { Position } from './office-models'
import type { Furniture } from './content'
import { dayPeriods } from './daylight'

export type SceneTarget = 'reception' | 'desk' | 'mail' | 'handbook' | 'plan' | 'cases'

export function createOfficeWorld() {
  const scene = new THREE.Scene()
  const backdrop=new THREE.Color(dayPeriods[0].background)
  scene.background=backdrop
  const models=createModels()
  const {box,sphere,cylinder,line}=models
  const room=new THREE.Group()
  scene.add(room)

  const key=new THREE.DirectionalLight('#fff1df',2.6)
  key.position.set(-3,9,5)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:0.1,far:30})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias=0.025
  key.shadow.bias=-0.0002
  key.shadow.radius=4
  const ambient=new THREE.HemisphereLight('#fff6ea','#c1a99b',2.7)
  scene.add(key,ambient)
  const fill=new THREE.DirectionalLight('#e4eee5',1)
  fill.position.set(6,5,-4)
  scene.add(fill)

  const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#f3e3d2',roughness:1}))
  ground.rotation.x=-Math.PI/2
  ground.position.y=-0.52
  ground.receiveShadow=true
  scene.add(ground)
  box(room,palette.wood,[0,-0.16,0],[12.6,0.58,9.4],0.28)
  const planks=['#e8c8a4','#eacdad','#e3c09d','#e7c5a3']
  for(let i=0;i<16;i++){
    box(room,planks[i%planks.length],[-5.9+i*0.785,0.16,0],[0.768,0.12,9.12],0.018)
    for(const z of [-2.6,0.4,3.2]){
      const grain=box(room,'#d2ac85',[-5.9+i*0.785,0.224,z],[0.012,0.005,1.2+(i%3)*0.3],0.001)
      grain.rotation.y=0.05
    }
  }

  box(room,'#f1dfc8',[0,2.48,-4.52],[12.4,4.55,0.22],0.1)
  box(room,'#edd4bf',[-6.12,2.48,0],[0.22,4.55,9.1],0.1)
  box(room,palette.darkGreen,[0,0.86,-4.34],[12.2,1.25,0.14])
  box(room,palette.sage,[-5.96,0.86,0],[0.14,1.25,9])
  box(room,palette.lightWood,[0,1.53,-4.23],[12.1,0.09,0.13],0.02)
  box(room,palette.lightWood,[-5.83,1.53,0],[0.13,0.09,9],0.02)
  for(let i=0;i<21;i++) box(room,'#91aa90',[-5.9+i*0.59,0.86,-4.23],[0.025,1.1,0.03],0.006)
  for(let i=0;i<15;i++) box(room,'#bdccab',[-5.83,0.86,-4.2+i*0.59],[0.03,1.1,0.025],0.006)
  box(room,palette.cream,[0,4.79,-4.43],[12.5,0.18,0.3])
  box(room,palette.cream,[-6.03,4.79,0],[0.3,0.18,9.35])

  const arch=(width:number,height:number)=>{
    const shape=new THREE.Shape()
    shape.moveTo(-width/2,0)
    shape.lineTo(width/2,0)
    shape.lineTo(width/2,height-width/2)
    shape.absarc(0,height-width/2,width/2,0,Math.PI,false)
    shape.closePath()
    return shape
  }
  models.mesh(room,new THREE.ExtrudeGeometry(arch(4.1,3.4),{depth:0.08,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:2,steps:1}),palette.lightWood,[-0.8,1.34,-4.22])
  const skies=dayPeriods.map((period,phase)=>paintTexture(512,512,context=>{
    const gradient=context.createLinearGradient(0,0,0,512)
    gradient.addColorStop(0,period.sky[0])
    gradient.addColorStop(1,period.sky[1])
    context.fillStyle=gradient
    context.fillRect(0,0,512,512)
    context.fillStyle=phase===1?'#ffe6ad':'#fff5d3'
    context.beginPath()
    context.arc(342,phase===1?182:90,phase===2?31:53,0,Math.PI*2)
    context.fill()
    if(phase===2){
      context.fillStyle=gradient
      context.beginPath()
      context.arc(355,83,29,0,Math.PI*2)
      context.fill()
      context.fillStyle='#fff0d5'
      for(const [x,y] of [[160,44],[225,78],[280,28],[390,145],[110,100],[420,48]]){
        context.beginPath()
        context.moveTo(x,y-4)
        context.lineTo(x+2,y-1)
        context.lineTo(x+5,y)
        context.lineTo(x+2,y+2)
        context.lineTo(x,y+5)
        context.lineTo(x-2,y+2)
        context.lineTo(x-5,y)
        context.lineTo(x-2,y-1)
        context.closePath()
        context.fill()
      }
    }
    context.fillStyle=phase===2?'#69728d':phase===1?'#f6d5b9':'#fff9ed'
    for(const [x,y] of [[100,100],[215,155]]){
      context.beginPath()
      context.ellipse(x,y,40,15,0,0,Math.PI*2)
      context.ellipse(x-15,y-8,17,18,0,0,Math.PI*2)
      context.ellipse(x+10,y-13,23,24,0,0,Math.PI*2)
      context.fill()
    }
    for(let layer=0;layer<3;layer++){
      context.fillStyle=period.forest[layer]
      for(let i=0;i<9;i++){
        const x=i*75-40+layer*18
        const y=230+layer*80+(i%3)*18
        context.beginPath()
        context.ellipse(x,y,76,94,0,0,Math.PI*2)
        context.fill()
      }
    }
  }))
  const paneGeometry=new THREE.ShapeGeometry(arch(3.76,3.1))
  const positions=paneGeometry.getAttribute('position')
  const uv=paneGeometry.getAttribute('uv')
  for(let i=0;i<positions.count;i++) uv.setXY(i,(positions.getX(i)+1.88)/3.76,positions.getY(i)/3.1)
  const windowPane=new THREE.Mesh(paneGeometry,new THREE.MeshBasicMaterial({map:skies[0]}))
  windowPane.position.set(-0.8,1.45,-4.09)
  room.add(windowPane)
  box(room,palette.lightWood,[-0.8,2.9,-4.02],[0.075,2.92,0.12],0.018)
  for(const y of [2.15,3.16]) box(room,palette.lightWood,[-0.8,y,-4.02],[3.68,0.075,0.12],0.018)
  box(room,palette.cream,[-0.8,1.35,-3.98],[4.65,0.15,0.55])
  for(let i=0;i<11;i++) sphere(room,i%2?'#f6d2bc':'#f8ddc6',[-2.8+i*0.4,4.41,-3.98],[0.25,0.24,0.1])
  for(const x of [-3.05,1.45]){
    for(let fold=0;fold<4;fold++) {
      const fabric=box(room,fold%2?'#f8ddc6':'#f6d2bc',[x+fold*0.1,3,-3.89],[0.16,2.9,0.17],0.075)
      fabric.rotation.z=(x<0?-1:1)*(fold+1)*0.013
    }
    box(room,palette.cream,[x+0.14,2.15,-3.75],[0.5,0.14,0.15],0.06)
  }

  const rugTexture=paintTexture(512,512,context=>{
    context.fillStyle='#e4b7a3'
    context.fillRect(0,0,512,512)
    for(const [radius,color] of [[242,'#edc6af'],[224,'#dca88b'],[219,'#edc6af']] as const){
      context.fillStyle=color
      context.beginPath()
      context.arc(256,256,radius,0,Math.PI*2)
      context.fill()
    }
    for(let i=0;i<9;i++){
      const angle=i*Math.PI*2/9
      const x=256+Math.cos(angle)*167
      const y=256+Math.sin(angle)*167
      context.fillStyle='#fff9e8'
      for(let petal=0;petal<5;petal++){
        const turn=petal*Math.PI*2/5
        context.beginPath()
        context.ellipse(x+Math.cos(turn)*11,y+Math.sin(turn)*11,7,10,turn,0,Math.PI*2)
        context.fill()
      }
      context.fillStyle='#dfb97c'
      context.beginPath()
      context.arc(x,y,6,0,Math.PI*2)
      context.fill()
    }
  })
  const rugBase=cylinder(room,'#dfb39e',[-0.1,0.25,1.25],1,1,0.055)
  rugBase.scale.set(4.45,1,2.8)
  const rug=new THREE.Mesh(new THREE.CircleGeometry(1,80),new THREE.MeshStandardMaterial({map:rugTexture,roughness:1}))
  rug.rotation.x=-Math.PI/2
  rug.scale.set(4.45,2.8,1)
  rug.position.set(-0.1,0.28,1.25)
  rug.receiveShadow=true
  room.add(rug)

  const chair=(position:Position,color:string)=>{
    const group=new THREE.Group()
    group.position.set(...position)
    room.add(group)
    box(group,palette.darkWood,[0,0.45,0],[1.35,0.15,1.3])
    for(const x of [-0.5,0.5]) for(const z of [-0.42,0.42]) cylinder(group,palette.darkWood,[x,0.38,z],0.07,0.065,0.4)
    box(group,color,[0,0.69,0.05],[1.48,0.4,1.32],0.19)
    box(group,color,[0,1.23,-0.48],[1.6,1.28,0.55],0.26)
    for(const x of [-0.74,0.74]){
      box(group,color,[x,0.97,0.04],[0.4,0.72,1.35],0.19)
      line(group,'#f4d9c4',[[x,1.34,-0.35],[x,1.34,0],[x,1.34,0.43]],0.012)
    }
    for(const x of [-0.36,0.36]) sphere(group,'#efc1aa',[x,1.47,-0.185],[0.045,0.045,0.025])
    return group
  }
  const reception=chair([-3.1,0,0.8],palette.rust)
  reception.userData.target='reception'
  chair([0.9,0,-1.3],palette.sage)
  const deer=createCharacter(models,'deer',[-3.1,0.82,0.88])
  deer.root.rotation.y=0.35
  deer.root.userData.target='reception'
  room.add(deer.root)
  const cat=createCharacter(models,'cat',[0.9,1.1,-1.15])
  cat.root.rotation.y=0.16
  room.add(cat.root)

  const desk=new THREE.Group()
  desk.position.set(0.9,0,0.35)
  room.add(desk)
  box(desk,palette.wood,[0,1.72,0],[3.65,0.25,1.65],0.12)
  box(desk,palette.lightWood,[0,1.86,0],[3.88,0.14,1.88],0.065)
  for(const x of [-1.43,1.43]) for(const z of [-0.56,0.56]) cylinder(desk,palette.wood,[x,0.98,z],0.14,0.1,1.5)
  box(desk,'#c89773',[0,1.1,0.6],[3.1,1.0,0.16])
  box(desk,palette.wood,[0,1.1,0.7],[2.84,0.78,0.13])
  box(desk,palette.lightWood,[0,1.1,0.78],[2.58,0.54,0.035],0.016)
  for(const x of [-0.72,0.72]) sphere(desk,'#e7be86',[x,1.12,0.82],[0.075,0.06,0.04])
  const runner=box(desk,'#e3b4a0',[0.75,1.942,0],[0.68,0.025,1.9],0.01)
  runner.receiveShadow=true
  for(const x of [0.5,0.8,1]) box(desk,'#fae5d3',[x,1.957,0.1],[0.015,0.008,1.52],0.003)
  const laptop=new THREE.Group()
  laptop.position.set(-0.63,1.93,0.16)
  laptop.rotation.y=-1.28
  laptop.userData.target='desk'
  desk.add(laptop)
  box(laptop,'#a8baae',[0,0.035,0],[1.22,0.07,0.88],0.035)
  for (const z of [-0.035,0.075,0.185]) for (const x of [-0.4,-0.24,-0.08,0.08,0.24,0.4]) {
    box(laptop,'#748d82',[x,0.074,z],[0.123,0.016,0.078],0.008)
  }
  box(laptop,'#c5d2c7',[0,0.073,-0.275],[0.32,0.009,0.16],0.004)
  const laptopLid=new THREE.Group()
  laptopLid.position.set(0,0.07,0.405)
  laptopLid.rotation.x=0.19
  laptop.add(laptopLid)
  box(laptopLid,'#8a9e92',[0,0.382,0],[1.22,0.76,0.075],0.04)
  const screenTexture=paintTexture(384,224,context=>{
    context.fillStyle='#f7f5e8'
    context.fillRect(0,0,384,224)
    context.fillStyle='#53766a'
    context.fillRect(0,0,384,51)
    context.fillStyle='#fff8e7'
    context.font='bold 25px "PingFang SC",sans-serif'
    context.fillText('规划信息表',21,35)
    for (const y of [71,113,155]) {
      context.fillStyle='#e1ece2'
      context.fillRect(21,y,342,29)
      context.fillStyle='#9db7a8'
      context.fillRect(31,y+10,71,9)
      context.fillStyle='#bbcabd'
      context.fillRect(124,y+10,190,9)
    }
  })
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(1.086,0.64),new THREE.MeshBasicMaterial({map:screenTexture}))
  screen.position.set(0,0.389,-0.039)
  screen.rotation.y=Math.PI
  laptopLid.add(screen)

  const books=(parent:THREE.Object3D,position:Position)=>{
    for(let i=0;i<3;i++) {
      box(parent,[palette.darkGreen,palette.cream,palette.rust][i],[position[0]+(i%2)*0.04,position[1]+i*0.13,position[2]],[0.65,0.1,0.46],0.025)
      box(parent,'#efe3bc',[position[0],position[1]+i*0.13,position[2]+0.23],[0.53,0.06,0.015],0.004)
    }
  }
  books(desk,[-1.38,1.97,-0.44])
  cylinder(desk,palette.blue,[1.25,2.02,0.1],0.16,0.13,0.23)
  cylinder(desk,'#654531',[1.25,2.142,0.1],0.13,0.13,0.005)
  const handle=models.ring(desk,palette.blue,[1.43,2.03,0.1],0.085,0.025)
  handle.rotation.y=Math.PI/2
  const steam=new THREE.Group()
  steam.position.set(1.25,2.2,0.1)
  desk.add(steam)
  for(let i=0;i<3;i++) {
    const puff=sphere(steam,'#fff4d8',[0,i*0.15,0],[0.04+i*0.02,0.08,0.035])
    puff.material=new THREE.MeshStandardMaterial({color:'#fff4d8',transparent:true,opacity:0.2,depthWrite:false})
  }

  const mailbox=new THREE.Group()
  mailbox.position.set(4.2,0.3,0.8)
  mailbox.userData.target='mail'
  room.add(mailbox)
  box(mailbox,palette.darkWood,[0,0.32,0],[0.96,0.14,1.06])
  box(mailbox,palette.sage,[0,0.86,0],[1.04,1.07,0.9],0.16)
  for(const y of [0.64,1.05]){
    box(mailbox,'#c3d0ac',[0,y,0.48],[0.87,0.33,0.04],0.03)
    sphere(mailbox,'#ddae78',[0,y,0.52],[0.055,0.045,0.03])
  }
  box(mailbox,palette.darkGreen,[0,1.56,0],[1.25,0.36,1.12],0.16)
  box(mailbox,'#657b60',[0,1.58,0.58],[0.85,0.1,0.02],0.01)
  const lid=new THREE.Group()
  lid.position.set(0,1.72,-0.45)
  mailbox.add(lid)
  box(lid,palette.darkGreen,[0,0,0.45],[1.32,0.16,1.14],0.075)
  const letter=box(mailbox,palette.cream,[0.05,1.6,0.63],[0.6,0.24,0.035],0.01)
  letter.rotation.z=-0.08
  const finalLetter=new THREE.Group()
  mailbox.add(finalLetter)
  printCard(models,finalLetter,[0.05,1.62,0.66],0.8,0.36,'林露来信')
  printCard(models,mailbox,[0,1.3,0.53],0.75,0.25,'来 信')
  const flag=new THREE.Group()
  flag.position.set(0.68,1.5,0.15)
  mailbox.add(flag)
  box(flag,'#795a3c',[0,0.19,0],[0.04,0.58,0.04],0.01)
  box(flag,palette.rust,[0.16,0.45,0],[0.36,0.24,0.04],0.01)

  const flower=(parent:THREE.Object3D,position:Position,size:number)=>{
    for(let i=0;i<5;i++){
      const angle=i*Math.PI*2/5
      const petal=sphere(parent,palette.cream,[position[0]+Math.cos(angle)*size*0.65,position[1]+Math.sin(angle)*size*0.65,position[2]],[size*0.52,size*0.32,size*0.2])
      petal.rotation.z=angle
    }
    sphere(parent,'#e6bd73',[position[0],position[1],position[2]+size*0.18],[size*0.3,size*0.3,size*0.15])
  }
  const plant=(position:Position,scale:number)=>{
    const group=new THREE.Group()
    group.position.set(...position)
    group.scale.setScalar(scale)
    room.add(group)
    cylinder(group,'#dfb198',[0,0.31,0],0.36,0.26,0.58)
    const rim=models.ring(group,'#ecc6ab',[0,0.57,0],0.34,0.055)
    rim.rotation.x=Math.PI/2
    cylinder(group,'#a18767',[0,0.6,0],0.31,0.31,0.02)
    flower(group,[0,0.32,0.337],0.11)
    const branches=new THREE.Group()
    group.add(branches)
    for(let i=0;i<9;i++){
      const angle=i*2.4
      const x=Math.sin(angle)*(0.25+(i%3)*0.12)
      const z=Math.cos(angle)*(0.25+(i%3)*0.12)
      const height=0.9+(i%3)*0.26
      line(branches,'#637546',[[0,0.59,0],[x*0.6,height*0.8,z*0.6],[x,height,z]],0.018)
      const leaf=sphere(branches,i%2?'#b1c59c':'#8faa83',[x,height,z],[0.26,0.27,0.11])
      leaf.rotation.set(0,angle,-x*1.8)
    }
    return branches
  }
  const plants=[plant([-4.8,0.26,2.9],1.3),plant([3.9,0.26,-2.8],1.8)]

  const vase=new THREE.Group()
  vase.position.set(-2.36,1.45,-3.82)
  room.add(vase)
  sphere(vase,palette.blue,[0,0.2,0],[0.16,0.2,0.14])
  cylinder(vase,palette.blue,[0,0.36,0],0.08,0.1,0.13)
  for(const x of [-0.19,0.02,0.19]){
    line(vase,palette.darkGreen,[[0,0.39,0],[x,0.62,0],[x,0.82-Math.abs(x),0]],0.014)
    flower(vase,[x,0.82-Math.abs(x),0.015],0.12)
  }

  const shelf=new THREE.Group()
  shelf.position.set(-4.83,0.24,-3.35)
  shelf.userData.target='handbook'
  room.add(shelf)
  box(shelf,palette.wood,[0,1.42,-0.1],[1.6,2.85,0.38])
  for(const y of [0.1,1.04,1.96,2.9]) box(shelf,palette.lightWood,[0,y,0.15],[1.88,0.16,0.86])
  for(const x of [-0.84,0.84]) box(shelf,palette.wood,[x,1.5,0.15],[0.16,3.03,0.8])
  sphere(shelf,palette.lightWood,[0,2.95,0.04],[0.87,0.26,0.34])
  for(let row=0;row<3;row++) for(let i=0;i<6;i++){
    const redBook=row===1 && i===3
    const color=redBook?'#a34943':[palette.sage,palette.rust,palette.blue,palette.cream][(i+row)%4]
    const book=box(shelf,color,[-0.61+i*0.23,0.46+row*0.94,redBook?0.26:0.15],[redBook?0.23:0.16,0.63+(i%2)*0.1,0.49],0.015)
    if(redBook) for(const y of [-0.22,0.22]) box(book,'#edd196',[0,y,0.25],[0.15,0.035,0.01],0.004)
    if(i===5) book.rotation.z=-0.16
  }

  const offerWall = new THREE.Group()
  offerWall.position.set(-5.97,2.87,-0.16)
  offerWall.rotation.y=Math.PI/2
  offerWall.userData.target='cases'
  room.add(offerWall)
  box(offerWall,'#c6926e',[0,0,0],[6.05,2.66,0.13],0.1)
  const offerArt=paintTexture(960,420,context=>{
    const colors=['#d4937c','#8ea687','#e0b96f','#8ca8b5']
    const oval=(x:number,y:number,rx:number,ry:number,color:string,angle=0)=>{
      context.beginPath()
      context.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
      context.fillStyle=color
      context.fill()
    }
    context.fillStyle='#f1d8b5'
    context.fillRect(0,0,960,420)
    context.textAlign='center'
    context.font='bold 37px "PingFang SC",sans-serif'
    context.fillStyle='#715141'
    context.fillText('录取纪念墙',480,54)
    for(let i=0;i<12;i++){
      const color=colors[i%colors.length]
      context.save()
      context.translate(112+i%6*147,145+Math.floor(i/6)*151+(i%3-1)*9)
      context.rotate((i%3-1)*0.085)
      context.fillStyle='#a36b4d44'
      context.beginPath()
      context.roundRect(-55,-60,122,135,12)
      context.fill()
      context.fillStyle=color
      context.beginPath()
      context.roundRect(-61,-66,122,135,12)
      context.fill()
      context.fillStyle='#fff3d9'
      context.beginPath()
      context.roundRect(-55,-60,110,123,8)
      context.fill()
      oval(0,-24,31,30,'#eedbbf')
      for(const side of [-1,1]) oval(side*13,-39,8,i%3===0?17:9,color,side*0.36)
      oval(0,-20,20,16,color)
      for(const side of [-1,1]) oval(side*7,-21,2,2.5,'#514039')
      oval(0,-15,3,2,'#514039')
      context.font='bold 17px "PingFang SC",sans-serif'
      context.fillStyle='#705540'
      context.fillText(['录取喜报','新校来信','心仪录取'][i%3],0,20)
      context.fillRect(-26,32,48,3)
      oval(32,40,13,13,color)
      context.font='16px sans-serif'
      context.fillStyle='#fff3d9'
      context.fillText('★',32,46)
      context.restore()
    }
  })
  const offers=new THREE.Mesh(new THREE.PlaneGeometry(5.89,2.51),new THREE.MeshStandardMaterial({map:offerArt,roughness:0.92}))
  offers.position.z=0.069
  offerWall.add(offers)

  const board=new THREE.Group()
  board.position.set(4.1,3.15,-4.22)
  board.userData.target='plan'
  room.add(board)
  box(board,palette.lightWood,[0,0,0],[1.9,1.35,0.11],0.07)
  box(board,'#d8bca0',[0,0,0.065],[1.7,1.15,0.025],0.01)
  for(let i=0;i<3;i++){
    const note=box(board,i%2?'#f1d294':'#f5e9c4',[-0.54+i*0.54,0.08,0.1],[0.43,0.66,0.02],0.01)
    note.rotation.z=(i-1)*0.08
    sphere(board,palette.rust,[-0.54+i*0.54,0.34,0.13],[0.035,0.035,0.02])
  }
  flower(board,[0.55,-0.05,0.13],0.16)

  const clock=new THREE.Group()
  clock.position.set(2.9,4.05,-4.15)
  room.add(clock)
  sphere(clock,palette.wood,[0,0,0],[0.49,0.49,0.08])
  sphere(clock,palette.cream,[0,0,0.07],[0.42,0.42,0.025])
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6
    sphere(clock,'#cbb08e',[Math.sin(angle)*0.34,Math.cos(angle)*0.34,0.1],[0.018,0.018,0.012])
  }
  const hourHand=line(clock,palette.darkGreen,[[0,0,0.115],[0,0.2,0.115]],0.021)
  line(clock,palette.darkGreen,[[0,0,0.12],[0,0.3,0.12]],0.013)
  sphere(clock,palette.rust,[0,0,0.13],[0.04,0.04,0.02])

  const sign=new THREE.Group()
  sign.position.set(-4.7,3.95,-4.2)
  room.add(sign)
  box(sign,palette.darkGreen,[0,0,0],[2,0.48,0.12])
  printCard(models,sign,[0,0,0.08],1.85,0.36,'小小升学事务所','#dfe5c8')

  const pendant=new THREE.Group()
  pendant.position.set(-0.7,4.65,-0.35)
  room.add(pendant)
  line(pendant,palette.darkWood,[[0,0.4,0],[0,-0.3,0]],0.018)
  const shade=models.mesh(pendant,new THREE.LatheGeometry([
    new THREE.Vector2(0.04,0.04),new THREE.Vector2(0.13,0.03),new THREE.Vector2(0.26,-0.08),
    new THREE.Vector2(0.53,-0.35),new THREE.Vector2(0.56,-0.44),new THREE.Vector2(0.52,-0.47)
  ],48),'#e7ba87',[0,-0.3,0])
  shade.material.side=THREE.DoubleSide
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8
    sphere(pendant,'#f4d4a7',[Math.cos(angle)*0.52,-0.74,Math.sin(angle)*0.52],[0.11,0.065,0.11])
  }
  const bulb=sphere(pendant,'#ffedaf',[0,-0.65,0],[0.22,0.06,0.22])
  bulb.material=new THREE.MeshStandardMaterial({color:'#ffe6a2',emissive:'#ffc972',emissiveIntensity:0.6})
  const lamplight=new THREE.PointLight('#ffd88c',5,6,2)
  lamplight.position.set(-0.7,3.8,-0.35)
  room.add(lamplight)

  const deskLamp=new THREE.Group()
  deskLamp.position.set(2.28,1.96,0.05)
  deskLamp.userData.target='desk'
  room.add(deskLamp)
  cylinder(deskLamp,palette.darkGreen,[0,0,0],0.2,0.24,0.06)
  line(deskLamp,'#b69a53',[[0,0,0],[0,0.64,0],[-0.22,0.8,0]],0.032)
  cylinder(deskLamp,palette.darkGreen,[-0.23,0.67,0],0.17,0.3,0.25)
  const deskLight=new THREE.PointLight('#ffd49a',0,4,2)
  deskLight.position.set(-0.23,0.48,0)
  deskLamp.add(deskLight)

  const extraShelf=new THREE.Group()
  extraShelf.position.set(2.5,0.25,-3.6)
  room.add(extraShelf)
  for(const y of [0.1,0.8,1.5]) box(extraShelf,palette.lightWood,[0,y,0],[1.25,0.08,0.65])
  for(const x of [-0.6,0.6]) box(extraShelf,palette.wood,[x,0.8,0],[0.09,1.6,0.65])
  books(extraShelf,[-0.15,0.24,0])
  books(extraShelf,[0.14,0.94,0])
  const keepsake=new THREE.Group()
  keepsake.position.set(2.5,3.15,-4.17)
  room.add(keepsake)
  box(keepsake,palette.lightWood,[0,0,0],[1.05,0.82,0.1])
  const note=box(keepsake,palette.cream,[-0.14,0.04,0.07],[0.39,0.49,0.03],0.02)
  note.rotation.z=-0.09
  box(keepsake,'#e5c592',[0.2,-0.07,0.07],[0.29,0.36,0.03],0.02)

  const clickable=[reception,deer.root,laptop,mailbox,shelf,board,offerWall]
  const anchors:Record<SceneTarget,THREE.Vector3>={
    reception:new THREE.Vector3(-3.1,0.65,1.9),
    desk:new THREE.Vector3(0.27,1.62,1.15),
    mail:new THREE.Vector3(4.2,1.28,1.45),
    handbook:new THREE.Vector3(-4.62,2.02,-2.72),
    cases:new THREE.Vector3(-5.85,2.55,0.85),
    plan:new THREE.Vector3(4.1,4.16,-4.04)
  }
  const focuses:Record<SceneTarget,THREE.Vector3>={
    reception:new THREE.Vector3(-2.4,1.55,0.75),
    desk:new THREE.Vector3(0.27,2.16,0.51),
    mail:new THREE.Vector3(4.0,1.3,0.8),
    handbook:anchors.handbook.clone(),
    cases:new THREE.Vector3(-5.85,2.87,-0.16),
    plan:new THREE.Vector3(4.1,3.32,-4.04)
  }

  let lastPhase=-1
  return {
    scene, clickable, anchors, focuses,
    update(time:number,attention:number,mail:boolean,furniture:Furniture[],phase:number,departure:number,hasFinalLetter:boolean){
      cat.animate(time,attention)
      deer.root.visible=departure<1
      if (deer.root.visible) {
        const stepDown=THREE.MathUtils.smoothstep(departure,0,0.29)
        const walk=THREE.MathUtils.smoothstep(departure,0.22,1)
        deer.root.position.set(-3.1-1.35*walk,0.82-0.54*stepDown,0.88+0.96*stepDown+3.2*walk)
        deer.root.rotation.y=THREE.MathUtils.lerp(0.35,-0.39,stepDown)
        deer.root.scale.setScalar(1-THREE.MathUtils.smoothstep(departure,0.76,1))
        deer.animate(time,attention*0.8,walk*Math.PI*12)
      }
      plants.forEach((plant,index)=>{plant.rotation.z=Math.sin(time*0.8+index)*0.045})
      pendant.rotation.z=Math.sin(time*0.6)*0.025
      lid.rotation.x=mail ? -0.18+(Math.sin(time*2)+1)*0.08 : 0
      letter.visible=mail && !hasFinalLetter
      finalLetter.visible=mail && hasFinalLetter
      flag.rotation.z=mail ? Math.sin(time*1.8)*0.12 : -Math.PI/2
      letter.position.y=1.6+(mail?Math.sin(time*2)*0.05:0)
      steam.children.forEach((puff,index)=>{
        puff.position.y=((time*0.14+index*0.17)%0.5)
        puff.position.x=Math.sin(time+index)*0.025
        const mesh=puff as THREE.Mesh<THREE.SphereGeometry,THREE.MeshStandardMaterial>
        mesh.material.opacity=(1-puff.position.y/0.5)*0.2
      })
      deskLamp.visible=furniture.includes('lamp')
      extraShelf.visible=furniture.includes('shelf')
      keepsake.visible=furniture.includes('board')
      if(phase!==lastPhase){
        const period=dayPeriods[phase]
        backdrop.set(period.background)
        ground.material.color.set(period.background)
        key.color.set(period.sunlight)
        key.intensity=period.sunStrength
        key.position.set(period.sunPosition[0],period.sunPosition[1],period.sunPosition[2])
        ambient.color.set(period.ambientSky)
        ambient.groundColor.set(period.ambientGround)
        ambient.intensity=period.ambientStrength
        fill.color.set(period.fill)
        fill.intensity=period.fillStrength
        windowPane.material.map=skies[phase]
        lamplight.intensity=period.lampStrength
        bulb.material.emissiveIntensity=period.bulbGlow
        deskLight.intensity=period.lampStrength*0.4
        hourHand.rotation.z=-period.hour*Math.PI/6
        lastPhase=phase
      }
    },
    dispose(){
      const geometries=new Set<THREE.BufferGeometry>()
      const materials=new Set<THREE.Material>()
      const textures=new Set<THREE.Texture>(skies)
      scene.traverse(object=>{
        if(object instanceof THREE.Mesh){
          geometries.add(object.geometry)
          const list=Array.isArray(object.material)?object.material:[object.material]
          for(const material of list){
            materials.add(material)
            if(material.map) textures.add(material.map)
          }
        }
      })
      geometries.forEach(geometry=>geometry.dispose())
      materials.forEach(material=>material.dispose())
      textures.forEach(texture=>texture.dispose())
    }
  }
}
