import type { Metadata } from "next";
import Link from "next/link";
import { Splat } from "@/app/toy";
import { Tag } from "@/app/tag";
import { b64encode } from "@/lib/codec";
import { getPersona } from "@/lib/personas";
import { RAGE_NAMES } from "@/lib/rage";
import { loadFrame } from "@/lib/frames";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const framed = await loadFrame((await params).id);
  if (!framed) return { title: "No tag here", robots: { index: false } };

  const title = `${RAGE_NAMES[framed.rage].toUpperCase()}: a tag worth keeping`;
  const og = `/api/og?l=${encodeURIComponent(b64encode(framed.line))}&p=${framed.persona}&r=${framed.rage}`;

  return {
    title,
    description: framed.line,
    robots: { index: false },
    openGraph: { title, description: framed.line, images: [{ url: og, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: framed.line, images: [og] },
  };
}

export default async function FramedReceipt({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const framed = await loadFrame((await params).id);

  if (!framed) {
    return (
      <main className="stage solo" data-rage="0">
        <Splat />
        <section className="left">
          <Tag line="There is no tag here.">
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
    <main className="stage solo" data-rage={framed.rage}>
      <Splat />
      <section className="left">
        <Tag line={framed.line} from={getPersona(framed.persona).label} stats={framed}>
          <div className="tag-actions">
            <Link className="btn main" href="/">
              Pop your own
            </Link>
          </div>
        </Tag>
      </section>
      <footer className="foot">
        Kept on {new Date(framed.at).toISOString().slice(0, 10)}. This one stays.
      </footer>
    </main>
  );
}
