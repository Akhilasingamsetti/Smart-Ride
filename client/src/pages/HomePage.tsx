import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ShieldCheck, Map, Smartphone, Clock, Wallet, Bell, BarChart3, Users, Quote } from "lucide-react";

const navItems = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "Contact", href: "#contact" },
];

const studentFeatures = [
  { icon: Smartphone, title: "Easy campus booking", description: "Book autos within seconds, right from your phone wherever you are on campus." },
  { icon: Map, title: "Live driver tracking", description: "Track your assigned driver in real-time with accurate ETAs and safety alerts." },
  { icon: ShieldCheck, title: "Secure & verified", description: "Every driver is verified by MBU. Access driver details and ratings before each ride." },
  { icon: Wallet, title: "Smart payments", description: "Pay using campus wallet, UPI, or cash — with digital receipts and fare transparency." },
];

const driverFeatures = [
  { icon: Bell, title: "Instant ride alerts", description: "Accept ride requests as soon as they arrive with one-tap confirmations." },
  { icon: BarChart3, title: "Earnings dashboard", description: "Monitor daily earnings, weekly streaks, and incentive unlocks with clarity." },
  { icon: Clock, title: "Schedule control", description: "Manage availability, set preferred timings, and plan your day effortlessly." },
  { icon: ShieldCheck, title: "Profile & docs", description: "Keep documents updated, showcase ratings, and earn badges for safe driving." },
];

const testimonials = [
  {
    quote:
      "SmartRide has transformed how I move around campus. I book a ride during back-to-back labs and it’s always on time!",
    name: "Aishwarya K.",
    role: "3rd Year – Electronics",
  },
  {
    quote:
      "As a driver, I love the new dashboard. I can see earnings and upcoming rides clearly, and students appreciate the transparency.",
    name: "Rajesh Kumar",
    role: "MBU SmartRide Driver",
  },
  {
    quote:
      "SmartRide keeps our campus mobility organised. The verification process and live tracking give parents peace of mind.",
    name: "Prof. Manju N.",
    role: "Campus Transport Lead",
  },
];

