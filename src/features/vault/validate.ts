import sharp from "sharp";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = promisify(execFile);
const limit = 5 * 1024 * 1024;
const forbidden = new Set([
  "/A",
  "/AA",
  "/OpenAction",
  "/JS",
  "/JavaScript",
  "/Launch",
  "/URI",
  "/GoToR",
  "/SubmitForm",
  "/ImportData",
  "/RichMedia",
  "/Movie",
  "/Sound",
  "/EmbeddedFile",
  "/EmbeddedFiles",
  "/EF",
  "/AcroForm",
  "/XFA",
  "/Encrypt",
  "/Filespec",
  "/FileAttachment",
  "/3D",
  "/Rendition",
  "/GoToE",
  "/Action",
]);

async function checkPdf(bytes: Buffer) {
  if (!/%%EOF\s*$/.test(bytes.subarray(-1024).toString("latin1")))
    throw Error("Invalid PDF");
  const dir = await mkdtemp(join(tmpdir(), "ledger-"));
  try {
    const file = join(dir, "document.pdf");
    await writeFile(file, bytes, { mode: 0o600 });
    const options = {
      timeout: 5000,
      maxBuffer: 8 * 1024 * 1024,
      env: { PATH: process.env.PATH, NODE_ENV: process.env.NODE_ENV },
      killSignal: "SIGKILL" as const,
    };
    await run("qpdf", ["--check", file], options);
    const { stdout } = await run(
      "qpdf",
      ["--json", "--json-stream-data=none", file],
      options,
    );
    const parsed = JSON.parse(stdout, (key, value) => {
      if (forbidden.has(key) || forbidden.has(value))
        throw Error("Active content");
      return value;
    });
    if (
      parsed.encrypt?.encrypted !== false ||
      !parsed.pages?.length ||
      parsed.pages.length > 200
    )
      throw Error("Invalid PDF");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function validate(bytes: Buffer, mime: string) {
  if (!bytes.length || bytes.length > limit) throw Error("Invalid size");
  if (
    mime === "application/pdf" &&
    bytes.subarray(0, 5).toString() === "%PDF-"
  ) {
    await checkPdf(bytes);
    return bytes;
  }
  if (!["image/jpeg", "image/png"].includes(mime))
    throw Error("Unsupported format");
  const png = mime === "image/png";
  const magic = png
    ? Buffer.from("89504e470d0a1a0a", "hex")
    : Buffer.from("ffd8ff", "hex");
  if (!bytes.subarray(0, magic.length).equals(magic))
    throw Error("Wrong signature");
  const image = sharp(bytes, {
    limitInputPixels: 24000000,
    failOn: "warning",
  }).rotate();
  const info = await image.metadata();
  if (info.format !== (png ? "png" : "jpeg") || (info.pages ?? 1) > 1)
    throw Error("Unsupported image");
  const clean = await (
    png ? image.png() : image.jpeg({ quality: 90 })
  ).toBuffer();
  if (clean.length > limit) throw Error("Image too large");
  return clean;
}
