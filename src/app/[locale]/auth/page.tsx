import type { Metadata } from "next";
import AuthClient from "./AuthClient";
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
      "登录 - 51yijing.com",
      "Sign In - 51yijing.com",
      "登入 - 51yijing.com"
    ),
    robots: {
      index: false,
      follow: true,
    },
    alternates: {
      languages: getAlternateLanguages("/auth"),
    },
  };
}

export default function AuthPage() {
  return <AuthClient />;
}
