import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { containMapWheel } from '../lib/map-wheel.ts';

function setup() {
  const dom = new JSDOM('<div id="map"><canvas></canvas><button id="marker">Marker</button><div role="dialog"><div id="list" style="overflow-y:auto"><button id="case">Case</button></div></div></div><div id="outside"></div>');
  const viewport = dom.window.document.getElementById('map');
  viewport.addEventListener('wheel', (event) => containMapWheel(event, viewport), { capture: true, passive: false });
  let zooms = 0;
  const canvas = viewport.querySelector('canvas');
  canvas.addEventListener('wheel', () => zooms++);
  const wheel = (target, deltaY = 40, options = {}) => {
    const event = new dom.window.WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true, ...options });
    target.dispatchEvent(event);
    return event;
  };
  return { dom, viewport, canvas, wheel, zooms: () => zooms };
}

test('wheel over the canvas blocks page scrolling while reaching zoom controls', () => {
  const { canvas, wheel, zooms } = setup();
  assert.equal(wheel(canvas).defaultPrevented, true);
  assert.equal(zooms(), 1);
});

test('wheel over a marker is forwarded once to the canvas, preserving pinch modifiers', () => {
  const { dom, canvas, wheel, zooms } = setup();
  let forwarded;
  canvas.addEventListener('wheel', (event) => { forwarded = event; });
  assert.equal(wheel(dom.window.document.getElementById('marker'), -30, { ctrlKey: true }).defaultPrevented, true);
  assert.equal(zooms(), 1);
  assert.equal(forwarded.deltaY, -30);
  assert.equal(forwarded.ctrlKey, true);
});

test('case chooser scrolls locally and stays contained at both ends', () => {
  const { dom, wheel, zooms } = setup();
  const list = dom.window.document.getElementById('list');
  Object.defineProperties(list, { scrollHeight: { value: 1000 }, clientHeight: { value: 100 } });
  list.scrollTop = 50;
  const target = dom.window.document.getElementById('case');
  assert.equal(wheel(target).defaultPrevented, true);
  assert.equal(list.scrollTop, 90);
  wheel(target, -1000);
  assert.equal(list.scrollTop, 0);
  wheel(target, 1000);
  assert.equal(list.scrollTop, 900);
  assert.equal(wheel(target, 40).defaultPrevented, true);
  assert.equal(list.scrollTop, 900);
  assert.equal(zooms(), 0);
});

test('wheel outside the map retains normal page scrolling', () => {
  const { dom, wheel } = setup();
  assert.equal(wheel(dom.window.document.getElementById('outside')).defaultPrevented, false);
});
