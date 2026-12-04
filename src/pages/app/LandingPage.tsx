import type { ComponentType, ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ArrowRight,
  Check,
  ChevronRight,
  DollarSign,
  LayoutGrid,
  Phone,
  Shield,
  Users,
} from "lucide-react"

interface FeatureItem {
  title: string
  description: string
  icon: ComponentType<any>
}

interface FeatureSection {
  id: string
  title: string
  items: FeatureItem[]
}

interface Step {
  title: string
  description: string
}

interface HowItWorksSection {
  id: string
  title: string
  steps: Step[]
}

const featureSection: FeatureSection = {
  id: "features",
  title: "Everything you need to split bills",
  items: [
    {
      title: "Split any expense",
      description: "Divide bills equally, by percentage, or by custom amounts with a few taps.",
      icon: DollarSign,
    },
    {
      title: "Track group balances",
      description: "See who owes whom at a glance across all your shared expenses.",
      icon: LayoutGrid,
    },
    {
      title: "Settle up instantly",
      description: "Send and receive payments directly through the app with integrated wallets.",
      icon: Shield,
    },
    {
      title: "Invite friends",
      description: "Add members by email or phone and keep everyone in sync on shared costs.",
      icon: Users,
    },
  ],
}

const howItWorksSection: HowItWorksSection = {
  id: "how-it-works",
  title: "How PaySplit works",
  steps: [
    {
      title: "Create a group",
      description: "Start a group for your trip, apartment, or team.",
    },
    {
      title: "Add expenses",
      description: "Log bills as they happen and assign who paid.",
    },
    {
      title: "Settle balances",
      description: "PaySplit calculates who owes what and lets you settle up.",
    },
  ],
}

interface NavLinkProps {
  href: string
  children: ReactNode
}

function NavLink({ href, children }: NavLinkProps) {
  return (
    <a href={href} className="text-sm text-slate-600 hover:text-emerald-600 transition-colors">
      {children}
    </a>
  )
}

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
                PS
              </div>
              <span className="text-xl font-bold tracking-tight">PaySplit</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <NavLink href="#features">Features</NavLink>
              <NavLink href="#how-it-works">How it works</NavLink>
              <NavLink href="#pricing">Pricing</NavLink>
              <Button variant="outline">
                <a href="/app">Log in</a>
              </Button>
              <Button>
                <a href="/register">Get started</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative px-4 py-20 sm:py-28 lg:py-36 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Badge variant="outline" className="h-6 w-6">Beta</Badge>
            <span>Now open for early access</span>
          </div>
          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            Split bills.{" "}
            <span className="text-emerald-600">Keep friendships.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
            PaySplit makes it effortless to divide expenses, track group balances,
            and settle up with friends, roommates, and teammates.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg">
              <a href="/register">
                Get started <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button variant="outline" size="lg">
              <a href="#features">See how it works</a>
            </Button>
          </div>
          <div className="mt-12 flex items-center justify-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              <span>No credit card required</span>
            </div>
            <span className="h-px w-px bg-slate-300" />
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-500" />
              <span>Bank-level security</span>
            </div>
            <span className="h-px w-px bg-slate-300" />
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-500" />
              <span>Settle in NGN</span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="px-4 py-20 sm:py-28">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {featureSection.title}
            </h2>
            <p className="mt-4 text-slate-600">
              Built for groups, trips, roommates, and teams who share expenses.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featureSection.items.map((item) => (
              <Card key={item.title} className="hover:border-emerald-200 transition-colors">
                <CardHeader>
                  <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="px-4 py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {howItWorksSection.title}
            </h2>
            <p className="mt-4 text-slate-600">From a shared dinner to a month of rent.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorksSection.steps.map((step, index) => (
              <Card key={step.title}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <span className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">
                      {index + 1}
                    </span>
                    <CardTitle className="text-base">{step.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </CardContent>
                <CardFooter className="pt-0 border-t-0">
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="px-4 py-20 sm:py-28">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-slate-600">Free for personal groups. Premium for teams.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Free</CardTitle>
                <CardDescription>For friends and roommates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold">
                  NGN<span className="text-lg font-normal text-slate-500">0</span>/mo
                </div>
                <ul className="mt-6 space-y-3 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" /> Unlimited groups
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" /> Equal & custom splits
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" /> Balance tracking
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full">
                  <a href="/register">Get started</a>
                </Button>
              </CardFooter>
            </Card>
            <Card className="ring-1 ring-emerald-500">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Pro</CardTitle>
                  <Badge>Most popular</Badge>
                </div>
                <CardDescription>For teams and power users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold">
                  NGN<span className="text-lg font-normal text-slate-500">2,500</span>/mo
                </div>
                <ul className="mt-6 space-y-3 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" /> Everything in Free
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" /> Receipt scanning
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" /> Recurring expenses
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-500" /> Priority support
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full">
                  <a href="/register">Get started</a>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-900 text-slate-400 px-4 py-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-emerald-600 flex items-center justify-center text-white font-bold text-[10px]">
              PS
            </div>
            <span className="text-lg font-bold text-white tracking-tight">PaySplit</span>
          </div>
          <div className="flex gap-6 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <p className="text-xs">© 2026 PaySplit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
