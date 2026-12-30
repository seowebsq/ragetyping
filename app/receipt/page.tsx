import type { Metadata } from "next";
import Link from "next/link";
import { Splat } from "@/app/toy";
import { Tag } from "@/app/tag";
import { b64decode } from "@/lib/codec";
import { getPersona } from "@/lib/personas";
import { RAGE_NAMES } from "@/lib/rage";

type Params = { l?: string; p?: string; r?: string; k?: string; s?: string };

function decode(params: Params) {
  const raw = params.l;
  if (!raw || raw.length > 2000) return null;
  let line: string;
  try {
    line = b64decode(raw);
  } catch {
    return null;
  }
  if (!line || line.length > 500) return null;

  const rage = Math.min(5, Math.max(0, Math.round(Number(params.r)) || 0));
  const kps = Math.min(99, Math.max(0, Number(params.k) || 0));
  const seconds = Math.min(999, Math.max(0, Number(params.s) || 0));

  return { line, persona: getPersona(params.p), rage, kps, seconds };
}

function ogUrl(params: Params) {
  const q = new URLSearchParams();
  if (params.l) q.set("l", params.l);
  if (params.p) q.set("p", params.p);
  if (params.r) q.set("r", params.r);
  return `/api/og?${q.toString()}`;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Params>;
}): Promise<Metadata> {
  const params = await searchParams;
  const receipt = decode(params);
  const title = receipt
    ? `${RAGE_NAMES[receipt.rage].toUpperCase()}: what the pop left`
    : "A popped rant";

  return {
    title,
    description: receipt?.line ?? "This one already popped.",
    robots: { index: false },
    openGraph: {
      title,
      description: receipt?.line ?? "This one already popped.",
      images: [{ url: ogUrl(params), width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: receipt?.line ?? "This one already popped.",
      images: [ogUrl(params)],
    },
  };
}

export default async function Receipt({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const receipt = decode(await searchParams);

  if (!receipt) {
    return (
      <main className="stage solo" data-rage="0">
        <Splat />
        <section className="left">
          <Tag line="This one already popped.">
            <div className="tag-actions">
              <Link className="btn main" href="/">
                Pop your own
              </Link>
            </div>
          </Tag>
        </section>
      </main>
    );
  }

  return (
    <main className="stage solo" data-rage={receipt.rage}>
      <Splat />
      <section className="left">
        <Tag line={receipt.line} from={receipt.persona.label} stats={receipt}>
          <div className="tag-actions">
            <Link className="btn main" href="/">
              Pop your own
            </Link>
          </div>
        </Tag>
      </section>
      <footer className="foot">What was left after someone popped on Rage Typing.</footer>
    </main>
  );
}
