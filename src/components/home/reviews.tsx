import { Quote, Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { REVIEWS } from "@/lib/content";
import { cn } from "@/lib/utils";

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`Оценка ${rating} из 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn("size-3.5", i < rating ? "fill-gold text-gold" : "text-cocoa/20")}
        />
      ))}
    </span>
  );
}

export function Reviews() {
  const [featured, ...rest] = REVIEWS;
  return (
    <section className="py-16 md:py-24" aria-labelledby="reviews-title">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Отзывы гостей</p>
            <h2
              id="reviews-title"
              className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[44px]"
            >
              Торты, которые вспоминают
              <br />
              <span className="text-cocoa-mute">после праздника</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="flex items-center gap-4">
            <div className="flex items-center gap-3 rounded-2xl border border-cocoa/10 bg-paper px-5 py-3.5 shadow-soft">
              <span className="font-display text-[36px] leading-none text-cocoa">4,9</span>
              <div>
                <Stars rating={5} />
                <p className="mt-1 text-[12px] text-cocoa-mute">128 отзывов на картах и в мессенджерах</p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Большой отзыв */}
          <Reveal>
            <figure className="grain relative flex h-full flex-col justify-between overflow-hidden rounded-[32px] border border-berry/15 bg-gradient-to-br from-berry to-berry-dark p-8 text-paper shadow-lift sm:p-10">
              <Quote className="absolute right-8 top-8 size-16 text-paper/10" strokeWidth={1} />
              <div>
                <Stars rating={featured.rating} />
                <blockquote className="mt-6 font-display text-[23px] leading-[1.38] sm:text-[28px]">
                  «{featured.text}»
                </blockquote>
              </div>
              <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-paper/20 pt-5">
                <div>
                  <p className="font-semibold text-paper">{featured.author}</p>
                  <p className="mt-0.5 text-[13px] text-paper/65">{featured.occasion}</p>
                </div>
                <div className="text-right text-[12.5px] text-paper/60">
                  <p>{featured.cake}</p>
                  <p className="mt-0.5 text-paper/40">{featured.date}</p>
                </div>
              </figcaption>
            </figure>
          </Reveal>

          {/* Остальные отзывы */}
          <div className="grid gap-5">
            {rest.slice(0, 3).map((review, index) => (
              <Reveal key={review.id} delay={0.06 + index * 0.07}>
                <figure className="flex h-full flex-col rounded-[26px] border border-cocoa/10 bg-paper p-6 shadow-soft transition-shadow duration-300 hover:shadow-card sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <Stars rating={review.rating} />
                    <span className="text-[11.5px] text-cocoa-mute">{review.date}</span>
                  </div>
                  <blockquote className="mt-3 line-clamp-4 text-[14.5px] leading-relaxed text-cocoa-soft">
                    {review.text}
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-3 border-t border-cocoa/10 pt-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand font-display text-[15px] text-cocoa">
                      {review.author.slice(0, 1)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-cocoa">{review.author}</p>
                      <p className="truncate text-[12px] text-cocoa-mute">{review.occasion}</p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
