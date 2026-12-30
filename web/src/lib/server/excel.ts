// Membaca isi sel file .xlsx tanpa pustaka tambahan.
import "server-only";
import { inflateRawSync } from "node:zlib";
import { ApiError, invalid } from "./api";

export type Cells = Map<number, string | number>;
/** Nomor baris, lalu nomor kolom, mulai dari 1. */
export type Sheet = Map<number, Cells>;

const END = 0x06054b50;
const ENTRY = 0x02014b50;
/** Menolak file kecil yang isinya membengkak saat dibuka. */
const MAX_BYTES = 64 * 1024 * 1024;

/** Mengambil satu file dari dalam zip. */
function unzip(buffer: Buffer) {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== END) end--;
  if (end < 0) throw invalid("File itu bukan Excel .xlsx.", "file_type");
  const entries = new Map<string, number>();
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
  return (name: string) => {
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
    return (
      isPacked ? inflateRawSync(data, { maxOutputLength: MAX_BYTES }) : data
    ).toString("utf8");
  };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decode = (text: string) =>
  text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) =>
    name
      ? (ENTITIES[name] ?? all)
      : String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10)),
  );

const attribute = (tag: string, name: string) =>
  decode(new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? "");

const textOf = (xml: string) =>
  decode(
    [...xml.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)]
      .map(([, text]) => text)
      .join(""),
  );

const columnOf = (reference: string) =>
  [...reference.replace(/\d/g, "")].reduce(
    (total, letter) => total * 26 + letter.charCodeAt(0) - 64,
    0,
  );

/**
 * Isi setiap lembar menurut namanya. Angka dan tanggal menjadi number, sisanya
 * teks. Sel kosong tidak ada.
 */
export function readWorkbook(buffer: Buffer): Map<string, Sheet> {
  try {
    return parse(buffer);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw invalid("File Excel itu tidak bisa dibaca. Coba simpan ulang.", "file_type");
  }
}

function parse(buffer: Buffer) {
  const read = unzip(buffer);
  const shared = [
    ...read("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g),
  ].map(([, item]) => textOf(item.replace(/<rPh[\s\S]*?<\/rPh>/g, "")));
  const targets = new Map(
    [...read("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\s[^>]*>/g)].map(
      ([tag]) => [attribute(tag, "Id"), attribute(tag, "Target")],
    ),
  );
  const sheets = new Map<string, Sheet>();
  for (const [tag] of read("xl/workbook.xml").matchAll(/<sheet\s[^>]*>/g)) {
    const target = targets.get(attribute(tag, "r:id"))!;
    const xml = read(target.startsWith("/") ? target.slice(1) : `xl/${target}`);
    const rows: Sheet = new Map();
    for (const [, open, body] of xml.matchAll(
      /<c(\s[^>]*[^/])>([\s\S]*?)<\/c>/g,
    )) {
      const type = attribute(open, "t");
      const raw = /<v(?:\s[^>]*)?>([^<]*)<\/v>/.exec(body)?.[1];
      let value: string | number;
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
      rows.get(row)!.set(columnOf(reference), value);
    }
    sheets.set(attribute(tag, "name"), rows);
  }
  return sheets;
}
