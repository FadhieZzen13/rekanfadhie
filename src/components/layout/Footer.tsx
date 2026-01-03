import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, Instagram, Twitter, Linkedin, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";

const footerLinks = {
  quickLinks: [
    { name: "Home", href: "/" },
    { name: "Find Mentor", href: "/matching" },
    { name: "Become a Mentor", href: "/mentor-onboarding" },
    { name: "About Us", href: "/about" },
  ],
  resources: [
    { name: "Resources Hub", href: "/resources" },
    { name: "Events", href: "/events" },
    { name: "FAQ", href: "/faq" },
    { name: "AI Chat", href: "/chat" },
  ],
  legal: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
};

const socialLinks = [
  { name: "Instagram", icon: Instagram, href: "#" },
  { name: "Twitter", icon: Twitter, href: "#" },
  { name: "LinkedIn", icon: Linkedin, href: "#" },
  { name: "YouTube", icon: Youtube, href: "#" },
];

export function Footer() {
  return (
    <footer className="bg-foreground text-background border-t-[5px] border-primary">
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/" className="inline-block">
              <span className="font-display text-4xl font-bold text-background">
                rekan
              </span>
            </Link>
            <p className="text-background/80 text-sm leading-relaxed">
              Your AI-powered peer mentoring companion at Universiti Putra Malaysia. 
              Never feel lost on campus again.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  className="w-10 h-10 flex items-center justify-center bg-background text-foreground border-2 border-background rounded-lg hover:bg-primary hover:border-primary transition-colors"
                  aria-label={social.name}
                >
                  <social.icon size={20} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display font-bold text-lg mb-6 text-primary">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {footerLinks.quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-background/80 hover:text-primary transition-colors font-medium"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-display font-bold text-lg mb-6 text-primary">
              Resources
            </h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-background/80 hover:text-primary transition-colors font-medium"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="space-y-6">
            <h3 className="font-display font-bold text-lg text-primary">
              Stay Connected
            </h3>
            <div className="space-y-3 text-sm text-background/80">
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-primary flex-shrink-0" />
                <span>Universiti Putra Malaysia, Serdang, Selangor</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-primary flex-shrink-0" />
                <span>hello@rekan.my</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={18} className="text-primary flex-shrink-0" />
                <span>+60 3-8946 6000</span>
              </div>
            </div>
            
            {/* Newsletter */}
            <div className="pt-4">
              <p className="text-sm text-background/80 mb-3">
                Subscribe for updates
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-4 py-2 bg-background/10 border-2 border-background/30 rounded-lg text-background placeholder:text-background/50 focus:outline-none focus:border-primary"
                />
                <Button variant="default" size="sm" className="shrink-0">
                  Join
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-background/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-background/60">
              © 2024 Rekan. Made with care for UPM students.
            </p>
            <div className="flex gap-6">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="text-sm text-background/60 hover:text-primary transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
