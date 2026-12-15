import { arrangement, primaryAction, teacherLetter } from './game.ts'
import type { Game, Run } from './game.ts'
import type { Panel } from './modules'

export function studentHeard(run: Run) {
  if (run.interview) return !!run.student && !!run.interview.scope
  return !!run.student && (!run.tutorial || run.tutorial.includes('studentHeard') || run.planOpened)
}

export function feedbackSeen(run: Run) {
  return !!run.ending && (!run.tutorial || run.tutorial.includes('feedbackSeen') || run.readLetter)
}

export function canTalkToFamily(run: Run) {
  return !!run.student && (!!run.parent || !!arrangement(run,'review') || !!run.tutorial?.includes('family'))
}

export function canOpenPanel(game: Game, panel: Panel) {
  const {run} = game
  switch (panel) {
    case 'settings': case 'help': case 'reception': return true
    case 'desk': return run.intro
    case 'agenda': return run.pinned.length>0 || !!run.student
    case 'plan': return studentHeard(run) || !!run.ending
    case 'handbook': case 'cases': return true
    case 'mail': return run.ending ? feedbackSeen(run) : studentHeard(run) || run.readMock || teacherLetter(run)
    case 'delivery': return !run.ending && studentHeard(run) && (run.planOpened && (!!primaryAction(run) || !!run.tutorial?.includes('preview')))
    case 'followup': return !!run.ending && run.readLetter
    case 'feedback': return !!run.ending
    case 'report': return feedbackSeen(run)
    case 'ledger': case 'closet': case 'collection': return feedbackSeen(run)
  }
}
