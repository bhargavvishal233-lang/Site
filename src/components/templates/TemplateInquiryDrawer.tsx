"use client";

import React, { useState } from "react";
import { Template } from "@/types/template";
import { X, Send, CheckCircle2, Loader2, AlertCircle, Sparkles } from "lucide-react";
import { createInquiryAction } from "@/app/actions/inquiries";

interface TemplateInquiryDrawerProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TemplateInquiryDrawer: React.FC<TemplateInquiryDrawerProps> = ({
  template,
  isOpen,
  onClose,
}) => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    budget: "₹15,000 - ₹20,000 (Sprint MVP)",
    notes: "",
  });

  if (!isOpen || !template) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await createInquiryAction({
        clientName: formData.name,
        clientEmail: formData.email,
        company: formData.company,
        budgetRange: formData.budget,
        templateId: template.id,
        templateName: template.title,
        notes: formData.notes,
      });

      if (res.success) {
        setSubmitted(true);
        setFormData({
          name: "",
          email: "",
          company: "",
          budget: "₹15,000 - ₹20,000 (Sprint MVP)",
          notes: "",
        });
        setTimeout(() => {
          setSubmitted(false);
          onClose();
        }, 3000);
      } else {
        setErrorMessage(res.error || "Failed to submit inquiry. Please try again.");
      }
    } catch (err: any) {
      console.error("Error submitting inquiry:", err);
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xl flex justify-end animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-[#0a0a0a] border-l border-white/10 h-full shadow-2xl p-8 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] relative">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
        
        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-crimson flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3 h-3" /> Initiate Project
              </span>
              <h3 className="text-2xl font-extrabold text-white tracking-tight">Deploy Design</h3>
            </div>
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:scale-110 transition-all text-white/70 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Selected Template Summary Card */}
          <div className="mt-8 bg-white/5 p-5 rounded-2xl border border-white/10 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-crimson/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest block mb-2">Target Architecture</span>
            <div className="text-lg font-bold text-white truncate">{template.title}</div>
            <div className="flex flex-wrap gap-2 mt-3">
              {template.techStack.map((tech) => (
                <span key={tech} className="text-[9px] uppercase tracking-widest bg-white/10 px-2.5 py-1 rounded-full text-white/80 border border-white/5">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {submitted ? (
            <div className="py-20 text-center animate-in fade-in zoom-in-95 duration-500">
              <div className="w-20 h-20 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-bold text-white tracking-tight">Sequence Initiated</h4>
              <p className="text-sm text-white/60 mt-4 max-w-[280px] mx-auto leading-relaxed font-light">
                Secure transmission complete. Our architecture team has been notified and will establish contact shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {errorMessage && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-sm text-red-400">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold tracking-widest uppercase text-white/60 mb-2">Commander Name</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmitting}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-sm text-white bg-black/50 p-4 rounded-xl border border-white/10 focus:outline-none focus:border-crimson focus:bg-white/5 transition-all placeholder:text-white/20"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-widest uppercase text-white/60 mb-2">Comms Channel (Email)</label>
                  <input
                    type="email"
                    required
                    disabled={isSubmitting}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full text-sm text-white bg-black/50 p-4 rounded-xl border border-white/10 focus:outline-none focus:border-crimson focus:bg-white/5 transition-all placeholder:text-white/20"
                    placeholder="name@domain.com"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-widest uppercase text-white/60 mb-2">Organization</label>
                  <input
                    type="text"
                    disabled={isSubmitting}
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full text-sm text-white bg-black/50 p-4 rounded-xl border border-white/10 focus:outline-none focus:border-crimson focus:bg-white/5 transition-all placeholder:text-white/20"
                    placeholder="Company name"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-widest uppercase text-white/60 mb-2">Resource Allocation</label>
                  <div className="relative">
                    <select
                      value={formData.budget}
                      disabled={isSubmitting}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full text-sm text-white bg-black/50 p-4 rounded-xl border border-white/10 focus:outline-none focus:border-crimson focus:bg-white/5 transition-all appearance-none [&>option]:bg-[#111] [&>option]:text-white"
                    >
                      <option>₹15,000 - ₹20,000 (Sprint MVP)</option>
                      <option>₹20,000 - ₹50,000 (Full Build)</option>
                      <option>₹50,000 - ₹1,00,000 (Enterprise Custom)</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/40">
                      ▼
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-widest uppercase text-white/60 mb-2">Mission Directives</label>
                  <textarea
                    rows={4}
                    disabled={isSubmitting}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full text-sm text-white bg-black/50 p-4 rounded-xl border border-white/10 focus:outline-none focus:border-crimson focus:bg-white/5 transition-all placeholder:text-white/20 resize-none"
                    placeholder="Specific requirements, timeline, or customizations needed..."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all py-4 rounded-xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Transmitting...
                  </>
                ) : (
                  <>
                    Initialize Sequence <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <div className="pt-6 mt-8 border-t border-white/10 text-[10px] uppercase tracking-widest text-white/30 text-center relative z-10">
          Encrypted • Direct Agency Channel
        </div>
      </div>
    </div>
  );
};
