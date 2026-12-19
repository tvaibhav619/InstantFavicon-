/**
 * Zero-dependency client-side multi-resolution ICO binary encoder.
 * Packs multiple PNG frames (e.g. 16x16, 32x32, 48x48) into a valid
 * Windows Icon (.ico) file using modern PNG-in-ICO format (Vista+).
 */

export interface IcoFrameInput {
  width: number;
  height: number;
  pngBytes: Uint8Array;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function isPng(bytes: Uint8Array): boolean {
  if (bytes.length < 8) return false;
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return false;
  }
  return true;
}

export function encodeIco(frames: IcoFrameInput[]): Uint8Array {
  if (!frames || frames.length === 0) {
    throw new Error('encodeIco requires at least one PNG frame.');
  }

  for (const frame of frames) {
    if (frame.width < 1 || frame.width > 256 || frame.height < 1 || frame.height > 256) {
      throw new Error(`Invalid ICO frame dimensions: ${frame.width}x${frame.height}. Must be 1..256.`);
    }
    if (!isPng(frame.pngBytes)) {
      throw new Error(`Frame ${frame.width}x${frame.height} is not valid PNG data.`);
    }
  }

  const headerSize = 6;
  const entrySize = 16;
  const directorySize = headerSize + entrySize * frames.length;
  const totalPayloadSize = frames.reduce((sum, f) => sum + f.pngBytes.byteLength, 0);
  const buffer = new ArrayBuffer(directorySize + totalPayloadSize);
  const view = new DataView(buffer);
  const output = new Uint8Array(buffer);

  // ICONDIR header (6 bytes)
  view.setUint16(0, 0, true); // idReserved: must be 0
  view.setUint16(2, 1, true); // idType: 1 for ICO
  view.setUint16(4, frames.length, true); // idCount: number of images

  let currentOffset = directorySize;

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    const entryOffset = headerSize + i * entrySize;

    // In ICO format, 256px is encoded as 0
    const wByte = frame.width === 256 ? 0 : frame.width;
    const hByte = frame.height === 256 ? 0 : frame.height;

    view.setUint8(entryOffset + 0, wByte); // bWidth
    view.setUint8(entryOffset + 1, hByte); // bHeight
    view.setUint8(entryOffset + 2, 0); // bColorCount (0 = >=8bpp)
    view.setUint8(entryOffset + 3, 0); // bReserved (0)
    view.setUint16(entryOffset + 4, 1, true); // wPlanes (1)
    view.setUint16(entryOffset + 6, 32, true); // wBitCount (32-bit RGBA)
    view.setUint32(entryOffset + 8, frame.pngBytes.byteLength, true); // dwBytesInRes
    view.setUint32(entryOffset + 12, currentOffset, true); // dwImageOffset

    output.set(frame.pngBytes, currentOffset);
    currentOffset += frame.pngBytes.byteLength;
  }

  return output;
}

export function encodeIcoBlob(frames: IcoFrameInput[]): Blob {
  const bytes = encodeIco(frames);
  const arrayCopy = new Uint8Array(bytes.byteLength);
  arrayCopy.set(bytes);
  return new Blob([arrayCopy], { type: 'image/x-icon' });
}
