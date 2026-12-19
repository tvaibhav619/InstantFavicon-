import { DEFAULT_DEMO_CONFIG, FaviconConfig } from '../types/favicon';

export interface HistoryState {
  past: FaviconConfig[];
  present: FaviconConfig;
  future: FaviconConfig[];
}

export type HistoryAction =
  | { type: 'UPDATE'; patch: Partial<FaviconConfig> }
  | { type: 'REPLACE'; config: FaviconConfig }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET' };

const MAX_HISTORY = 40;

export function createInitialHistoryState(
  initial: FaviconConfig = DEFAULT_DEMO_CONFIG
): HistoryState {
  return {
    past: [],
    present: initial,
    future: [],
  };
}

export function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  switch (action.type) {
    case 'UPDATE': {
      const nextPresent: FaviconConfig = { ...state.present, ...action.patch };
      const past = [...state.past, state.present].slice(-MAX_HISTORY);
      return {
        past,
        present: nextPresent,
        future: [],
      };
    }
    case 'REPLACE': {
      const past = [...state.past, state.present].slice(-MAX_HISTORY);
      return {
        past,
        present: action.config,
        future: [],
      };
    }
    case 'UNDO': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      return {
        past: nextPast,
        present: previous,
        future: [state.present, ...state.future],
      };
    }
    case 'REDO': {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const nextFuture = state.future.slice(1);
      return {
        past: [...state.past, state.present].slice(-MAX_HISTORY),
        present: next,
        future: nextFuture,
      };
    }
    case 'RESET': {
      const past = [...state.past, state.present].slice(-MAX_HISTORY);
      return {
        past,
        present: { ...DEFAULT_DEMO_CONFIG },
        future: [],
      };
    }
    default:
      return state;
  }
}
