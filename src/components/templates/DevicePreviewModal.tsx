"use client";

import React, { useState } from "react";
import { Template } from "@/types/template";
import { Monitor, Tablet, Smartphone, ExternalLink, X, RotateCw, Sparkles } from "lucide-react";

interface DevicePreviewModalProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (template: Template) => void;
}

type DeviceMode = "desktop" | "tablet" | "mobile";

export const DevicePreviewModal: React.FC<DevicePreviewModalProps> = ({
  template,
  isOpen,
  onClose,
  onSelect,
}) => {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>("desktop");
  const [key, setKey] = useState(0);

  if (!isOpen || !template) return null;

  const deviceWidths = {
    desktop: "w-full max-w-6xl",
    tablet: "w-[768px]",
    mobile: "w-[375px]",
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-2xl flex flex-col animate-in fade-in duration-300">
      {/* Top Header Bar */}
      <header className="h-20 px-8 flex items-center justify-between border-b border-white/10 shrink-0 bg-black/40 backdrop-blur-xl relative z-10">
        {/* Template Title & Badge */}
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-white tracking-tight">{template.title}</span>
          <span className="hidden sm:flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-white/10 border border-white/20 text-white px-3 py-1 rounded-full">
            {template.category}
          </span>
        </div>

        {/* Viewport Switcher Controls */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center bg-white/5 p-1 rounded-full border border-white/10 backdrop-blur-md shadow-2xl">
          <button
            onClick={() => setDeviceMode("desktop")}
            className={`p-2 rounded-full transition-all duration-300 ${
              deviceMode === "desktop" ? "bg-white text-black shadow-lg scale-105" : "text-white/50 hover:text-white hover:bg-white/10"
            }`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeviceMode("tablet")}
            className={`p-2 rounded-full transition-all duration-300 ${
              deviceMode === "tablet" ? "bg-white text-black shadow-lg scale-105" : "text-white/50 hover:text-white hover:bg-white/10"
            }`}
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeviceMode("mobile")}
            className={`p-2 rounded-full transition-all duration-300 ${
              deviceMode === "mobile" ? "bg-white text-black shadow-lg scale-105" : "text-white/50 hover:text-white hover:bg-white/10"
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          <a
            href={template.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors tracking-wide uppercase"
          >
            <ExternalLink className="w-4 h-4" /> Live Demo
          </a>

          <button
            onClick={() => {
              onClose();
              onSelect(template);
            }}
            className="bg-white text-black hover:bg-gray-200 transition-colors px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Select Design
          </button>

          <div className="w-px h-6 bg-white/20 mx-2" />

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/20 hover:scale-110 text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Viewport Workspace */}
      <div className="flex-1 overflow-auto p-4 sm:p-12 flex items-center justify-center relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05),transparent_70%)] pointer-events-none" />
        
        <div
          className={`h-full max-h-[900px] ${deviceWidths[deviceMode]} bg-[#0a0a0a] rounded-[2rem] shadow-[0_0_80px_rgba(0,0,0,0.8)] border border-white/10 flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] relative z-10 ring-1 ring-white/5`}
        >
          {/* Simulated Browser Address Bar */}
          <div className="h-14 bg-white/5 border-b border-white/10 px-6 flex items-center justify-between text-xs text-white/50 shrink-0 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]" />
              <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]" />
              <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]" />
            </div>
            <div className="bg-black/40 px-6 py-2 rounded-full text-[11px] font-mono border border-white/5 text-white/70 truncate max-w-md flex-1 mx-8 text-center shadow-inner">
              {template.demoUrl}
            </div>
            <button onClick={() => setKey((k) => k + 1)} className="p-1.5 rounded-md hover:bg-white/10 hover:text-white transition-colors">
              <RotateCw className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Live Screen Content Simulation */}
          <div className="flex-1 overflow-y-auto relative p-12 bg-gradient-to-b from-white/5 to-transparent">
            <div className="max-w-3xl mx-auto py-20 flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] font-bold uppercase tracking-widest mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-crimson opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-crimson"></span>
                </span>
                Live Interactive Preview
              </div>
              
              <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                {template.title}
              </h2>
              
              <p className="text-lg text-white/60 max-w-xl font-light leading-relaxed">
                {template.description}
              </p>

              <div className="mt-12 w-full p-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 text-left shadow-2xl">
                <h4 className="text-sm font-bold uppercase tracking-widest text-white mb-6 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-crimson" /> included modules
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {template.deliverables.map((item) => (
                    <div key={item} className="flex items-start gap-3 text-sm text-white/70">
                      <div className="w-1.5 h-1.5 rounded-full bg-crimson mt-1.5 shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-12 flex justify-center gap-3">
                <button
                  onClick={() => {
                    onClose();
                    onSelect(template);
                  }}
                  className="bg-white text-black hover:bg-gray-200 transition-colors px-8 py-4 rounded-full text-sm font-bold uppercase tracking-widest shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] flex items-center gap-2"
                >
                  Choose This Design For My Agency
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
