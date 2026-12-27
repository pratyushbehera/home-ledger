// Isolate every parser invocation in a disposable process with no server secrets.
import createQpdf from "@neslinesli93/qpdf-wasm";
import { readFileSync } from "node:fs";
const bytes = readFileSync(0);
const file = "/document.pdf";
const qpdf = await createQpdf({ noInitialRun: true, printErr: () => {} });
qpdf.FS.writeFile(file, bytes);
const args =
  process.argv[2] === "check"
    ? ["--check"]
    : ["--json", "--json-stream-data=none"];
process.exitCode = qpdf.callMain([...args, file]);
