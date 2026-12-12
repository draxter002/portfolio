import fs from "fs";
import path from "path";
import zlib from "zlib";

function crc32(buf: Buffer): number {
  let table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ (-1)) >>> 0;
}

function makeChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  const crcVal = crc32(Buffer.concat([typeBuf, data]));
  crcBuf.writeUInt32BE(crcVal, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createGradientPng(width: number, height: number, r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const ihdrChunk = makeChunk("IHDR", ihdr);

  // Raw image data with filter type 0 for each scanline
  const scanlineLength = 1 + width * 3;
  const rawData = Buffer.alloc(scanlineLength * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * scanlineLength;
    rawData[rowOffset] = 0; // None filter
    const t = y / height;
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 3;
      const xt = x / width;
      rawData[pxOffset] = Math.min(255, Math.round(r * (0.8 + 0.4 * xt)));
      rawData[pxOffset + 1] = Math.min(255, Math.round(g * (0.8 + 0.4 * xt)));
      rawData[pxOffset + 2] = Math.min(255, Math.round(b * (0.8 + 0.4 * xt)));
    }
  }

  const idatData = zlib.deflateSync(rawData);
  const idatChunk = makeChunk("IDAT", idatData);
  const iendChunk = makeChunk("IEND", Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const outDir = path.join(process.cwd(), "public");
const projectsDir = path.join(outDir, "projects");

if (!fs.existsSync(projectsDir)) {
  fs.mkdirSync(projectsDir, { recursive: true });
}

// 1. LeetRevision (indigo/violet)
fs.writeFileSync(
  path.join(projectsDir, "leetrevision.png"),
  createGradientPng(800, 450, 49, 46, 129, 99, 102, 241)
);

// 2. MediAssist (emerald/cyan)
fs.writeFileSync(
  path.join(projectsDir, "mediassist.png"),
  createGradientPng(800, 450, 6, 78, 59, 16, 185, 129)
);

// 3. Steganography (dark slate/purple)
fs.writeFileSync(
  path.join(projectsDir, "steganography.png"),
  createGradientPng(800, 450, 15, 23, 42, 124, 58, 237)
);

// 4. AccessAudit (amber/blue)
fs.writeFileSync(
  path.join(projectsDir, "accessaudit.png"),
  createGradientPng(800, 450, 30, 58, 138, 245, 158, 11)
);

// 5. OG Image
fs.writeFileSync(
  path.join(outDir, "og.png"),
  createGradientPng(1200, 630, 15, 23, 42, 37, 99, 235)
);

// 6. Avatar
fs.writeFileSync(
  path.join(outDir, "avatar.png"),
  createGradientPng(400, 400, 30, 41, 59, 59, 130, 246)
);

console.log("Successfully generated placeholder project images, og.png, and avatar.png");
