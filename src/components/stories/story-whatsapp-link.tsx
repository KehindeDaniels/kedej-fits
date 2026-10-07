"use client";

import type { ReactNode } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { ProductWhatsAppLink, useOrigin } from "@/components/whatsapp/product-whatsapp-link";
import { buildTestimonialLookMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { ClientStoryWithProduct } from "@/types/story";

/** Link that opens this testimonial on the testimonials page. */
export function testimonialPath(storyId: string) {
  return `/testimonials?testimonial=${encodeURIComponent(storyId)}`;
}

/**
 * "I want this look" for a testimonial. Linked to a piece, it asks about that
 * piece; unlinked, the look itself is the request and the message links back
 * to the testimonial so the team sees exactly what was admired.
 */
export function StoryWhatsAppLink({
  story,
  className,
  children,
}: {
  story: ClientStoryWithProduct;
  className?: string;
  children: ReactNode;
}) {
  const origin = useOrigin();
  const { whatsappNumber } = useSiteSettings();

  if (story.product?.whatsappEnabled) {
    return (
      <ProductWhatsAppLink product={story.product} wornBy={story.name} className={className}>
        {children}
      </ProductWhatsAppLink>
    );
  }

  const href = buildWhatsAppUrl(
    buildTestimonialLookMessage({
      wornBy: story.name,
      url: origin ? `${origin}${testimonialPath(story.id)}` : undefined,
    }),
    whatsappNumber,
  );
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> — ask about {story.name}&rsquo;s look (opens WhatsApp)</span>
    </a>
  );
}
