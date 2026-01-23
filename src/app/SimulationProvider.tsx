import { createContext, useContext, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { AgentState, SimulationState } from './types'
import { initialState, reducer } from './state'
import type { Action } from './state'
import { clamp, id } from './util'

type SimActions = {
  toggleRun: () => void
  setSpeed: (speed: number) => void
  setTick: (tick: number) => void
  selectAgent: (agentId: number | null) => void
  logInfo: (text: string, agentId?: number) => void
  logOk: (text: string, agentId?: number) => void
  logError: (text: string, agentId?: number) => void
  pushEvent: (event: { tick: number; type: any; title: string; agentId?: number; payload?: Record<string, unknown> }) => void
  pushFeed: (authorId: number, content: string, emotion: number) => void
  applyIntervention: (command: string, targetAgentId?: number) => void
  setConfig: (patch: Partial<SimulationState['config']>) => void
  patchAgent: (agentId: number, patch: Partial<AgentState>) => void
  regeneratePersonas: () => void
  createSnapshot: () => void
  loadSnapshot: (snapshotId: string) => void
  deleteSnapshot: (snapshotId: string) => void
  clearSnapshots: () => void
}

type SimContextValue = {
  state: SimulationState
  dispatch: (action: Action) => void
  actions: SimActions
}

const SimContext = createContext<SimContextValue | null>(null)

function makeEvent(input: { tick: number; type: any; title: string; agentId?: number; payload?: Record<string, unknown> }) {
  return { id: id('evt'), ...input }
}

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)

  const actions = useMemo<SimActions>(() => {
    return {
      toggleRun: () => dispatch({ type: 'toggle_run' }),
      setSpeed: (speed) => dispatch({ type: 'set_speed', speed }),
      setTick: (tick) => dispatch({ type: 'set_tick', tick }),
      selectAgent: (agentId) => dispatch({ type: 'set_selected_agent', agentId }),
      logInfo: (text, agentId) => dispatch({ type: 'push_log', level: 'info', tick: state.tick, agentId, text }),
      logOk: (text, agentId) => dispatch({ type: 'push_log', level: 'ok', tick: state.tick, agentId, text }),
      logError: (text, agentId) => dispatch({ type: 'push_log', level: 'error', tick: state.tick, agentId, text }),
      pushEvent: (e) => dispatch({ type: 'push_event', event: makeEvent({ ...e, tick: e.tick }) }),
      pushFeed: (authorId, content, emotion) =>
        dispatch({ type: 'push_feed', tick: state.tick, authorId, content, emotion: clamp(emotion, -1, 1) }),
      applyIntervention: (command, targetAgentId) =>
        dispatch({ type: 'apply_intervention', tick: state.tick, command, targetAgentId }),
      setConfig: (patch) => dispatch({ type: 'set_config', patch }),
      patchAgent: (agentId, patch) => dispatch({ type: 'mutate_agent_state', agentId, patch }),
      regeneratePersonas: () => dispatch({ type: 'regenerate_personas' }),
      createSnapshot: () => dispatch({ type: 'create_snapshot' }),
      loadSnapshot: (snapshotId) => dispatch({ type: 'load_snapshot', snapshotId }),
      deleteSnapshot: (snapshotId) => dispatch({ type: 'delete_snapshot', snapshotId }),
      clearSnapshots: () => dispatch({ type: 'clear_snapshots' }),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.tick])

  const value = useMemo<SimContextValue>(() => ({ state, dispatch, actions }), [actions, state])

  return <SimContext.Provider value={value}>{children}</SimContext.Provider>
}

export function useSim(): SimContextValue {
  const ctx = useContext(SimContext)
  if (!ctx) throw new Error('useSim must be used within SimulationProvider')
  return ctx
}
