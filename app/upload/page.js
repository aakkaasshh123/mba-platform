"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/components/AuthProvider";

const MATERIAL_TYPES = [
  { value: "notes", label: "Notes" },
  { value: "ppt", label: "PPT" },
  { value: "pyq", label: "PYQ" },
  { value: "case_study", label: "Case Study" },
  { value: "assignment", label: "Assignment" },
  { value: "cheat_sheet", label: "Cheat Sheet" },
  { value: "template", label: "Template" },
  { value: "video", label: "Video" },
];

export default function UploadPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [colleges, setColleges] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [collegeId, setCollegeId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [materialType, setMaterialType] = useState("notes");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    supabase
      .from("colleges")
      .select("id, name")
      .order("name")
      .then(({ data }) => setColleges(data || []));
  }, []);

  useEffect(() => {
    if (!collegeId) return setSemesters([]);
    supabase
      .from("semesters")
      .select("id, name")
      .eq("college_id", collegeId)
      .order("order_index")
      .then(({ data }) => setSemesters(data || []));
    setSemesterId("");
    setSubjectId("");
  }, [collegeId]);

  useEffect(() => {
    if (!semesterId) return setSubjects([]);
    supabase
      .from("subjects")
      .select("id, name")
      .eq("semester_id", semesterId)
      .order("name")
      .then(({ data }) => setSubjects(data || []));
    setSubjectId("");
  }, [semesterId]);

  if (!authLoading && !user) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-display text-2xl mb-3">Log in to upload</p>
        <p className="text-ink/60 mb-6">
          You need an account so moderators can credit and verify your
          upload.
        </p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 bg-gold text-ink font-semibold rounded-sm"
        >
          Log in
        </Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!subjectId || !file || !title) {
      setError("Please fill in every field and choose a file.");
      return;
    }

    setSubmitting(true);

    // 1. Upload the raw file to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const filePath = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("resources")
      .upload(filePath, file);

    if (uploadError) {
      setError(uploadError.message);
      setSubmitting(false);
      return;
    }

    // 2. Get a public URL for that file
    const { data: publicUrlData } = supabase.storage
      .from("resources")
      .getPublicUrl(filePath);

    // 3. Insert the resource row — status starts as "pending"
    const { error: insertError } = await supabase.from("resources").insert({
      subject_id: subjectId,
      uploader_id: user.id,
      title,
      material_type: materialType,
      file_url: publicUrlData.publicUrl,
      file_size_kb: Math.round(file.size / 1024),
      status: "pending",
    });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setDone(true);
  }

  if (done) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <p className="font-mono text-xs text-gold-dark uppercase tracking-widest mb-3">
          Submitted
        </p>
        <h1 className="font-display text-3xl mb-4">
          Sent to the review queue
        </h1>
        <p className="text-ink/70 mb-8">
          A moderator will check it against the syllabus and approve it —
          usually within a day or two. It'll appear on the subject page as
          soon as it's live.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              setDone(false);
              setTitle("");
              setFile(null);
            }}
            className="px-5 py-2.5 border border-ink/20 rounded-sm text-sm"
          >
            Upload another
          </button>
          <Link
            href="/browse"
            className="px-5 py-2.5 bg-gold text-ink font-semibold rounded-sm text-sm"
          >
            Back to browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-16">
      <p className="font-mono text-xs text-maroon uppercase tracking-widest mb-2">
        Give back to your cohort
      </p>
      <h1 className="font-display text-3xl mb-2">Upload a resource</h1>
      <p className="text-ink/60 mb-8 text-sm">
        Every upload is reviewed by a moderator before it's visible to
        others — this keeps the shelf accurate and duplicate-free.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1.5">College</label>
          <select
            required
            value={collegeId}
            onChange={(e) => setCollegeId(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          >
            <option value="">Select college</option>
            {colleges.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Semester
          </label>
          <select
            required
            disabled={!collegeId}
            value={semesterId}
            onChange={(e) => setSemesterId(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none disabled:opacity-50"
          >
            <option value="">Select semester</option>
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Subject</label>
          <select
            required
            disabled={!semesterId}
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none disabled:opacity-50"
          >
            <option value="">Select subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Material type
          </label>
          <select
            value={materialType}
            onChange={(e) => setMaterialType(e.target.value)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          >
            {MATERIAL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Consumer Behaviour — Unit 3 notes"
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white focus:border-gold outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">File</label>
          <input
            required
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full border border-ink/20 rounded-sm px-3 py-2.5 bg-white text-sm"
          />
          <p className="text-xs text-ink/40 mt-1">
            PDF, PPT, DOC or image. Keep it under 20 MB.
          </p>
        </div>

        {error && (
          <p className="text-sm text-maroon bg-maroon/5 border border-maroon/20 rounded-sm px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-gold text-ink font-semibold rounded-sm py-3 hover:bg-gold-light transition-colors disabled:opacity-60"
        >
          {submitting ? "Uploading…" : "Submit for review"}
        </button>
      </form>
    </div>
  );
}
