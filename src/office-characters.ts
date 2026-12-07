import * as THREE from 'three'
import { palette } from './office-models'
import type { Models, Position } from './office-models'

export function createCharacter(models:Models,kind:'cat'|'deer',position:Position) {
  const root = new THREE.Group()
  root.position.set(...position)
  const body = new THREE.Group()
  root.add(body)
  const cat = kind === 'cat'
  const fur = cat ? palette.orange : '#d2aa84'
  const pale = cat ? '#fff2de' : '#f8e4c9'
  const head = new THREE.Group()
  head.position.set(0,1.68,0)
  head.scale.set(1.18,1.12,1.1)
  body.add(head)

  models.sphere(body,cat ? '#e8dfbd' : palette.sage,[0,0.8,0],[0.48,0.59,0.37])
  const leftFoot = models.sphere(body,fur,[-0.28,0.2,0.3],[0.21,0.24,0.34])
  const rightFoot = models.sphere(body,fur,[0.28,0.2,0.3],[0.21,0.24,0.34])
  const leftArm = models.sphere(body,fur,[-0.43,0.9,0.27],[0.16,0.34,0.17])
  leftArm.rotation.z=0.3
  const rightArm = models.sphere(body,fur,[0.43,0.9,0.27],[0.16,0.34,0.17])
  rightArm.rotation.z=-0.3
  models.sphere(body,pale,[0,1.15,0.29],[0.22,0.2,0.09])
  for(const sign of [-1,1]){
    const collar=models.sphere(body,cat ? palette.sage : '#f4d5a9',[sign*0.13,1.23,0.35],[0.18,0.1,0.055])
    collar.rotation.z=sign*0.3
  }
  models.sphere(body,cat ? palette.rust : palette.cream,[0.28,1.04,0.34],[0.055,0.055,0.022])
  for (const y of [0.57,0.78,0.99]) models.sphere(body,'#f0dcb2',[0,y,0.347],[0.037,0.037,0.018])

  models.sphere(head,fur,[0,0,0],[0.62,0.53,0.48])
  for(const sign of [-1,1]) models.sphere(head,fur,[sign*0.39,-0.17,0.17],[0.23,0.24,0.29])
  models.sphere(head,pale,[0,-0.19,0.38],[0.39,0.23,0.16])
  models.sphere(head,cat ? '#c77b73' : '#775749',[0,-0.09,0.535],[0.07,0.052,0.045])
  models.line(head,'#8b6150',[[0,-0.13,0.548],[0,-0.23,0.55],[-0.085,-0.19,0.52]],0.012)
  models.line(head,'#8b6150',[[0,-0.23,0.55],[0.085,-0.19,0.52]],0.012)

  const eyes = new THREE.Group()
  head.add(eyes)
  for (const sign of [-1,1]) {
    models.sphere(eyes,'#4b382d',[sign*0.24,0.055,0.43],[0.088,0.12,0.045])
    models.sphere(eyes,'#fff9e9',[sign*0.24-0.023,0.095,0.472],[0.03,0.034,0.012])
    models.sphere(eyes,'#f5d7b5',[sign*0.24+0.027,0.015,0.472],[0.014,0.016,0.01])
    models.sphere(head,'#e5a193',[sign*0.42,-0.13,0.39],[0.105,0.058,0.025])
    models.line(head,'#a37b58',[[sign*0.3,0.23,0.405],[sign*0.24,0.25,0.43],[sign*0.18,0.23,0.435]],0.013)
    const ear = new THREE.Group()
    ear.position.set(sign*0.42,0.38,-0.02)
    ear.rotation.z=sign*(cat ? -0.25 : -0.78)
    head.add(ear)
    if(cat){
      const shape=new THREE.Shape()
      shape.moveTo(-0.18,0)
      shape.lineTo(-0.02,0.46)
      shape.quadraticCurveTo(0.02,0.52,0.06,0.43)
      shape.lineTo(0.2,0.02)
      shape.closePath()
      const outer=models.mesh(ear,new THREE.ExtrudeGeometry(shape,{depth:0.08,bevelEnabled:true,bevelSize:0.035,bevelThickness:0.035,bevelSegments:3,steps:1}),fur,[0,0,0])
      outer.rotation.x=-0.1
      const inner=models.mesh(ear,new THREE.ShapeGeometry(shape),'#d49586',[0,0.05,0.13])
      inner.scale.set(0.62,0.68,1)
    }else{
      models.sphere(ear,fur,[0,0.19,0],[0.18,0.37,0.11])
      models.sphere(ear,'#d4b48d',[0,0.19,0.085],[0.105,0.24,0.04])
    }
  }

  const tail = new THREE.Group()
  tail.position.set(0.3,0.4,-0.3)
  body.add(tail)
  if (cat) {
    models.line(tail,fur,[[0,0,0],[0.45,0.1,-0.08],[0.7,0.6,0],[0.62,0.9,0.12]],0.14)
    for (const side of [-1,1]) {
      models.ring(head,palette.darkWood,[side*0.24,0.035,0.49],0.17,0.022)
      models.line(head,palette.darkWood,[[side*0.4,0.07,0.43],[side*0.57,0.1,0.23]],0.018)
      for (const y of [-0.1,0,0.1]) {
        models.line(head,'#795c46',[[side*0.28,-0.16,0.51],[side*0.57,-0.18+y,0.48]],0.008)
      }
    }
    models.line(head,palette.darkWood,[[-0.07,0.05,0.53],[0,0.09,0.54],[0.07,0.05,0.53]],0.018)
    for(const x of [-0.18,0,0.18]) {
      const stripe=models.sphere(head,'#d18e5c',[x,0.33,0.32],[0.04,0.1,0.027])
      stripe.rotation.z=-x*0.9
    }
  } else {
    for(const sign of [-1,1]){
      const bow=models.sphere(head,palette.rust,[-0.38+sign*0.09,0.41,0.22],[0.12,0.08,0.045])
      bow.rotation.z=sign*0.4
    }
    models.sphere(head,'#f7d6c5',[-0.38,0.41,0.27],[0.045,0.05,0.025])
    models.sphere(tail,pale,[0,0,0],[0.14,0.18,0.15])
    for(const sign of [-1,1]){
      for(const offset of [0,0.14]) models.sphere(head,'#f4e6c7',[sign*(0.32+offset*0.5),0.22-offset,0.39],[0.035,0.045,0.015])
    }
    const notebook=models.box(body,palette.blue,[0,0.84,0.45],[0.6,0.68,0.09],0.035)
    notebook.rotation.z=-0.13
    models.box(notebook,palette.cream,[0,0.1,0.05],[0.35,0.13,0.012],0.01)
  }

  return {
    root,
    animate(time:number,attention:number,walkPhase=0){
      const stride=Math.sin(walkPhase)
      leftFoot.position.z=0.3+stride*0.22
      rightFoot.position.z=0.3-stride*0.22
      leftFoot.position.y=0.2+Math.max(0,stride)*0.13
      rightFoot.position.y=0.2+Math.max(0,-stride)*0.13
      body.position.y=Math.sin(time*1.8)*0.026
      head.rotation.y=Math.sin(time*0.42)*0.07+attention*0.16
      head.rotation.z=Math.sin(time*0.63)*0.035
      const cycle=(time+(cat?0:1.9))%5.2
      eyes.scale.y=cycle>4.95 ? Math.max(0.08,Math.abs(cycle-5.075)/0.125) : 1
      tail.rotation.y=Math.sin(time*1.2)*0.35
      tail.rotation.z=Math.sin(time*0.8)*0.09
      rightArm.rotation.x=Math.sin(time*0.72)*0.045
    }
  }
}
