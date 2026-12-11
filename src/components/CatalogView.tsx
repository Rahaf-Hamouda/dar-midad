import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildDirectCatalogUrl,
  CATEGORY_META,
  COLOR_META,
  formatSYP,
} from '../data/seedData';
import {
  CatalogFilterState,
  ColorTone,
  DesignCategory,
  TemplateItem,
} from '../types';
import { SpecimenVisual } from './SpecimenVisual';

interface CatalogViewProps {
  brandName: string;
  templates: TemplateItem[];
  filters: CatalogFilterState;
  selectedTemplateId: string | null;
  onChangeFilters: (next: CatalogFilterState) => void;
  onSelectTemplate: (template: TemplateItem | null) => void;
  onCreateOrderFromTemplate: (template: TemplateItem) => void;
}

const CATEGORIES: (DesignCategory | 'all')[] = [
  'all',
  'business-cards',
  'brand-identity',
  'brochures',
  'packaging',
  'menus',
  'invitations',
];

const COLORS: (ColorTone | 'all')[] = [
  'all',
  'white',
  'black',
  'navy',
  'emerald',
  'gold',
  'burgundy',
];

export function CatalogView({
  brandName,
  templates,
  filters,
  selectedTemplateId,
  onChangeFilters,
  onSelectTemplate,
  onCreateOrderFromTemplate,
}: CatalogViewProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedTemplateLink, setCopiedTemplateLink] = useState(false);

  const filteredTemplates = useMemo(() => {
    return templates.filter((t) => {
      if (filters.category !== 'all' && t.category !== filters.category) return false;
      if (filters.color !== 'all' && t.color !== filters.color) return false;
      if (filters.search.trim()) {
        const q = filters.search.trim().toLowerCase();
        const match =
          t.title.toLowerCase().includes(q) ||
          t.subtitle.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q) ||
          t.paperSpec.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [templates, filters]);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || null,
    [templates, selectedTemplateId]
  );

  const currentDirectUrl = buildDirectCatalogUrl(filters.category, filters.color);

  const handleCopyFilteredUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentDirectUrl);
    } catch {
      // Fallback confirmation
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2200);
  };

  const handleCopySingleTemplateUrl = async (template: TemplateItem) => {
    const url = buildDirectCatalogUrl(template.category, template.color, template.id);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback confirmation
    }
    setCopiedTemplateLink(true);
    setTimeout(() => setCopiedTemplateLink(false), 2200);
  };

  const selectionSummary = [
    filters.category === 'all' ? 'جميع الأنواع' : CATEGORY_META[filters.category].label,
    filters.color === 'all' ? 'جميع الألوان' : COLOR_META[filters.color].label,
  ].join(' · ');

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 pb-24 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E4E1D9] pb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#7B5B2F]">
            كتالوج المطبعة · تصفية حسب النوع واللون
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141517]">
            مجموعة قوالب {brandName}
          </h1>
          <p className="text-sm sm:text-base text-[#5B5D63]">
            تصفح النماذج المعتمدة حسب القسم واللون المطلوب، أو انسخ رابطاً مباشراً لأي تصنيف
            لمشاركته مع الزبون.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                category: 'business-cards',
                color: 'white',
                search: '',
              })
            }
            className="px-4 py-2 text-xs sm:text-sm font-medium border border-[#9A7440]/50 text-[#7B5B2F] hover:bg-[#F7F1E6] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            بزنس كارت أبيض
          </button>

          {(filters.category !== 'all' || filters.color !== 'all' || filters.search) && (
            <button
              type="button"
              onClick={() =>
                onChangeFilters({ category: 'all', color: 'all', search: '' })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm text-[#5B5D63] hover:text-[#141517] border border-[#E4E1D9] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة الضبط</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Direct Link Generator Strip */}
      <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#7B5B2F]">
            <Link2 className="w-3.5 h-3.5 shrink-0" />
            <span>رابط المشاركة المباشر ({selectionSummary})</span>
          </div>
          <p
            dir="ltr"
            className="font-mono text-xs text-[#5B5D63] truncate max-w-full sm:max-w-2xl text-left"
          >
            {currentDirectUrl}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyFilteredUrl}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copiedUrl ? (
            <>
              <Check className="w-4 h-4 text-[#D5B57D]" />
              <span>تم نسخ الرابط المباشر</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>نسخ الرابط المباشر للزبون</span>
            </>
          )}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeFilters({ ...filters, category: cat })}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#141517] text-[#F9F9F7]'
                    : 'bg-[#FFFFFF] border border-[#E4E1D9] text-[#5B5D63] hover:text-[#141517] hover:border-[#C9C4B8]'
                }`}
              >
                {cat === 'all' ? 'جميع التصاميم' : CATEGORY_META[cat].shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5B5D63] ml-1">اللون:</span>
            {COLORS.map((color) => {
              const active = filters.color === color;
              const meta = color === 'all' ? null : COLOR_META[color];
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, color })}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#141517] bg-[#141517] text-[#F9F9F7]'
                      : 'border-[#E4E1D9] bg-[#FFFFFF] text-[#141517] hover:border-[#9A7440]'
                  }`}
                >
                  {meta && (
                    <span
                      className="w-3 h-3 rounded-full border shrink-0"
                      style={{
                        backgroundColor: meta.hex,
                        borderColor: active ? '#FFFFFF' : meta.borderHex,
                      }}
                    />
                  )}
                  <span>{meta ? meta.label : 'كل الألوان'}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#5B5D63] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
              placeholder="ابحث بالاسم، الكود، أو نوع الورق..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm text-[#141517] placeholder:text-[#8A8C92] focus:outline-none focus:border-[#9A7440]"
            />
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#5B5D63] border-b border-[#E4E1D9] pb-3">
        <span>
          المعروض حالياً: <strong className="text-[#141517]">{selectionSummary}</strong>
        </span>
        <span className="font-mono tabular-nums">
          {filteredTemplates.length} قالب متاح
        </span>
      </div>

      {/* Product Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-12 text-center space-y-4">
          <p className="font-editorial text-2xl text-[#141517]">
            لا توجد قوالب مطابقة لهذا الفلتر حالياً
          </p>
          <p className="text-sm text-[#5B5D63]">
            يمكنك إعادة ضبط الفلاتر أو إضافة قالب جديد من لوحة الإدارة.
          </p>
          <button
            type="button"
            onClick={() => onChangeFilters({ category: 'all', color: 'all', search: '' })}
            className="px-5 py-2.5 bg-[#141517] text-[#F9F9F7] text-sm rounded-sm cursor-pointer"
          >
            عرض جميع القوالب
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-9">
          {filteredTemplates.map((template) => (
            <article
              key={template.id}
              className="group bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C9C4B8]"
            >
              <div>
                <div
                  onClick={() => onSelectTemplate(template)}
                  className="aspect-[4/3] w-full overflow-hidden cursor-pointer"
                >
                  <SpecimenVisual template={template} brandName={brandName} />
                </div>

                <div className="p-5 space-y-2.5">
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

                  <h3
                    onClick={() => onSelectTemplate(template)}
                    className="text-base font-semibold text-[#141517] leading-snug cursor-pointer group-hover:text-[#7B5B2F] transition-colors"
                  >
                    {template.title}
                  </h3>

                  <p className="text-xs text-[#5B5D63] leading-relaxed line-clamp-2">
                    {template.subtitle}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#F1EFEA] space-y-3">
                <div className="flex items-center justify-between text-xs text-[#5B5D63]">
                  <span>{template.dimensions}</span>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#141517]">
                    {formatSYP(template.clientPrice)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTemplate(template)}
                    className="px-3 py-2 text-xs font-medium border border-[#E4E1D9] text-[#141517] hover:border-[#141517] rounded-sm transition-colors cursor-pointer"
                  >
                    التفاصيل والرابط
                  </button>
                  <button
                    type="button"
                    onClick={() => onCreateOrderFromTemplate(template)}
                    className="px-3 py-2 text-xs font-medium bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] rounded-sm transition-colors cursor-pointer"
                  >
                    اعتماد للطلب
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Template Inspection Modal */}
      {activeTemplate && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => onSelectTemplate(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm max-w-4xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-6 bg-[#ECEAE3] min-h-[260px]">
              <SpecimenVisual
                template={activeTemplate}
                brandName={brandName}
                className="min-h-[260px]"
              />
            </div>

            <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="text-xs text-[#5B5D63] flex items-center gap-2">
                    <span>{CATEGORY_META[activeTemplate.category].label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{activeTemplate.code}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="إغلاق النافذة"
                    onClick={() => onSelectTemplate(null)}
                    className="p-1.5 text-[#5B5D63] hover:text-[#141517] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141517] leading-snug">
                  {activeTemplate.title}
                </h2>

                <p className="text-sm text-[#5B5D63] leading-relaxed">
                  {activeTemplate.subtitle}
                </p>

                <dl className="divide-y divide-[#F1EFEA] border-y border-[#E4E1D9] text-sm">
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#5B5D63]">اللون الأساسي</dt>
                    <dd className="font-medium text-[#141517] flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full border"
                        style={{
                          backgroundColor: COLOR_META[activeTemplate.color].hex,
                          borderColor: COLOR_META[activeTemplate.color].borderHex,
                        }}
                      />
                      {COLOR_META[activeTemplate.color].label}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#5B5D63]">مواصفات الورق</dt>
                    <dd className="font-medium text-[#141517] text-left">
                      {activeTemplate.paperSpec}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#5B5D63]">التشطيب الطباعي</dt>
                    <dd className="font-medium text-[#141517] text-left">
                      {activeTemplate.finish}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#5B5D63]">الأبعاد</dt>
                    <dd className="font-mono tabular-nums text-[#141517]">
                      {activeTemplate.dimensions}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#5B5D63]">التكلفة</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#141517] text-left">
                      {formatSYP(activeTemplate.clientPrice)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const tpl = activeTemplate;
                    onSelectTemplate(null);
                    onCreateOrderFromTemplate(tpl);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] text-sm font-medium rounded-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>اعتماد القالب وإنشاء طلب</span>
                </button>

                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopySingleTemplateUrl(activeTemplate)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#E4E1D9] hover:border-[#141517] text-xs font-medium text-[#141517] rounded-sm transition-colors cursor-pointer"
                  >
                    {copiedTemplateLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>تم نسخ رابط القالب</span>
                      </>
                    ) : (
                      <>
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>نسخ رابط القالب</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
