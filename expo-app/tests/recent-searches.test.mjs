import assert from 'node:assert/strict';
import test from 'node:test';

import { addRecentSearch } from '../src/utils/recent-searches.ts';

test('recent searches trim, deduplicate and move repeated queries to the front', () => {
  const previous = ['품새', '겨루기'];
  assert.deepEqual(addRecentSearch(previous, ' 겨루기 '), ['겨루기', '품새']);
  assert.deepEqual(previous, ['품새', '겨루기']);
  assert.deepEqual(addRecentSearch(previous, ' \n'), previous);
});

test('recent searches keep at most five entries and preserve literal special characters', () => {
  assert.deepEqual(addRecentSearch(['1', '2', '3', '4', '5'], '6'), ['6', '1', '2', '3', '4']);
  assert.deepEqual(addRecentSearch([], '  %_(),태권도😀  '), ['%_(),태권도😀']);
});
