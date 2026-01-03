import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function CTASection() {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="h-full w-full" style={{
          backgroundImage: `
            linear-gradient(45deg, hsl(var(--foreground)) 25%, transparent 25%),
            linear-gradient(-45deg, hsl(var(--foreground)) 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, hsl(var(--foreground)) 75%),
            linear-gradient(-45deg, transparent 75%, hsl(var(--foreground)) 75%)
          `,
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
        }} />
      </div>

      <div className="container relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* CTA Card */}
          <div className="bg-foreground text-background border-[4px] border-foreground rounded-3xl p-12 md:p-16 shadow-[16px_16px_0px_hsl(var(--lime))] relative overflow-hidden">
            {/* Decorative shapes inside */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-hot-pink/20 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative z-10 text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-display font-bold text-sm px-4 py-2 rounded-full border-2 border-primary-foreground mb-8">
                <Zap size={16} />
                Start in 2 minutes
              </div>

              {/* Headline */}
              <h2 className="text-display-1 md:text-hero font-display text-background mb-6">
                Ready to Find{" "}
                <span className="text-primary">Your Mentor?</span>
              </h2>

              {/* Description */}
              <p className="text-lg md:text-xl text-background/80 max-w-2xl mx-auto mb-10">
                Join hundreds of UPM students who've already found their campus guides. 
                Your senior mentor is just a few clicks away.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  variant="hero" 
                  size="xl" 
                  className="group bg-primary text-foreground border-background hover:bg-background hover:text-foreground"
                  asChild
                >
                  <Link to="/onboarding">
                    Get Started Free
                    <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  size="xl" 
                  className="bg-transparent text-background border-background hover:bg-background hover:text-foreground"
                  asChild
                >
                  <Link to="/about">
                    Learn More
                  </Link>
                </Button>
              </div>

              {/* Trust Badge */}
              <p className="mt-8 text-sm text-background/60">
                No credit card required • Free for all UPM students
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
