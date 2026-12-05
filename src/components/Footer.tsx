import { Facebook, Instagram, Linkedin, Mail, Phone, MapPin, Youtube } from "lucide-react";
import { SiTiktok, SiSubstack } from "react-icons/si";
import { Link } from "react-router-dom";
import { getScrollBehavior } from "@/lib/utils";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinksTop = [
    { icon: Facebook, href: "https://www.facebook.com/people/Adv-Lisomar-Barbosa/61580298486601/", label: "Facebook" },
    { icon: Instagram, href: "https://www.instagram.com/lisomarbarbosa.adv", label: "Instagram" },
    { icon: Linkedin, href: "https://www.linkedin.com/in/lisomarbarbosaadv", label: "LinkedIn" },
  ];

  const socialLinksBottom = [
    { icon: SiTiktok, href: "https://www.tiktok.com/@lisomarbarbosa.adv", label: "TikTok" },
    { icon: Youtube, href: "https://www.youtube.com/@LisomarBarbosa", label: "YouTube" },
    { icon: SiSubstack, href: "https://substack.com/@lisomarbarbosaadv", label: "Substack" },
  ];

  const quickLinks = [
    { label: "Início", href: "#inicio" },
    { label: "Sobre", href: "#sobre" },
    { label: "Áreas de Atuação", href: "#areas" },
    { label: "Artigos", href: "#artigos" },
    { label: "Depoimentos", href: "#depoimentos" },
    { label: "Contato", href: "#contato" },
  ];

  const legalLinks = [
    { label: "Política de Privacidade", href: "/politica-de-privacidade" },
    { label: "Termos de Uso", href: "/termos-de-uso" },
    { label: "LGPD", href: "/lgpd" },
  ];

  return (
    <footer className="bg-background border-t border-border/50 pt-16 pb-8">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Main Footer Content */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand Column */}
            <div className="lg:col-span-1 text-center md:text-left">
              <img
                src="/logo.png"
                srcSet="/logo-192.png 192w, /logo.png 320w"
                sizes="112px"
                alt="Lisomar Barbosa Advocacia"
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-28 w-auto mb-4 mx-auto md:mx-0"
              />
              <p className="text-foreground/70 text-sm leading-relaxed mb-6">
                Advocacia Digital Especializada em LGPD, Proteção de Dados, Crimes Cibernéticos e Criptoativos.
              </p>
              <div className="flex flex-col items-center gap-3 md:items-start">
                <div className="flex gap-3">
                  {socialLinksTop.map((social, index) => (
                    <a
                      key={index}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="w-11 h-11 rounded-lg bg-card/50 border border-border/50 flex items-center justify-center hover:border-primary/50 hover:bg-primary/10 transition-smooth group"
                    >
                      <social.icon size={18} className="text-foreground/70 group-hover:text-primary transition-smooth" aria-hidden="true" focusable="false" />
                    </a>
                  ))}
                </div>
                <div className="flex gap-3">
                  {socialLinksBottom.map((social, index) => (
                    <a
                      key={index}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="w-11 h-11 rounded-lg bg-card/50 border border-border/50 flex items-center justify-center hover:border-primary/50 hover:bg-primary/10 transition-smooth group"
                    >
                      <social.icon size={18} className="text-foreground/70 group-hover:text-primary transition-smooth" aria-hidden="true" focusable="false" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="text-center md:text-left">
              <h3 className="text-lg font-bold mb-4">Links Rápidos</h3>
              <ul className="space-y-3">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        const element = document.querySelector(link.href);
                        element?.scrollIntoView({ behavior: getScrollBehavior() });
                      }}
                      className="flex min-h-11 items-center justify-center text-center text-foreground/80 hover:text-primary transition-smooth text-sm md:justify-start md:text-left"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Links */}
            <div className="text-center md:text-left">
              <h3 className="text-lg font-bold mb-4">Legal</h3>
              <ul className="space-y-3">
                {legalLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.href}
                      className="text-foreground/70 hover:text-primary transition-smooth text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className="text-center md:text-left">
              <h3 className="text-lg font-bold mb-4">Contato</h3>
              <ul className="space-y-4">
                <li className="flex flex-col items-center gap-3 text-center md:flex-row md:items-start md:text-left">
                  <Phone size={18} className="text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <a href="tel:+5591980300890" className="text-sm text-foreground/70 hover:text-primary transition-smooth">
                      (91) 98030-0890
                    </a>
                  </div>
                </li>
                <li className="flex flex-col items-center gap-3 text-center md:flex-row md:items-start md:text-left">
                  <Mail size={18} className="text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <a href="mailto:lisomarbarbosa.adv@gmail.com" className="text-sm text-foreground/70 hover:text-primary transition-smooth break-all">
                      lisomarbarbosa.adv@gmail.com
                    </a>
                  </div>
                </li>
                <li className="flex flex-col items-center gap-3 text-center md:flex-row md:items-start md:text-left">
                  <MapPin size={18} className="text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-foreground/70">
                      Belém, PA<br />Brasil
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-border/30">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left text-sm text-foreground/60">
              <p>
                © {currentYear} Lisomar Barbosa Advocacia. Todos os direitos reservados.
              </p>
              <p className="text-xs">
                Desenvolvido com tecnologia e expertise em Direito Digital
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
