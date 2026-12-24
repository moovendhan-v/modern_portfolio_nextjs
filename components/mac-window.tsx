import type { ReactNode } from 'react';

/** A macOS-style window frame. */
export default function MacWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#1c1c1e] shadow-2xl shadow-black/50">
      <div className="grid grid-cols-[52px_1fr_52px] items-center border-b border-black/60 bg-[#2a2a2c] px-4 py-2.5">
        <div aria-hidden className="flex gap-2">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>
        <span className="truncate text-center text-[13px] font-medium text-zinc-400">{title}</span>
      </div>
      {children}
    </div>
  );
}
