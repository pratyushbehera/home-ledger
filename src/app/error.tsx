"use client";
export default function Failure({ reset }: { reset: () => void }) {
  return (
    <main className="account">
      <h1>Something went wrong</h1>
      <button className="primary" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
