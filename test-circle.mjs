import assert from 'node:assert/strict';
import test from 'node:test';
import { h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { Flag, FlagUSSmall, FlagEuropeLarge } from './dist/vue-flag-rollup.esm.js';

test('rectangles retain their viewBox and dimensions by default', async () => {
  const html = await renderToString(h(Flag, { code: 'US', size: 'medium' }));
  assert.match(html, /viewBox="0 0 20 15"/);
  assert.match(html, /width:20px;height:15px/);
});

test('circles use the large drawing, the appropriate crop, and a round inset border', async () => {
  const examples = [
    [Flag, { code: 'FR', size: 'medium' }, '4 0 24 24', 20],
    [Flag, { code: 'USA', size: 'medium' }, '0 0 24 24', 20],
    [Flag, { code: 'US-TX', size: 'large' }, '0 0 24 24', 32],
    [Flag, { code: 'US-RI', size: 'small' }, '4 0 24 24', 16],
    [FlagUSSmall, {}, '0 0 24 24', 16],
    [FlagEuropeLarge, {}, '0 0 24 24', 32],
  ];
  for (const [component, props, box, diameter] of examples) {
    const html = await renderToString(h(component, { ...props, shape: 'circle' }));
    assert.ok(html.includes(`viewBox="${box}"`), box);
    assert.ok(html.includes(`width:${diameter}px;height:${diameter}px`));
    assert.match(html, /border-radius:50%/);
    assert.match(html, /border:1px solid/);
  }
});

test('turning off the border preserves the circular clip', async () => {
  const html = await renderToString(h(Flag, {
    code: 'CA', shape: 'circle', hasBorder: false, hasBorderRadius: false,
  }));
  assert.match(html, /border-radius:50%/);
  assert.doesNotMatch(html, /border:1px solid/);
});
