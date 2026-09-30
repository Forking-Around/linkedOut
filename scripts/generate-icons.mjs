import { deflateSync } from "node:zlib";
import { mkdir, writeFile } from "node:fs/promises";

const palette = {
  ".": [0, 0, 0, 0],
  "g": [23, 48, 39, 255],
  "o": [244, 138, 34, 255],
  "d": [32, 22, 13, 255],
  "c": [255, 240, 207, 255]
};

const pixels = [
  "gggggggggggggggg",
  "gggggggggggggggg",
  "goddggggggggddog",
  "goodogggggodoog",
  "godoooooooooodog",
  "gooodoodoodooog",
  "goooooooooooooog",
  "goooodoooooodoog",
  "gooodooooooodoog",
  "goooooooooooooog",
  "goooccccccooooog",
  "goocccddccccooog",
  "goooccccccooooog",
  "gooooccddcooooog",
  "gggooooooooooggg",
  "gggggggggggggggg"
];

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function png(size) {
  const rows = [];
  for (let y = 0; y < size; y += 1) {
    const row = [0];
    for (let x = 0; x < size; x += 1) {
      const source = pixels[Math.floor((y / size) * 16)]?.[Math.floor((x / size) * 16)] ?? ".";
      row.push(...(palette[source] ?? palette["."]));
    }
    rows.push(Buffer.from(row));
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

await mkdir("assets/icons", { recursive: true });
await Promise.all([16, 32, 48, 128].map((size) => writeFile(`assets/icons/icon-${size}.png`, png(size))));
