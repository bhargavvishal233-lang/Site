"use client";

import React, { useState, useMemo, useRef } from "react";
import { templatesData } from "@/data/templates";
import { Template, TemplateCategory } from "@/types/template";
import { TemplateFilters } from "@/components/templates/TemplateFilters";
import { DevicePreviewModal } from "@/components/templates/DevicePreviewModal";
import { TemplateInquiryDrawer } from "@/components/templates/TemplateInquiryDrawer";
import { Footer } from "@/components/layout/Footer";
import {
  motion,
  useScroll,
  useTransform,
  useVelocity,
  useSpring,
  MotionValue,
} from "framer-motion";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";

const categories: TemplateCategory[] = [
  "All",
  "SaaS",
  "E-Commerce",
  "Mobile",
  "Fintech",
  "Agency",
  "Portfolio",
];

function CompactTemplates() {
  const [selectedCategory, setSelectedCategory] =
    useState<TemplateCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress, scrollY } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 30,
    stiffness: 50,
  });

  // Advanced scroll-velocity distortions (simulating WebGL) - much softer
  const rotateX = useTransform(smoothVelocity, [-1500, 1500], [5, -5]);
  const skewY = useTransform(smoothVelocity, [-1500, 1500], [-0.5, 0.5]);
  const scale = useTransform(smoothVelocity, [-1500, 0, 1500], [0.98, 1, 0.98]);

  const smoothProgress = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 50,
  });

  // Create a staggered parallax effect for masonry columns - more subtle
  const y1 = useTransform(smoothProgress, [0, 1], [0, -100]);
  const y2 = useTransform(smoothProgress, [0, 1], [0, 100]);

  const filteredTemplates = useMemo(() => {
    return templatesData.filter((tpl) => {
      const matchesCategory =
        selectedCategory === "All" || tpl.category === selectedCategory;
      const matchesSearch =
        tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tpl.techStack.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Split templates into two columns for the editorial masonry layout
  const col1 = filteredTemplates.filter((_, i) => i % 2 === 0);
  const col2 = filteredTemplates.filter((_, i) => i % 2 !== 0);

  return (
    <div
      className="min-h-screen bg-[#050505] text-white selection:bg-crimson selection:text-white relative overflow-hidden"
      ref={containerRef}
    >
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-crimson/20 rounded-full blur-[120px] pointer-events-none opacity-50" />

      {/* Editorial Page Header */}
      <section className="pt-40 pb-20 max-w-7xl mx-auto px-6 text-center lg:text-left relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center lg:items-start"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-crimson text-[10px] font-bold uppercase tracking-widest mb-8 backdrop-blur-sm">
            <Sparkles className="w-3 h-3" /> Select Your Foundation
          </div>
          <h1 className="text-6xl sm:text-8xl lg:text-[10rem] font-extrabold tracking-tighter leading-[0.85] mb-8 bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40">
            Digital <br className="hidden lg:block" /> Experiences.
          </h1>
          <p className="text-[#a0a0a0] max-w-xl text-lg sm:text-2xl font-light leading-relaxed">
            A curated selection of premium, high-fidelity prototypes and design
            systems. Crafted with striking aesthetics and engineered for
            immediate impact.
          </p>
        </motion.div>
      </section>

      {/* Gallery Section */}
      <section className="max-w-7xl mx-auto px-6 pb-40 relative z-10">
        <div className="mb-16 border-t border-white/10 pt-12">
          <TemplateFilters
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {filteredTemplates.length === 0 ? (
          <div className="text-center py-40 bg-white/5 backdrop-blur-md border border-white/10 rounded-[3rem]">
            <p className="text-white/60 text-lg font-light tracking-wide">
              No experiences found matching your criteria.
            </p>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 lg:gap-24"
            style={{ perspective: "1200px" }}
          >
            {/* Column 1 */}
            <motion.div
              style={{ y: y1 }}
              className="flex flex-col gap-12 md:gap-24 lg:gap-32"
            >
              {col1.map((template) => (
                <DistortedTemplateCard
                  key={template.id}
                  template={template}
                  rotateX={rotateX}
                  skewY={skewY}
                  scale={scale}
                  onPreview={() => setPreviewTemplate(template)}
                  onSelect={() => setSelectedTemplate(template)}
                />
              ))}
            </motion.div>

            {/* Column 2 */}
            <motion.div
              style={{ y: y2 }}
              className="flex flex-col gap-12 md:gap-24 lg:gap-32 md:mt-48"
            >
              {col2.map((template) => (
                <DistortedTemplateCard
                  key={template.id}
                  template={template}
                  rotateX={rotateX}
                  skewY={skewY}
                  scale={scale}
                  onPreview={() => setPreviewTemplate(template)}
                  onSelect={() => setSelectedTemplate(template)}
                />
              ))}
            </motion.div>
          </div>
        )}
      </section>

      <DevicePreviewModal
        template={previewTemplate}
        isOpen={!!previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onSelect={(tpl) => {
          setPreviewTemplate(null);
          setTimeout(() => setSelectedTemplate(tpl), 300);
        }}
      />

      <TemplateInquiryDrawer
        template={selectedTemplate}
        isOpen={!!selectedTemplate}
        onClose={() => setSelectedTemplate(null)}
      />

      <Footer />
    </div>
  );
}

const DistortedTemplateCard = ({
  template,
  rotateX,
  skewY,
  scale,
  onPreview,
  onSelect,
}: {
  template: Template;
  rotateX: MotionValue<number>;
  skewY: MotionValue<number>;
  scale: MotionValue<number>;
  onPreview: () => void;
  onSelect: () => void;
}) => {
  return (
    <motion.div
      style={{ rotateX, skewY, scale }}
      className="group relative flex flex-col gap-6 cursor-pointer origin-center will-change-transform"
    >
      {/* Image Container with strict Aspect Ratio */}
      <div
        className="relative aspect-[4/5] w-full rounded-[2.5rem] overflow-hidden bg-[#111] shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/5 ring-1 ring-white/10 group-hover:ring-white/30 transition-all duration-700 ease-out"
        onClick={onPreview}
      >
        <Image
          src={template.thumbnailUrl}
          alt={template.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
        />

        {/* Hover overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/90 opacity-40 group-hover:opacity-80 transition-opacity duration-700 ease-out" />

        {template.isFeatured && (
          <div className="absolute top-6 left-6 z-20 flex items-center gap-2 bg-crimson text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)]">
            <Sparkles className="w-3 h-3" /> Featured
          </div>
        )}

        <div className="absolute top-6 right-6 z-20 bg-black/40 backdrop-blur-xl text-white/80 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border border-white/10 group-hover:border-white/30 group-hover:text-white transition-all">
          {template.category}
        </div>

        {/* Hover Action Button */}
        <div className="absolute inset-0 flex items-center justify-center z-20 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-8 group-hover:translate-y-0 delay-75">
          <button className="bg-white/90 backdrop-blur-lg text-black font-extrabold tracking-widest uppercase text-xs px-8 py-4 rounded-full flex items-center gap-2 hover:bg-white transition-colors shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:scale-105 transform">
            Interactive Preview
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Clean Typography Info Section */}
      <div className="flex flex-col gap-3 px-2">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white/90 group-hover:text-white transition-colors">
            {template.title}
          </h3>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="text-[10px] uppercase font-bold tracking-widest border border-white/20 bg-white/5 backdrop-blur-sm px-6 py-3 rounded-full hover:bg-white hover:text-black transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] shrink-0"
          >
            Deploy
          </button>
        </div>
        <p className="text-white/50 font-light text-lg leading-relaxed line-clamp-2 max-w-sm">
          {template.description}
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          {template.techStack.map((tech) => (
            <span
              key={tech}
              className="text-[10px] font-bold uppercase tracking-widest text-white/40 bg-white/5 px-3 py-1 rounded-full border border-white/5"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const query = "(max-width: 1023.98px)";
function subscribe(fn: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", fn);
  return () => media.removeEventListener("change", fn);
}
function CompactOnly({ children }: { children: React.ReactNode }) {
  const compact = React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => true,
  );
  return compact ? <div className="contents lg:hidden">{children}</div> : null;
}

import {
  Search,
  X,
  Bookmark,
  Check,
  ArrowLeft,
  ArrowRight,
  HeartPulse,
} from "lucide-react";

function Concept({ item }: { item: Template }) {
  const name = item.title.split(" — ")[0];
  const dark = item.category === "Fintech";
  const photo: Partial<Record<TemplateCategory, string>> = {
    "E-Commerce": "RaLNS4VgX9hxs1sW2xYQzvlrkk",
    Agency: "yQdsDc12WdOZw3397ovfStNhCeo",
    Portfolio: "soZrFw6hoHsNFJED4LLBoszdMyE",
  };
  const image = photo[item.category];
  return (
    <div
      aria-hidden
      className="relative aspect-[1.45] overflow-hidden rounded-2xl [container-type:inline-size] text-left"
    >
      {image ? (
        <>
          <Image
            src={"/images/work/" + image + ".png"}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 to-transparent text-white p-[6cqw]">
            <div className="flex justify-between text-[2cqw] uppercase tracking-widest">
              <b>{name}®</b>
              <span>Menu　 ═</span>
            </div>
            <div className="font-serif leading-[.98] text-[10cqw] tracking-[-.05em] mt-[12cqw]">
              {item.category === "Agency" ? (
                <>
                  Vortex®
                  <br />
                  Studio
                </>
              ) : item.category === "Portfolio" ? (
                <>
                  Aura Lee
                  <br />
                  <i>Designer</i>
                </>
              ) : (
                <>
                  Slow <br />
                  <i>mornings.</i>
                </>
              )}
            </div>
            <div className="mt-[8cqw] text-[2.3cqw] underline underline-offset-4">
              {item.category === "E-Commerce"
                ? "Shop collection"
                : "Selected work"}
              　↗
            </div>
          </div>
        </>
      ) : item.category === "Mobile" ? (
        <div className="absolute inset-0 bg-[#bfe5df] flex gap-[4cqw] justify-center pt-[7cqw] text-[#13443e]">
          {[0, 1].map((i) => (
            <div
              key={i}
              className={
                "rounded-[5cqw] p-[3cqw] w-[36cqw] h-[74cqw] shadow-xl border-[1cqw] border-[#172d2d] " +
                (i
                  ? "bg-white -translate-y-[20cqw] pt-[22cqw]"
                  : "bg-[#f5fffc]")
              }
            >
              <HeartPulse className="w-[5cqw] h-[5cqw]" />
              <b className="text-[4cqw] tracking-tight block mt-[2cqw]">
                {i ? "Activity" : "Hello, Mia"}
              </b>
              <div className="rounded-[3cqw] bg-[#11685f] p-[3cqw] text-white text-[2cqw] mt-[3cqw]">
                {i ? "Weekly steps" : "Heart rate"}
                <b className="block text-[4cqw]">{i ? "42,800" : "76 bpm"}</b>
                <div className="flex gap-[1cqw] items-end mt-[2cqw]">
                  {[3, 6, 4, 8, 5, 9, 7].map((h) => (
                    <i
                      key={h}
                      className="bg-[#c2f8a6] rounded-full flex-1"
                      style={{ height: h + "cqw" }}
                    />
                  ))}
                </div>
              </div>
              <div className="text-[2.4cqw] mt-[3cqw] font-semibold">
                {i ? "Daily goals" : "Appointments"}
              </div>
              <div className="rounded-[2cqw] mt-[2cqw] bg-[#dbf4ef] p-[2cqw] text-[2cqw]">
                {i ? "Sleep　 8h 15m" : "Dr. Chen　 10 AM"}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={
            "absolute inset-0 p-[7cqw] pb-0 " +
            (dark ? "bg-[#273334]" : "bg-[#dcdcf8]")
          }
        >
          <div
            className={
              "rounded-[3cqw] shadow-xl p-[5cqw] " +
              (dark ? "bg-[#101718] text-white" : "bg-white text-[#202036]")
            }
          >
            <div className="flex items-center gap-[4cqw] text-[2cqw]">
              <b className="text-[3cqw] mr-auto">◈ {name}</b>Overview　
              Reports　 Settings
            </div>
            <div className="mt-[5cqw] text-[2.4cqw]">
              {dark ? "Portfolio value" : "Monthly revenue"}
            </div>
            <b className="text-[6cqw] tracking-tight">
              {dark ? "$86,240" : "$24,890"}
            </b>
            <span className="ml-[3cqw] text-[2.4cqw] text-emerald-600">
              ↗ 18.2%
            </span>
            <svg
              viewBox="0 0 300 100"
              className="w-full mt-[2cqw]"
              style={{ color: dark ? "#9deeaa" : "#635bea" }}
            >
              {[15, 45, 75].map((y) => (
                <path
                  key={y}
                  d={"M0 " + y + "h300"}
                  stroke="currentColor"
                  opacity=".16"
                />
              ))}
              {dark ? (
                <path
                  d="M0 84L26 51 39 66 77 36 98 47 115 37 133 60 157 48 180 55 217 20 226 29 245 15 270 26 300 3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
              ) : (
                [45, 32, 58, 46, 63, 40, 55, 77, 58, 69, 88, 97].map((v, i) => (
                  <rect
                    key={i}
                    x={i * 25}
                    y={100 - v}
                    width="17"
                    height={v}
                    rx="4"
                    fill="currentColor"
                    opacity={i === 11 ? 1 : 0.45}
                  />
                ))
              )}
            </svg>
            <div className="text-[2.6cqw] mt-[4cqw] font-bold">
              Recent transactions
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default function TemplatesPage() {
  const [filter, setFilter] = useState<TemplateCategory>("All");
  const [query, setQuery] = useState("");
  const [detail, show] = useState<Template | null>(null);
  const [request, inquire] = useState<Template | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [saved, save] = useState<string[]>([]);
  const [only, limit] = useState(false);
  React.useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("spectrum.saved") || "[]");
      if (Array.isArray(ids)) save(ids);
    } catch {}
  }, []);
  function toggle(id: string) {
    const ids = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    save(ids);
    try {
      localStorage.setItem("spectrum.saved", JSON.stringify(ids));
    } catch {}
  }
  function clear() {
    setFilter("All");
    setQuery("");
    limit(false);
  }
  const matches = templatesData.filter(
    (t) =>
      (!only || saved.includes(t.id)) &&
      (filter === "All" || filter === t.category) &&
      [t.title, t.category, t.description, ...t.techStack]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <CompactOnly>
        <CompactTemplates />
      </CompactOnly>
      <div id="desktop-templates" className="hidden lg:block bg-canvas text-charcoal">
        <style>{`
          @media (min-width: 1024px) {
            body:has(#desktop-templates) > header {
              padding-block: 9px;
              background: rgba(250,246,245,.95);
              backdrop-filter: blur(12px);
              border-bottom: 1px solid rgba(0,0,0,.06);
            }
            main:has(> #desktop-templates) { padding-top: 62px; }
          }
        `}</style>
        <div className="max-w-[1500px] mx-auto px-[5vw] pb-32">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h1 className="font-serif text-[clamp(64px,6vw,96px)] tracking-[-.06em] leading-none">
                Design <i className="text-crimson">templates</i>
              </h1>
              <p className="mt-5 text-black/65">
                Explore the collection and save your favorites on this device.
              </p>
            </div>
            <button
              aria-pressed={only}
              onClick={() => limit(!only)}
              className="flex items-center gap-2 rounded-full px-5 py-3 border border-black/20 aria-pressed:bg-charcoal aria-pressed:text-white hover:border-black"
            >
              <Bookmark size={17} fill={only ? "currentColor" : "none"} />
              Saved ({saved.length})
            </button>
          </div>
          <div className="flex gap-1 items-center my-8 py-5 border-y border-black/10">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                aria-pressed={filter === c}
                className="rounded-full px-[1vw] py-3 text-sm font-semibold hover:bg-black/5 aria-pressed:bg-charcoal aria-pressed:text-white"
              >
                {c}
              </button>
            ))}
            <label className="ml-auto flex gap-2 items-center bg-white border border-black/15 rounded-full px-4 py-3 focus-within:border-black">
              <Search size={17} />
              <input
                type="search"
                aria-label="Search templates"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search templates"
                className="outline-none text-sm w-[15vw]"
              />
            </label>
          </div>
          <span className="sr-only" role="status">
            {matches.length} templates
          </span>
          {!matches.length && (
            <div className="text-center py-20">
              <h2 className="text-3xl font-serif">
                {only && !saved.length
                  ? "No saved designs yet"
                  : "No matching templates"}
              </h2>
              <button onClick={clear} className="mt-5 underline">
                Clear filters
              </button>
            </div>
          )}
          <div className="grid grid-cols-3 gap-x-6 gap-y-12">
            {matches.map((t) => (
              <article key={t.id} className="relative">
                <button
                  className="text-left group block w-full rounded-2xl"
                  onClick={() => {
                    show(t);
                    dialog.current?.showModal();
                  }}
                >
                  <Concept item={t} />
                  <div className="mt-5 flex items-center gap-3">
                    <h2 className="text-2xl font-semibold tracking-tight group-hover:text-crimson">
                      {t.title.split(" — ")[0]}
                    </h2>
                    <span className="text-xs border border-black/15 px-3 py-1 rounded-full">
                      {t.category}
                    </span>
                    <ArrowUpRight className="ml-auto group-hover:text-crimson" />
                  </div>
                  <p className="text-black/65 mt-2 text-sm">
                    {t.title.split(" — ")[1]}
                  </p>
                </button>
                <button
                  aria-label={"Save " + t.title.split(" — ")[0]}
                  aria-pressed={saved.includes(t.id)}
                  onClick={() => toggle(t.id)}
                  className="absolute right-3 top-3 rounded-full bg-white shadow-sm p-3 hover:scale-105 aria-pressed:text-crimson"
                >
                  <Bookmark
                    size={17}
                    fill={saved.includes(t.id) ? "currentColor" : "none"}
                  />
                </button>
              </article>
            ))}
          </div>
        </div>
        <dialog
          ref={dialog}
          aria-labelledby="template-title"
          className="m-auto w-[88vw] max-w-[1120px] rounded-3xl backdrop:bg-black/60 bg-canvas text-charcoal"
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          {detail && (
            <div className="grid grid-cols-2 p-9 gap-10">
              <div className="self-center">
                <Concept item={detail} />
                <div className="mt-5 flex items-center gap-3">
                  <span className="mr-auto text-sm">Concept preview</span>
                  {matches.length > 1 &&
                    [-1, 1].map((n) => (
                      <button
                        key={n}
                        aria-label={n < 0 ? "Previous design" : "Next design"}
                        className="rounded-full border border-black/20 p-3 hover:border-black"
                        onClick={() =>
                          show(
                            matches[
                              (matches.indexOf(detail) + n + matches.length) %
                                matches.length
                            ],
                          )
                        }
                      >
                        {n < 0 ? (
                          <ArrowLeft size={18} />
                        ) : (
                          <ArrowRight size={18} />
                        )}
                      </button>
                    ))}
                </div>
              </div>
              <div>
                <button
                  aria-label="Close"
                  className="float-right p-2"
                  onClick={() => dialog.current?.close()}
                >
                  <X />
                </button>
                <p className="text-crimson font-semibold">{detail.category}</p>
                <h2 id="template-title" className="font-serif text-6xl my-5">
                  {detail.title.split(" — ")[0]}
                </h2>
                <p>{detail.description}</p>
                <h3 className="mt-6 font-bold">What’s included</h3>
                <ul className="space-y-2 my-4">
                  {detail.deliverables.map((d) => (
                    <li className="flex gap-2 items-center text-sm" key={d}>
                      <Check size={16} />
                      {d}
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-black/65">
                  {detail.techStack.join(" · ")}
                </p>
                <button
                  className="mt-7 bg-crimson hover:bg-black text-white px-6 py-4 rounded-full"
                  onClick={() => {
                    dialog.current?.close();
                    inquire(detail);
                  }}
                >
                  Request this design
                </button>
              </div>
            </div>
          )}
        </dialog>
        <TemplateInquiryDrawer
          template={request}
          isOpen={!!request}
          onClose={() => inquire(null)}
        />
        <Footer />
      </div>
    </>
  );
}
