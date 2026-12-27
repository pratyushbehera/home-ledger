export function samplePdf(active = false, padding = 0) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R " +
      (active ? "/OpenAction << /S /JavaScript /JS () >>" : "") +
      " >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << >> >>",
  ];
  let contents = "%PDF-1.4\n" + " ".repeat(padding);
  const indexes = objects.map((body, n) => {
    const offset = contents.length;
    contents += n + 1 + " 0 obj\n" + body + "\nendobj\n";
    return String(offset).padStart(10, "0") + " 00000 n \n";
  });
  const start = contents.length;
  return Buffer.from(
    contents +
      "xref\n0 4\n0000000000 65535 f \n" +
      indexes.join("") +
      "trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n" +
      String(start).padStart(10, "0") +
      "\n%%EOF\n",
  );
}
