import { faq } from "@/content/copy";
import { Reveal } from "@/components/motion/Reveal";
import { ChatFaq } from "@/components/ui/ChatFaq";

/**
 * Beat 7, objections, as a conversation (Harsh, 2026-12-05; mechanics after two26.studio's FAQ).
 * Questions are bubbles; the open one narrows and an answer bubble grows out of the bottom-right
 * with the chef mark beside it. One answer is always open (components/ui/ChatFaq.tsx).
 */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-paper">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:px-10 md:py-40 min-[992px]:grid-cols-[minmax(0,556px)_minmax(0,1fr)] min-[992px]:gap-8">
        <Reveal className="min-[992px]:sticky min-[992px]:top-[calc(var(--header-h)+32px)] min-[992px]:self-start">
          <h2 id="faq-title" className="display text-h2">
            {faq.title}
          </h2>
          <p className="mt-5 max-w-[34ch] text-lede text-muted">{faq.intro}</p>
        </Reveal>
        <div className="min-[992px]:pt-16">
          <ChatFaq items={faq.items.map(({ q, a }) => ({ q, a }))} />
        </div>
      </div>
    </section>
  );
}
