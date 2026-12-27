// @vitest-environment node
import { expect, it } from "vitest";
import sharp from "sharp";
import { samplePdf } from "../../../tests/files";
import { validate } from "./validate";

it("keeps a plain PDF byte-identical and rejects actions and malformed files", async () => {
  const pdf = samplePdf();
  expect(await validate(pdf, "application/pdf")).toEqual(pdf);
  for (const input of [
    samplePdf(true),
    Buffer.from("%PDF-1.7\n%%EOF"),
    Buffer.alloc(5242881),
  ])
    await expect(validate(input, "application/pdf")).rejects.toThrow();
});
it("strips image metadata and rejects MIME substitutions", async () => {
  const jpeg = await sharp({
    create: { width: 10, height: 20, channels: 3, background: "red" },
  })
    .jpeg()
    .withMetadata()
    .toBuffer();
  const output = await validate(jpeg, "image/jpeg");
  expect((await sharp(output).metadata()).exif).toBeUndefined();
  await expect(validate(jpeg, "image/png")).rejects.toThrow();
  await expect(validate(Buffer.from("<svg/>"), "image/jpeg")).rejects.toThrow();
});

import { uploadMiB } from "./limits";
it("keeps standard Vercel uploads below the gateway limit", () => {
  expect(uploadMiB("1", "0")).toBe(4);
  expect(uploadMiB("1", "1")).toBe(5);
  expect(uploadMiB("0", "0")).toBe(5);
});
