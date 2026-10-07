import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { EventDispatcher, Vector3 } from 'three';

const dom = new JSDOM('<div id="host"></div>');
globalThis.window = dom.window;
globalThis.document = dom.window.document;
const frames = new Map();
let nextFrame = 0;
globalThis.requestAnimationFrame = (callback) => { frames.set(++nextFrame, callback); return nextFrame; };
globalThis.cancelAnimationFrame = (id) => frames.delete(id);

const instances = [];
class FakeGPU {
  backend = { isWebGPUBackend: true };
  domElement = document.createElement('canvas');
  renders = 0;
  disposals = 0;
  constructor(options) {
    instances.push(this);
    if (options.forceWebGL) this.backend = { isWebGPUBackend: false };
    this.initialization = new Promise((resolve) => { this.finishInit = resolve; });
    this.domElement.getBoundingClientRect = () => ({ left: 0, top: 0, right: 800, bottom: 520, width: 800, height: 520 });
  }
  setClearColor() {}
  setPixelRatio() {}
  setSize() {}
  init() { return this.initialization; }
  render(scene) { this.renders++; this.scene = scene; }
  async dispose() { this.disposals++; }
}
class FakeControls extends EventDispatcher {
  enableDamping = true;
  constructor(camera) { super(); this.camera = camera; }
  update() { this.camera.lookAt(0, 0, 0); this.camera.updateMatrixWorld(); return false; }
  dispose() {}
}
mock.module('three/webgpu', { exports: { WebGPURenderer: FakeGPU } });
mock.module('three/addons/controls/OrbitControls.js', { exports: { OrbitControls: FakeControls } });
const { GlobeRenderer } = await import('../lib/globe-renderer.ts');
const host = document.getElementById('host');
const options = { onSelect() {}, onHover() {} };
function flush(now = performance.now()) {
  const callbacks = [...frames.values()];
  frames.clear();
  for (const callback of callbacks) callback(now);
}

test('pending initialization is cancelled without leaving a canvas or scheduling frames', async () => {
  const globe = new GlobeRenderer(host, options);
  const gpu = instances.at(-1);
  const initialization = globe.init();
  const cleanup = globe.dispose();
  assert.equal(host.childElementCount, 0);
  assert.equal(gpu.disposals, 0, 'backend must finish initialization before disposal');
  assert.strictEqual(globe.dispose(), cleanup);
  gpu.finishInit();
  await initialization;
  await cleanup;
  assert.equal(gpu.disposals, 1);
  assert.equal(frames.size, 0);
  assert.equal(gpu.renders, 0);
});

test('actual backend diagnostics, demand rendering, and pause/resume work for both backends', async () => {
  for (const forceWebGL of [false, true]) {
    const globe = new GlobeRenderer(host, { ...options, forceWebGL });
    const gpu = instances.at(-1);
    const initialization = globe.init();
    gpu.finishInit();
    await initialization;
    assert.equal(globe.controls().minDistance, 110);
    assert.equal(gpu.domElement.dataset.renderer, forceWebGL ? 'webgl2' : 'webgpu');
    flush();
    assert.equal(gpu.renders, 1);
    assert.equal(frames.size, 0, 'stationary map must not schedule an endless loop');
    globe.setPaused(true);
    globe.resize(400, 400);
    assert.equal(frames.size, 0);
    globe.setPaused(false);
    flush();
    assert.equal(gpu.renders, 2);
    await globe.dispose();
    assert.equal(host.childElementCount, 0);
  }
});

test('route picking rejects routes behind the globe and clicks after a drag', async () => {
  const selections = [];
  const hovers = [];
  const globe = new GlobeRenderer(host, { onSelect: (id) => selections.push(id), onHover: (hover) => hovers.push(hover) });
  const gpu = instances.at(-1);
  const initialization = globe.init();
  gpu.finishInit();
  await initialization;
  globe.pointOfView({ lat: 0, lng: 0, altitude: 2.4 }, 0);
  const route = (caseId, startLng, endLng) => ({ caseId, caseTitle: caseId, startLat: 0, endLat: 0, startLng, endLng, selected: false });
  const event = (type, x = 400, y = 260) => {
    const target = type === 'pointerup' ? window : gpu.domElement;
    const pointer = new dom.window.MouseEvent(type, { clientX: x, clientY: y, button: 0 });
    Object.defineProperties(pointer, { pointerId: { value: 1 }, pointerType: { value: 'mouse' } });
    target.dispatchEvent(pointer);
  };
  globe.setRoutes([route('back', 170, -170)]);
  event('pointermove');
  assert.equal(hovers.at(-1), null);
  globe.setRoutes([route('front', -10, 10)]);
  event('pointermove');
  assert.equal(hovers.at(-1)?.route.caseId, 'front');
  event('pointerdown');
  event('pointerup');
  assert.deepEqual(selections, ['front']);
  event('pointerdown');
  event('pointermove', 420);
  event('pointerup');
  assert.deepEqual(selections, ['front']);
  await globe.dispose();
});


