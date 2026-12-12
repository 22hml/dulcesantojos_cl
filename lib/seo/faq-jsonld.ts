import { SITE_URL } from "@/lib/seo/site";

export type FaqItem = {
  question: string;
  answer: string;
};

export function buildFaqPageJsonLd(faqs: FaqItem[], path: string) {
  const url = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}