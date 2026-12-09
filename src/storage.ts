import { newGame, resumeRun } from './game.ts'
import type { Game } from './game.ts'

const previousCaseKey = 'little-advisory-office:v1'
const key = 'little-advisory-office:v2'

export function load(): {game: Game; warning: string} {
  try {
    const current = localStorage.getItem(key)
    const raw = current ?? localStorage.getItem(previousCaseKey)
    if (!raw) return {game:newGame(), warning:''}
    try {
      const data = JSON.parse(raw)
      if (data.version !== 1 || !Array.isArray(data.run?.log) || !Array.isArray(data.run?.placement) || !data.profile?.letters || !Array.isArray(data.profile?.owned)) throw new Error()
      if (!current) return {game:{...newGame(),profile:{...data.profile,letters:{}}},warning:''}
      return {game:{...data,run:resumeRun(data.run)}, warning:''}
    } catch {
      return {game:newGame(), warning:'旧档无法读取。开始操作时将保存这次的新进度。'}
    }
  } catch {
    return {game:newGame(), warning:'当前浏览器无法使用存档。你可以继续玩，关闭或刷新后进度会丢失。'}
  }
}

export function save(game: Game) {
  try {
    localStorage.setItem(key, JSON.stringify(game))
    return true
  } catch {
    return false
  }
}
