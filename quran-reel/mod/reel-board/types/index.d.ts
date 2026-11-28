export type BoardTask = { id: string; owner: string; text: string; done: boolean }
export type BoardScene = {
  id: string; order: number; title: string; t0: number; t1: number
  stage2d: string; stageBlender: string; stageBaha: string; stageRender: string; stageAE: string
  pilot: boolean; status: string
}
export type Board = { reel: string; updated: string; look: string; tasks: BoardTask[]; scenes: BoardScene[]; error?: string }

declare module 'claude-code' {
  interface PluginState {
    'reel-board': { board: Shaped<Board> }
  }
}
