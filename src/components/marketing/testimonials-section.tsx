import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { TESTIMONIALS } from "@/config/site";
import { FadeIn } from "./fade-in";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TestimonialsSection() {
  return (
    <section className="bg-secondary/40 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-h2 text-foreground">Trusted by borrowers across India</h2>
            <p className="mt-3 text-muted-foreground">
              Illustrative experiences from people exploring loan options with LoanPilot AI.
            </p>
          </div>
        </FadeIn>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((testimonial, index) => (
            <FadeIn key={testimonial.name} delay={Math.min(index * 0.05, 0.3)}>
              <Card className="h-full">
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">&ldquo;{testimonial.quote}&rdquo;</p>
                  <div className="mt-4 flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{initials(testimonial.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Names, photos and quotes are illustrative examples and do not represent real customers.
        </p>
      </div>
    </section>
  );
}
