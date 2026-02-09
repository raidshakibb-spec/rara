import { useRoute, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { SiTelegram, SiWhatsapp } from 'react-icons/si';
import { useLanguage } from '@/lib/language-context';
import type { Product, SiteSetting } from '@shared/schema';

export default function ProductDetail() {
  const [, params] = useRoute('/product/:id');
  const { t, language, dir } = useLanguage();

  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: ['/api/products', params?.id],
    enabled: !!params?.id,
  });

  const { data: settings } = useQuery<SiteSetting[]>({
    queryKey: ['/api/settings'],
  });

  const telegramUsername = settings?.find(s => s.key === 'telegramUsername')?.value || '';
  const whatsappNumber = settings?.find(s => s.key === 'whatsappNumber')?.value || '';

  const displayName = language === 'ar' ? product?.nameAr : (product?.nameEn || product?.nameAr);
  const displayDescription = language === 'ar' ? product?.descriptionAr : (product?.descriptionEn || product?.descriptionAr);
  const features = language === 'ar' ? (product?.featuresAr || []) : (product?.featuresEn || product?.featuresAr || []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
          <div className="grid md:grid-cols-5 gap-8">
            <div className="md:col-span-3">
              <Skeleton className="aspect-video w-full rounded-lg" />
            </div>
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="space-y-2 mt-6">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-16 text-center">
          <p className="text-muted-foreground text-lg mb-4">
            {language === 'ar' ? 'المنتج غير موجود' : 'Product not found'}
          </p>
          <Link href="/">
            <Button variant="default" className="gap-2">
              {dir === 'rtl' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              {t('backToHome')}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="page-product-detail">
      <Header />
      
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        <Link href="/">
          <Button variant="ghost" className="gap-2 mb-6" data-testid="link-back-home">
            {dir === 'rtl' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
            {t('backToHome')}
          </Button>
        </Link>

        <div className="space-y-6">
          <div>
            <h1 
              className="text-2xl md:text-3xl font-bold text-foreground mb-3"
              data-testid="text-product-title"
            >
              {displayName || (language === 'ar' ? 'منتج بدون اسم' : 'Unnamed product')}
            </h1>

            {displayDescription && (
              <p 
                className="text-muted-foreground"
                data-testid="text-product-description"
              >
                {displayDescription}
              </p>
            )}
          </div>

          <div className="max-w-3xl">
            {product.videoUrl ? (
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-black" data-testid="product-video">
                <video
                  src={product.videoUrl}
                  controls
                  className="w-full h-full object-contain"
                  poster={product.imageUrl || undefined}
                >
                  <source src={product.videoUrl} type="video/mp4" />
                </video>
              </div>
            ) : product.imageUrl ? (
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-muted" data-testid="product-image">
                <img
                  src={product.imageUrl}
                  alt={displayName || 'Product'}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-video w-full rounded-lg bg-muted flex items-center justify-center">
                <p className="text-muted-foreground">
                  {language === 'ar' ? 'لا توجد صورة أو فيديو' : 'No image or video'}
                </p>
              </div>
            )}

            {(telegramUsername || whatsappNumber) && (
              <div className="flex gap-3 mt-4" data-testid="contact-buttons">
                {whatsappNumber && (
                  <a
                    href={whatsappNumber.startsWith('http') ? whatsappNumber : `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                    data-testid="link-whatsapp-contact"
                  >
                    <Button className="w-full gap-2 h-10 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30 text-sm">
                      <SiWhatsapp className="h-4 w-4" />
                      <span>{language === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
                    </Button>
                  </a>
                )}
                {telegramUsername && (
                  <a
                    href={telegramUsername.startsWith('http') ? telegramUsername : `https://t.me/${telegramUsername.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                    data-testid="link-telegram-contact"
                  >
                    <Button className="w-full gap-2 h-10 bg-[#0088cc]/10 hover:bg-[#0088cc]/20 text-[#0088cc] border border-[#0088cc]/30 text-sm">
                      <SiTelegram className="h-4 w-4" />
                      <span>{language === 'ar' ? 'تيليجرام' : 'Telegram'}</span>
                    </Button>
                  </a>
                )}
              </div>
            )}
          </div>

          {features.length > 0 && (
            <div className="max-w-3xl" data-testid="list-product-features">
              <h2 className="font-semibold text-foreground mb-2 text-sm">
                {t('features')}
              </h2>
              <div className="space-y-2">
                {features.map((feature, index) => (
                  <div 
                    key={index} 
                    className="flex items-center gap-2 px-3 py-2 bg-zinc-800 rounded-lg text-sm"
                    data-testid={`feature-${index}`}
                  >
                    <Check className="h-4 w-4 text-cyan-500 flex-shrink-0" />
                    <span className="text-foreground flex-1">{feature}</span>
                    <span className="text-orange-500">◆</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
