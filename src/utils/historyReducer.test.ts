import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_DEMO_CONFIG } from '../types/favicon';
import { createInitialHistoryState, historyReducer } from './historyReducer';

test('historyReducer supports update, undo, redo, and reset', () => {
  let state = createInitialHistoryState(DEFAULT_DEMO_CONFIG);
  assert.equal(state.past.length, 0);
  assert.equal(state.present.padding, 16);

  state = historyReducer(state, { type: 'UPDATE', patch: { padding: 28 } });
  assert.equal(state.present.padding, 28);
  assert.equal(state.past.length, 1);

  state = historyReducer(state, { type: 'UPDATE', patch: { envBadge: 'BETA' } });
  assert.equal(state.present.envBadge, 'BETA');
  assert.equal(state.past.length, 2);

  state = historyReducer(state, { type: 'UNDO' });
  assert.equal(state.present.envBadge, 'none');
  assert.equal(state.present.padding, 28);
  assert.equal(state.future.length, 1);

  state = historyReducer(state, { type: 'REDO' });
  assert.equal(state.present.envBadge, 'BETA');
  assert.equal(state.future.length, 0);

  state = historyReducer(state, { type: 'RESET' });
  assert.equal(state.present.padding, DEFAULT_DEMO_CONFIG.padding);
  assert.equal(state.present.envBadge, 'none');
});
