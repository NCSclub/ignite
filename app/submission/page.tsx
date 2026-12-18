"use client";

import { useRef, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

import SubmissionTimer, { useSubmissionCountdown } from "./SubmissionTimer";
import styles from "./submission.module.css";

const input = "mt-2 block w-full rounded-xl border border-white/15 bg-black/50 px-4 py-4 text-base font-normal text-white placeholder:text-neutral-500 focus:border-ignite focus:outline-2 focus:outline-ignite/30";

function Attachment({ name, label, required = false, placeholder }: {
  name: string;
  label: string;
  required?: boolean;
  placeholder: string;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [attached, setAttached] = useState<File | null>(null);
  const filename = attached?.name;
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const [warning, setWarning] = useState("");

  function select(files: FileList | null) {
    const field = picker.current;
    if (!field || field.matches(":disabled") || !files?.length) return;
    const file = files[0];
    if (files.length !== 1 || !file.size || file.size > 25 * 1024 ** 2) {
      if (files === field.files) {
        field.value = "";
        setAttached(null);
      }
      setWarning("Choose one nonempty file up to 25 MB.");
      return;
    }
    field.files = files;
    setAttached(file);
    setWarning("");
  }

  return (
    <div onDragEnter={event => {
      if (!event.dataTransfer.types.includes("Files") || picker.current?.matches(":disabled")) return;
      depth.current++;
      setDragging(true);
    }} onDragLeave={() => {
      depth.current = Math.max(0, depth.current - 1);
      if (!depth.current) setDragging(false);
    }} onDragOver={event => {
      if (event.dataTransfer.types.includes("Files")) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    }} onDrop={event => {
      depth.current = 0;
      setDragging(false);
      if (event.dataTransfer.files.length) {
        event.preventDefault();
        select(event.dataTransfer.files);
      }
    }}>
      <label htmlFor={name} className="flex flex-wrap items-center justify-between gap-2">
        <span>{label}{required && <span className="ml-1 text-orange-400">*</span>}</span>
        {name === "additional" && <span className="text-sm font-normal text-neutral-400">Optional</span>}
      </label>
      <div className={"relative mt-2 flex min-h-16 items-center rounded-xl border transition-colors focus-within:ring-2 focus-within:ring-ignite/60 " +
        (dragging ? "border-dashed border-orange-400 bg-orange-500/15" :
          attached ? "border-orange-400/40 bg-orange-500/5" :
          "border-dashed border-white/25 bg-black/40 hover:border-orange-400/70")}>
        <input ref={picker} type="file" hidden name={filename ? name : undefined}
          onChange={event => select(event.currentTarget.files)} />
        {attached && <span aria-hidden="true" className="ml-3 rounded-lg bg-orange-500/15 p-2 text-orange-300">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M5 2h9l5 5v15H5zM14 2v6h5M8 14l3 3 5-6" />
          </svg>
        </span>}
        <div className="min-w-0 flex-1 py-2 pl-4 pr-14">
        <input id={name} name={filename ? undefined : name} className="block w-full truncate bg-transparent text-base font-normal text-white outline-none placeholder:text-neutral-400"
          required={required && !filename} readOnly={!!filename} maxLength={4096}
          type="text" pattern={required ? String.raw`.*\S.*` : undefined}
          placeholder={placeholder} aria-describedby={name + "-hint"}
          value={filename || undefined} key={filename ? "attached" : "text"}
          onPaste={event => {
            if (event.clipboardData.files.length) {
              event.preventDefault();
              select(event.clipboardData.files);
            }
          }} />
        <span id={name + "-hint"} aria-live="polite" className="block text-xs font-normal text-neutral-400">
          {attached ? (attached.size < 1048576 ? Math.ceil(attached.size / 1024) + " KB" : (attached.size / 1048576).toFixed(1) + " MB") + " · Attached" : "Drop a file here or paste a link"}
        </span>
        </div>
        <button type="button" aria-label={(filename ? "Remove " : "Attach file for ") + label}
          className="absolute inset-y-0 right-0 flex w-14 cursor-pointer items-center justify-center text-orange-400 hover:text-orange-200"
          onClick={() => {
            if (!filename) return picker.current?.click();
            if (picker.current) picker.current.value = "";
            setAttached(null);
            setWarning("");
          }}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={filename ? "M6 6l12 12M18 6L6 18" : "M21 11l-9 9a6 6 0 0 1-8.5-8.5l9-9a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.8-2.8L15 6"} />
          </svg>
        </button>
        {dragging && <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3 rounded-xl bg-[#321c0e] px-3 text-center text-sm font-bold text-orange-300">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 3v12m-5-7 5-5 5 5M4 15v5h16v-5" />
          </svg>
          {attached ? "Drop to replace file" : "Drop to attach file"}
        </div>}
      </div>
      {warning && <p role="alert" className="mt-2 text-sm text-red-300">{warning}</p>}
    </div>
  );
}

export default function SubmissionPage() {
  const seconds = useSubmissionCountdown();
  const [pending, setPending] = useState(false);
  const [team, setTeam] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !seconds) return;
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const teamName = read("team_name");
    if (!teamName || !read("theme")) return setError("Enter your team name and theme.");
    if (!supabase) return setError("Submissions are currently unavailable. Please contact the organizers.");
    setPending(true);
    setError("");
    try {
      const folder = crypto.randomUUID();
      const storage = supabase.storage.from("ignite-projects");
      async function attachment(name: string) {
        const value = data.get(name);
        if (typeof value === "string") return value.trim();
        if (!value?.size || value.size > 25 * 1024 ** 2) throw new Error("Invalid file");
        const filename = value.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-150);
        const path = folder + "/" + name + "-" + filename;
        const upload = await storage.upload(path, value);
        if (upload.error) throw upload.error;
        return path;
      }
      const result = await supabase.from("ideathon_submissions").insert({
        team_name: teamName,
        theme: read("theme"),
        figma_url: await attachment("prototype"),
        bmc_url: await attachment("bmc"),
        technical_url: await attachment("technical"),
        presentation_url: (await attachment("presentation")) || null,
        additional_url: (await attachment("additional")) || null,
      });
      if (result.error) throw result.error;
      setTeam(teamName);
    } catch {
      setError("We couldn’t confirm your submission. Check your links and connection, then try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.page + " bg-[radial-gradient(ellipse_at_12%_65%,#e8601c26,transparent_52%)] px-5 pt-12 pb-16 lg:pt-24"}>
      <title>Project submission | Ignite</title>
      <div className="mx-auto grid max-w-[1416px] items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <header>
          <p className="mb-5 flex items-center gap-3 font-mono text-xs tracking-widest text-orange-400">
            <span className="h-px w-10 bg-ignite" /> IGNITE 2026 / DAY 03
          </p>
          <h1 className="text-[clamp(3.6rem,8.9vw,8.35rem)] leading-[0.92] font-black tracking-[-0.065em] uppercase">
            Submit<br />your <span className="text-ignite">idea.</span>
          </h1>
          <p className="mt-10 max-w-sm text-lg text-neutral-300">Make sure the juries can access your work. Use the paperclip for files up to 25 MB each.</p>
          {!team && <SubmissionTimer seconds={seconds} />}
        </header>
        <div className="rounded-3xl border border-white/15 bg-linear-to-br from-[#201a16] to-[#0b0b0b] p-5 shadow-2xl sm:p-10 xl:p-12">
          {team ? (
            <div role="status" className="py-12 text-center">
              <p className="font-mono text-sm tracking-wider text-orange-400">✓ PROJECT RECEIVED</p>
              <h2 className="my-5 text-4xl font-black wrap-anywhere">Thanks, {team}!</h2>
              <p>We can’t wait to hear your pitch. Good luck on stage!</p>
            </div>
          ) : seconds === 0 && !pending ? (
            <div role="status" className="py-12 text-center">
              <h2 className="text-3xl font-black">Submissions are closed</h2>
              <p className="mt-3 text-neutral-300">The deadline was 8:30 AM on December 19, Algeria time.</p>
              {error && <p className="mt-4 text-red-300">{error}</p>}
            </div>
          ) : (
            <form onSubmit={submit}>
              <fieldset disabled={pending || !seconds} className="min-w-0 space-y-5 text-base xl:space-y-5 xl:text-lg font-semibold">
                <div className="grid gap-5 sm:grid-cols-2">
                  <label>Team name<input className={input} required name="team_name" maxLength={100} placeholder="Your team name" /></label>
                  <label>Chosen theme<input className={input} required name="theme" maxLength={200} placeholder="Your theme" /></label>
                </div>
                <hr className="border-white/10" />
                <Attachment name="prototype" label="UI/UX design prototype" required placeholder="Your prototype" />
                <Attachment name="bmc" label="Business Model Canvas (BMC)" required placeholder="Your canvas" />
                <Attachment name="technical" label="Technical file" required placeholder="Your technical document" />
                <Attachment name="presentation" label="Presentation" placeholder="Your slide deck" />
                <Attachment name="additional" label="Additional files" placeholder="Supporting material or a Drive folder" />
                {error && <p role="alert" className="text-red-300">{error}</p>}
                <button className="mt-2 flex w-full cursor-pointer items-center justify-between rounded-xl bg-ignite px-5 py-4 text-base font-bold text-black transition hover:bg-orange-400 disabled:opacity-60">
                  {pending ? "Submitting…" : "Submit project"}<span aria-hidden="true" className="text-2xl leading-none">↗</span>
                </button>
              </fieldset>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
