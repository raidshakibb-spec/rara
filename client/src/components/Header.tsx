import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Search, Menu, X, Globe } from 'lucide-react';
import { SiTelegram } from 'react-icons/si';
import type { PaymentMethod, TelegramChannel, SiteSetting } from '@shared/schema';

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

export function Header({ onSearch, searchQuery = '' }: HeaderProps) {
  const { language, setLanguage, t, dir } = useLanguage();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const { data: paymentMethods, isLoading: loadingPayments } = useQuery<PaymentMethod[]>({
    queryKey: ['/api/payment-methods'],
  });

  const { data: telegramChannels, isLoading: loadingChannels } = useQuery<TelegramChannel[]>({
    queryKey: ['/api/telegram-channels'],
  });

  const { data: settings } = useQuery<SiteSetting[]>({
    queryKey: ['/api/settings'],
  });

  const telegramUsername = settings?.find(s => s.key === 'telegramUsername')?.value || '';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(localSearch);
  };

  const navItems = [
    { href: '/', label: t('home') },
    { href: '/about', label: t('about') },
    { href: '/contact', label: t('contact') },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/">
            <span 
              className="text-xl font-bold text-foreground hover:opacity-80 transition-opacity cursor-pointer"
              data-testid="link-home-logo"
            >
              {language === 'ar' ? 'المتجر' : 'Store'}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" data-testid="nav-desktop">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={location === item.href ? 'secondary' : 'ghost'}
                  size="sm"
                  data-testid={`link-nav-${item.href.slice(1) || 'home'}`}
                >
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>

          {/* Search Bar */}
          <form 
            onSubmit={handleSearch} 
            className="hidden md:flex flex-1 max-w-md"
            data-testid="form-search"
          >
            <div className="relative w-full">
              <Search className={`absolute ${dir === 'rtl' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground`} />
              <Input
                type="search"
                placeholder={t('search')}
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className={`${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} w-full`}
                data-testid="input-search"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-language-toggle">
                  <Globe className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={dir === 'rtl' ? 'start' : 'end'}>
                <DropdownMenuItem 
                  onClick={() => setLanguage('ar')}
                  className={language === 'ar' ? 'bg-accent' : ''}
                  data-testid="button-lang-ar"
                >
                  العربية
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setLanguage('en')}
                  className={language === 'en' ? 'bg-accent' : ''}
                  data-testid="button-lang-en"
                >
                  English
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Search & Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border space-y-4 max-h-[80vh] overflow-y-auto" data-testid="nav-mobile">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className={`absolute ${dir === 'rtl' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground`} />
                <Input
                  type="search"
                  placeholder={t('search')}
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className={`${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} w-full`}
                  data-testid="input-search-mobile"
                />
              </div>
            </form>
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={location === item.href ? 'secondary' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid={`link-nav-mobile-${item.href.slice(1) || 'home'}`}
                  >
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>

            {/* Payment Methods */}
            <div className="pt-4 border-t border-border">
              <h3 className="font-semibold text-foreground mb-3">{t('paymentMethods')}</h3>
              {loadingPayments ? (
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="aspect-square w-full rounded-lg" />
                  ))}
                </div>
              ) : paymentMethods && paymentMethods.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className="aspect-square bg-zinc-800/80 rounded-lg p-2 flex flex-col items-center justify-center gap-1"
                    >
                      <img
                        src={method.imageUrl}
                        alt={method.nameAr || 'Payment method'}
                        className="h-10 w-10 object-contain"
                      />
                      <span className="text-[9px] text-center text-zinc-400 leading-tight break-words w-full line-clamp-2">
                        {language === 'ar' ? method.nameAr : (method.nameEn || method.nameAr)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {language === 'ar' ? 'لا توجد طرق دفع' : 'No payment methods'}
                </p>
              )}
            </div>

            {/* Telegram Channels */}
            <div className="pt-4 border-t border-border">
              <h3 className="font-semibold text-foreground mb-3">{t('telegramChannels')}</h3>
              {loadingChannels ? (
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="aspect-square w-full rounded-lg" />
                  ))}
                </div>
              ) : telegramChannels && telegramChannels.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {telegramChannels.map((channel) => (
                    <a
                      key={channel.id}
                      href={channel.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square bg-zinc-800/80 rounded-lg p-2 flex flex-col items-center justify-center gap-1 hover:bg-zinc-700/80 transition-colors"
                    >
                      <img
                        src={channel.imageUrl}
                        alt={channel.nameAr || 'Telegram channel'}
                        className="h-10 w-10 object-cover rounded-full"
                      />
                      <span className="text-[9px] text-center text-zinc-400 leading-tight break-words w-full line-clamp-2">
                        {language === 'ar' ? channel.nameAr : (channel.nameEn || channel.nameAr)}
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {language === 'ar' ? 'لا توجد قنوات' : 'No channels'}
                </p>
              )}

              {telegramUsername && (
                <div className="mt-4">
                  <a
                    href={`https://t.me/${telegramUsername.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="w-full gap-2" variant="default">
                      <SiTelegram className="h-5 w-5" />
                      <span>{t('contactUs')}</span>
                    </Button>
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
