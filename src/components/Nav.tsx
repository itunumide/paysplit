import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import paysplitLogo from "@/assets/paysplit-logo.png";
import { AuthModals } from "@/components/AuthModals";

function Logo() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5 rounded-md text-base font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2ea6f7]"
    >
      <img src={paysplitLogo} alt="PaySplit" width="250" height="250" />
    </Link>
  );
}

export function Nav() {
  const [authView, setAuthView] = useState<"login" | "register" | null>(null);
  return (
    <>
    <header className="relative z-20 mx-auto font-inter flex h-[102px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-[52px]">
      <Logo />

      <nav aria-label="Primary" className="hidden items-center gap-10 md:flex">
        {["About PaySplit", "Blog", "Contact"].map((label) => (
          <a
            key={label}
            href="#"
            className="rounded-md text-base text-white/95 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2ea6f7]"
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => setAuthView("login")}
          className="flex items-center gap-2 rounded-md text-base text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2ea6f7]"
        >
          Login <ArrowRight size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setAuthView("register")}
          className="flex h-12 items-center gap-2 rounded-xl bg-[#2ea6f7] px-4 text-base font-medium text-white transition-colors hover:bg-[#4ab3fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-[40px] sm:px-4"
        >
          Get Started <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </header>
    {authView && <AuthModals initialView={authView} onClose={() => setAuthView(null)} />}
    </>
  );
}