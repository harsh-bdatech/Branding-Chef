/**
 * Every line of copy and every fact on the site lives here, transcribed from COPY.md.
 * Components only present it. Lines marked VERIFY are unconfirmed and render exactly as written.
 * Testimonials are verbatim from the BrandingChef testimonial.to wall (read 2026-11-30).
 */

export type Emph = { before: string; em: string; after?: string };

/**
 * Beat 1 + 3, the hook that explains itself (reworded 2026-12-05: BrandingChef runs the whole brand,
 * not only video). One sentence rewrites itself as you scroll, "We plan your brand / script your
 * ideas / film your story / edit your content / post everywhere", and lands on "You just approve."
 * Each step carries one plain line of what we do and what's left for you.
 */
export type StoryStep = { word: string; object: string; name: string; detail: string; you: string };
export const hero = {
  eyebrow: "Your done-for-you brand and content team",
  /** The full sentence: the real H1, read by screen readers and shown without JS or motion. */
  title: { before: "We build your brand: the plan, the scripts, the shoot, the edit and the posting.", em: "You just approve." },
  primary: "Book a free strategy call",
  youLabel: "Your part",
  steps: [
    { word: "plan", object: "your brand.", name: "Direction", detail: "Positioning, audience and what to say, for you or your product. The thinking happens before anything gets made.", you: "One strategy call." },
    { word: "script", object: "your ideas.", name: "Script", detail: "Researched and written from your expertise, in your voice, with nothing vague.", you: "Read and approve." },
    { word: "film", object: "your story.", name: "Film or AI clone", detail: "We film you once, or use your AI video clone and voice twin, so the camera never eats your week.", you: "Record once, if at all." },
    { word: "edit", object: "your content.", name: "Edit", detail: "Branded short-form content, shaped for each platform your audience actually uses.", you: "Nothing." },
    { word: "post", object: "everywhere.", name: "Post", detail: "Published consistently, in front of the people you want to reach.", you: "Watch it go live." },
  ] satisfies StoryStep[],
  final: { line1: "You just", line2: "approve.", name: "You approve", detail: "Nothing goes out until you say so. That's the whole job." },
} as const;

/**
 * The hero sentence with a clip beside each task (direction A, Harsh 2026-12-08: "small pills of each
 * section aside of each task"): the same words as hero.title, split so each job can carry its clip
 * (recorded from the hero film's chapters, public/media/hero) and light up in turn. `name` and `you` come from hero.steps.
 */
export const heroFilm = {
  lead: ["We", "build", "your", "brand:"],
  jobs: [
    { id: "plan", before: "the", job: "plan", after: ",", step: 0 },
    { id: "scripts", before: "the", job: "scripts", after: ",", step: 1 },
    { id: "shoot", before: "the", job: "shoot", after: ",", step: 2 },
    { id: "edit", before: "the", job: "edit", after: "", step: 3 },
    { id: "posting", before: "and the", job: "posting", after: ".", step: 4 },
  ],
  close: { id: "approve", before: "You just", job: "approve", after: "." },
} as const;

/** Straight after the story: one real video, so the words are backed by the work. */
export const work = {
  title: "Here's one we made.",
  // VERIFY: whether this sample is an AI clone or a real recording (labelled neutrally).
  sampleLabel: "Watch a video we made · 1:19",
} as const;

/** The intro (Harsh, 2026-12-03): a crafted kadhai, steam rising out of it, and one line. */
export const intro = {
  line: "Preparing your identity.",
} as const;

/**
 * The pinned statement (Harsh, 2026-12-05; mechanics modelled on two26.studio's about section).
 * One paragraph, revealed letter by letter as you scroll. A [key] can carry a tag: an orange pill
 * that pops in over that word once the wave reaches it. Each tag says, in a few words, what BrandingChef does at that step (rewritten 2026-12-05).
 */
export type Chunk = { text: string } | { key: string; tag?: string };
export const manifestoLabel = "Why ideas stall";
export const manifesto: Chunk[] = [
  { text: "You already know what you want to say. What never happens is the rest: the" },
  { key: "research,", tag: "We do the homework" },
  { text: "the script, the" },
  { key: "recording,", tag: "Or use your AI clone" },
  { text: "the edit, the posting, and the guesswork about who should see it. So the idea waits. Then someone else ships it first. BrandingChef does all of it, every week. You keep the ideas, and you" },
  { key: "approve", tag: "Your only job" },
  { text: "what goes out." },
];

export const speed = {
  title: "The idea that ships first gets the attention.",
  body: "Most ideas don't fail. They just never get tested. We help you put three versions out quickly, see which one people respond to, and double down on it before the moment passes.",
  versions: ["Version A", "Version B", "Version C"],
  winner: "This one landed",
} as const;

export type Quote = { name: string; role: string; quote: string; tag: string };
/**
 * Proof, straight after the story: the real people we have worked with, by face and name, then
 * what clients say, verbatim. Faces and quotes are separate: we never pair a face with a quote
 * that isn't theirs.
 */
