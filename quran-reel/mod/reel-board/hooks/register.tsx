import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Board } from '../types'

const PANE = 'reel-board'
// The board file lives in the project repository; Claude keeps it up to date.
const FILE = '/home/user/Reverse-/quran-reel/board.json'
const EMPTY: Board = { reel: 'Quran reel', updated: '', look: '', tasks: [], scenes: [] }
const board = atom({ plugin: 'reel-board', key: 'board' } as const, EMPTY, { shape: 'board-1' })

const mark = (stage: string) => (stage === 'done' ? '●' : stage === 'waiting' ? '◐' : '○')

let last = ''

async function load($: EngineInterface): Promise<void> {
  try {
    const text = await $.fs.read(FILE)
    if (text === last) return
    last = text
    const next = JSON.parse(text) as Board
    await update($, board, () => next)
  } catch (err) {
    if (last === 'missing') return
    last = 'missing'
    await update($, board, () => ({ ...EMPTY, error: 'board.json not found yet' }))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'reel-board', description: 'Show the Quran reel project board in a pane' })
    await load($)
    $.clock.every(5000, () => load($))
    void $.ui.open({ id: PANE, title: 'Reel board' })

    return next(e)
  })

  on('command.run', { command: 'reel-board' }, async $ => {
    await load($)
    await $.ui.open({ id: PANE, title: 'Reel board' })

    return { text: 'Reel board opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const b = await read($, board)
    const yours = b.tasks.filter(t => !t.done && t.owner === 'baha')
    const mine = b.tasks.filter(t => !t.done && t.owner !== 'baha')
    const ready = b.scenes.filter(s => s.stageBlender === 'done').length

    return (
      <Box flexDirection="column">
        <Text bold>{b.reel}</Text>
        <Text dimColor>
          {b.look} look · {b.scenes.length} scenes · {ready} in Blender · updated {b.updated}
        </Text>
        {b.error !== undefined && <Text dimColor>{b.error}</Text>}
        <Text> </Text>
        <Text bold>Waiting on you</Text>
        {yours.length === 0 && <Text dimColor>Nothing right now.</Text>}
        {yours.map(t => (
          <Text>- {t.text}</Text>
        ))}
        <Text> </Text>
        <Text bold>Claude is doing</Text>
        {mine.length === 0 && <Text dimColor>Nothing queued.</Text>}
        {mine.map(t => (
          <Text dimColor>- {t.text}</Text>
        ))}
        <Text> </Text>
        <Text bold>Scenes (2D · Blender · your edit · render · AE)</Text>
        {b.scenes.map(s => (
          <Text dimColor={!s.pilot}>
            {String(s.order).padStart(2, '0')} {mark(s.stage2d)}
            {mark(s.stageBlender)}
            {mark(s.stageBaha)}
            {mark(s.stageRender)}
            {mark(s.stageAE)} {s.title}
            {s.pilot ? '  ← pilot' : ''}
          </Text>
        ))}
        <Text> </Text>
        <Text dimColor>● done ◐ waiting ○ to do</Text>
      </Box>
    )
  })
}