test('drag rotation slows near the surface and maximum zoom backs off slightly', async () => {
  const globe = new GlobeRenderer(host, options);
  const gpu = instances.at(-1);
  const initialization = globe.init();
  gpu.finishInit();
  await initialization;
  const controls = globe.controls();
  const overviewSpeed = controls.rotateSpeed;
  assert.equal(overviewSpeed, 0.6);
  globe.pointOfView({ lat: 0, lng: 0, altitude: 0.5 }, 0);
  const regionalSpeed = controls.rotateSpeed;
  assert.ok(regionalSpeed < overviewSpeed);
  globe.pointOfView({ lat: 0, lng: 0, altitude: 0 }, 0);
  assert.ok(Math.abs(globe.camera().position.length() - 110) < 1e-8);
  assert.ok(controls.rotateSpeed < regionalSpeed / 3);
  // A wheel/control change updates sensitivity before another drag can start.
  globe.camera().position.setLength(500);
  controls.dispatchEvent({ type: 'change' });
  assert.equal(controls.rotateSpeed, overviewSpeed);
  await globe.dispose();
});

test('historical borders replace and clear without leaking scene resources', async () => {
  const globe = new GlobeRenderer(host, options);
  const gpu = instances.at(-1);
  const initialization = globe.init();
  gpu.finishInit(); await initialization;
  const map = { features: [{ properties: { BORDERPRECISION: 3 }, geometry: { type: 'Polygon', coordinates: [[[0, 0], [2, 0], [2, 2], [0, 0]]] } }] };
  globe.setHistoricalMap(map);
  flush();
  const borders = gpu.scene.getObjectByName('historical geography');
  assert.ok(borders);
  assert.equal(borders.children[0].children.length, 2, 'One fill and one outline share the historical geometry');
  const fill = borders.children[0].children.find((child) => child.isMesh);
  const line = borders.children[0].children.find((child) => child.isLineSegments);
  let geometries = 0, materials = 0;
  line.geometry.addEventListener('dispose', () => geometries++);
  line.material.addEventListener('dispose', () => materials++);
  fill.geometry.addEventListener('dispose', () => geometries++);
  fill.material.addEventListener('dispose', () => materials++);
  globe.setHistoricalMap(undefined);
  flush();
  assert.equal(borders.children.length, 0);
  assert.equal(geometries, 2);
  assert.equal(materials, 2);
  globe.setHistoricalMap(map);
  for (const replacement of borders.children[0].children) {
    replacement.geometry.addEventListener('dispose', () => geometries++);
    replacement.material.addEventListener('dispose', () => materials++);
  }
  await globe.dispose();
  assert.equal(geometries, 4);
  assert.equal(materials, 4);
});

