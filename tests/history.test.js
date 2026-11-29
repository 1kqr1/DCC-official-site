import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatHistoryDate, groupHistory, parseHistoryDate } from '../src/lib/history.js';

test('年・年月・年月日の日付を読み、それ以外は null にする', () => {
    assert.deepEqual(parseHistoryDate('2026'), [2026, 0, 0]);
    assert.deepEqual(parseHistoryDate('2026-7'), [2026, 7, 0]);
    assert.deepEqual(parseHistoryDate(' 2026-07-31 '), [2026, 7, 31]);
    assert.equal(parseHistoryDate('7月ごろ'), null);
    assert.equal(parseHistoryDate(''), null);
});

test('表示用の日付は分かっている桁まで出す', () => {
    assert.equal(formatHistoryDate('2026-07-31'), '2026.07.31');
    assert.equal(formatHistoryDate('2026-4'), '2026.04');
    assert.equal(formatHistoryDate('2024'), '2024');
    assert.equal(formatHistoryDate('未定'), '未定');
});

test('新しい順に並べて年ごとにまとめ、タイトルのない行と読めない日付を扱う', () => {
    const groups = groupHistory([
        { date: '2024', title: 'A' },
        { date: '2026-04', title: 'B' },
        { date: '2026-07-31', title: 'C' },
        { date: '2026-04-28', title: 'D' },
        { date: '2026-11', title: '' },
        { date: 'そのうち', title: 'E' },
    ]);
    assert.deepEqual(groups.map((g) => [g.year, g.items.map((i) => i.title)]), [
        ['2026', ['C', 'D', 'B']],
        ['2024', ['A']],
        ['その他', ['E']],
    ]);
    assert.deepEqual(groupHistory(undefined), []);
});