export default function HomePage() {
  const [, setLocation] = useLocation();

  const handlePrimaryCta = () => {
    setLocation("/hub");
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100" id="home">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-10 top-32 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-slate-950/60 backdrop-blur">
        <nav className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link href="#home">
            <a className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-blue-500 text-lg font-bold text-white shadow-lg shadow-primary/30">
                M
              </div>
              <div>
                <p className="text-sm uppercase tracking-widest text-primary/80">MBU SmartRide</p>
                <h1 className="text-xl font-semibold">Campus Mobility, Reimagined</h1>
              </div>
            </a>
          </Link>

          <div className="hidden items-center gap-6 text-sm md:flex">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="transition hover:text-primary">
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/student/login">
              <a>
                <Button variant="outline" className="rounded-full border-primary/40 bg-slate-900 text-primary hover:bg-primary hover:text-white">
                  Student Login
                </Button>
              </a>
            </Link>
            <Link href="/driver/login">
              <a>
                <Button className="rounded-full bg-gradient-to-r from-primary to-blue-500 shadow-lg shadow-primary/30">
                  Driver Login
                </Button>
              </a>
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10">
        <section className="container mx-auto grid gap-12 px-6 pb-24 pt-16 lg:grid-cols-[1.2fr,1fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <Badge className="rounded-full bg-primary/15 text-primary">Smart. Safe. Seamless.</Badge>
            <h2 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Smart, Safe, and Seamless rides for every MBU student.
            </h2>
            <p className="max-w-xl text-balance text-lg text-slate-300">
              SmartRide is MBU’s official ride-booking network that connects students and verified campus drivers. Whether you’re rushing to a lab or booking a late-night pickup, SmartRide keeps your travel effortless and secure.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button
                size="lg"
                className="rounded-full bg-gradient-to-r from-primary to-blue-500 px-8 text-base shadow-lg shadow-primary/30"
                onClick={handlePrimaryCta}
              >
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <a href="#features" className="text-sm font-medium text-primary transition hover:text-primary/70">
                Explore Features
              </a>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Verified campus drivers</span>
              <span className="flex items-center gap-2"><Map className="h-4 w-4" /> Real-time GPS tracking</span>
              <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> Average wait 4.5 min</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="relative"
          >
            <div className="absolute inset-0 -translate-x-6 translate-y-6 rounded-[32px] bg-primary/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-[32px] border border-white/5 bg-white/5 backdrop-blur-2xl shadow-2xl">
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-primary/80">Live ride</p>
                    <h3 className="mt-1 text-2xl font-semibold text-white">Campus Loop Express</h3>
                  </div>
                  <Badge className="rounded-full bg-gradient-to-r from-primary to-blue-500 text-white">2 min away</Badge>
                </div>
                <div className="mt-6 space-y-4 text-sm text-slate-300">
                  <div className="flex items-center justify-between">
                    <span>Driver</span>
                    <span className="font-medium text-white">Rajesh Kumar • ★ 4.92</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Pickup</span>
                    <span className="font-medium text-white">Hostel Block A</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Destination</span>
                    <span className="font-medium text-white">Library Junction</span>
                  </div>
                </div>
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-primary/70">Driver timeline</p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-blue-500" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span>Picked last passenger</span>
                        <span>5 mins ago</span>
                      </div>
                      <div className="mt-2 h-1 rounded-full bg-white/10">
                        <div className="h-1 w-2/3 rounded-full bg-gradient-to-r from-primary to-blue-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section id="features" className="container mx-auto space-y-10 px-6 pb-24">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <Badge className="mb-3 rounded-full bg-white/10 text-primary">Features</Badge>
            <h2 className="text-3xl font-semibold text-white sm:text-4xl">Built for students and powered by drivers</h2>
            <p className="mt-3 max-w-2xl text-lg text-slate-300">
              Two tailored experiences connected through one secure campus network.
            </p>
          </motion.div>

          <div className="grid gap-8 lg:grid-cols-2">
            <FeatureColumn title="For Students" features={studentFeatures} accent="from-primary/20 to-blue-500/20" />
            <FeatureColumn title="For Drivers" features={driverFeatures} accent="from-blue-500/20 to-purple-500/20" />
          </div>
        </section>

        <section id="about" className="container mx-auto px-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 md:p-12"
          >
            <div className="grid gap-8 md:grid-cols-[1.4fr,1fr] md:items-center">
              <div className="space-y-6">
                <Badge className="rounded-full bg-primary/15 text-primary">Our mission</Badge>
                <h2 className="text-3xl font-semibold text-white">SmartRide keeps MBU moving sustainably.</h2>
                <p className="text-lg text-slate-300">
                  We believe campus transportation should feel effortless, safe, and responsible. SmartRide reduces wait times, promotes ride-sharing, and ensures every student reaches their destination with peace of mind.
                </p>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Verified drivers & secure onboarding</li>
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Community-first ride sharing</li>
                  <li className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /> Sustainability dashboard tracking campus impact</li>
                </ul>
              </div>
              <div className="relative order-first h-full md:order-last">
                <div className="absolute inset-0 translate-y-6 rounded-3xl bg-gradient-to-br from-primary/20 to-blue-500/20 blur-3xl" />
                <div className="relative rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-2xl">
                  <h3 className="text-lg font-semibold text-white">Campus Sustainability snapshot</h3>
                  <div className="mt-6 space-y-4 text-sm text-slate-300">
                    <div className="flex items-center justify-between">
                      <span>Average riders per shared trip</span>
                      <span className="font-medium text-white">2.4</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Carbon saved this semester</span>
                      <span className="font-medium text-white">312 kg</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Student satisfaction</span>
                      <span className="font-medium text-white">4.8 ★</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="container mx-auto px-6 pb-24">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center text-3xl font-semibold text-white"
          >
            Voices from the SmartRide community
          </motion.h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg"
              >
                <Quote className="h-6 w-6 text-primary" />
                <p className="mt-4 text-sm text-slate-200">“{item.quote}”</p>
                <div className="mt-6">
                  <p className="text-sm font-semibold text-white">{item.name}</p>
                  <p className="text-xs text-primary/70">{item.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-6 pb-24">
          <div className="grid gap-6 md:grid-cols-2">
            <DashboardPreview
              title="Student dashboard"
              description="See upcoming rides, favourite destinations, and live driver locations at a glance."
            />
            <DashboardPreview
              title="Driver command center"
              description="Accept requests, monitor earnings, and manage availability in real-time."
            />
          </div>
        </section>
      </main>

      <footer id="contact" className="border-t border-white/10 bg-slate-950/70 py-12 backdrop-blur">
        <div className="container mx-auto grid gap-8 px-6 md:grid-cols-[2fr,1fr,1fr]">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.4em] text-primary/70">MBU SmartRide</p>
            <p className="max-w-sm text-sm text-slate-400">
              Official campus mobility platform bringing together MBU students and trusted drivers for safe, intelligent rides.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-200">Contact</h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>Transport Office, Block C, MBU</li>
              <li>support@mbusmartride.com</li>
              <li>+91 98765 00001</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-200">Connect</h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li><a className="transition hover:text-primary" href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a></li>
              <li><a className="transition hover:text-primary" href="https://twitter.com" target="_blank" rel="noreferrer">Twitter / X</a></li>
              <li><a className="transition hover:text-primary" href="https://www.linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/5 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} MBU SmartRide. All rights reserved.
        </div>
      </footer>

    </div>
  );
}

interface FeatureColumnProps {
  title: string;
  features: Array<{ icon: React.ComponentType<{ className?: string }>; title: string; description: string }>;
  accent: string;
}

function FeatureColumn({ title, features, accent }: FeatureColumnProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={`rounded-3xl border border-white/10 bg-gradient-to-br ${accent} p-6 backdrop-blur-xl`}
    >
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <div className="mt-6 space-y-4">
        {features.map((feature) => (
          <div key={feature.title} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
            <feature.icon className="mb-3 h-5 w-5 text-primary" />
            <h4 className="font-semibold text-white">{feature.title}</h4>
            <p className="mt-2 text-slate-300">{feature.description}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function DashboardPreview({ title, description }: { title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
    >
      <div className="absolute inset-0 translate-y-10 rounded-3xl bg-gradient-to-br from-primary/30 to-blue-500/30 opacity-0 blur-3xl transition group-hover:translate-y-0 group-hover:opacity-100" />
      <div className="relative space-y-4">
        <Badge className="rounded-full bg-primary/20 text-primary">Preview</Badge>
        <h3 className="text-xl font-semibold text-white">{title}</h3>
        <p className="text-sm text-slate-300">{description}</p>
        <div className="rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-xs text-slate-400">
          <p className="font-mono uppercase tracking-[0.3em] text-primary/70">Sample widgets</p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between"><span>Live rides</span><span className="text-white">08</span></div>
            <div className="flex items-center justify-between"><span>Average wait</span><span className="text-white">4.5 min</span></div>
            <div className="flex items-center justify-between"><span>Campus coverage</span><span className="text-white">92%</span></div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
