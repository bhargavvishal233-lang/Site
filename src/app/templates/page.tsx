"use client";

import React, { useState, useMemo, useRef } from "react";
import { templatesData } from "@/data/templates";
import { Template, TemplateCategory } from "@/types/template";
import { TemplateFilters } from "@/components/templates/TemplateFilters";
import { DevicePreviewModal } from "@/components/templates/DevicePreviewModal";
import { TemplateInquiryDrawer } from "@/components/templates/TemplateInquiryDrawer";
import { Footer } from "@/components/layout/Footer";
import { motion, useScroll, useTransform, useVelocity, useSpring, MotionValue } from "framer-motion";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";

const categories: TemplateCategory[] = ["All", "SaaS", "E-Commerce", "Mobile", "Fintech", "Agency", "Portfolio"];

export default function TemplatesPage() {
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress, scrollY } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 30, stiffness: 50 });
  
  // Advanced scroll-velocity distortions (simulating WebGL) - much softer
  const rotateX = useTransform(smoothVelocity, [-1500, 1500], [5, -5]);
  const skewY = useTransform(smoothVelocity, [-1500, 1500], [-0.5, 0.5]);
  const scale = useTransform(smoothVelocity, [-1500, 0, 1500], [0.98, 1, 0.98]);

  const smoothProgress = useSpring(scrollYProgress, { damping: 30, stiffness: 50 });
  
  // Create a staggered parallax effect for masonry columns - more subtle
  const y1 = useTransform(smoothProgress, [0, 1], [0, -100]);
  const y2 = useTransform(smoothProgress, [0, 1], [0, 100]);

  const filteredTemplates = useMemo(() => {
    return templatesData.filter((tpl) => {
      const matchesCategory = selectedCategory === "All" || tpl.category === selectedCategory;
      const matchesSearch =
        tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tpl.techStack.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Split templates into two columns for the editorial masonry layout
  const col1 = filteredTemplates.filter((_, i) => i % 2 === 0);
  const col2 = filteredTemplates.filter((_, i) => i % 2 !== 0);

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-crimson selection:text-white relative overflow-hidden" ref={containerRef}>
      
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
            Digital <br className="hidden lg:block"/> Experiences.
          </h1>
          <p className="text-[#a0a0a0] max-w-xl text-lg sm:text-2xl font-light leading-relaxed">
            A curated selection of premium, high-fidelity prototypes and design systems. Crafted with striking aesthetics and engineered for immediate impact.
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
            <p className="text-white/60 text-lg font-light tracking-wide">No experiences found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 lg:gap-24" style={{ perspective: "1200px" }}>
            
            {/* Column 1 */}
            <motion.div style={{ y: y1 }} className="flex flex-col gap-12 md:gap-24 lg:gap-32">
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
            <motion.div style={{ y: y2 }} className="flex flex-col gap-12 md:gap-24 lg:gap-32 md:mt-48">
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
  onSelect
}: { 
  template: Template, 
  rotateX: MotionValue<number>,
  skewY: MotionValue<number>,
  scale: MotionValue<number>,
  onPreview: () => void,
  onSelect: () => void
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
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            className="text-[10px] uppercase font-bold tracking-widest border border-white/20 bg-white/5 backdrop-blur-sm px-6 py-3 rounded-full hover:bg-white hover:text-black transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] shrink-0"
          >
            Deploy
          </button>
        </div>
        <p className="text-white/50 font-light text-lg leading-relaxed line-clamp-2 max-w-sm">
          {template.description}
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          {template.techStack.map(tech => (
            <span key={tech} className="text-[10px] font-bold uppercase tracking-widest text-white/40 bg-white/5 px-3 py-1 rounded-full border border-white/5">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
