"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Paperclip } from "lucide-react";

export type DocumentRow = {
  id: string;
  mime: string;
  kind: string;
  bytes: number;
  created_at: string;
};

export function Vault({
  maxMiB,
  asset,
  files,
  locale,
  zone,
}: {
  maxMiB: number;
  asset: string;
  files: DocumentRow[];
  locale: string;
  zone: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, show] = useState("");
  const requestId = useRef("");
  const url = "/items/" + asset + "/documents";
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: zone,
  });
  async function send(path: string, options: RequestInit, after: () => void) {
    setBusy(true);
    setMessage(
      options.method === "POST" ? "Checking and uploading…" : "Removing…",
    );
    try {
      const response = await fetch(path, options);
      if (response.status === 413) {
        setMessage("Upload too large. Choose a smaller file.");
        return;
      }
      const result = await response.json();
      setMessage(result.message);
      if (response.ok) {
        after();
        router.refresh();
      }
    } catch {
      setMessage("Connection lost. Retry the same action.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="vault" aria-label="Document vault">
      <h2>
        <Paperclip aria-hidden />
        Document vault · {files.length}/5
      </h2>
      {!files.length && <p>Add an invoice, warranty card or product photo.</p>}
      {files.map((doc) => {
        const path = url + "?file=" + doc.id;
        const pdf = doc.mime === "application/pdf";
        return (
          <article className="border-b border-line py-2" key={doc.id}>
            <h3 className="font-semibold">
              {doc.kind} · {pdf ? "PDF" : doc.mime.slice(6).toUpperCase()}
            </h3>
            <p className="text-sm text-muted">
              {date.format(new Date(doc.created_at))} ·{" "}
              {Math.ceil(doc.bytes / 1024)} KiB · {doc.id.slice(0, 8)}
            </p>
            <div className="flex flex-wrap gap-x-4">
              {!pdf && (
                <button
                  aria-expanded={preview === doc.id}
                  onClick={() => show(preview === doc.id ? "" : doc.id)}
                >
                  {preview === doc.id ? "Hide preview" : "Preview"}
                </button>
              )}
              <a href={path + "&download=1"} download>
                Download {pdf ? "PDF" : "image"}
              </a>
              <button
                disabled={busy}
                className="text-late"
                onClick={() => {
                  if (
                    window.confirm(
                      "Permanently remove this " + doc.kind.toLowerCase() + "?",
                    )
                  )
                    void send(
                      path,
                      { method: "DELETE", headers: { "x-vault": "1" } },
                      () => show(""),
                    );
                }}
              >
                Delete
              </button>
            </div>
            {preview === doc.id && !pdf && (
              // Private images must use the signed-in browser request, never a shared image optimizer.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={path}
                alt={doc.kind + " preview"}
                className="max-h-96 w-full object-contain"
                onError={() =>
                  setMessage("Preview unavailable. Refresh to try again.")
                }
              />
            )}
          </article>
        );
      })}
      {files.length < 5 ? (
        <form
          onChange={() => {
            requestId.current = "";
            setMessage("");
          }}
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const file = data.get("file");
            if (
              !(file instanceof File) ||
              !file.size ||
              file.size > maxMiB * 1024 * 1024
            ) {
              setMessage("Choose a file up to " + maxMiB + " MiB.");
              return;
            }
            requestId.current ||= crypto.randomUUID();
            void send(
              url,
              {
                method: "POST",
                headers: {
                  "x-vault": "1",
                  "x-kind": String(data.get("kind")),
                  "x-request-id": requestId.current,
                },
                body: file,
              },
              () => {
                requestId.current = "";
                form.reset();
              },
            );
          }}
        >
          <fieldset disabled={busy} className="grid min-w-0 gap-3">
            <label>
              Document type
              <select name="kind">
                <option>Invoice</option>
                <option>Warranty</option>
                <option>Photo</option>
              </select>
            </label>
            <label>
              Choose file
              <input
                type="file"
                name="file"
                accept="image/jpeg,image/png,application/pdf"
                required
                aria-describedby="formats"
              />
            </label>
            <p id="formats" className="text-sm text-muted">
              JPEG, PNG or plain PDF · Up to {maxMiB} MiB each. Images are
              re-encoded. PDFs with forms or links may be rejected.
            </p>
            <button className="primary">Upload file</button>
          </fieldset>
        </form>
      ) : (
        <p>Remove a file to add another.</p>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
