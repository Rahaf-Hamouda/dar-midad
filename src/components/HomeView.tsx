import { ArrowLeft } from 'lucide-react';
import {
  CATEGORY_META,
  COLOR_META,
  formatSYP,
  HERO_IMAGE,
} from '../data/seedData';
import { AppView, ColorTone, DesignCategory, TemplateItem } from '../types';
import { SpecimenVisual } from './SpecimenVisual';

interface HomeViewProps {
  brandName: string;
  templates: TemplateItem[];
  onNavigate: (view: AppView) => void;
  onOpenFilteredCatalog: (category: DesignCategory | 'all', color: ColorTone | 'all') => void;
  onOpenNewOrder: () => void;
  onSelectTemplate: (template: TemplateItem) => void;
}

const PRINT_CRAFT_ROWS: {
  category: DesignCategory;
  color: ColorTone;
  paper: string;
  startingPrice: number;
}[] = [
  {
    category: 'business-cards',
    color: 'white',
    paper: 'ورق قطني 450–600 غرام · حفر غائر وختم ذهبي',
    startingPrice: 520000,
  },
  {
    category: 'packaging',
    color: 'navy',
    paper: 'كرتون صلب 1200 غرام · تلبيس كتان وإغلاق مغناطيسي',
    startingPrice: 1950000,
  },
  {
    category: 'menus',
    color: 'emerald',
    paper: 'تجليد كتان فاخر · زوايا معدنية وطباعة حرارية',
    startingPrice: 2150000,
  },
  {
    category: 'brochures',
    color: 'white',
    paper: 'ورق فني مطفي 250 غرام · تكسير وتجليد خيط',
    startingPrice: 1750000,
  },
];

