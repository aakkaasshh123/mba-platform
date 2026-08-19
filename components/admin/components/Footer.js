export default function Footer() {
  return (
    <footer className="bg-ink text-paper/70 mt-16">
      <div className="max-w-[1400px] mx-auto px-5 py-10 flex flex-col md:flex-row justify-between gap-6 text-sm">
        <div>
          <p className="font-display text-lg text-paper mb-1">The Cohort</p>
          <p className="max-w-sm">
            One indexed shelf of notes, papers and placement records for
            every MBA cohort that contributes to it.
          </p>
        </div>
        <div className="flex gap-10 font-mono text-xs">
          <div>
            <p className="text-gold mb-2">Ledger</p>
            <p>Resources</p>
            <p>Placements</p>
          </div>
          <div>
            <p className="text-gold mb-2">Placement AI</p>
            <p>Mock interview</p>
            <p>Mentors</p>
          </div>
          <div>
            <p className="text-gold mb-2">Account</p>
            <p>Log in</p>
            <p>Upload</p>
          </div>
        </div>
      </div>
      <div className="border-t border-paper/10 py-4 text-center text-xs text-paper/40">
        Built by students, indexed for students. Human-moderated resources, AI-assisted prep.
      </div>
    </footer>
  );
}
