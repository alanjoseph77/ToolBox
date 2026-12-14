import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import CopyBlock from "@/components/CopyBlock";
import { RESOURCES, RESOURCE_NOTES } from "@/lib/dummyData";
import { API_BASE, SNIPPETS } from "@/lib/interviewKit";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Interview Code Kit & Free Practice JSON API",
  description: "Ready-to-copy interview code for React Native, React and JavaScript, plus a free practice JSON API with users, posts, todos, products and claims. Works on snack.expo.dev.",
  alternates: { canonical: `${SITE}/json` },
};

const ENDPOINTS: [string, string, string][] = [
  ["GET", "/json/users", "All users (also /posts, /todos, /products, /claims)"],
  ["GET", "/json/users/3", "One item by id"],
  ["GET", "/json/todos?userId=1", "Filter by any field"],
  ["GET", "/json/users?q=kochi", "Search every field"],
  ["GET", "/json/posts?_limit=5&_page=2", "Pages: 5 per page, page 2"],
  ["POST", "/json/posts", "Pretend create: returns your data with a new id (201)"],
  ["PUT / PATCH", "/json/posts/1", "Pretend update: returns the updated item"],
  ["DELETE", "/json/posts/1", "Pretend delete: returns { deleted: true }"],
  ["POST", "/json/login", "Practice login: any valid email + 6+ character password returns a demo token"],
];

export default function InterviewKit() {
  const nav = [["api", "Practice API"], ["data", "Dummy data"], ...SNIPPETS.map((s) => [s.id, s.title.split(/[:(]/)[0].trim()])];
  return (
    <div className="mx-auto max-w-5xl">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1 text-sm text-neutral-500">
        <Link href="/" className="inline-flex min-h-[32px] items-center hover:text-black dark:hover:text-white">Home</Link><ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-neutral-700 dark:text-neutral-300">Interview code kit</span>
      </nav>
      <header className="rounded-3xl bg-emerald-200 p-5 text-neutral-900 sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Interview code kit</h1>
        <p className="mt-3 max-w-3xl leading-relaxed">Ready-to-copy code for React Native, React and JavaScript interviews, and a free practice API to fetch from. Copy a block, paste it into <a href="https://snack.expo.dev" target="_blank" rel="noopener" className="font-semibold underline">snack.expo.dev</a> (React Native) or an online JavaScript runner, and run it.</p>
        <p className="mt-3 font-mono text-sm font-semibold">{API_BASE}/users</p>
      </header>

      <nav aria-label="Sections" className="sticky top-[60px] z-20 -mx-4 mt-4 flex gap-1 overflow-x-auto border-b-2 border-neutral-900 bg-white px-4 py-2 dark:border-white dark:bg-black sm:mx-0 sm:px-0">
        {nav.map(([id, label]) => <a key={id} href={`#${id}`} className="flex min-h-[44px] flex-none items-center rounded-full px-3 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900">{label}</a>)}
      </nav>

      <section id="api" className="scroll-mt-32 border-b py-6 dark:border-neutral-800">
        <h2 className="text-2xl font-bold tracking-tight">Practice API</h2>
        <p className="mt-1 text-neutral-600 dark:text-neutral-400">Free JSON you can fetch from any app or website, with no key. Open to every origin (CORS), so it works from Snack, CodePen and your phone. Nothing you send is saved, so the data stays the same for everyone.</p>
        <div className="mt-4 overflow-x-auto rounded-xl border dark:border-neutral-800">
          <table className="w-full min-w-[560px] text-left text-sm" data-testid="json-endpoints">
            <thead className="bg-neutral-50 dark:bg-neutral-950"><tr><th className="px-3 py-2">Method</th><th className="px-3 py-2">URL</th><th className="px-3 py-2">What it does</th></tr></thead>
            <tbody>{ENDPOINTS.map(([m, p, d]) => (
              <tr key={m + p} className="border-t dark:border-neutral-800"><td className="whitespace-nowrap px-3 py-2 font-mono font-semibold">{m}</td>
                <td className="px-3 py-2 font-mono">{m === "GET" ? <a href={p} target="_blank" rel="noopener" className="underline">{p}</a> : p}</td><td className="px-3 py-2 text-neutral-600 dark:text-neutral-400">{d}</td></tr>))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">Full address: <span className="font-mono">{API_BASE}/users</span>. If this site is ever down during an interview, the same code works with <span className="font-mono">https://jsonplaceholder.typicode.com/users</span> (users, posts and todos).</p>
      </section>

      <section id="data" className="scroll-mt-32 border-b py-6 dark:border-neutral-800">
        <h2 className="text-2xl font-bold tracking-tight">Dummy data to copy</h2>
        <p className="mt-1 text-neutral-600 dark:text-neutral-400">The same data the API returns. Copy it into your code as a local array when you have no internet. Names, emails and phone numbers are made up.</p>
        <div className="mt-4 space-y-6">
          {Object.entries(RESOURCES).map(([name, rows]) => (
            <div key={name}>
              <h3 className="flex flex-wrap items-baseline gap-x-3 font-bold"><span className="font-mono">{name}</span><span className="text-sm font-normal text-neutral-500">{RESOURCE_NOTES[name]} · <a href={`/json/${name}`} target="_blank" rel="noopener" className="font-mono underline">/json/{name}</a></span></h3>
              <div className="mt-2"><CopyBlock code={`const ${name} = ${JSON.stringify(rows, null, 2)};`} testId={`json-data-${name}`} /></div>
            </div>))}
        </div>
      </section>

      {SNIPPETS.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-32 border-b py-6 dark:border-neutral-800">
          <h2 className="text-2xl font-bold tracking-tight">{s.title}</h2>
          <p className="mt-1 text-neutral-600 dark:text-neutral-400">{s.note}</p>
          <p className="mb-3 mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">{s.where}</p>
          <CopyBlock code={s.code} tall testId={`kit-${s.id}`} />
        </section>))}

      <p className="py-6 text-sm text-neutral-500">Made by <a href="https://otaga.in" target="_blank" rel="noopener" className="underline">Otaga</a>. Questions or ideas: <a href="mailto:contact@otaga.in" className="underline">contact@otaga.in</a>.</p>
    </div>
  );
}
