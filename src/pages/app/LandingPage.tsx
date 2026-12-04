
import heroLaptop from "@/assets/hero-laptop.png";
import { Nav } from "@/components/Nav";

function AppleIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.63c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.19-1.73-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.63 1.1 8.8.73 1.06 1.6 2.25 2.74 2.21 1.1-.04 1.52-.71 2.85-.71 1.33 0 1.7.71 2.87.69 1.19-.02 1.94-1.08 2.66-2.15.84-1.23 1.19-2.42 1.21-2.48-.03-.01-2.32-.89-2.29-3.55ZM14.2 6.1c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.69-.92 2.68.97.08 1.96-.5 2.56-1.23Z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 2.8v18.4c0 .5.5.8.9.6l16-9.2c.4-.2.4-.8 0-1L4.9 2.2c-.4-.2-.9.1-.9.6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m4.5 2.5 10 9.5M4.5 21.5l10-9.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function StoreButton({
  icon,
  small,
  big,
  href,
}: {
  icon: React.ReactNode;
  small: string;
  big: string;
  href: string;
}) {
  return (
    <a
      href={href}
      className="flex h-[58px] items-center gap-3 rounded-2xl bg-white/[0.07] px-6 text-white transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2ea6f7]"
    >
      {icon}
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] text-white/80">{small}</span>
        <span className="text-lg font-medium">{big}</span>
      </span>
    </a>
  );
}

export default function LandingPage() {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#010101] font-arimo text-white">
      {/* background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 55% at 0% 100%, rgba(18,70,110,0.55) 0%, rgba(9,28,41,0.35) 45%, transparent 75%)",
        }}
      />

      {/* floor the laptop sits on */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-[113px] lg:block"
        style={{
          clipPath: "polygon(6% 100%, 100% 0, 100% 100%)",
          background: "linear-gradient(90deg, #0a0a0a 0%, #262626 55%, #4a4a4a 100%)",
        }}
      />

      <Nav />

      {/* hero */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-5 pb-0 sm:px-8 lg:px-[52px]">
        <section className="relative flex flex-col justify-start pt-12 lg:min-h-[max(calc(100vh-102px),calc(min(70vw,1010px)*0.607+3rem))] lg:pt-[clamp(40px,18vh,168px)]">
          <div className="relative z-10 max-w-[560px]">
            <h1 className="text-[44px] font-normal leading-[0.95] tracking-[-0.02em] sm:text-6xl lg:text-[72px] lg:leading-[0.84]">
              We automate salary partitions that ignite financial clarity.
            </h1>

            <div className="mt-8 flex flex-wrap gap-2 lg:mt-7">
              <StoreButton
                href="#"
                icon={<AppleIcon />}
                small="Download on the"
                big="App Store"
              />
              <StoreButton
                href="#"
                icon={<PlayIcon />}
                small="Download on the"
                big="Google play"
              />
            </div>
          </div>

          {/* laptop mockup */}
          <img
            src={heroLaptop}
            alt="PaySplit dashboard showing the unallocated balance, split allocation and salary partition"
            className="mt-10 w-full select-none lg:pointer-events-none lg:absolute lg:bottom-4 lg:right-[7.9%] lg:mt-0 lg:h-auto lg:w-[min(70vw,1010px)]"
            draggable={false}
          />
        </section>
      </main>
    </div>
  );
}