export function HomeView({
  brandName,
  templates,
  onNavigate,
  onOpenFilteredCatalog,
  onOpenNewOrder,
  onSelectTemplate,
}: HomeViewProps) {
  const featuredTemplates = templates.filter((t) => t.featured).slice(0, 6);

  return (
    <div className="space-y-24 pb-24">
      {/* Section 1: Authentic Luxury Print House Editorial Hero */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-4">
            <div className="space-y-6">
              <p className="text-xs sm:text-sm text-[#7B5B2F] font-medium">
                دمشق · التصميم الجرافيكي والطباعة الفنية الفاخرة
              </p>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.18] font-bold text-[#141517]">
                حرفة الورق القطني ودقة الختم الحراري في مطبوعات علامتك
              </h1>

              <p className="text-base text-[#5B5D63] leading-relaxed">
                ننفّذ في {brandName} بطاقات الأعمال، العلب الصلبة، قوائم المطاعم، والهويات
                المطبوعة بخامات ورقية منتقاة، مع متابعة رقمية كاملة للبروفات والتعديلات حتى
                الاعتماد النهائي للطباعة.
              </p>
            </div>

            <div className="pt-10 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>استعراض الكتالوج</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenNewOrder}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#CFCBC0] hover:border-[#141517] text-[#141517] text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>بدء طلب طباعة</span>
                </button>
              </div>

              {/* Direct Quick Collections Strip (Authentic Retail Feel) */}
              <div className="pt-5 border-t border-[#E4E1D9] space-y-2.5">
                <p className="text-xs text-[#5B5D63]">اختصارات الكتالوج المباشرة:</p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#141517]">
                  <button
                    type="button"
                    onClick={() => onOpenFilteredCatalog('business-cards', 'white')}
                    className="hover:text-[#9A7440] underline underline-offset-4 decoration-[#D4D0C5] hover:decoration-[#9A7440] transition-colors cursor-pointer"
                  >
                    بزنس كارت أبيض
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenFilteredCatalog('business-cards', 'black')}
                    className="hover:text-[#9A7440] underline underline-offset-4 decoration-[#D4D0C5] hover:decoration-[#9A7440] transition-colors cursor-pointer"
                  >
                    كروت سوداء بختم ذهبي
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenFilteredCatalog('packaging', 'all')}
                    className="hover:text-[#9A7440] underline underline-offset-4 decoration-[#D4D0C5] hover:decoration-[#9A7440] transition-colors cursor-pointer"
                  >
                    علب وتغليف فاخر
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenFilteredCatalog('menus', 'all')}
                    className="hover:text-[#9A7440] underline underline-offset-4 decoration-[#D4D0C5] hover:decoration-[#9A7440] transition-colors cursor-pointer"
                  >
                    قوائم مطاعم
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[360px] lg:min-h-[520px] rounded-sm overflow-hidden border border-[#E4E1D9] bg-[#ECEAE3]">
              <img
                src={HERO_IMAGE}
                alt="مطبوعات ورقية فاخرة وبطاقات أعمال قطنية مع قوالب ختم نحاسي"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-6 sm:p-8 text-white">
                <p className="text-xs text-white/80">تشكيلة الخريف والشتاء · طباعة أوفست وحفر</p>
                <p className="font-editorial text-2xl mt-1">
                  ورق قطني 600 غرام · رقائق ذهب شامبين · تجليد يدوي
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Print Editions (Gallery Grid) */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4E1D9] mb-10">
          <div>
            <p className="text-xs font-medium text-[#7B5B2F]">إصدارات المطبعة</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141517] mt-1.5">
              نماذج جاهزة للتخصيص والطباعة
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#141517] hover:text-[#9A7440] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>تصفح الكتالوج الكامل ({templates.length})</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {featuredTemplates.map((template) => (
            <article
              key={template.id}
              onClick={() => onSelectTemplate(template)}
              className="group cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#E4E1D9] bg-[#ECEAE3]">
                <SpecimenVisual template={template} brandName={brandName} />
              </div>

              <div className="pt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#5B5D63]">
                  <span>{CATEGORY_META[template.category].shortLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border inline-block"
                      style={{
                        backgroundColor: COLOR_META[template.color].hex,
                        borderColor: COLOR_META[template.color].borderHex,
                      }}
                    />
                    {COLOR_META[template.color].label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{template.code}</span>
                </div>

                <h3 className="text-base font-semibold text-[#141517] leading-snug group-hover:text-[#7B5B2F] transition-colors">
                  {template.title}
                </h3>

                <div className="flex items-center justify-between pt-1 text-sm">
                  <span className="text-xs text-[#5B5D63] truncate max-w-[58%]">
                    {template.paperSpec}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#141517]">
                    {formatSYP(template.clientPrice)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Craftsmanship & Print Lines Index (Editorial Ledger Style) */}
      <section className="bg-[#FFFFFF] border-y border-[#E4E1D9] py-16 lg:py-20">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-medium text-[#7B5B2F]">خطوط الإنتاج والخامات</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141517] leading-tight">
                معايير طباعة دقيقة من أول بروفة حتى التسليم
              </h2>
              <p className="text-sm text-[#5B5D63] leading-relaxed">
                يُنفَّذ كل طلب عبر فريق التصميم المختص لدينا بمتابعة مباشرة من الإدارة، وتصل
                البروفة إليكم عبر رابط خاص على واتساب للمراجعة والاعتماد أو طلب التعديلات قبل
                دخول المطبعة.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#E4E1D9] border-t border-b border-[#E4E1D9]">
              {PRINT_CRAFT_ROWS.map((row) => (
                <div
                  key={row.category}
                  onClick={() => onOpenFilteredCatalog(row.category, row.color)}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group cursor-pointer hover:bg-[#FAF9F7] px-3 -mx-3 transition-colors"
                >
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[#141517] group-hover:text-[#7B5B2F] transition-colors">
                      {CATEGORY_META[row.category].label}
                    </h3>
                    <p className="text-xs text-[#5B5D63]">{row.paper}</p>
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-left">
                      <span className="block text-[11px] text-[#5B5D63]">يبدأ من</span>
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#141517]">
                        {formatSYP(row.startingPrice)}
                      </span>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-[#8A8C92] group-hover:text-[#141517] transition-transform group-hover:-translate-x-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
