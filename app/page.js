import Link from "next/link";

export default function LandingPage() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="absolute inset-0 bg-grid-paper bg-grid-sm opacity-[0.15] pointer-events-none" />
        <div className="max-w-[1400px] mx-auto px-5 pt-14 pb-16 relative">
          <div className="flex items-center gap-2 font-mono text-xs text-gold mb-6 uppercase tracking-widest">
            <span className="w-8 h-px bg-gold" />
            NMIMS Mumbai · Pilot Cohort 01
          </div>
          <h1 className="font-display text-4xl md:text-6xl leading-[1.05] max-w-3xl">
            Every note, paper and placement story your batch has ever
            produced — <span className="text-gold italic">indexed, not scattered.</span>
          </h1>
          <p className="mt-6 max-w-xl text-paper/70 text-lg">
            Stop searching seven WhatsApp groups for last year's Consumer
            Behaviour PYQ. One shelf, organized by semester and subject,
            built and kept alive by the students who use it.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="px-6 py-3 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
            >
              Join your cohort — it's free
            </Link>
            <Link
              href="/browse"
              className="px-6 py-3 border border-paper/30 rounded-sm hover:border-gold hover:text-gold transition-colors"
            >
              Browse without an account
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-3 max-w-md font-mono text-sm border-t border-paper/15 pt-6">
            <div>
              <p className="text-2xl text-gold font-display">1</p>
              <p className="text-paper/50">college live</p>
            </div>
            <div>
              <p className="text-2xl text-gold font-display">100%</p>
              <p className="text-paper/50">student-uploaded</p>
            </div>
            <div>
              <p className="text-2xl text-gold font-display">0</p>
              <p className="text-paper/50">rupees to join</p>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT IT REPLACES */}
      <section className="max-w-[1400px] mx-auto px-5 py-14">
        <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-3">
          The problem
        </p>
        <h2 className="font-display text-3xl md:text-4xl max-w-xl mb-10">
          Your batch's knowledge already exists. It's just unfindable.
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: "Scattered",
              body: "Notes live in someone's WhatsApp backup, a Drive folder with no structure, or a senior's laptop that graduated with them.",
            },
            {
              title: "Unverified",
              body: "No way to tell if the PYQ someone sent you is this year's syllabus or three revisions ago.",
            },
            {
              title: "One-way",
              body: "You take from the group chat but rarely contribute back — so it thins out every year instead of growing.",
            },
          ].map((item) => (
            <div key={item.title} className="ledger-card p-6">
              <p className="font-display text-xl mb-2">{item.title}</p>
              <p className="text-ink/70 text-sm leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* DRILL DOWN STRUCTURE */}
      <section className="bg-paper-dark border-y border-ink/10">
        <div className="max-w-[1400px] mx-auto px-5 py-14">
          <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-3">
            How it's organized
          </p>
          <h2 className="font-display text-3xl md:text-4xl max-w-xl mb-10">
            Four clicks from homepage to the exact file you need.
          </h2>
          <div className="flex flex-col md:flex-row items-stretch gap-3">
            {["College", "Semester", "Subject", "Resource"].map(
              (step, i) => (
                <div key={step} className="flex items-center gap-3 flex-1">
                  <div className="ledger-card flex-1 p-5 text-center">
                    <p className="font-mono text-xs text-gold-dark mb-1">
                      Step {i + 1}
                    </p>
                    <p className="font-display text-lg">{step}</p>
                  </div>
                  {i < 3 && (
                    <span className="hidden md:block text-gold text-2xl">
                      →
                    </span>
                  )}
                </div>
              )
            )}
          </div>
          <p className="mt-8 text-sm text-ink/60 max-w-lg">
            Example: NMIMS Mumbai → Semester 1 → Consumer Behaviour → Notes,
            PYQs, PPTs and case studies, each tagged and searchable.
          </p>
        </div>
      </section>

      {/* WHAT'S INSIDE */}
      <section className="max-w-[1400px] mx-auto px-5 py-14">
        <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-3">
          What's on the shelf
        </p>
        <h2 className="font-display text-3xl md:text-4xl max-w-xl mb-10">
          Academics and placements, in one ledger.
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="ledger-card p-7">
            <p className="font-display text-2xl mb-3">Academic resources</p>
            <ul className="space-y-2 text-sm text-ink/70">
              <li>· Notes & lecture PDFs, by subject</li>
              <li>· Previous year question papers</li>
              <li>· Case studies & assignments</li>
              <li>· Slide decks and cheat sheets</li>
            </ul>
            <Link
              href="/browse"
              className="inline-block mt-5 text-sm font-semibold text-maroon hover:underline"
            >
              Browse the shelf →
            </Link>
          </div>
          <div className="ledger-card p-7">
            <p className="font-display text-2xl mb-3">Placement ledger</p>
            <ul className="space-y-2 text-sm text-ink/70">
              <li>· Company-wise interview experiences</li>
              <li>· Round-by-round breakdowns</li>
              <li>· Questions actually asked, from your seniors</li>
              <li>· Outcome tagged — selected, waitlisted, rejected</li>
            </ul>
            <Link
              href="/placements"
              className="inline-block mt-5 text-sm font-semibold text-maroon hover:underline"
            >
              Read placement stories →
            </Link>
          </div>
        </div>
      </section>

      {/* PLACEMENT AI */}
      <section className="bg-ink text-paper border-y border-gold/20">
        <div className="max-w-[1400px] mx-auto px-5 py-14">
          <p className="font-mono text-xs text-gold uppercase tracking-widest mb-3">
            New — Placement AI
          </p>
          <h2 className="font-display text-3xl md:text-4xl max-w-xl mb-10">
            When the ledger isn't enough, an AI coach picks up where it leaves off.
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { title: "Emergency Prep", body: "Interview tomorrow? Get a minute-by-minute plan built around exactly how much time you have.", href: "/emergency-prep" },
              { title: "Company Intelligence", body: "A structured briefing on any recruiter — business overview, role intel, likely interview themes.", href: "/companies" },
              { title: "Mock Interview", body: "A live, adaptive AI interviewer that follows up on your answers, then scores your performance.", href: "/mock-interview" },
              { title: "HR Answer Coach", body: "Paste your answer to 'Why should we hire you?' and get it rewritten with real edge.", href: "/hr-coach" },
              { title: "Domain Fundamentals", body: "Frameworks, common questions and sample cases across 12 placement domains.", href: "/domains" },
              { title: "Mentors", body: "Book time with alumni who've been through the exact process you're prepping for.", href: "/mentors" },
            ].map((f) => (
              <Link
                key={f.title}
                href={f.href}
                className="border border-paper/15 rounded-sm p-6 hover:border-gold transition-colors"
              >
                <p className="font-display text-xl mb-2">{f.title}</p>
                <p className="text-paper/60 text-sm leading-relaxed">{f.body}</p>
              </Link>
            ))}
          </div>
          <p className="text-paper/40 text-xs mt-8 font-mono">
            Free with any student account · AI output is a starting point, not a substitute for verifying current facts.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-[1400px] mx-auto px-5 pb-24">
        <div className="ledger-card bg-ink text-paper p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="font-display text-2xl md:text-3xl max-w-md">
              Upload one file. Unlock everything your batch has shared.
            </h3>
            <p className="text-paper/60 mt-2 text-sm">
              Every upload is checked by a student moderator before it goes
              live — no clutter, no duplicates.
            </p>
          </div>
          <Link
            href="/signup"
            className="shrink-0 px-7 py-3.5 bg-gold text-ink font-semibold rounded-sm hover:bg-gold-light transition-colors"
          >
            Create your free account
          </Link>
        </div>
      </section>
    </div>
  );
}
