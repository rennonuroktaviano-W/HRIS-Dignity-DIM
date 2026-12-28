import { deflateSync } from "node:zlib";
import { fitText, textWidth, toLatin } from "./helvetica";

export type Align = "left" | "center" | "right";

type TextStyle = {
  size?: number;
  bold?: boolean;
  color?: string;
  align?: Align;
  /** Teks yang lebih lebar dari ini dipotong. */
  max?: number;
};

export type Picture = { jpeg: Buffer; width: number; height: number };

/** Jarak titik kendali supaya empat lengkung menjadi lingkaran. */
const ROUND = 0.5523;

const n = (value: number) => String(Math.round(value * 100) / 100);

const rgb = (hex: string) =>
  [1, 3, 5]
    .map((start) => n(parseInt(hex.slice(start, start + 2), 16) / 255))
    .join(" ");

/**
 * Satu halaman. Titik nol di kiri atas dan satuannya poin, seperti di layar.
 * PDF sendiri menghitung dari kiri bawah, jadi dibalik saat ditulis.
 */
export class PdfPage {
  private readonly parts: string[] = [];

  constructor(
    readonly width: number,
    readonly height: number,
  ) {}

  private y(value: number) {
    return n(this.height - value);
  }

  box(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    radius = 0,
  ) {
    if (width <= 0 || height <= 0) return;
    const r = Math.min(radius, width / 2, height / 2);
    this.parts.push(`${rgb(color)} rg`);
    if (r === 0) {
      this.parts.push(
        `${n(x)} ${this.y(y + height)} ${n(width)} ${n(height)} re f`,
      );
      return;
    }
    const c = r * (1 - ROUND);
    const right = x + width;
    const bottom = y + height;
    const curve = (...points: number[]) =>
      `${points.map((value, index) => (index % 2 ? this.y(value) : n(value))).join(" ")} c`;
    this.parts.push(
      `${n(x + r)} ${this.y(y)} m`,
      `${n(right - r)} ${this.y(y)} l`,
      curve(right - c, y, right, y + c, right, y + r),
      `${n(right)} ${this.y(bottom - r)} l`,
      curve(right, bottom - c, right - c, bottom, right - r, bottom),
      `${n(x + r)} ${this.y(bottom)} l`,
      curve(x + c, bottom, x, bottom - c, x, bottom - r),
      `${n(x)} ${this.y(y + r)} l`,
      curve(x, y + c, x + c, y, x + r, y),
      "f",
    );
  }

  line(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    { width = 0.7, isDashed = false } = {},
  ) {
    this.parts.push(
      `${rgb(color)} RG ${n(width)} w [${isDashed ? "3 2.5" : ""}] 0 d`,
      `${n(x1)} ${this.y(y1)} m ${n(x2)} ${this.y(y2)} l S`,
    );
  }

  /** `y` adalah garis tempat huruf berdiri. */
  text(value: string | number, x: number, y: number, style: TextStyle = {}) {
    const { size = 9, bold = false, color = "#000000", align, max } = style;
    const full = String(value);
    const text = max === undefined ? full : fitText(full, max, size, bold);
    const width = align ? textWidth(text, size, bold) : 0;
    const left =
      align === "right" ? x - width : align === "center" ? x - width / 2 : x;
    this.parts.push(
      `BT /${bold ? "F2" : "F1"} ${n(size)} Tf ${rgb(color)} rg ` +
        `${n(left)} ${this.y(y)} Td (${toLatin(text).replace(/[\\()]/g, "\\$&")}) Tj ET`,
    );
  }

  /** Gambar dokumen, satu-satunya yang disediakan `renderPdf`. */
  picture(x: number, y: number, width: number, height: number) {
    this.parts.push(
      `q ${n(width)} 0 0 ${n(height)} ${n(x)} ${this.y(y + height)} cm /Im1 Do Q`,
    );
  }

  get content() {
    return this.parts.join("\n");
  }
}

/** Menyusun halaman menjadi file PDF. */
export function renderPdf(
  pages: PdfPage[],
  title: string,
  picture: Picture | null = null,
): Buffer {
  const objects: Buffer[] = [];
  const add = (body: string | Buffer) => {
    objects.push(typeof body === "string" ? Buffer.from(body, "latin1") : body);
    return objects.length;
  };
  const stream = (dictionary: string, data: Buffer) =>
    add(
      Buffer.concat([
        Buffer.from(`<< ${dictionary} /Length ${data.length} >>\nstream\n`),
        data,
        Buffer.from("\nendstream"),
      ]),
    );

  // Nomor dua objek pertama dipesan dulu karena saling menunjuk.
  const catalog = add("<< /Type /Catalog /Pages 2 0 R >>");
  const tree = add("");
  const [regular, bold] = ["Helvetica", "Helvetica-Bold"].map((name) =>
    add(
      `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`,
    ),
  );
  const image =
    picture &&
    stream(
      `/Type /XObject /Subtype /Image /Width ${picture.width} /Height ${picture.height} ` +
        "/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode",
      picture.jpeg,
    );
  const resources =
    `<< /Font << /F1 ${regular} 0 R /F2 ${bold} 0 R >>` +
    `${image ? ` /XObject << /Im1 ${image} 0 R >>` : ""} >>`;
  const kids = pages.map((page) => {
    const content = stream(
      "/Filter /FlateDecode",
      deflateSync(Buffer.from(page.content, "latin1")),
    );
    return add(
      `<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${n(page.width)} ${n(page.height)}] ` +
        `/Resources ${resources} /Contents ${content} 0 R >>`,
    );
  });
  objects[tree - 1] = Buffer.from(
    `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((id) => `${id} 0 R`).join(" ")}] >>`,
  );
  const info = add(
    `<< /Title (${toLatin(title).replace(/[\\()]/g, "\\$&")}) /Producer (Dignity HRIS) >>`,
  );

  const chunks: Buffer[] = [
    Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1"),
  ];
  const offsets: number[] = [];
  let length = chunks[0].length;
  const write = (chunk: Buffer) => {
    chunks.push(chunk);
    length += chunk.length;
  };
  objects.forEach((body, index) => {
    offsets.push(length);
    write(Buffer.from(`${index + 1} 0 obj\n`));
    write(body);
    write(Buffer.from("\nendobj\n"));
  });
  const start = length;
  write(
    Buffer.from(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
        offsets
          .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
          .join("") +
        `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\n` +
        `startxref\n${start}\n%%EOF\n`,
    ),
  );
  return Buffer.concat(chunks);
}