export const proof = {
  title: "People who trust us with their name.",
  // VERIFY: "since 2019" and permission to show each face.
  body: "Advocates, CAs, founders and public figures we have worked with since 2019, and what clients say about us, word for word.",
  /**
   * Role (the pill) and title, word for word from the name captions on each portrait at
   * brandingchef.com/wp-content/uploads/2023/06/*_1.png (read 2026-12-05).
   */
  people: [
    { slug: "awanish-srivastava", name: "Awanish Srivastava", role: "Advocate, Supreme Court", title: "Managing Partner at Naks & Partners" },
    { slug: "nitish-chugh", name: "Nitish Chugh", role: "Chartered Accountant", title: "First Registered Valuer of India" },
    { slug: "amardeep-singh-cheema", name: "Amardeep Singh Cheema", role: "Politician", title: "Chairman of Punjab Health System Corporation" },
    { slug: "shilpa-chakravarthy", name: "Shilpa Chakravarthy", role: "Model/TV Anchor", title: "Indian reality television personality" },
    { slug: "spandana-palli", name: "Spandana Palli", role: "Model/Actor", title: "Femina Miss India 2018 (CG)" },
    { slug: "aadish-jain", name: "Aadish Jain", role: "Renowned Ethical Hacker", title: "Founder at Hackers Academy" },
    { slug: "krupa-khana", name: "Krupa Khana", role: "Travel Influencer", title: "Working at Uber" },
  ],
  quotes: [
    { name: "Siddharth Acharya", role: "Advocate, Supreme Court of India", tag: "Lawyers", quote: "With BrandingChef, my digital presence and branding have become as compelling as my arguments in court. They've truly captured the spirit of my practice." },
    { name: "Dr. Raj Kumar", role: "Hi-tech Dental Clinic", tag: "Doctors", quote: "Just like I bring smiles to my patients, BrandingChef brought a smile to my face with their impeccable digital presence and branding services." },
    { name: "Deepak Kumar", role: "Founder, Pritika Money", tag: "Founders", quote: "BrandingChef created an irresistible digital presence and branding strategy for my startup. Couldn't ask for a better digital makeover" },
    { name: "Ravi Shankar", role: "Company Secretary", tag: "CA / CS / CMA", quote: "BrandingChef has given my digital presence a sleek, professional look and an impressive branding. A truly transformative service" },
    { name: "Heena Rai", role: "Model/Actor", tag: "Public faces", quote: "In my industry, image is everything. BrandingChef made my brand sparkle, capturing my personality perfectly. I am like “Google Me”" },
    { name: "Gaurav Singh", role: "Founder, D2C Strategy", tag: "Founders", quote: "BrandingChef crafted a digital presence and branding strategy for D2C Strategy that's as innovative and effective as the solutions we provide to our clients." },
  ] satisfies Quote[],
  /**
   * VERIFY each: client or sector, metric and year. Not rendered until verified: an unverified
   * figure shown as fact (or flagged as pending) costs more trust than it earns.
   */
  results: [
    "Social presence up 1000% in two months",
    "A key role in a successful MCD election campaign",
    "Brand work behind a funding round and a 500% revenue increase",
    "Digital presence built for 100+ clients",
  ],
} as const;

export type Family = { id: string; name: string; roles: string; body: string };
export const who = {
  title: "Built for people whose name is the business.",
  families: [
    { id: "builders", name: "Builders", roles: "Entrepreneurs, business owners", body: "Launch and test ideas fast, with a founder-led brand behind your product." },
    { id: "advisors", name: "Advisors", roles: "Coaches, consultants, CA / CS / CMA, lawyers", body: "Authority content that earns trust before the first meeting." },
    { id: "faces", name: "Public faces", roles: "Doctors, professionals, actors & models", body: "A consistent, credible presence without the camera taking over your week." },
  ] satisfies Family[],
} as const;

export const faq = {
  title: "Before you book.",
  intro: "The questions people ask us before the first call.",
  items: [
    { q: "Will it sound like me?", a: "Yes. Scripts start from your words and your expertise, and nothing goes out until you approve it." },
    // VERIFY: describes the client's policy.
    { q: "Is AI content safe for my reputation?", a: "We only clone people who have consented, you approve every script and cut, and AI content is labelled where platforms require it." },
    { q: "How much does it cost?", a: "It depends on your needs and the complexity of the project. Book a free strategy call and we'll give you a tailored quote." },
    { q: "Do I need to sign a long-term contract?", a: "No. We offer flexible plans and always aim for the option that best fits your business objectives." },
    { q: "What makes BrandingChef different?", a: "Every client gets their own branding recipe, built for their industry, audience and goals, so you stand out rather than blend in." },
    { q: "How fast can my first idea go live?", a: "We agree the timeline on your strategy call, based on the formats you choose." },
  ],
} as const;

export const close = {
  title: "Got an idea? Let's make it live.",
  body: "Tell us about it on a free strategy call. We'll show you how we'd take it from idea to live post.",
  cta: "Book a free strategy call",
  legal: "BrandingChef is a brand of BDA Technologies Private Limited, a Startup India recognised company. © BrandingChef 2026. Crafting your legacy.",
  backToTop: "Back to top",
} as const;
