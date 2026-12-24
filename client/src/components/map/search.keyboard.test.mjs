import test from 'node:test';
import assert from 'node:assert/strict';
import { moveSearchSelection } from './search.keyboard.ts';

test('combobox arrows select results without moving beyond either end', () => {
  assert.equal(moveSearchSelection(-1, 'ArrowDown', 3), 0);
  assert.equal(moveSearchSelection(0, 'ArrowDown', 3), 1);
  assert.equal(moveSearchSelection(2, 'ArrowDown', 3), 2);
  assert.equal(moveSearchSelection(0, 'ArrowUp', 3), -1);
  assert.equal(moveSearchSelection(1, 'ArrowUp', 3), 0);
});

test('empty result lists do not produce an active option', () => {
  assert.equal(moveSearchSelection(-1, 'ArrowDown', 0), -1);
});
