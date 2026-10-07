import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareHistoricalGeometry } from '../lib/prepare-historical-geometry.ts';
import { createHistoricalLandObject } from '../lib/land-geometry.mjs';

const workers = [];
globalThis.Worker = class {
  terminated = 0;
  constructor(url, options) { this.url = url; this.options = options; workers.push(this); }
  postMessage(map) { this.map = map; }
  terminate() { this.terminated++; }
};
const makeMap = () => ({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: { BORDERPRECISION: 3 }, geometry: { type: 'Polygon', coordinates: [[[20, 10], [21, 10], [21, 11], [20, 10]]] } }], labels: [] });

test('worker builds transferable buffers and the renderer consumes them without triangulation', async () => {
  const messages = [];
  globalThis.self = { postMessage: (message, transfer) => messages.push({ message, transfer }) };
  await import('../lib/historical-geometry.worker.ts');
  const map = makeMap();
  self.onmessage({ data: map });
  const { message: { geometry }, transfer } = messages[0];
  assert.ok(geometry.positions instanceof Float32Array);
  assert.ok(geometry.indices instanceof Uint32Array);
  assert.ok(geometry.indices.length > 0);
  assert.equal(transfer.length, 5);
  for (const values of Object.values(geometry)) assert.ok(transfer.includes(values.buffer));
  const prepared = await (async () => {
    const pending = prepareHistoricalGeometry(map, new AbortController().signal);
    const worker = workers.at(-1);
    assert.equal(worker.map, map);
    assert.equal(worker.options.type, 'module');
    worker.onmessage({ data: { geometry } });
    assert.equal(worker.terminated, 1);
    return pending;
  })();
  const count = workers.length;
  assert.equal(await prepareHistoricalGeometry(map, new AbortController().signal), prepared);
  assert.equal(workers.length, count, 'Cached snapshots do not start another worker');
  // Throw if the render path attempts to read GeoJSON for triangulation.
  const unreadable = { get features() { throw new Error('Main-thread triangulation'); } };
  const object = createHistoricalLandObject(unreadable, prepared);
  assert.equal(object.children[0].geometry.index.count, geometry.indices.length);
  assert.ok(object.children[0].geometry.index.isBufferAttribute, 'Transferred indices must become a GPU buffer attribute');
  assert.deepEqual(object.children[0].geometry.attributes.position.array, geometry.positions);
  object.children.forEach((child) => { child.geometry.dispose(); child.material.dispose(); });
});

test('changing years cancels running geometry work and ignores its late response', async () => {
  const controller = new AbortController();
  const pending = prepareHistoricalGeometry(makeMap(), controller.signal);
  const worker = workers.at(-1);
  const check = assert.rejects(pending, { name: 'AbortError' });
  controller.abort();
  assert.equal(worker.terminated, 1);
  worker.onmessage({ data: { geometry: {} } });
  await check;
  await assert.rejects(prepareHistoricalGeometry(makeMap(), controller.signal), { name: 'AbortError' });
});

test('worker errors reject cleanly, terminate work, and allow a fresh retry', async () => {
  const map = makeMap();
  const pending = prepareHistoricalGeometry(map, new AbortController().signal);
  const worker = workers.at(-1);
  const check = assert.rejects(pending, /Could not prepare/);
  worker.onmessage({ data: { error: 'Could not prepare' } });
  await check;
  assert.equal(worker.terminated, 1);
  const retry = prepareHistoricalGeometry(map, new AbortController().signal);
  assert.notEqual(workers.at(-1), worker);
  const retryCheck = assert.rejects(retry, /Worker crashed/);
  workers.at(-1).onerror({ message: 'Worker crashed' });
  await retryCheck;
  assert.equal(workers.at(-1).terminated, 1);
});
