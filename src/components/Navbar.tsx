import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppView } from '../types';

interface NavbarProps {
  brandName: string;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenNewOrder: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'catalog', label: 'الكتالوج' },
  { id: 'admin', label: 'الإدارة' },
  { id: 'designer', label: 'المصممين' },
  { id: 'client', label: 'متابعة الطلب' },
];

export function Navbar({
  brandName,
  activeView,
  onNavigate,
  onOpenNewOrder,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F9F9F7]/95 backdrop-blur-sm border-b border-[#E4E1D9]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-editorial text-2xl font-bold tracking-tight text-[#141517] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A7440]"
        >
          {brandName}
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A7440] ${
                  isActive
                    ? 'text-[#141517] font-semibold'
                    : 'text-[#5B5D63] hover:text-[#141517]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#9A7440]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenNewOrder}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#F9F9F7] bg-[#141517] hover:bg-[#2A2C30] rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A7440]"
          >
            طلب جديد
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-[#E4E1D9] text-[#141517] hover:bg-[#F1EFEA] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E1D9] bg-[#F9F9F7] px-5 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-right px-3 py-2.5 rounded-sm text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#141517] text-[#F9F9F7] font-medium'
                    : 'text-[#141517] hover:bg-[#F1EFEA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
