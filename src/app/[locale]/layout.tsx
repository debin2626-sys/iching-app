import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {ToastProvider, Toast, MotionProvider} from '@/components/ui';
import Footer from '@/components/ui/Footer';
import {ThemeProvider} from '@/contexts/ThemeContext';
import BaiduPush from '@/components/seo/BaiduPush';
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <NextIntlClientProvider>
      <ThemeProvider>
        <MotionProvider>
          <ToastProvider>
            <div className="flex flex-col min-h-screen">
              <div className="flex-1">
                {children}
              </div>
              <Footer />
            </div>
            <Toast />
          </ToastProvider>
        </MotionProvider>
      </ThemeProvider>
      <BaiduPush />
    </NextIntlClientProvider>
  );
}
