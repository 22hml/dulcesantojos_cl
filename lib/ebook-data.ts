import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { DEMO_EBOOKS } from "@/lib/demo-ebooks";
import type { PublicEbook } from "@/types/ebook";

type EbooksPageData = {
  ebooks: PublicEbook[];
  demoMode: boolean;
};

async function loadPublishedEbooks(): Promise<EbooksPageData> {
  const snapshotOnly =
    process.env.EBOOK_DEMO_SNAPSHOT === "1" ||
    process.env.NEXT_PUBLIC_EBOOK_DEMO_SNAPSHOT === "1";

  if (snapshotOnly) {
    return { ebooks: DEMO_EBOOKS, demoMode: true };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { ebooks: DEMO_EBOOKS, demoMode: true };
  }

  const supabase = createClient(url, key);
  const { data, error } = await supabase
    .from("public_ebooks")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.warn("public_ebooks:", error.message);
    return { ebooks: DEMO_EBOOKS, demoMode: true };
  }

  const published = (data ?? []) as PublicEbook[];
  if (published.length === 0) {
    return { ebooks: DEMO_EBOOKS, demoMode: true };
  }

  return {
    ebooks: published,
    demoMode: false,
  };
}

export const getPublishedEbooks = unstable_cache(
  loadPublishedEbooks,
  ["published-ebooks"],
  { revalidate: 60, tags: ["published-ebooks"] }
);