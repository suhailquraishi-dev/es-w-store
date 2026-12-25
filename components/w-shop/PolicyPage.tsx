/* Shared body of the shop's support and legal pages (Returns & FAQ, Terms of Service, Privacy Policy),
   hosted on EssentiallySports with copy taken verbatim from the store on Fourthwall (lib/w-shop/policies.ts).

   - Blocks render as headings, paragraphs and lists; inline **bold** and [label](href). Links to other shop pages
     stay on the site (next/link); outside links open in a new tab. Every link click is tracked.
   - Long documents get an "On this page" list built from their top-level headings (anchor links; Lenis
     scrolls to them smoothly).
   - Article-style scroll checkpoints (analytics.md, item 8): after paragraphs 1, 3, 5, 7, 9, at the second
     subheading, and at the end. */

import React from "react";
import Link from "next/link";
import styles from "./shop.module.css";
import ScrollCheckpoint, { isMarkedPara, paraCheckpoint } from "../ranker/ScrollCheckpoint";
import { SHOP_LINKS } from "../../lib/w-shop/links";
import type { PolicyBlock, PolicyDoc } from "../../lib/w-shop/policies";
import type { ShopTrack } from "./ShopAnalytics";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** **bold** and [label](href) inside one block. */
function Inline({ text, track }: { text: string; track: ShopTrack }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={i}>{bold[1]}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!link) return <React.Fragment key={i}>{part}</React.Fragment>;
        const [, label, href] = link;
        const onClick = () => track("PolicyLinkClick", { event_label: label.slice(0, 80), link_url: href });
        if (href.startsWith("/"))
          return (
            <Link key={i} href={href} onClick={onClick}>
              {label}
            </Link>
          );
        const external = /^https?:/.test(href);
        return (
          <a key={i} href={href} onClick={onClick} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {label}
            {external && <span className={styles.srOnly}> (opens in a new tab)</span>}
          </a>
        );
      })}
    </>
  );
}

type Group = { kind: "block"; block: PolicyBlock } | { kind: "list"; items: PolicyBlock[] };

function groupBlocks(blocks: PolicyBlock[]): Group[] {
  const out: Group[] = [];
  for (const b of blocks) {
    const last = out[out.length - 1];
    if (b.t === "li") {
      if (last?.kind === "list") last.items.push(b);
      else out.push({ kind: "list", items: [b] });
    } else out.push({ kind: "block", block: b });
  }
  return out;
}

export default function PolicyPage({
  doc,
  pageSlug,
  getPpid,
  track,
}: {
  doc: PolicyDoc;
  pageSlug: string;
  getPpid: () => string;
  track: ShopTrack;
}) {
  const cp = (name: string) => <ScrollCheckpoint key={`cp-${name}`} name={name} slug={pageSlug} getPpid={getPpid} />;
  const blocks = doc.blocks.filter((b) => b !== undefined && !(doc.updated && b.x === doc.updated));
  // Contents: the document's top heading level (h2 where it has them, else h3), when there are enough to help.
  const topLevel = blocks.some((b) => b.t === "h2") ? "h2" : "h3";
  const toc = blocks.filter((b) => b.t === topLevel);
  const showToc = toc.length >= 4;

  let paras = 0;
  let headings = 0;
  const body: React.ReactNode[] = [];
  groupBlocks(blocks).forEach((g, gi) => {
    if (g.kind === "list") {
      body.push(
        <ul key={gi}>
          {g.items.map((item, i) => (
            <li key={i}>
              <Inline text={item.x} track={track} />
            </li>
          ))}
        </ul>,
      );
      return;
    }
    const b = g.block;
    if (b.t === "h2" || b.t === "h3") {
      headings += 1;
      if (headings === 2) body.push(cp("Hit second subheading"));
      const Tag = b.t;
      const plain = b.x.replace(/\*\*/g, "");
      body.push(
        <Tag key={gi} id={slugify(plain)}>
          <Inline text={b.x} track={track} />
        </Tag>,
      );
      return;
    }
    paras += 1;
    body.push(
      <p key={gi}>
        <Inline text={b.x} track={track} />
      </p>,
    );
    if (isMarkedPara(paras)) body.push(cp(paraCheckpoint(paras)));
  });

  return (
    <article className={`${styles.container} ${styles.policy}`}>
      <header className={styles.policyHead}>
        <p className={styles.policyKicker}>Customer care</p>
        <h1 className={styles.h1}>{doc.title}</h1>
        {doc.updated && <p className={styles.policyMeta}>{doc.updated}</p>}
      </header>

      {showToc && (
        <nav className={styles.policyToc} aria-labelledby="policy-toc">
          <h2 id="policy-toc" className={styles.legend}>
            On this page
          </h2>
          <ol>
            {toc.map((h) => {
              const plain = h.x.replace(/\*\*/g, "");
              return (
                <li key={plain}>
                  <a href={`#${slugify(plain)}`} onClick={() => track("PolicyTocClick", { event_label: plain.slice(0, 80) })}>
                    {plain.replace(/^\d+\.\s*/, "").replace(/[.:]$/, "")}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className={`${styles.prose} ${styles.policyBody}`}>{body}</div>
      {cp("End of Article")}

      <aside className={styles.policyHelp} aria-labelledby="policy-help">
        <h2 id="policy-help" className={styles.sectionTitle}>
          Still need help?
        </h2>
        <p>Questions about an order, sizing or a product? Our support team is happy to help.</p>
        <div className={styles.emptyCartActions}>
          <Link href={SHOP_LINKS.contact} className={styles.btn} onClick={() => track("SupportClicked", { event_label: "policy_help" })}>
            Contact support
          </Link>
          {!doc.source.endsWith("/returns-faq") && (
            <Link href={SHOP_LINKS.returns} className={`${styles.btn} ${styles.btnGhost}`} onClick={() => track("PolicyClick", { event_label: "returns_from_policy" })}>
              Returns &amp; FAQ
            </Link>
          )}
        </div>
      </aside>
    </article>
  );
}
