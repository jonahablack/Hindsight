import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeClusterChooser } from '../lib/cluster-chooser.ts';

test('chooser sits beside the marker when there is room', () => {
  assert.equal(placeClusterChooser({ x: 200, y: 200 }, { width: 1000, height: 600 }, 200).side, 'right');
  assert.equal(placeClusterChooser({ x: 800, y: 200 }, { width: 1000, height: 600 }, 200).side, 'left');
});

test('narrow maps place the chooser above or below the marker without covering it', () => {
  const viewport = { width: 356, height: 360 };
  const below = placeClusterChooser({ x: 178, y: 140 }, viewport, 250);
  assert.equal(below.side, 'below');
  assert.ok(below.top > 140);
  assert.ok(below.top + below.maxHeight <= 352);
  const above = placeClusterChooser({ x: 178, y: 220 }, viewport, 250);
  assert.equal(above.side, 'above');
  assert.ok(above.top + above.maxHeight < 220);
});

test('chooser remains inside the map at its edges', () => {
  for (const marker of [{ x: 5, y: 5 }, { x: 790, y: 590 }]) {
    const placement = placeClusterChooser(marker, { width: 800, height: 600 }, 300);
    assert.ok(placement.left >= 8);
    assert.ok(placement.left + placement.width <= 792);
    assert.ok(placement.top >= 8);
    assert.ok(placement.top + Math.min(300, placement.maxHeight) <= 592);
  }
});