test('only borders crossfade while land stays opaque, finishing idle and releasing old layers', async (t) => {
  const globe = new GlobeRenderer(host, options);
  t.after(() => globe.dispose());
  const gpu = instances.at(-1);
  const initialization = globe.init(); gpu.finishInit(); await initialization;
  const map = { features: [{ properties: { BORDERPRECISION: 3 }, geometry: { type: 'Polygon', coordinates: [[[0, 0], [2, 0], [2, 2], [0, 0]]] } }] };
  globe.setHistoricalMap(map); flush();
  const geography = gpu.scene.getObjectByName('historical geography');
  const previous = geography.children[0];
  let released = 0;
  previous.children[0].geometry.addEventListener('dispose', () => released++);
  const started = performance.now();
  globe.setHistoricalMap(map);
  const next = geography.children[1];
  const previousFill = previous.children.find((child) => child.isMesh);
  const nextFill = next.children.find((child) => child.isMesh);
  const previousBorder = previous.children.find((child) => child.isLine);
  const nextBorder = next.children.find((child) => child.isLine);
  assert.equal(nextFill.material.opacity, 1, 'The new land never fades in');
  assert.equal(nextFill.material.transparent, false);
  assert.equal(previousFill.visible, false, 'Previous land is hidden immediately');
  assert.equal(nextBorder.material.opacity, 0);
  flush(started + 100);
  assert.equal(nextFill.material.opacity, 1);
  assert.equal(nextFill.visible, true);
  assert.equal(previousFill.material.opacity, 1, 'Old land is hidden, never made translucent');
  assert.ok(previousBorder.material.opacity > 0 && previousBorder.material.opacity < 0.55);
  assert.ok(nextBorder.material.opacity > 0 && nextBorder.material.opacity < 0.55);
  assert.equal(released, 0);
  assert.ok(frames.size > 0, 'The demand renderer keeps rendering during a fade');
  flush(started + 250);
  assert.equal(geography.children.length, 1);
  assert.equal(released, 1);
  assert.equal(next.children[0].material.opacity, 1);
  assert.equal(nextBorder.material.opacity, 0.55);
  assert.equal(frames.size, 0, 'The renderer becomes idle when the fade finishes');
  const originalMatchMedia = window.matchMedia;
  t.after(() => { window.matchMedia = originalMatchMedia; });
  window.matchMedia = () => ({ matches: true });
  globe.setHistoricalMap(map);
  assert.equal(geography.children.length, 1, 'Reduced motion swaps immediately');
  assert.equal(geography.children[0].children[0].material.opacity, 1);
});

test('route arrows share one drawable mesh, select their owning case, and release resources on replacement', async () => {
  const selections = [], hovers = [];
  const globe = new GlobeRenderer(host, { onSelect: (id) => selections.push(id), onHover: (hover) => hovers.push(hover) });
  const gpu = instances.at(-1);
  const initialization = globe.init();
  gpu.finishInit(); await initialization;
  globe.pointOfView({ lat: 0, lng: 0, altitude: 2.4 }, 0);
  const routes = [
    { caseId: 'a', caseTitle: 'A', startLat: -10, endLat: -10, startLng: -60, endLng: 60, selected: false },
    { caseId: 'b', caseTitle: 'B', startLat: 10, endLat: 10, startLng: -60, endLng: 60, selected: true },
  ];
  globe.setRoutes(routes); flush();
  const group = gpu.scene.children.find((child) => child.isGroup && child.children.some((object) => object.userData.arrowRoutes));
  const mesh = group.children.find((child) => child.isMesh);
  assert.equal(group.children.length, routes.length + 1, 'All arrows use one extra draw call');
  assert.equal(mesh.material.depthTest, true);
  assert.equal(mesh.material.vertexColors, true);
  assert.equal(frames.size, 1, 'Visible moving arrows schedule the next frame');
  // Disable line picking so these interactions must hit the arrow mesh.
  group.children.filter((child) => child.isLine).forEach((line) => { line.raycast = () => {}; });
  const positions = mesh.geometry.getAttribute('position');
  const center = new Vector3();
  const firstVertex = mesh.userData.arrowRoutes.findIndex((route) => route.caseId === 'b') * 3;
  for (let vertex = firstVertex; vertex < firstVertex + 3; vertex++) center.add(new Vector3().fromBufferAttribute(positions, vertex));
  center.divideScalar(3).project(globe.camera());
  const event = (type) => {
    const pointer = new dom.window.MouseEvent(type, { clientX: (center.x + 1) * 400, clientY: (1 - center.y) * 260, button: 0 });
    Object.defineProperties(pointer, { pointerId: { value: 1 }, pointerType: { value: 'mouse' } });
    (type === 'pointerup' ? window : gpu.domElement).dispatchEvent(pointer);
  };
  event('pointermove');
  assert.equal(hovers.at(-1)?.route.caseId, 'b');
  event('pointerdown'); event('pointerup');
  assert.deepEqual(selections, ['b']);
  let geometryDisposals = 0, materialDisposals = 0;
  mesh.geometry.addEventListener('dispose', () => geometryDisposals++);
  mesh.material.addEventListener('dispose', () => materialDisposals++);
  globe.setRoutes([]); flush();
  assert.equal(group.children.length, 0);
  assert.equal(geometryDisposals, 1);
  assert.equal(materialDisposals, 1);
  await globe.dispose();
});

