#!/usr/bin/env node
/** Verify the Studio's generated CI artifact independently of the browser harness. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { imageInfo } from '../src/images.mjs';

const dir = resolve(process.argv[2] || 'examples/demo/out/editorial-preview');
const project = JSON.parse(readFileSync(join(dir, 'editorial-project.json'), 'utf8'));
assert.equal(project.version, 1, 'Project schema version');
assert.ok(Array.isArray(project.slides), 'Editable slides');
const required = [
  '01-editorial-hero', '02-diagonal-android', '03-wide-multi-device',
  '04-oblique-editorial-hero', '05-continuous-panorama', '08-device-frame-library',
  '09-device-shell-hero', '10-front-view-device-frames', '11-front-view-hero',
  '12-corrected-duo-front',
];
const slides = new Map(project.slides.map(slide => [slide.name, slide]));
for (const name of required) assert.ok(slides.has(name), 'Missing Studio slide: ' + name);
assert.equal(project.slides.length, slides.size, 'Unique slide names');

function readPng(name, width, height) {
  const bytes = readFileSync(join(dir, name));
  const info = imageInfo(bytes);
  assert.equal(info?.format, 'png', name + ' must be PNG');
  assert.equal(info.width, width, name + ' width');
  assert.equal(info.height, height, name + ' height');
  assert.equal(info.alpha, false, name + ' must be opaque RGB');
  assert.equal(bytes[25], 2, name + ' must use PNG RGB color type');
  return bytes;
}
for (const slide of project.slides) {
  assert.match(slide.name, /^[A-Za-z0-9_.-]+$/, 'Safe demo name');
  assert.ok(Number.isInteger(slide.width) && Number.isInteger(slide.height), 'Integer dimensions');
  assert.ok(Array.isArray(slide.layers) && slide.layers.length > 0, 'Editable layers: ' + slide.name);
  readPng(slide.name + '.png', slide.width, slide.height);
}

const panorama = slides.get('05-continuous-panorama');
assert.equal(panorama.panels, 2);
assert.equal(panorama.width, 2412);
assert.equal(panorama.height, 2622);
const images = [1, 2].map(n => readPng('06-continuous-panel-0' + n + '.png', 1206, 2622));
const zip = readFileSync(join(dir, '05-continuous-panorama-panels.zip'));
let offset = 0;
for (let i = 0; i < images.length; i++) {
  assert.equal(zip.readUInt32LE(offset), 0x04034b50, 'ZIP file header');
  assert.equal(zip.readUInt16LE(offset + 8), 0, 'Stored ZIP member');
  const compressed = zip.readUInt32LE(offset + 18);
  const length = zip.readUInt16LE(offset + 26), extra = zip.readUInt16LE(offset + 28);
  const name = zip.toString('utf8', offset + 30, offset + 30 + length);
  const start = offset + 30 + length + extra;
  assert.match(name, new RegExp('-0' + (i + 1) + '-1206x2622\\.png$'), 'Ordered ZIP file');
  assert.ok(zip.subarray(start, start + compressed).equals(images[i]), 'ZIP panel bytes match PNG');
  offset = start + compressed;
}
assert.equal(zip.readUInt32LE(offset), 0x02014b50, 'Exactly two local ZIP members');
for (const name of ['05-editor-studio.png', '07-panorama-studio.png']) {
  const info = imageInfo(readFileSync(join(dir, name)));
  assert.equal(info?.format, 'png', name);
  assert.ok(info.width > 0 && info.height > 0, name + ' dimensions');
}
const front = slides.get('10-front-view-device-frames').layers.filter(layer => layer.type === 'image');
assert.equal(new Set(front.map(layer => layer.frame)).size, 6, 'Six device families');
for (const layer of front) assert.deepEqual([layer.angle, layer.skewX, layer.skewY, layer.squeeze, layer.depth], [0, 0, 0, 1, 0]);
const duo = slides.get('12-corrected-duo-front');
const duoLayers = duo.layers.filter(layer => layer.type === 'image');
assert.equal(duoLayers.length, 2, 'Two Duo states');
for (const layer of duoLayers) {
  const info = imageInfo(Buffer.from(layer.src.split(',')[1], 'base64'));
  const outer = layer.frame === 'duo-outer';
  assert.deepEqual([info.width, info.height], outer ? [1398, 2034] : [2670, 1878], 'Native Duo demo pixels');
  assert.ok(Math.abs((layer.w * duo.width) / (layer.h * duo.height) - info.width / info.height) < 1e-6, 'Native box aspect ratio');
}
console.log('Studio artifact verified: ' + slides.size + ' opaque masters, two exact ZIP panel files, editable JSON, inspector previews, device families and native Duo captures.');
