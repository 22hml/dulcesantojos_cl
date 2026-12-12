"use client";

import { useState } from "react";
import type { CategoryFaqItem } from "@/lib/seo/categories";

type Props = {
  faqs: CategoryFaqItem[];
};

export default function CategoryFaq({ faqs }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (faqs.length === 0) return null;

  return (
    <div className="mt-14 border-t border-border pt-10">
      <h2 className="font-bebas text-[1.75rem] tracking-wide text-theme sm:text-[2rem]">
        Preguntas{" "}
        <span className="font-script text-gold">frecuentes</span>
      </h2>
      <ul className="mt-6 divide-y divide-border rounded border border-border bg-theme-card">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          const panelId = `faq-panel-${index}`;
          const buttonId = `faq-button-${index}`;
          return (
            <li key={faq.question}>
              <button
                id={buttonId}
                type="button"
                className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left transition hover:bg-theme-base/50 sm:px-5"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span className="text-[0.9rem] font-semibold leading-snug text-theme">
                  {faq.question}
                </span>
                <span
                  className="mt-0.5 shrink-0 text-gold"
                  aria-hidden
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="px-4 pb-4 text-[0.88rem] leading-relaxed text-gray sm:px-5"
                >
                  {faq.answer}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}