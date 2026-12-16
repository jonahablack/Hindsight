import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';

const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.React = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import('react-dom/client');
const FakeGlobe = ({ cases, selectedId, mapYear, onSelect, flyToNonce }) => React.createElement('div', { 'data-testid': 'globe', 'data-cases': cases.map((c) => c.id).join(','), 'data-selection': selectedId ?? '', 'data-year': mapYear ?? '', 'data-flight': flyToNonce },
  cases.map((c) => React.createElement('button', { key: c.id, onClick: () => onSelect(c.id) }, `Map ${c.title}`)));
mock.module('next/dynamic', { defaultExport: () => FakeGlobe });
mock.module('next/link', { defaultExport: ({ children, href, ...props }) => React.createElement('a', { ...props, href }, children) });
const { default: WorldMap } = await import('../components/WorldMap.tsx');
const makeCase = (id, year) => ({ id, periodStartYear: year, title: `Case ${id}`, period: String(year), geography: 'Place', category: 'knowledge-and-communication', theme: 'signals-sound-and-broadcast', researchStatus: 'prototype-verification-in-progress' });

test('timeline controls keep map cases, selection, and list synchronized', async () => {
  const root = createRoot(document.getElementById('root'));
  await act(async () => root.render(React.createElement(WorldMap, { cases: [makeCase('a', 1517), makeCase('b', 1550), makeCase('c', 1600), makeCase('far', 1100), makeCase('ancient', -300)] })));
  const globe = () => document.querySelector('[data-testid="globe"]');
  const slider = document.querySelector('input[type="range"]');
  const select = document.querySelector('select');
  const chooseWindow = async (value) => act(async () => {
    select.value = value; select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  });
  const moveYear = async (value) => act(async () => {
    Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set.call(slider, value);
    slider.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  });
  assert.equal(select.value, '100');
  assert.deepEqual([...select.options].map((option) => option.value), ['100', '500', '1000']);
  assert.equal(globe().dataset.cases, 'a,b');
  assert.equal(globe().dataset.year, '1517');
  await chooseWindow('500');
  assert.equal(globe().dataset.cases, 'a,b,c');
  assert.equal(slider.disabled, false);
  await chooseWindow('1000');
  assert.equal(globe().dataset.year, '1517', 'Window width must not change the boundary date');
  assert.equal(globe().dataset.cases, 'a,b,c,far');
  assert.equal(slider.disabled, false);
  await chooseWindow('100');
  await act(async () => slider.dispatchEvent(new dom.window.MouseEvent('mousedown', { bubbles: true, buttons: 1 })));
  await moveYear(1600);
  assert.equal(globe().dataset.year, '1600', 'The map year updates from input while the mouse is still held, before change or mouseup');
  assert.equal(globe().dataset.cases, 'b,c');
  assert.equal(globe().dataset.selection, 'b');
  assert.deepEqual([...document.querySelectorAll('ul[aria-label="Cases"] button')].map((button) => button.textContent), ['Case b', 'Case c']);
  await moveYear(-300);
  assert.equal(globe().dataset.year, '-300', 'Further input events keep updating the map in the same drag');
  assert.equal(globe().dataset.cases, 'ancient');
  await moveYear(1000);
  assert.equal(globe().dataset.cases, '');
  assert.equal(globe().dataset.selection, '');
  assert.match(document.body.textContent, /No cases in this time window/);
  await act(async () => slider.dispatchEvent(new dom.window.MouseEvent('mouseup', { bubbles: true })));
  await act(async () => root.unmount());
});

test('case-list and map selections center the timeline without losing long periods or changing window size', async (t) => {
  const root = createRoot(document.getElementById('root'));
  t.after(async () => { await act(async () => root.unmount()); });
  const cases = [
    { ...makeCase('long', 1517), period: '1517–1834' },
    { ...makeCase('decade', 1847), period: '1847–1870s' },
  ];
  await act(async () => root.render(React.createElement(WorldMap, { cases })));
  const globe = () => document.querySelector('[data-testid="globe"]');
  const slider = document.querySelector('input[type="range"]');
  const select = document.querySelector('select');
  await act(async () => {
    select.value = '1000';
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  });
  const listChoice = [...document.querySelectorAll('ul[aria-label="Cases"] button')].find((button) => button.textContent === 'Case decade');
  await act(async () => listChoice.click());
  assert.equal(slider.value, '1863');
  assert.equal(globe().dataset.year, '1863');
  assert.equal(globe().dataset.selection, 'decade');
  assert.equal(globe().dataset.flight, '1', 'List selection still flies to the case');
  assert.equal(select.value, '1000');
  await act(async () => {
    select.value = '100';
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  });
  const mapChoice = [...globe().querySelectorAll('button')].find((button) => button.textContent === 'Map Case long');
  await act(async () => mapChoice.click());
  assert.equal(slider.value, '1676');
  assert.equal(globe().dataset.year, '1676');
  assert.equal(globe().dataset.selection, 'long', 'Centering must not filter out the selected case');
  assert.equal(globe().dataset.flight, '1', 'Map selection preserves the current camera behavior');
  assert.equal(select.value, '100');
  assert.equal(globe().dataset.cases, 'long');
});
