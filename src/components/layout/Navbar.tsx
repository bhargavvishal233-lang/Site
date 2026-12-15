"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BookCallButton } from "@/components/BookCallButton";
import { NavItem } from "@/types/navigation";
import { useSession, signOut } from "next-auth/react";

import { usePathname, useRouter } from "next/navigation";

const navigationItems: NavItem[] = [
  {
    title: "Services",
    href: "#services",
    children: [
      { title: "Performance Marketing", description: "Scale user acquisition with high ROI", href: "/services/performance-marketing" },
      { title: "UI/UX & Product Design", description: "Design high-converting digital experiences", href: "/services/ui-ux-design" },
      { title: "Branding & Identity", description: "Distinctive positioning and visual systems", href: "/#why-choose-us" },
    ],
  },
  { title: "Templates", href: "/templates" },
  { title: "About", href: "#about" },
];

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const isAnchor = href.startsWith('#') || href.startsWith('/#');
    if (isAnchor) {
      e.preventDefault();
      const hash = href.substring(href.indexOf('#'));
      if (pathname !== '/') {
        router.push(`/${hash}`);
      } else {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
      setMobileMenuOpen(false);
    }
  };

  const isDarkPage = pathname === '/services/performance-marketing' || pathname === '/services/ui-ux-design';
  const textColor = isDarkPage ? 'text-white' : 'text-charcoal';
  const textMuted = isDarkPage ? 'text-white/80' : 'text-charcoal/80';
  const bgGlass = isDarkPage ? 'bg-black/50 backdrop-blur-lg border-b border-white/10' : 'glass-header shadow-sm';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? `${bgGlass} py-4` : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <span className={`text-2xl font-extrabold tracking-tighter leading-none ${textColor} uppercase flex items-center`}>
            SPECTRUM
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-crimson ml-1.5 transition-transform group-hover:scale-125" />
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-12">
          {navigationItems.map((item) => (
            <div
              key={item.title}
              className="relative"
              onMouseEnter={() => item.children && setActiveDropdown(item.title)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                href={item.href.startsWith('#') && pathname !== '/' ? `/${item.href}` : item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`text-lg font-semibold ${textMuted} hover:text-crimson transition-colors flex items-center gap-2 px-2 py-1.5 whitespace-nowrap`}
              >
                {item.title}
                {item.children && <ChevronDown className="w-4 h-4 opacity-70" />}
              </Link>

              {/* Dropdown Menu */}
              {item.children && activeDropdown === item.title && (
                <div className="absolute top-full left-0 pt-2 w-72 z-50">
                  <div className="bg-white rounded-2xl shadow-card border border-black/5 p-3 animate-in fade-in slide-in-from-top-2 duration-150">
                    {item.children.map((subItem) => (
                      <Link
                        key={subItem.title}
                        href={subItem.href.startsWith('#') && pathname !== '/' ? `/${subItem.href}` : subItem.href}
                        onClick={(e) => handleNavClick(e, subItem.href)}
                        className="block p-3 rounded-xl hover:bg-canvas transition-colors group"
                      >
                        <div className="text-sm font-semibold text-charcoal group-hover:text-crimson flex items-center justify-between">
                          {subItem.title}
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        {subItem.description && (
                          <p className="text-xs text-charcoal-muted mt-0.5">{subItem.description}</p>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Header Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {!session ? (
            <Button variant="outline" size="md" onClick={() => router.push("/login")}>
              Sign In
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              {session.user?.image ? (
                <img src={session.user.image} alt="User avatar" className="w-9 h-9 rounded-full border border-black/10" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-charcoal text-white flex items-center justify-center text-sm font-semibold">
                  {session.user?.name?.charAt(0) || "U"}
                </div>
              )}
              <Button variant="outline" size="md" onClick={() => signOut()}>
                Sign Out
              </Button>
            </div>
          )}
          <BookCallButton
            label="Get in Touch"
            variant="primary"
            size="md"
            theme={isDarkPage ? "dark" : "light"}
          />
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`lg:hidden p-2 ${textColor} hover:text-crimson`}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute inset-x-0 top-full bg-canvas border-b border-black/10 px-6 py-6 shadow-xl max-h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="flex flex-col gap-4">
            {navigationItems.map((item) => (
              <div key={item.title} className="border-b border-black/5 pb-3">
                <Link
                  href={item.href.startsWith('#') && pathname !== '/' ? `/${item.href}` : item.href}
                  onClick={(e) => {
                    if (item.href.startsWith('#') || item.href.startsWith('/#')) handleNavClick(e, item.href);
                    else setMobileMenuOpen(false);
                  }}
                  className="text-lg font-semibold text-charcoal flex items-center justify-between"
                >
                  {item.title}
                </Link>
                {item.children && (
                  <div className="mt-2 pl-3 flex flex-col gap-2">
                    {item.children.map((subItem) => (
                      <Link
                        key={subItem.title}
                        href={subItem.href.startsWith('#') && pathname !== '/' ? `/${subItem.href}` : subItem.href}
                        onClick={(e) => {
                          if (subItem.href.startsWith('#') || subItem.href.startsWith('/#')) handleNavClick(e, subItem.href);
                          else setMobileMenuOpen(false);
                        }}
                        className="text-base text-charcoal-muted hover:text-crimson py-1"
                      >
                        {subItem.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {!session ? (
              <Button
                variant="outline"
                size="lg"
                className="w-full mt-4"
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push("/login");
                }}
              >
                Sign In
              </Button>
            ) : (
              <Button variant="outline" size="lg" className="w-full mt-4" onClick={() => signOut()}>
                Sign Out
              </Button>
            )}
            <BookCallButton
              label="Get in Touch"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              theme={isDarkPage ? "dark" : "light"}
              onClick={() => window.setTimeout(() => setMobileMenuOpen(false), 0)}
            />
          </div>
        </div>
      )}
    </header>
  );
};
