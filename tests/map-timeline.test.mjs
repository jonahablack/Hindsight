import { test } from 'node:test';
import assert from 'node:assert/strict';
import { casePeriod, casePeriodCenter, casesInTimeWindow, timelineBounds, timelineWindow, formatTimelineYear } from '../lib/map-timeline.ts';
import { getAllCases, getCaseMapPoints } from '../data/cases.ts';

const cases = [-9500, -50, -1, 10, 1467, 1517, 1566, 1567, 2017].map((periodStartYear) => ({ id: String(periodStartYear), periodStartYear }));

test('reduced map payloads preserve every case date and timeline result', () => {
  const full = getAllCases(), projected = getCaseMapPoints();
  assert.equal(projected.length, full.length);
  for (let i = 0; i < projected.length; i++) {
    assert.equal(projected[i].periodStartYear, full[i].periodStartYear);
    assert.ok(Number.isFinite(projected[i].periodStartYear));
    assert.equal('whatArrived' in projected[i], false);
  }
  assert.deepEqual(timelineBounds(projected), timelineBounds(full));
  assert.deepEqual(casesInTimeWindow(projected, 1517, 100).map((c) => c.id), casesInTimeWindow(full, 1517, 100).map((c) => c.id));
});

test('centered windows contain exactly the configured number of years with inclusive boundaries', () => {
  for (const width of [100, 500, 1000]) {
    const range = timelineWindow(1517, width);
    assert.equal(range.end - range.start + 1, width);
  }
  assert.deepEqual(casesInTimeWindow(cases, 1517, 100).map((c) => c.periodStartYear), [1467, 1517, 1566]);
  assert.deepEqual(casesInTimeWindow(cases, 1517, 500).map((c) => c.periodStartYear), [1467, 1517, 1566, 1567]);
  assert.deepEqual(casesInTimeWindow(cases, 1517, 1000).map((c) => c.periodStartYear), [1467, 1517, 1566, 1567]);
});

test('BCE windows and empty historical periods filter correctly', () => {
  assert.deepEqual(casesInTimeWindow(cases, -50, 100).map((c) => c.periodStartYear), [-50, -1]);
  assert.deepEqual(casesInTimeWindow(cases, 1000, 100), []);
  assert.equal(formatTimelineYear(-9500), '9,500 BCE');
  assert.equal(formatTimelineYear(1517), '1,517 CE');
});

test('timeline bounds span actual case dates and tolerate an empty dataset', () => {
  assert.deepEqual(timelineBounds(cases), { min: -9500, max: 2017 });
  assert.deepEqual(timelineBounds([]), { min: 0, max: 0 });
});

test('case centers use period endpoints, including BCE, decades and notes', () => {
  const examples = [
    ['1517–1534', 1517, 1526],
    ['1721–1853', 1721, 1787],
    ['1847–1870s', 1847, 1863],
    ['c. 7000-6600 BCE (earliest confirmed evidence); recurs across later history', -7000, -6800],
    ['c. 6200 BCE (disputed earliest example) to 1492 CE', -6200, -2354],
    ["c. 2500 BCE (Indus Valley) to 1775 (Cumming's S-trap patent)", -2500, -362],
    ['c. 3000 BCE (Indus Valley) to 13th century CE (functional buttonhole)', -3000, -850],
    ['1564 (published; design attributed to the 1560s)', 1564, 1564],
    ['c. 1605 onward', 1605, 1605],
    ['1960', 1960, 1960],
  ];
  for (const [period, periodStartYear, expected] of examples) {
    assert.equal(casePeriodCenter({ period, periodStartYear }), expected, period);
  }
  const ongoing = { period: '2017–present', periodStartYear: 2017 };
  assert.equal(casePeriodCenter(ongoing), Math.round((2017 + new Date().getFullYear()) / 2));
});

test('long periods stay visible at their center and timeline bounds include endpoints', () => {
  const long = { id: 'long', period: '1517–1834', periodStartYear: 1517 };
  assert.deepEqual(casePeriod(long), { start: 1517, end: 1834 });
  assert.deepEqual(casesInTimeWindow([long], casePeriodCenter(long), 100), [long]);
  assert.deepEqual(casesInTimeWindow([long], 1900, 100), []);
  assert.deepEqual(timelineBounds([long]), { min: 1517, max: 1834 });
});