test('arrow animation advances in place, pauses off screen, and respects live reduced-motion changes', async (t) => {
  const originalMatchMedia = window.matchMedia;
  const query = new dom.window.EventTarget();
  query.matches = false;
  window.matchMedia = () => query;
  t.after(() => { window.matchMedia = originalMatchMedia; });
  const globe = new GlobeRenderer(host, options);
  t.after(() => globe.dispose());
  const gpu = instances.at(-1);
  const initialization = globe.init(); gpu.finishInit(); await initialization;
  globe.pointOfView({ lat: 0, lng: 0, altitude: 2.4 }, 0);
  const route = { caseId: 'a', caseTitle: 'A', startLat: 0, endLat: 0, startLng: -60, endLng: 60, selected: true };
  globe.setRoutes([route]);
  const started = performance.now();
  flush(started);
  const group = gpu.scene.children.find((child) => child.isGroup && child.children.some((object) => object.userData.arrowRoutes));
  const mesh = group.children.find((child) => child.isMesh);
  const attribute = mesh.geometry.getAttribute('position');
  const first = Array.from(attribute.array);
  flush(started + 100);
  assert.equal(mesh.geometry.getAttribute('position'), attribute, 'Animation reuses the GPU attribute');
  assert.notDeepEqual(Array.from(attribute.array), first);
  assert.equal(frames.size, 1);
  globe.setPaused(true);
  const paused = Array.from(attribute.array);
  assert.equal(frames.size, 0);
  flush(started + 60000);
  assert.deepEqual(Array.from(attribute.array), paused);
  globe.setPaused(false);
  flush(started + 60000);
  assert.deepEqual(Array.from(attribute.array), paused, 'Resuming must not jump ahead through hidden time');
  assert.equal(frames.size, 1);
  query.matches = true;
  query.dispatchEvent(new dom.window.Event('change'));
  flush(started + 60100);
  assert.equal(frames.size, 0, 'Reduced motion keeps directional heads static');
  const still = Array.from(attribute.array);
  globe.resize(800, 520); flush(started + 70000);
  assert.deepEqual(Array.from(attribute.array), still);
  query.matches = false;
  query.dispatchEvent(new dom.window.Event('change'));
  flush(started + 70100);
  assert.equal(frames.size, 1);
  globe.pointOfView({ lat: 0, lng: 180, altitude: 2.4 }, 0);
  flush(started + 70200);
  assert.equal(frames.size, 0, 'Routes hidden behind the globe do not keep rendering');
});

test('zoom preserves the arrow batch and physical count, and removal releases its buffers', async (t) => {
  const globe = new GlobeRenderer(host, options);
  t.after(() => globe.dispose());
  const gpu = instances.at(-1);
  const initialization = globe.init(); gpu.finishInit(); await initialization;
  globe.pointOfView({ lat: 0, lng: 0, altitude: 4 }, 0);
  globe.setRoutes([{ caseId: 'long', caseTitle: 'Long', startLat: 0, endLat: 0, startLng: -60, endLng: 60, selected: true }]);
  flush();
  const group = gpu.scene.children.find((child) => child.isGroup && child.children.some((object) => object.userData.arrowRoutes));
  const mesh = group.children.find((child) => child.isMesh);
  const previous = mesh.geometry, initialVertices = previous.getAttribute('position').count;
  let released = 0;
  previous.addEventListener('dispose', () => released++);
  globe.pointOfView({ lat: 0, lng: 0, altitude: 0.6 }, 0); flush();
  assert.equal(group.children.filter((child) => child.isMesh).length, 1);
  assert.equal(mesh.geometry.getAttribute('position').count, initialVertices, 'Zoom does not create additional arrows');
  assert.equal(mesh.geometry, previous);
  assert.equal(released, 0, 'Zoom retains the same physical route buffers');
  assert.ok(mesh.userData.arrowRoutes.every((route) => route.caseId === 'long'));
  const grown = mesh.geometry;
  flush(performance.now() + 100);
  assert.equal(mesh.geometry, grown, 'Animation retains the grown buffer');
  globe.setRoutes([]); flush();
  assert.equal(released, 1, 'Removing the route releases its buffers');
});
