import Image from "next/image";
import Link from "next/link";
import { CulturalArtifactGallery } from "@/app/cultural-artifact-gallery";

const features = [
  {
    number: "01",
    title: "Build your family tree",
    description:
      "Connect relatives across generations and give every name its place in the family story.",
    icon: "↗",
  },
  {
    number: "02",
    title: "Keep the memories",
    description:
      "Bring photographs, recordings and the stories behind them together in one family archive.",
    icon: "◌",
  },
  {
    number: "03",
    title: "Carry traditions forward",
    description:
      "Save recipes, sayings, ceremonies and the knowledge family members want future generations to know.",
    icon: "✳",
  },
  {
    number: "04",
    title: "Remember the places",
    description:
      "Trace the homes, journeys and milestones that shaped your family over time.",
    icon: "⌖",
  },
];

const steps = [
  {
    number: "01",
    title: "Start with a name",
    description:
      "Add the people you remember and connect them through the relationships your family knows.",
  },
  {
    number: "02",
    title: "Gather what matters",
    description:
      "Add a story, a photograph, a tradition or a place. Begin with what you have; add more together.",
  },
  {
    number: "03",
    title: "Share across generations",
    description:
      "Invite relatives to help fill in the picture and preserve the context behind each memory.",
  },
];

export default function Home() {
  return (
    <main className="inka-cultural-background min-h-screen overflow-hidden bg-[#fbfaf6] text-[#213729]">
      <header className="sticky top-0 z-30 border-b border-[#e6e9df] bg-[#fbfaf6]/95 backdrop-blur">
        <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Inka home">
            <span className="grid size-10 place-items-center rounded-[14px] bg-[#254a34] text-[#e9b0b7]">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M12 21V8m0 8C8 16 5 13 5 8c4 0 7 3 7 8Zm0-3c0-5 3-8 7-9 0 6-3 9-7 9Z" />
              </svg>
            </span>
            <span className="font-serif text-[29px] font-semibold tracking-[-.05em]">
              Inka<span className="text-rose">.</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-[14px] font-medium text-[#617166] md:flex">
            <a className="transition hover:text-[#254a34]" href="#what-we-do">What we do</a>
            <a className="transition hover:text-[#254a34]" href="#how-it-works">How it works</a>
            <a className="transition hover:text-[#254a34]" href="#our-promise">Our promise</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="#support"
              className="inline-flex min-h-11 items-center rounded-full px-3 text-[13px] font-semibold text-[#355b3d] transition hover:bg-[#edf1e8] sm:px-4 sm:text-[14px]"
            >
              Donate
            </a>
            <Link
              href="/vault"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2f5233] px-3 text-[13px] font-semibold text-white transition hover:bg-[#234329] sm:px-5 sm:text-[14px]"
            >
              <span className="sm:hidden">Enter Inka</span>
              <span className="hidden sm:inline">Enter family space</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.03fr_.97fr] lg:gap-16 lg:py-24">
        <div className="max-w-2xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce5d8] bg-white px-4 py-2 text-[12px] font-bold tracking-[.12em] text-[#47694a]">
            <span className="size-2 rounded-full bg-rose" />
            A HOME FOR FAMILY HISTORY
          </p>
          <h1 className="font-serif text-[clamp(3.2rem,7vw,5.8rem)] leading-[.99] font-medium tracking-[-.065em] text-[#1f3528]">
            Keep the stories
            <br />
            that make you,
            <br />
            <span className="italic text-rose">you.</span>
          </h1>
          <p className="mt-7 max-w-xl text-[17px] leading-8 text-[#64736a] sm:text-[19px]">
            Inka helps families bring their people, memories, traditions and
            journeys together—so the stories that connect generations can be
            remembered and shared.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/vault"
              className="inline-flex min-h-13 items-center gap-3 rounded-full bg-[#2f5233] px-6 text-[15px] font-semibold text-white shadow-[0_8px_24px_#2f523326] transition hover:-translate-y-0.5 hover:bg-[#234329]"
            >
              Explore the family space <span aria-hidden="true">↗</span>
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex min-h-13 items-center rounded-full border border-[#d9e0d5] bg-white px-6 text-[15px] font-semibold text-[#35533b] transition hover:bg-[#f1f4ed]"
            >
              See how Inka works
            </a>
          </div>
          <p className="mt-6 flex items-center gap-2 text-[13px] text-[#738178]">
            <span className="grid size-5 place-items-center rounded-full border border-[#cbd8c6] text-[11px] text-[#52704e]">✓</span>
            Made for family stories, across generations.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[590px] pb-10 pl-5 sm:pl-10">
          <div className="relative aspect-[1.08] overflow-hidden rounded-[34px] bg-[#dfe8d9] shadow-[0_30px_80px_#253f2c20]">
            <Image
              src="/homestead.webp"
              alt="A family homestead surrounded by the landscape of home"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 46vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#172b20]/65 via-transparent to-[#172b20]/5" />
            <div className="absolute right-5 bottom-5 left-5 text-white sm:right-8 sm:bottom-8 sm:left-8">
              <p className="text-[11px] font-bold tracking-[.18em] text-[#f0d99e]">MEMORIES LIVE IN PLACES</p>
              <p className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">Where our story began.</p>
            </div>
          </div>
          <div className="absolute top-8 -left-1 max-w-[225px] rounded-2xl border border-[#e6e9df] bg-white p-4 shadow-[0_16px_40px_#203b2c18] sm:top-12 sm:-left-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-[#f2e7c9] font-serif text-[17px] text-[#765d2b]">N</span>
              <span>
                <strong className="block text-[13px] text-[#263d2e]">Nyaboke Mogaka</strong>
                <small className="mt-1 block text-[11px] text-[#7b887e]">A story carried forward</small>
              </span>
            </div>
          </div>
          <div className="absolute right-0 bottom-0 flex items-center gap-3 rounded-2xl border border-[#e6e9df] bg-white px-4 py-3 shadow-[0_16px_40px_#203b2c18] sm:right-2">
            <span className="flex -space-x-2">
              {["#d2a789", "#9aaf8b", "#778e9c"].map((color, index) => (
                <span
                  key={color}
                  className="grid size-9 place-items-center rounded-full border-2 border-white text-[11px] font-semibold text-white"
                  style={{ backgroundColor: color }}
                >
                  {["J", "G", "P"][index]}
                </span>
              ))}
            </span>
            <span className="text-[12px] font-semibold text-[#4c6151]">Generations connected</span>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e6e9df] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-7 text-center sm:grid-cols-4 sm:px-8">
          {[
            ["PEOPLE", "Names & relationships"],
            ["MEMORIES", "Photos & voices"],
            ["TRADITIONS", "Knowledge & culture"],
            ["PLACES", "Homes & journeys"],
          ].map(([label, detail]) => (
            <div key={label}>
              <p className="text-[11px] font-bold tracking-[.14em] text-[#8a968a]">{label}</p>
              <p className="mt-1.5 font-serif text-[17px] text-[#344b39]">{detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="what-we-do" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-[12px] font-bold tracking-[.16em] text-[#8a6330]">WHAT WE DO</p>
          <h2 className="font-serif text-4xl leading-tight tracking-[-.04em] text-[#1f3528] sm:text-5xl">
            A fuller picture of your family.
          </h2>
          <p className="mt-4 text-[16px] leading-7 text-[#6b786e]">
            A family is more than a list of names. Inka gives the people,
            voices, customs and places that shape your story a place to belong.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <article key={feature.number} className="group min-h-[245px] rounded-[24px] border border-[#e3e8df] bg-white p-6 transition hover:-translate-y-1 hover:border-[#c5d5c1] hover:shadow-[0_18px_40px_#203b2c0c]">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-[15px] bg-[#edf2e8] font-serif text-[22px] text-[#4c7049]">{feature.icon}</span>
                <span className="text-[11px] font-bold tracking-[.12em] text-[#a2aca1]">{feature.number}</span>
              </div>
              <h3 className="mt-7 font-serif text-[22px] leading-tight text-[#263d2e]">{feature.title}</h3>
              <p className="mt-3 text-[14px] leading-6 text-[#748076]">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <CulturalArtifactGallery />

      <section id="how-it-works" className="scroll-mt-24 bg-[#213d2c] text-[#f7f4e9]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="mb-3 text-[12px] font-bold tracking-[.16em] text-[#e2c47e]">HOW IT WORKS</p>
              <h2 className="font-serif text-4xl leading-tight tracking-[-.04em] sm:text-5xl">
                Start small.
                <br />
                Build it together.
              </h2>
              <p className="mt-5 max-w-md text-[16px] leading-7 text-[#d0d9ce]">
                You don’t need a complete archive to begin. Add what you know,
                ask your family what they remember, and let the story grow over
                time.
              </p>
              <Link href="/vault" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#e5ca86] px-5 text-[14px] font-bold text-[#273b2b] transition hover:bg-[#f0dba3]">
                Start your family space <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ol className="divide-y divide-white/15">
              {steps.map((step) => (
                <li key={step.number} className="grid gap-3 py-6 sm:grid-cols-[65px_1fr] sm:gap-5">
                  <span className="font-serif text-2xl text-[#e2c47e]">{step.number}</span>
                  <div>
                    <h3 className="font-serif text-[23px] text-white">{step.title}</h3>
                    <p className="mt-2 max-w-xl text-[14px] leading-6 text-[#c5d0c6]">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="our-promise" className="scroll-mt-24 mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:items-center">
        <div className="relative min-h-[290px] overflow-hidden rounded-[30px] bg-[#e9ede2] p-8 sm:p-10">
          <div className="absolute -right-10 -bottom-16 size-64 rounded-full border border-[#b8c5ac]" />
          <div className="absolute -right-2 -bottom-8 size-48 rounded-full border border-[#b8c5ac]" />
          <p className="relative text-[12px] font-bold tracking-[.14em] text-[#58704f]">OUR PROMISE</p>
          <p className="relative mt-8 max-w-sm font-serif text-3xl leading-tight text-[#263d2e] sm:text-4xl">
            Every family gets to tell its story in its own way.
          </p>
          <p className="relative mt-5 max-w-sm text-[15px] leading-7 text-[#627264]">
            Inka is designed around family knowledge, thoughtful sharing and
            respect for the voices behind each memory.
          </p>
        </div>
        <div>
          <p className="mb-3 text-[12px] font-bold tracking-[.16em] text-[#8a6330]">MADE FOR FAMILIES</p>
          <h2 className="font-serif text-4xl leading-tight tracking-[-.04em] text-[#1f3528] sm:text-5xl">
            Stories deserve context and care.
          </h2>
          <p className="mt-5 text-[16px] leading-7 text-[#6b786e]">
            Names, places and memories mean more when the people who lived
            them can share what they know. Inka makes room for many
            generations to contribute, learn and keep the details that might
            otherwise be lost.
          </p>
          <ul className="mt-6 space-y-3 text-[14px] text-[#435849]">
            {["Begin with the knowledge your family already has.", "Keep stories connected to the people and places behind them.", "Invite participation with care and respect."].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-rose-soft text-[12px] text-rose">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="support" className="scroll-mt-24 px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 rounded-[30px] bg-[#f0e9d8] p-7 sm:p-10 lg:flex-row lg:items-center lg:p-12">
          <div className="max-w-2xl">
            <p className="mb-3 text-[12px] font-bold tracking-[.16em] text-[#8a6330]">SUPPORT THE WORK</p>
            <h2 className="font-serif text-3xl leading-tight tracking-[-.04em] text-[#263d2e] sm:text-4xl">
              Help keep family stories close.
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-[#6d7568]">
              We’re building a thoughtful home for family history. Donation
              processing is not enabled yet; we’ll share a verified way to
              contribute when it’s ready.
            </p>
          </div>
          <a
            href="#support"
            aria-disabled="true"
            className="inline-flex min-h-12 shrink-0 cursor-not-allowed items-center justify-center gap-3 rounded-full bg-[#9ba58f] px-6 text-[14px] font-semibold text-white"
          >
            Donate <span aria-hidden="true">♡</span>
          </a>
        </div>
      </section>

      <footer className="border-t border-[#e2e7de] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="font-serif text-2xl font-semibold tracking-[-.05em] text-[#263d2e]">
            Inka<span className="text-rose">.</span>
          </Link>
          <p className="max-w-lg text-[12px] leading-5 text-[#7b877c]">
            A home for the people, memories, traditions and journeys that make
            your family yours.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-[#536b58]">
            <a href="#what-we-do">What we do</a>
            <a href="#our-promise">Our promise</a>
            <Link href="/vault">Family space</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
