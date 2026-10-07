import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { PerspectiveCamera, Vector3 } from 'three';

const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.React = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.requestAnimationFrame = (callback) => setTimeout(() => callback(performance.now()), 0);
globalThis.cancelAnimationFrame = clearTimeout;
const resizeObservers = [];
globalThis.ResizeObserver = class { constructor(callback) { this.callback = callback; resizeObservers.push(this); } observe() {} disconnect() {} };
const visibilityObservers = [];
globalThis.IntersectionObserver = class { constructor(callback) { this.callback = callback; visibilityObservers.push(this); } observe() {} disconnect() {} };
window.matchMedia = () => ({ matches: false });
globalThis.fetch = async () => ({ ok: true, json: async () => ({ type: 'Topology', objects: { land: { type: 'GeometryCollection', geometries: [] } }, arcs: [] }) });

const camera = new PerspectiveCamera(50, 800 / 520, 0.1, 2000);
camera.position.set(0, 0, 340);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
const controls = new EventTarget();
const coords = (lat, lng, altitude = 0) => {
  const phi = lat * Math.PI / 180, theta = lng * Math.PI / 180, r = 100 * (1 + altitude);
  return { x: r * Math.cos(phi) * Math.sin(theta), y: r * Math.sin(phi), z: r * Math.cos(phi) * Math.cos(theta) };
};
const methods = {
  camera: () => camera, controls: () => controls, getGlobeRadius: () => 100,
  getCoords: coords,
  getScreenCoords: (...args) => {
    const p = coords(...args), projected = new Vector3(p.x, p.y, p.z).project(camera);
    return { x: (projected.x + 1) * 400, y: (1 - projected.y) * 260 };
  },
  pointOfView: ({ lat, lng, altitude }) => {
    const p = coords(lat, lng, altitude);
    camera.position.set(p.x, p.y, p.z); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    controls.dispatchEvent(new Event('change'));
  },
  pauseAnimation() {}, resumeAnimation() {},
};
const instances = [];
let deferInit = false;
class FakeRenderer {
  constructor(host, options) {
    Object.assign(this, methods);
    this.host = host;
    this.options = options;
    this.flyCalls = [];
    this.pointOfView = (view, duration) => { this.flyCalls.push([view, duration]); methods.pointOfView(view); };
    this.disposed = 0;
    this.sizes = [];
    this.routeUpdates = [];
    this.pauseUpdates = [];
    this.historyUpdates = [];
    instances.push(this);
  }
  init() {
    controls.minDistance = 110;
    methods.pointOfView({ lat: 15, lng: 10, altitude: 2.4 });
    this.pending = new Promise((resolve, reject) => { this.finish = resolve; this.fail = reject; });
    if (!deferInit) this.finish();
    return this.pending;
  }
  dispose() { this.disposed++; }
  resize(width, height) { this.sizes.push([width, height]); }
  setHistoricalMap(map) { this.historyUpdates.push(map); }
  setRoutes(routes) { this.routeUpdates.push(routes); }
  setPaused(paused) { this.pauseUpdates.push(paused); }
}
mock.module('../lib/globe-renderer.ts', { exports: { GlobeRenderer: FakeRenderer } });
let deferGeometry = false;
const geometryRequests = [];
const preparedGeometry = { positions: new Float32Array(), indices: new Uint32Array(), normals: new Float32Array(), precise: new Float32Array(), approximate: new Float32Array() };
mock.module('../lib/prepare-historical-geometry.ts', { exports: { prepareHistoricalGeometry: (map, signal) => {
  if (!deferGeometry) return Promise.resolve(preparedGeometry);
  return new Promise((resolve) => geometryRequests.push({ map, signal, resolve }));
} } });
const { default: Globe3D } = await import('../components/Globe3D.tsx');

const makeCase = (id, lat, lng) => ({ id, title: `Case ${id}`, primaryLocation: { latitude: lat, longitude: lng, label: 'Shared place' }, relatedLocations: [] });

