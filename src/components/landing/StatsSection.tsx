import { useEffect, useState, useRef } from "react";

const stats = [
  { value: 200, suffix: "+", label: "Students Helped" },
  { value: 50, suffix: "+", label: "Active Mentors" },
  { value: 95, suffix: "%", label: "Satisfaction Rate" },
  { value: 24, suffix: "/7", label: "AI Support" },
];

function useCountUp(target: number, duration: number = 1500, startCounting: boolean) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!startCounting) return;

    let startTime: number | null = null;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * target));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [target, duration, startCounting]);

  return count;
}

function StatItem({ value, suffix, label, delay }: { value: number; suffix: string; label: string; delay: number }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const count = useCountUp(value, 1500, isVisible);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className="text-center">
      <div className="font-display font-bold text-5xl md:text-6xl lg:text-7xl text-foreground mb-2">
        {count}
        <span className="text-primary">{suffix}</span>
      </div>
      <div className="font-display font-semibold text-sm md:text-base uppercase tracking-wider text-foreground/80">
        {label}
      </div>
    </div>
  );
}

export function StatsSection() {
  return (
    <section className="py-20 bg-primary relative overflow-hidden">
      {/* Decorative Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full" style={{
          backgroundImage: `radial-gradient(circle, hsl(var(--foreground)) 2px, transparent 2px)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Large Decorative Shapes */}
      <div className="absolute -top-20 -left-20 w-60 h-60 bg-foreground/10 rounded-full" />
      <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-foreground/10 rounded-full" />

      <div className="container relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`relative ${index !== stats.length - 1 ? 'lg:border-r-4 lg:border-foreground/20' : ''}`}
            >
              <StatItem
                value={stat.value}
                suffix={stat.suffix}
                label={stat.label}
                delay={index * 150}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
