import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-cream pb-20">
      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary rounded-full opacity-60 animate-float" />
      <div className="absolute top-40 right-20 w-24 h-24 bg-hot-pink rounded-full opacity-50 animate-float-reverse" />
      <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-electric-purple rounded-xl rotate-12 opacity-40 animate-bounce-subtle" />
      <div className="absolute bottom-20 right-1/3 w-16 h-16 bg-bright-yellow rounded-full opacity-60 animate-float" />
      
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="h-full w-full" style={{
          backgroundImage: `
            linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }} />
      </div>

      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-10">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-background border-3 border-foreground rounded-full px-4 py-2 shadow-brutal-lime animate-fade-in">
              <Sparkles size={18} className="text-primary" />
              <span className="font-display font-semibold text-sm">
                Powered by AI + Real Mentors
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-hero font-display animate-fade-in" style={{ animationDelay: '100ms' }}>
              Never Feel{" "}
              <span className="relative inline-block">
                <span className="relative z-10">Lost</span>
                <span className="absolute bottom-2 left-0 right-0 h-4 bg-primary -z-0 -rotate-1" />
              </span>{" "}
              on Campus Again
            </h1>

            {/* Subheadline */}
            <p className="text-body-lg text-muted-foreground max-w-lg animate-fade-in" style={{ animationDelay: '200ms' }}>
              Connect with senior mentors who've been there, get 24/7 AI support, 
              and thrive in your first year at UPM.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 animate-fade-in" style={{ animationDelay: '300ms' }}>
              <Button variant="hero" size="lg" className="group" asChild>
                <Link to="/matching">
                  Find My Mentor
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button variant="hero-secondary" size="lg" asChild>
                <Link to="/mentor-onboarding">
                  Become a Mentor
                </Link>
              </Button>
            </div>

            {/* Social Proof Mini */}
            <div className="flex items-center gap-4 pt-4 animate-fade-in" style={{ animationDelay: '400ms' }}>
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-muted border-3 border-foreground flex items-center justify-center font-display font-bold text-sm"
                    style={{ backgroundColor: i === 1 ? 'hsl(var(--lime))' : i === 2 ? 'hsl(var(--hot-pink))' : i === 3 ? 'hsl(var(--electric-purple))' : 'hsl(var(--bright-yellow))' }}
                  >
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <div className="text-sm">
                <span className="font-display font-bold">200+</span>
                <span className="text-muted-foreground"> students already matched</span>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="relative animate-fade-in-right" style={{ animationDelay: '200ms' }}>
            {/* Main Image Container */}
            <div className="relative">
              {/* Background Shape */}
              <div className="absolute -inset-4 bg-primary rounded-3xl rotate-3 opacity-30" />
              
              {/* Image */}
              <div className="relative brutal-image transform -rotate-2 hover:rotate-0 transition-transform duration-500 ease-out">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&h=500&fit=crop"
                  alt="Diverse group of UPM students studying together"
                  className="w-full h-auto object-cover"
                />
              </div>

              {/* Floating Cards */}
              <div className="absolute -left-8 top-1/4 bg-background border-3 border-foreground rounded-xl p-4 shadow-brutal-pink animate-bounce-subtle">
                <div className="font-display font-bold text-2xl">24/7</div>
                <div className="text-sm text-muted-foreground">AI Support</div>
              </div>

              <div className="absolute -right-4 bottom-1/4 bg-background border-3 border-foreground rounded-xl p-4 shadow-brutal-purple animate-bounce-subtle" style={{ animationDelay: '200ms' }}>
                <div className="font-display font-bold text-2xl">50+</div>
                <div className="text-sm text-muted-foreground">Expert Mentors</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