test('markers support interactions and track camera changes synchronously after async initialization', async () => {
  const root = createRoot(document.getElementById('root'));
  const selected = [];
  await act(async () => {
    root.render(React.createElement(Globe3D, { cases: [makeCase('a', 0, 0), makeCase('b', 0, 0)], selectedId: null, onSelect: (id) => selected.push(id), flyToNonce: 0, showAllRoutes: false }));
  });
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 30)); });
  const marker = document.querySelector('.globe-marker:not([hidden])');
  assert.ok(marker, 'A marker must render after renderer initialization');
  assert.equal(marker.querySelector('.globe-marker-dot').textContent, '2');
  assert.equal(marker.getAttribute('aria-pressed'), 'false');
  await act(async () => { marker.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })); });
  assert.match(document.querySelector('[role="tooltip"]').textContent, /Case a/);
  await act(async () => { marker.click(); });
  const dialog = document.querySelector('[role="dialog"]');
  assert.ok(dialog);
  assert.ok(marker.classList.contains('is-open'));
  assert.equal(marker.getAttribute('aria-expanded'), 'true');
  assert.equal(marker.getAttribute('aria-controls'), dialog.id);
  assert.ok(Number.isFinite(parseFloat(dialog.style.left)));
  assert.ok(Number.isFinite(parseFloat(dialog.style.top)));
  const priorPopupX = parseFloat(dialog.style.left);
  act(() => {
    camera.position.set(100, 0, 320);
    camera.lookAt(0, 0, 0);
    controls.dispatchEvent(new Event('change'));
    assert.notEqual(parseFloat(dialog.style.left), priorPopupX, 'Chooser follows the marker without waiting for React');
  });
  const choice = [...dialog.querySelectorAll('button')].find((button) => button.textContent.includes('Case b'));
  await act(async () => { choice.click(); });
  assert.deepEqual(selected, ['b']);
  assert.equal(document.querySelector('[role="dialog"]'), null);
  assert.equal(marker.classList.contains('is-open'), false);
  assert.equal(marker.getAttribute('aria-expanded'), 'false');
  await act(async () => {
    methods.pointOfView({ lat: 0, lng: 180, altitude: 2.4 });
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
  assert.equal(document.querySelector('.globe-marker:not([hidden])'), null, 'Backside markers must be hidden');
  await act(async () => {
    methods.pointOfView({ lat: 0, lng: 0, altitude: 2.4 });
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
  const returnedMarker = document.querySelector('.globe-marker:not([hidden])');
  assert.ok(returnedMarker, 'Markers must return after rotating back');
  const previousX = parseFloat(returnedMarker.style.left);
  assert.equal(controls.minDistance, 110);
  // Do not give RAF or React a chance to run: movement must be synchronous.
  act(() => {
    camera.position.set(130, 0, 310);
    camera.lookAt(0, 0, 0);
    controls.dispatchEvent(new Event('change'));
    const expected = methods.getScreenCoords(0, 0, 0.009);
    assert.ok(Math.abs(parseFloat(returnedMarker.style.left) - expected.x) < 0.001);
    assert.ok(Math.abs(parseFloat(returnedMarker.style.top) - expected.y) < 0.001);
    assert.ok(Math.abs(parseFloat(returnedMarker.style.left) - previousX) > 10);
    assert.equal(document.querySelector('.globe-marker:not([hidden])'), returnedMarker);
  });
  await act(async () => { root.unmount(); });
});


test('zoom changes groups only at four discrete tiers', async () => {
  const root = createRoot(document.getElementById('root'));
  await act(async () => {
    root.render(React.createElement(Globe3D, { cases: [makeCase('a', 0, 0), makeCase('b', 0, 0), makeCase('c', 0, 0.01), makeCase('d', 0, 2), makeCase('e', 0, 6)], selectedId: 'a', onSelect() {}, flyToNonce: 0, showAllRoutes: false }));
  });
  const zoom = async (altitude) => {
    await act(async () => {
      methods.pointOfView({ lat: 0, lng: 0, altitude });
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
    return [...document.querySelectorAll('.globe-marker')];
  };
  assert.equal((await zoom(2.4)).length, 1);
  const regional = await zoom(1.3);
  assert.equal(regional.length, 2);
  assert.deepEqual(await zoom(1.1), regional, 'Same-tier zoom must preserve the actual buttons');
  assert.equal((await zoom(0.6)).length, 3);
  assert.equal((await zoom(0.2)).length, 4);
  assert.equal(document.querySelectorAll('.globe-marker.is-cluster').length, 1);
  await act(async () => { root.unmount(); });
});

test('Strict Mode cancels pending initialization and applies latest props when ready', async (t) => {
  deferInit = true;
  t.after(() => { deferInit = false; });
  const root = createRoot(document.getElementById('root'));
  t.after(async () => { await act(async () => { root.unmount(); }); });
  const firstSelected = [], latestSelected = [];
  const a = makeCase('a', 0, 0), b = makeCase('b', 10, 20);
  a.relatedLocations = [{ latitude: 0, longitude: 30, label: 'Related place' }];
  const props = { cases: [a, b], selectedId: 'a', onSelect: (id) => firstSelected.push(id), flyToNonce: 0, showAllRoutes: false };
  const before = instances.length;
  await act(async () => { root.render(React.createElement(React.StrictMode, null, React.createElement(Globe3D, props))); });
  assert.equal(instances.length, before + 2);
  const cancelled = instances[before], active = instances[before + 1];
  assert.equal(cancelled.disposed, 1);
  assert.ok(document.querySelector('[role="status"]'));
  await act(async () => {
    root.render(React.createElement(React.StrictMode, null, React.createElement(Globe3D, { ...props, selectedId: 'b', onSelect: (id) => latestSelected.push(id), flyToNonce: 1 })));
    resizeObservers.at(-1).callback([{ contentRect: { width: 500 } }]);
    cancelled.finish();
  });
  assert.ok(document.querySelector('[role="status"]'), 'A stale init must not mark the active renderer ready');
  assert.equal(instances.length, before + 2, 'Changing callbacks must not recreate the renderer');
  await act(async () => { active.finish(); });
  assert.equal(document.querySelector('[role="status"]'), null);
  assert.deepEqual(active.sizes.at(-1), [500, 360]);
  assert.equal(active.routeUpdates.at(-1).length, 0, 'Route updates must use the selection changed during initialization');
  assert.deepEqual(active.flyCalls, [[{ lat: 10, lng: 20, altitude: 1.4 }, 900]]);
  await act(async () => { active.options.onSelect('a'); });
  assert.deepEqual(firstSelected, []);
  assert.deepEqual(latestSelected, ['a']);
  await act(async () => { visibilityObservers.at(-1).callback([{ isIntersecting: false }]); });
  assert.equal(active.pauseUpdates.at(-1), true);
  await act(async () => { visibilityObservers.at(-1).callback([{ isIntersecting: true }]); });
  assert.equal(active.pauseUpdates.at(-1), false);
  window.matchMedia = () => ({ matches: true });
  t.after(() => { window.matchMedia = () => ({ matches: false }); });
  await act(async () => {
    root.render(React.createElement(React.StrictMode, null, React.createElement(Globe3D, { ...props, flyToNonce: 2 })));
  });
  assert.deepEqual(active.flyCalls.at(-1), [{ lat: 0, lng: 0, altitude: 1.4 }, 0]);
});

test('renderer failure can retry and route tooltip uses safe React text', async (t) => {
  deferInit = true;
  t.after(() => { deferInit = false; });
  const root = createRoot(document.getElementById('root'));
  t.after(async () => { await act(async () => { root.unmount(); }); });
  const props = { cases: [makeCase('a', 0, 0)], selectedId: 'a', onSelect() {}, flyToNonce: 0, showAllRoutes: false };
  await act(async () => { root.render(React.createElement(Globe3D, props)); });
  const failed = instances.at(-1);
  await act(async () => { failed.fail(new Error('GPU unavailable')); });
  assert.ok(document.querySelector('[role="alert"]'));
  assert.equal(failed.disposed, 1);
  await act(async () => { document.querySelector('[role="alert"] button').click(); });
  const retry = instances.at(-1);
  assert.notEqual(retry, failed);
  await act(async () => { retry.finish(); });
  assert.equal(document.querySelector('[role="alert"]'), null);
  await act(async () => { retry.options.onHover({ route: { caseTitle: '<img src=x onerror=alert(1)>', caseId: 'a' }, x: 40, y: 40 }); });
  assert.match(document.querySelector('[role="tooltip"]').textContent, /<img/);
  assert.equal(document.querySelector('[role="tooltip"] img'), null);
  await act(async () => { failed.options.onHover({ route: { caseTitle: 'Stale', caseId: 'a' }, x: 40, y: 40 }); });
  assert.doesNotMatch(document.querySelector('[role="tooltip"]').textContent, /Stale/);
});

test('historical snapshots retain borders and labels while loading or retrying and reject stale responses', async (t) => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  const urls = [];
  globalThis.fetch = (url, options) => {
    urls.push(url);
    if (!url.includes('/historical/')) return originalFetch(url, options);
    return new Promise((resolve) => requests.push({ url, signal: options.signal, resolve }));
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const root = createRoot(document.getElementById('root'));
  t.after(async () => { await act(async () => root.unmount()); });
  const props = { cases: [], selectedId: null, onSelect() {}, flyToNonce: 0, showAllRoutes: false };
  const render = async (mapYear) => act(async () => root.render(React.createElement(Globe3D, { ...props, mapYear })));
  const settle = async () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 180)); });
  const map = (name) => ({ type: 'FeatureCollection', features: [], labels: [{ name, lat: 0, lng: 0, area: 1000 }] });
  await render(1800);
  const renderer = instances.at(-1);
  assert.match(requests.at(-1)?.url ?? '', /world_1800/, 'A snapshot starts fetching immediately, without waiting for the slider to settle');
  await settle();
  const stale = requests.at(-1);
  assert.match(stale.url, /world_1800/);
  await render(1815);
  assert.equal(stale.signal.aborted, true);
  assert.match(requests.at(-1)?.url ?? '', /world_1815/, 'Crossing another snapshot date immediately starts its request');
  await settle();
  const current = requests.at(-1);
  assert.match(current.url, /world_1815/);
  const data = map('<img src=x onerror=alert(1)>');
  await act(async () => current.resolve({ ok: true, json: async () => data }));
  assert.strictEqual(renderer.historyUpdates.at(-1), data);
  assert.match(document.body.textContent, /circa 1,815 CE/);
  assert.equal(document.querySelector('.globe-country-label img'), null);
  await act(async () => stale.resolve({ ok: true, json: async () => map('Stale') }));
  assert.strictEqual(renderer.historyUpdates.at(-1), data);
  const count = requests.length;
  await render(1820);
  await settle();
  assert.equal(requests.length, count, 'Same snapshot years must not refetch');
  await render(null);
  assert.equal(renderer.historyUpdates.at(-1), undefined);
  assert.equal(document.querySelector('.globe-country-label'), null);
  await render(1815);
  await settle();
  assert.equal(requests.length, count, 'Returning to a cached snapshot must not refetch');
  assert.strictEqual(renderer.historyUpdates.at(-1), data);
  await render(1900);
  const updates = renderer.historyUpdates.length;
  assert.strictEqual(renderer.historyUpdates.at(-1), data, 'Old boundaries remain while the next snapshot loads');
  assert.ok(document.querySelector('.globe-country-label'), 'Old labels remain alongside their borders');
  assert.match(document.body.textContent, /circa 1,815 CE/);
  assert.match(document.body.textContent, /Loading historical regions · 1,900 CE/);
  await settle();
  assert.equal(renderer.historyUpdates.length, updates, 'Fetching must not clear or rebuild the visible borders');
  await act(async () => requests.at(-1).resolve({ ok: false }));
  assert.match(document.body.textContent, /Historical regions could not load/);
  assert.strictEqual(renderer.historyUpdates.at(-1), data, 'A failed load preserves the old borders');
  const retry = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Retry');
  await act(async () => retry.click());
  assert.strictEqual(renderer.historyUpdates.at(-1), data, 'Retry does not clear the old borders');
  await settle();
  const recovered = map('Recovered');
  await act(async () => requests.at(-1).resolve({ ok: true, json: async () => recovered }));
  assert.strictEqual(renderer.historyUpdates.at(-1), recovered);
  assert.match(document.body.textContent, /circa 1,900 CE/);
  assert.match(document.querySelector('.globe-country-label').textContent, /Recovered/);
  assert.doesNotMatch(document.body.textContent, /could not load/);
  await render(1914);
  await settle();
  const superseded = requests.at(-1);
  await render(1920);
  assert.equal(superseded.signal.aborted, true);
  await settle();
  const latest = requests.at(-1);
  await act(async () => superseded.resolve({ ok: true, json: async () => map('Outdated') }));
  assert.strictEqual(renderer.historyUpdates.at(-1), recovered, 'A cancelled response cannot replace the last loaded snapshot');
  const latestData = map('Latest');
  await act(async () => latest.resolve({ ok: true, json: async () => latestData }));
  assert.strictEqual(renderer.historyUpdates.at(-1), latestData);
  assert.match(document.body.textContent, /circa 1,920 CE/);
  const fetched = requests.length;
  await render(1900);
  await settle();
  assert.equal(requests.length, fetched, 'Cached snapshots swap without another request');
  assert.strictEqual(renderer.historyUpdates.at(-1), recovered);
  await render(1930);
  assert.strictEqual(renderer.historyUpdates.at(-1), recovered, 'A cached snapshot becomes the retained map for the next load');
  assert.match(document.body.textContent, /circa 1,900 CE/);
  assert.equal(instances.at(-1), renderer, 'Timeline changes must preserve the renderer and camera');
  assert.ok(urls.every((url) => url.includes('/data/historical/')), 'The globe uses one historical dataset without requesting a separate coastline');
});

