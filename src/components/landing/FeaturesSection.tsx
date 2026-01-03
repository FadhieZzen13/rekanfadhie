import { Target, MessageCircle, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Target,
    title: "Smart Matching",
    description: "AI-powered mentor pairing based on your interests, challenges, and personality. Find your perfect campus guide.",
    shadowClass: "shadow-brutal-lime",
    hoverShadow: "hover:shadow-[12px_12px_0px_hsl(var(--lime))]",
  },
  {
    icon: MessageCircle,
    title: "24/7 AI Companion",
    description: "Get instant answers about campus life, academics, and student resources anytime. Your pocket mentor that never sleeps.",
    shadowClass: "shadow-brutal-purple",
    hoverShadow: "hover:shadow-[12px_12px_0px_hsl(var(--electric-purple))]",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description: "Monitor your growth with goals, milestones, and mentor feedback dashboards. Celebrate every win along the way.",
    shadowClass: "shadow-brutal-pink",
    hoverShadow: "hover:shadow-[12px_12px_0px_hsl(var(--hot-pink))]",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 bg-foreground text-background relative overflow-hidden">
      {/* Gradient transition from cream to black */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-cream/60 to-transparent" />
      
      {/* Decorative elements */}
      <div className="absolute top-10 right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-10 w-32 h-32 bg-hot-pink/20 rounded-full blur-2xl" />

      <div className="container relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block bg-primary text-primary-foreground font-display font-bold text-sm px-4 py-2 rounded-full border-2 border-background mb-6">
            FEATURES
          </span>
          <h2 className="text-display-1 font-display text-background mb-6">
            The Rekan Way
          </h2>
          <p className="text-lg text-background/70">
            Everything you need to navigate university life with confidence. 
            We've got your back from day one.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={cn(
                "group bg-background text-foreground border-[3px] border-background rounded-xl p-8 transition-all duration-200 hover:translate-y-[-4px] opacity-0 animate-fade-in",
                feature.shadowClass,
                feature.hoverShadow
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className="w-16 h-16 rounded-xl border-3 border-foreground bg-primary flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform">
                <feature.icon size={28} strokeWidth={2.5} />
              </div>

              {/* Content */}
              <h3 className="font-display font-bold text-xl mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
