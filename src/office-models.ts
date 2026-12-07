import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Position = [number, number, number]

export const palette = {
  wood: '#d4a077', darkWood:'#91694f', lightWood:'#edc99f', cream:'#fff3de',
  sage:'#a8b99a', darkGreen:'#728f77', orange:'#edb077', amber:'#c58355',
  rust:'#dc9d8c', blue:'#9fbfbe', ink:'#51433c', pink:'#edb0a5', leaf:'#94b184'
}

export function createModels() {
  const materials = new Map<string, THREE.MeshStandardMaterial>()
  const sphereGeometry = new THREE.SphereGeometry(1,32,24)

  const material = (color:string) => {
    if (!materials.has(color)) materials.set(color,new THREE.MeshStandardMaterial({color,roughness:0.95,emissive:color,emissiveIntensity:0.025}))
    return materials.get(color)!
  }

  const mesh = (parent:THREE.Object3D, geometry:THREE.BufferGeometry, color:string, position:Position) => {
    const object = new THREE.Mesh(geometry,material(color))
    object.position.set(...position)
    object.castShadow = true
    object.receiveShadow = true
    parent.add(object)
    return object
  }

  const box = (parent:THREE.Object3D, color:string, position:Position, size:Position, radius=0.08) => {
    return mesh(parent,new RoundedBoxGeometry(...size,4,Math.min(radius,...size.map(value=>value/2.05))),color,position)
  }

  const sphere = (parent:THREE.Object3D, color:string, position:Position, size:Position) => {
    const object = mesh(parent,sphereGeometry,color,position)
    object.scale.set(...size)
    return object
  }

  const cylinder = (parent:THREE.Object3D,color:string,position:Position,top:number,bottom:number,height:number) => {
    return mesh(parent,new THREE.CylinderGeometry(top,bottom,height,24),color,position)
  }

  const line = (parent:THREE.Object3D,color:string,points:Position[],radius=0.018) => {
    const path = new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)))
    return mesh(parent,new THREE.TubeGeometry(path,18,radius,8,false),color,[0,0,0])
  }

  const ring = (parent:THREE.Object3D,color:string,position:Position,radius:number,thickness:number) => {
    return mesh(parent,new THREE.TorusGeometry(radius,thickness,8,36),color,position)
  }

  return {box,sphere,cylinder,line,ring,material,mesh}
}

export type Models = ReturnType<typeof createModels>

export function paintTexture(width:number,height:number,paint:(context:CanvasRenderingContext2D)=>void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  paint(context)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function printCard(models:Models,parent:THREE.Object3D,position:Position,width:number,height:number,title:string,background=palette.cream) {
  const texture = paintTexture(512,256,context=>{
    context.fillStyle=background
    context.fillRect(0,0,512,256)
    context.fillStyle=palette.darkGreen
    context.font='bold 48px "PingFang SC",sans-serif'
    context.textAlign='center'
    context.fillText(title,256,105)
    context.fillStyle='#b1a488'
    context.fillRect(95,155,322,3)
    context.fillRect(130,177,252,3)
  })
  const card = new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshStandardMaterial({map:texture,roughness:0.9}))
  card.position.set(...position)
  parent.add(card)
  models.box(parent,background,[position[0],position[1],position[2]-0.035],[width+0.04,height+0.04,0.035],0.02)
  return card
}