test('fetched snapshots swap only after their background geometry is ready', async (t) => {
  const originalFetch = globalThis.fetch;
  deferGeometry = true;
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ type: 'FeatureCollection', features: [], labels: [] }) });
  t.after(() => { globalThis.fetch = originalFetch; deferGeometry = false; });
  const root = createRoot(document.getElementById('root'));
  t.after(async () => { await act(async () => root.unmount()); });
  const props = { cases: [], selectedId: null, onSelect() {}, flyToNonce: 0, showAllRoutes: false };
  const render = async (mapYear) => act(async () => root.render(React.createElement(Globe3D, { ...props, mapYear })));
  await render(2010);
  const renderer = instances.at(-1);
  assert.equal(renderer.historyUpdates.at(-1), undefined, 'Fetching must not trigger synchronous geometry construction');
  const first = geometryRequests.at(-1);
  await act(async () => first.resolve(preparedGeometry));
  assert.strictEqual(renderer.historyUpdates.at(-1), first.map);
  await render(1960);
  const stale = geometryRequests.at(-1);
  assert.strictEqual(renderer.historyUpdates.at(-1), first.map, 'Visible geometry remains usable while the worker is running');
  await render(1945);
  assert.equal(stale.signal.aborted, true);
  const latest = geometryRequests.at(-1);
  await act(async () => stale.resolve(preparedGeometry));
  assert.strictEqual(renderer.historyUpdates.at(-1), first.map);
  await act(async () => latest.resolve(preparedGeometry));
  assert.strictEqual(renderer.historyUpdates.at(-1), latest.map);
  assert.match(document.body.textContent, /circa 1,945 CE/);
});
