import type { Metadata } from "next";
import MigrateClient from "./MigrateClient";
import { getAlternateLanguages, getLocalizedText } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: getLocalizedText(
      locale,
      "同步占卜记录 - 51yijing.com",
      "Syncing Records - 51yijing.com",
      "同步占卜記錄 - 51yijing.com"
    ),
    robots: {
      index: false,
      follow: true,
    },
    alternates: {
      languages: getAlternateLanguages("/auth/migrate"),
    },
  };
}

export default function AuthMigratePage() {
  return <MigrateClient />;
}
