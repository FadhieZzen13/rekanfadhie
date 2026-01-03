import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const testimonials = [
  {
    quote: "Rekan matched me with Sarah, a senior from my faculty. She helped me navigate course registration and even introduced me to study groups. Couldn't have survived my first semester without her!",
    name: "Ahmad Rizwan",
    faculty: "Faculty of Computer Science",
    year: "Year 1",
    rating: 5,
    shadowClass: "shadow-brutal-lime",
  },
  {
    quote: "The AI chatbot is a lifesaver! At 2am before my first exam, I was panicking about where the exam hall was. Got instant directions and even some last-minute study tips. Absolute game changer.",
    name: "Mei Ling Chen",
    faculty: "Faculty of Engineering",
    year: "Year 1",
    rating: 5,
    shadowClass: "shadow-brutal-pink",
  },
  {
    quote: "Being an international student was scary, but my mentor Aisha understood exactly what I was going through. Now I'm helping new international students too. The circle of support is beautiful.",
    name: "David Okonkwo",
    faculty: "Faculty of Economics",
    year: "Year 2",
    rating: 5,
    shadowClass: "shadow-brutal-purple",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-24 bg-cream relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-20 left-1/4 w-20 h-20 bg-primary rounded-full opacity-30 animate-float" />
      <div className="absolute bottom-20 right-1/4 w-16 h-16 bg-hot-pink rounded-xl rotate-12 opacity-30 animate-float-reverse" />

      <div className="container relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block bg-foreground text-background font-display font-bold text-sm px-4 py-2 rounded-full border-2 border-foreground mb-6">
            TESTIMONIALS
          </span>
          <h2 className="text-display-1 font-display text-foreground mb-6">
            Campus Vibes
          </h2>
          <p className="text-lg text-muted-foreground">
            Real stories from real students who found their footing with Rekan.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.name}
              className={cn(
                "group bg-background border-[3px] border-foreground rounded-xl p-8 transition-all duration-200 hover:translate-y-[-4px] opacity-0 animate-fade-in",
                testimonial.shadowClass,
                index === 1 && "lg:translate-y-8"
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Rating */}
              <div className="flex gap-1 mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    className="fill-bright-yellow text-bright-yellow"
                  />
                ))}
              </div>

              {/* Quote */}
              <blockquote className="text-foreground leading-relaxed mb-8">
                "{testimonial.quote}"
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary border-3 border-foreground flex items-center justify-center font-display font-bold text-xl">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <div className="font-display font-bold text-foreground">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.faculty} • {testimonial.year}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
