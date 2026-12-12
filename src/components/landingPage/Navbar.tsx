import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import LogoImage from "../../assets/images/janshoai-logo-2-bg-dark.png";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#product", label: "Product" },
  { href: "#workflow", label: "Workflow" },
  { href: "#pricing", label: "Plans" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

const scrollToSection = (href: string) => {
  const id = href.replace("#", "");
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-zinc-950/90 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/20"
          : "bg-zinc-950/60 backdrop-blur-sm border-b border-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center shrink-0">
          <img
            src={LogoImage}
            alt="JanshoAI"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => scrollToSection(link.href)}
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Button
            variant="ghost"
            className="text-sm font-medium text-zinc-200 hover:text-white hover:bg-white/[0.08] rounded-lg px-4 h-9"
            onClick={() => navigate("/login")}
          >
            Sign in
          </Button>
          <Button
            className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-lg px-4 h-9 gap-1.5 shadow-sm transition-colors"
            onClick={() => navigate("/register")}
          >
            Start Free
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className="text-zinc-200 hover:text-white hover:bg-white/10"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="bg-zinc-950 border-zinc-800 text-zinc-100 w-[290px] p-6"
            >
              <div className="flex flex-col gap-6 mt-4">
                <Link
                  to="/"
                  className="flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  <img
                    src={LogoImage}
                    alt="JanshoAI"
                    className="h-9 w-auto object-contain"
                  />
                </Link>

                <div className="flex flex-col gap-1">
                  {navLinks.map((link) => (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => {
                        scrollToSection(link.href);
                        setIsOpen(false);
                      }}
                      className="text-base font-medium text-zinc-200 hover:text-white hover:bg-white/[0.07] transition-colors rounded-lg px-3.5 py-2.5 text-left"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2.5 pt-4 border-t border-zinc-800">
                  <Button
                    variant="outline"
                    className="w-full rounded-lg border-zinc-700 bg-transparent text-zinc-100 hover:bg-zinc-800 h-10 text-sm font-medium"
                    onClick={() => {
                      setIsOpen(false);
                      navigate("/login");
                    }}
                  >
                    Sign in
                  </Button>
                  <Button
                    className="w-full rounded-lg bg-violet-600 hover:bg-violet-500 text-white h-10 text-sm font-semibold"
                    onClick={() => {
                      setIsOpen(false);
                      navigate("/register");
                    }}
                  >
                    Start Free
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
