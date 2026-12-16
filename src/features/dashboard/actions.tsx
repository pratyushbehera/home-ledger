"use client";
import { Plus, Search } from "lucide-react";
export function QuickActions({ search }: { search: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        className="action"
        onClick={() => {
          const add = document.querySelector<HTMLDetailsElement>("#new-item");
          if (add) {
            add.open = true;
            add.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
          }
        }}
      >
        <Plus aria-hidden size={18} />
        Quick add
      </button>
      {search && (
        <button
          className="action"
          onClick={() => document.getElementById("find-item")?.focus()}
        >
          <Search aria-hidden size={18} />
          Find item
        </button>
      )}
    </div>
  );
}
