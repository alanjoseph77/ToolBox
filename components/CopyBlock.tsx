"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** A dark code block with a Copy button. Falls back to selecting the text when the clipboard is not available. */
export default function CopyBlock({ code, tall = false, testId }: { code: string; tall?: boolean; testId?: string }) {
  const [state, setState] = useState<"idle" | "done" | "select">("idle");
  const copy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const pre = e.currentTarget.parentElement?.querySelector("pre");
    try { await navigator.clipboard.writeText(code); setState("done"); }
    catch {
      if (pre) { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s?.removeAllRanges(); s?.addRange(r); }
      setState("select");
    }
    setTimeout(() => setState("idle"), 1600);
  };
  return (
    <div className="relative" data-testid={testId}>
      <button type="button" onClick={copy} className="absolute right-2 top-2 z-10 flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-200 px-3.5 text-sm font-semibold text-neutral-900 hover:bg-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500" aria-label="Copy code">
        {state === "done" ? <><Check className="h-4 w-4" /> Copied</> : state === "select" ? "Selected: press Ctrl+C" : <><Copy className="h-4 w-4" /> Copy</>}
      </button>
      <pre className={`overflow-auto rounded-xl bg-neutral-950 p-4 pr-28 text-[13px] leading-relaxed text-neutral-100 ${tall ? "max-h-[70vh]" : "max-h-80"}`}><code>{code}</code></pre>
    </div>
  );
}
