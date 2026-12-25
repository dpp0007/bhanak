import { FLAG_LABELS, type Analysis } from "@/lib/redFlags";

export function RedFlags({ flags }: { flags: Analysis["flags"] }) {
  if (flags.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2" aria-label="धोखे के निशान">
      {flags.map((flag) => (
        <li key={flag.quote} className="rounded-3xl bg-card p-4 shadow-soft">
          <span className="rounded-full bg-indigo-ink px-3 py-1 font-semibold text-white">
            {FLAG_LABELS[flag.type]}
          </span>
          <q className="mt-2 block text-xl">{flag.quote}</q>
        </li>
      ))}
    </ul>
  );
}
