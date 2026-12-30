import type { ReactNode } from "react";
import { Face } from "./toy";
import { RAGE_NAMES } from "@/lib/rage";

/** The swing tag: all that is left of a toy, and the part people screenshot. */
export function Tag({
  line,
  from,
  stats,
  children,
}: {
  line: string;
  from?: string;
  stats?: { rage: number; kps: number; seconds: number };
  children?: ReactNode;
}) {
  return (
    <article className="tag">
      <svg className="cord" viewBox="0 0 44 104" aria-hidden="true">
        <path d="M22 96C12 74 20 62 22 56C2 40 4 6 22 6C40 6 42 40 22 56" />
        <circle cx="22" cy="57" r="6" />
      </svg>
      <div className="tag-top">
        <Face level={stats?.rage ?? 0} />
        {stats && <strong>{RAGE_NAMES[stats.rage]}</strong>}
      </div>
      <p className="tag-line">{line}</p>
      {from && <p className="tag-from">{from}</p>}
      {stats && (
        <dl className="tag-stats">
          <div>
            <dt>Top speed</dt>
            <dd>{stats.kps} keys/sec</dd>
          </div>
          <div>
            <dt>Time to peak</dt>
            <dd>{stats.seconds.toFixed(1)}s</dd>
          </div>
          <div>
            <dt>Popped at</dt>
            <dd>ragetyping.com</dd>
          </div>
        </dl>
      )}
      {children}
    </article>
  );
}
