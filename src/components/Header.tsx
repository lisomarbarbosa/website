import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { useNavigate, useLocation } from "react-router-dom";
import { getScrollBehavior } from "@/lib/utils";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { label: "Início", href: "#inicio", type: "hash" },
    { label: "Sobre", href: "#sobre", type: "hash" },
    { label: "Áreas", href: "#areas", type: "hash" },
    { label: "Depoimentos", href: "#depoimentos", type: "hash" },
    { label: "Contato", href: "#contato", type: "hash" },
    { label: "Blog", href: "/blog", type: "page" },
  ];

  const handleNavClick = (e: React.MouseEvent, item: { href: string; type: string }) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    if (item.type === "page") {
      navigate(item.href);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    // hash navigation
    if (location.pathname !== "/") {
      navigate("/");
      // wait for route render then scroll
      setTimeout(() => {
        const element = document.querySelector(item.href);
        if (element) element.scrollIntoView({ behavior: getScrollBehavior() });
      }, 100);
    } else {
      const element = document.querySelector(item.href);
      if (element) element.scrollIntoView({ behavior: getScrollBehavior() });
    }
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname !== "/") {
      navigate("/");
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
    } else {
      const element = document.querySelector("#inicio");
      if (element) element.scrollIntoView({ behavior: getScrollBehavior() });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-smooth ${
        isScrolled ? "bg-background/95 backdrop-blur-lg shadow-cyber" : "bg-transparent"
      }`}
    >
      <nav aria-label="Navegação principal" className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <a
            href="/"
            onClick={handleLogoClick}
            className="flex items-center space-x-3 group"
          >
            <img
              src="/logo.png"
              srcSet="/logo-192.png 192w, /logo.png 320w"
              sizes="(min-width: 1024px) 96px, (min-width: 640px) 128px, 96px"
              alt="Lisomar Barbosa Advocacia"
              width={320}
              height={320}
              fetchPriority="high"
              className="h-24 lg:h-24 md:h-32 sm:h-32 w-auto transition-smooth group-hover:scale-105"
            />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`text-sm font-medium transition-smooth relative group ${
                  item.type === "page" && location.pathname === item.href
                    ? "text-primary"
                    : "text-foreground/80 hover:text-primary"
                }`}
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-accent group-hover:w-full transition-smooth"></span>
              </a>
            ))}
            <ThemeToggle />
            <Button
              onClick={() => window.open("https://wa.me/5591980300890?text=Ol%C3%A1%2C%20gostaria%20de%20mais%20informações", "_blank")}
              className="bg-gradient-accent text-background font-semibold shadow-cyber hover:shadow-glow transition-smooth"
            >
              Agende uma Consulta
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-md text-foreground hover:text-primary transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          id="mobile-navigation"
          className={`lg:hidden py-6 animate-fade-in ${isMobileMenuOpen ? "" : "hidden"}`}
        >
          <div className="flex flex-col space-y-4 items-center">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`flex min-h-11 items-center justify-center px-3 py-2 text-base font-medium transition-smooth text-center ${
                  item.type === "page" && location.pathname === item.href
                    ? "text-primary"
                    : "text-foreground/80 hover:text-primary"
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className="flex items-center justify-center gap-4 px-2 py-1">
              <span className="text-base font-medium text-foreground/80">Tema</span>
              <ThemeToggle />
            </div>
            <Button
              onClick={() => window.open("https://wa.me/5591980300890?text=Ol%C3%A1%2C%20gostaria%20de%20mais%20informações", "_blank")}
              className="bg-gradient-accent text-background font-semibold shadow-cyber w-full max-w-xs"
            >
              Agende uma Consulta
            </Button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
