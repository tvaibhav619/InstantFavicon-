import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeIco } from './icoEncoder';

function makeDummyPng(byteCount: number, fillByte = 0x42): Uint8Array {
  const bytes = new Uint8Array(byteCount);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  bytes.fill(fillByte, 8);
  return bytes;
}

test('encodeIco creates valid ICONDIR header and directory entries for 16, 32, 48px frames', () => {
  const f16 = makeDummyPng(64, 0x11);
  const f32 = makeDummyPng(128, 0x22);
  const f48 = makeDummyPng(256, 0x33);

  const ico = encodeIco([
    { width: 16, height: 16, pngBytes: f16 },
    { width: 32, height: 32, pngBytes: f32 },
    { width: 48, height: 48, pngBytes: f48 },
  ]);

  const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);

  // Header: reserved=0, type=1, count=3
  assert.equal(view.getUint16(0, true), 0);
  assert.equal(view.getUint16(2, true), 1);
  assert.equal(view.getUint16(4, true), 3);

  // Directory size = 6 + 3 * 16 = 54
  const dirSize = 54;
  assert.equal(ico.byteLength, dirSize + 64 + 128 + 256);

  // Entry 0 (16x16)
  assert.equal(view.getUint8(6), 16);
  assert.equal(view.getUint8(7), 16);
  assert.equal(view.getUint16(10, true), 1); // planes
  assert.equal(view.getUint16(12, true), 32); // bpp
  assert.equal(view.getUint32(14, true), 64); // size
  assert.equal(view.getUint32(18, true), dirSize); // offset

  // Entry 1 (32x32)
  assert.equal(view.getUint8(22), 32);
  assert.equal(view.getUint8(23), 32);
  assert.equal(view.getUint32(30, true), 128);
  assert.equal(view.getUint32(34, true), dirSize + 64);

  // Entry 2 (48x48)
  assert.equal(view.getUint8(38), 48);
  assert.equal(view.getUint8(39), 48);
  assert.equal(view.getUint32(46, true), 256);
  assert.equal(view.getUint32(50, true), dirSize + 64 + 128);

  // Payload bytes intact
  assert.equal(ico[dirSize + 10], 0x11);
  assert.equal(ico[dirSize + 64 + 10], 0x22);
  assert.equal(ico[dirSize + 64 + 128 + 10], 0x33);
});

test('encodeIco encodes 256x256 dimensions as 0 byte per ICO spec', () => {
  const f256 = makeDummyPng(32);
  const ico = encodeIco([{ width: 256, height: 256, pngBytes: f256 }]);
  assert.equal(ico[6], 0);
  assert.equal(ico[7], 0);
});

test('encodeIco rejects empty frames or non-PNG buffers', () => {
  assert.throws(() => encodeIco([]), /at least one PNG frame/);
  assert.throws(
    () => encodeIco([{ width: 16, height: 16, pngBytes: new Uint8Array([1, 2, 3, 4]) }]),
    /not valid PNG data/
  );
  assert.throws(
    () => encodeIco([{ width: 512, height: 512, pngBytes: makeDummyPng(32) }]),
    /Invalid ICO frame dimensions/
  );
});
