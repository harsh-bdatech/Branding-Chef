import { who } from "@/content/copy";
import { Reveal } from "@/components/motion/Reveal";
import { ChatFaq } from "@/components/ui/ChatFaq";

/**
 * Beat 6, is it for me? Three families instead of eight roles (Hick's law), in the same chat style
 * as the FAQ (Harsh, 2026-12-05). Each bubble names the family and its roles; the open one narrows
 * and what we do for them arrives as a reply from the chef mark. One is always open.
 */
export function Who() {
  return (
    <section id="who" aria-labelledby="who-title" className="bg-surface">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:px-10 md:py-32 min-[992px]:grid-cols-[minmax(0,556px)_minmax(0,1fr)] min-[992px]:gap-8">
        <Reveal className="min-[992px]:sticky min-[992px]:top-[calc(var(--header-h)+32px)] min-[992px]:self-start">
          <h2 id="who-title" className="display max-w-[16ch] text-h2 text-balance">
            {who.title}
          </h2>
        </Reveal>
        <div className="min-[992px]:pt-16">
          <ChatFaq items={who.families.map((f) => ({ q: f.name, meta: f.roles, a: f.body }))} />
        </div>
      </div>
    </section>
  );
}
