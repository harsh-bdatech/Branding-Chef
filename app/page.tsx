import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { Speed } from "@/components/sections/Speed";
import { Proof } from "@/components/sections/Proof";
import { Manifesto } from "@/components/sections/Manifesto";
import { Who } from "@/components/sections/Who";
import { Faq } from "@/components/sections/Faq";

/**
 * The story in reading order: what we do (told by your scroll), the people who trust us, the
 * statement that sharpens as you scroll, one real video, why speed matters, who it's for, objections, then the close (footer).
 */
export default function Page() {
  return (
    <>
      <Hero />
      <Proof />
      <Manifesto />
      <Work />
      <Speed />
      <Who />
      <Faq />
    </>
  );
}
