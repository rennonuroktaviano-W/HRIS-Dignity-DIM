// Membaca isi sel file .xlsx tanpa pustaka tambahan.
import { inflateRawSync } from "node:zlib";

const END = 0x06054b50;
const ENTRY = 0x02014b50;

/** Mengambil satu file dari dalam zip. */
function unzip(buffer) {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== END) end--;
  if (end < 0) throw new Error("File itu bukan Excel .xlsx.");
  const entries = new Map();
  let at = buffer.readUInt32LE(end + 16);
  for (let left = buffer.readUInt16LE(end + 10); left > 0; left--) {
    if (buffer.readUInt32LE(at) !== ENTRY) throw new Error("File Excel rusak.");
    const nameLength = buffer.readUInt16LE(at + 28);
    entries.set(buffer.toString("utf8", at + 46, at + 46 + nameLength), at);
    at +=
      46 +
      nameLength +
      buffer.readUInt16LE(at + 30) +
      buffer.readUInt16LE(at + 32);
  }
  return (name) => {
    const entry = entries.get(name);
    if (entry === undefined) return "";
    const local = buffer.readUInt32LE(entry + 42);
    const start =
      local +
      30 +
      buffer.readUInt16LE(local + 26) +
      buffer.readUInt16LE(local + 28);
    const data = buffer.subarray(start, start + buffer.readUInt32LE(entry + 20));
    const isPacked = buffer.readUInt16LE(entry + 10) === 8;
    return (isPacked ? inflateRawSync(data) : data).toString("utf8");
  };
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decode = (text) =>
  text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) =>
    name
      ? (ENTITIES[name] ?? all)
      : String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10)),
  );

const attribute = (tag, name) =>
  decode(new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? "");

const textOf = (xml) =>
  decode(
    [...xml.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)]
      .map(([, text]) => text)
      .join(""),
  );

const columnOf = (reference) =>
  [...reference.replace(/\d/g, "")].reduce(
    (total, letter) => total * 26 + letter.charCodeAt(0) - 64,
    0,
  );

/**
 * Isi setiap lembar: nomor baris, lalu nomor kolom, mulai dari 1.
 * Angka dan tanggal menjadi number, sisanya teks. Sel kosong tidak ada.
 * @returns {Map<string, Map<number, Map<number, string | number>>>}
 */
export function readWorkbook(buffer) {
  const read = unzip(buffer);
  const shared = [
    ...read("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g),
  ].map(([, item]) => textOf(item.replace(/<rPh[\s\S]*?<\/rPh>/g, "")));
  const targets = new Map(
    [...read("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\s[^>]*>/g)].map(
      ([tag]) => [attribute(tag, "Id"), attribute(tag, "Target")],
    ),
  );
  const sheets = new Map();
  for (const [tag] of read("xl/workbook.xml").matchAll(/<sheet\s[^>]*>/g)) {
    const target = targets.get(attribute(tag, "r:id"));
    const xml = read(target.startsWith("/") ? target.slice(1) : `xl/${target}`);
    const rows = new Map();
    for (const [, open, body] of xml.matchAll(
      /<c(\s[^>]*[^/])>([\s\S]*?)<\/c>/g,
    )) {
      const type = attribute(open, "t");
      const raw = /<v(?:\s[^>]*)?>([^<]*)<\/v>/.exec(body)?.[1];
      let value;
      if (type === "inlineStr") value = textOf(body);
      else if (raw === undefined) continue;
      else if (type === "s") value = shared[Number(raw)];
      else if (type === "str" || type === "e" || type === "b") value = decode(raw);
      else value = Number(raw);
      if (typeof value === "string") value = value.trim();
      if (value === "") continue;
      const reference = attribute(open, "r");
      const row = Number(reference.replace(/\D/g, ""));
      if (!rows.has(row)) rows.set(row, new Map());
      rows.get(row).set(columnOf(reference), value);
    }
    sheets.set(attribute(tag, "name"), rows);
  }
  return sheets;
}
