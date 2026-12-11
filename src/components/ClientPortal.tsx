import {
  CheckCircle2,
  Clock,
  Edit3,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CATEGORY_META,
  COLOR_META,
  formatSYP,
  ORDER_STATUS_META,
} from '../data/seedData';
import { OrderRecord, TemplateItem } from '../types';
import { SpecimenVisual } from './SpecimenVisual';

interface ClientPortalProps {
  brandName: string;
  orders: OrderRecord[];
  templates: TemplateItem[];
  activeClientToken: string;
  onApproveDesign: (orderId: string) => void;
  onSubmitRevision: (orderId: string, areas: string[], message: string) => void;
}

const REVISION_AREAS = [
  'تعديل النص / البيانات',
  'تعديل الألوان',
  'تعديل الخط أو المحاذاة',
  'تعديل حجم أو موقع الشعار',
  'تعديل الإطار أو الهوامش',
];

export function ClientPortal({
  brandName,
  orders,
  templates,
  activeClientToken,
  onApproveDesign,
  onSubmitRevision,
}: ClientPortalProps) {
  const [selectedProofIdx, setSelectedProofIdx] = useState<number | null>(null);
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [selectedAreas, setSelectedAreas] = useState<string[]>(['تعديل النص / البيانات']);
  const [revisionText, setRevisionText] = useState('');
  const [confirmationNote, setConfirmationNote] = useState<string | null>(null);

  const activeOrder = useMemo(
    () =>
      orders.find(
        (o) => o.clientPortalToken.toUpperCase() === activeClientToken.toUpperCase()
      ) || null,
    [orders, activeClientToken]
  );

  const template = useMemo(
    () => templates.find((t) => t.id === activeOrder?.templateId) || null,
    [templates, activeOrder]
  );

  if (!activeOrder) {
    return (
      <div className="max-w-xl mx-auto px-5 py-20 text-center space-y-3">
        <div className="w-12 h-12 rounded-sm bg-[#F1EFEA] text-[#7B5B2F] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <p className="font-editorial text-2xl text-[#141517]">رابط الطلب غير صحيح</p>
        <p className="text-sm text-[#5B5D63] leading-relaxed">
          يرجى فتح الرابط الذي وصلكم عبر واتساب من {brandName} مرة أخرى، أو التواصل معنا
          للحصول على رابط المعاينة الخاص بطلبكم.
        </p>
      </div>
    );
  }

  const proofs = activeOrder.proofs;
  const activeProofIndex =
    selectedProofIdx !== null && proofs[selectedProofIdx]
      ? selectedProofIdx
      : Math.max(0, proofs.length - 1);
  const displayedProof = proofs[activeProofIndex] || null;
  const statusMeta = ORDER_STATUS_META[activeOrder.status];

  const handleToggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const handleRevisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionText.trim()) return;
    onSubmitRevision(
      activeOrder.id,
      selectedAreas.length > 0 ? selectedAreas : ['تعديل عام'],
      revisionText.trim()
    );
    setRevisionText('');
    setShowRevisionForm(false);
    setConfirmationNote(
      `تم استلام ملاحظات التعديل بنجاح عبر ${brandName}. سيصلكم رابط النسخة المعدّلة عبر واتساب فور جهوزيتها.`
    );
  };

  const handleApprove = () => {
    onApproveDesign(activeOrder.id);
    setShowRevisionForm(false);
    setConfirmationNote(
      `تم اعتماد التصميم رسمياً للطباعة النهائية. نشكركم لثقتكم بـ ${brandName}.`
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 pb-24 space-y-8">
      {/* Header */}
      <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#7B5B2F]">
            <ShieldCheck className="w-4 h-4" />
            <span>بوابة معاينة واعتماد البروفات · {brandName}</span>
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141517]">
            أهلاً بكم، {activeOrder.clientName}
          </h1>
          <p className="text-xs text-[#5B5D63]">
            رقم الطلب:{' '}
            <span className="font-mono font-semibold text-[#141517]">
              {activeOrder.orderNumber}
            </span>{' '}
            · تُدار جميع المراجعات والتعديلات عبر فريق {brandName} مباشرة.
          </p>
        </div>

        <div className="text-xs text-[#5B5D63] flex items-center gap-2 shrink-0">
          <Clock className="w-4 h-4 text-[#9A7440]" />
          <span>هذا الرابط خاص بطلبكم فقط</span>
        </div>
      </div>

      {confirmationNote && (
        <div className="p-4 rounded-sm bg-[#EAF5EF] border border-[#B7DFC7] text-[#0F5132] text-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{confirmationNote}</span>
          </div>
          <button
            type="button"
            onClick={() => setConfirmationNote(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* Main Two-Column Proofing Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#F1EFEA] flex items-center justify-between text-xs">
              <span className="font-medium text-[#141517]">
                {displayedProof
                  ? `معاينة بروفة التصميم — النسخة ${displayedProof.version}`
                  : 'القالب المرجعي المعتمد للطلب'}
              </span>
              <span className={`font-semibold ${statusMeta.textColor}`}>
                {statusMeta.label}
              </span>
            </div>

            <div className="aspect-[4/3] bg-[#ECEAE3] relative overflow-hidden">
              {displayedProof ? (
                <img
                  src={displayedProof.imageUrl}
                  alt={`بروفة تصميم الطلب ${activeOrder.orderNumber}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : template ? (
                <SpecimenVisual template={template} brandName={brandName} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#5B5D63] space-y-2">
                  <Clock className="w-8 h-8 text-[#9A7440]" />
                  <p className="text-sm font-medium text-[#141517]">
                    التصميم قيد التجهيز الفني حالياً
                  </p>
                  <p className="text-xs">ستصلكم رسالة عبر واتساب فور رفع البروفة الأولى.</p>
                </div>
              )}
            </div>

            {displayedProof && (
              <div className="p-4 border-t border-[#F1EFEA] bg-[#FAF9F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="text-[#5B5D63]">
                  <strong className="text-[#141517]">ملاحظة فريق الإنتاج:</strong>{' '}
                  {displayedProof.designerNotes}
                </p>
                <span className="font-mono text-[#8A8C92] shrink-0">
                  {displayedProof.uploadedAt}
                </span>
              </div>
            )}
          </div>

          {proofs.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#5B5D63]">نسخ المعاينة:</span>
              {proofs.map((p, idx) => (
                <button
                  key={p.version}
                  type="button"
                  onClick={() => setSelectedProofIdx(idx)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                    activeProofIndex === idx
                      ? 'bg-[#141517] text-white border-[#141517]'
                      : 'bg-[#FFFFFF] text-[#141517] border-[#E4E1D9] hover:border-[#141517]'
                  }`}
                >
                  النسخة {p.version}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-6 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs text-[#5B5D63]">
                {CATEGORY_META[activeOrder.category].label} ·{' '}
                {COLOR_META[activeOrder.colorTone].label}
              </p>
              <h2 className="font-editorial text-2xl font-bold text-[#141517]">
                {activeOrder.templateTitle}
              </h2>
            </div>

            <dl className="divide-y divide-[#F1EFEA] border-y border-[#E4E1D9] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#5B5D63]">البيانات المعتمدة للطباعة</dt>
                <dd className="text-[#141517] text-left max-w-[60%] leading-relaxed">
                  {activeOrder.printTextDetails}
                </dd>
              </div>
              {template && (
                <>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#5B5D63]">نوع الورق</dt>
                    <dd className="text-[#141517] font-medium">{template.paperSpec}</dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#5B5D63]">التشطيب</dt>
                    <dd className="text-[#141517] font-medium">{template.finish}</dd>
                  </div>
                </>
              )}
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#5B5D63]">التكلفة الإجمالية</dt>
                <dd className="font-mono tabular-nums text-sm font-semibold text-[#141517]">
                  {formatSYP(activeOrder.clientPrice)}
                </dd>
              </div>
            </dl>

            {activeOrder.status === 'approved' ? (
              <div className="p-4 rounded-sm bg-[#EAF5EF] border border-[#B7DFC7] text-[#0F5132] space-y-1">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>التصميم معتمد للطباعة النهائية</span>
                </p>
                <p className="text-xs leading-relaxed">
                  تم تحويل الملف مباشرة إلى خط الطباعة في {brandName} وسيتم إشعاركم فور جهوزية الاستلام.
                </p>
              </div>
            ) : proofs.length === 0 ? (
              <div className="p-4 rounded-sm bg-[#F9F9F7] border border-[#E4E1D9] text-xs text-[#5B5D63] leading-relaxed">
                بروفة التصميم قيد التنفيذ حالياً. بمجرد رفعها ستتمكن من اعتمادها أو تسجيل ملاحظات
                التعديل من هذه الصفحة مباشرة.
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-sm transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>اعتماد التصميم للطباعة النهائية</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRevisionForm((prev) => !prev)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#141517] text-[#141517] hover:bg-[#F9F9F7] text-sm font-medium rounded-sm transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>طلب تعديلات على التصميم</span>
                </button>
              </div>
            )}

            {showRevisionForm && activeOrder.status !== 'approved' && (
              <form
                onSubmit={handleRevisionSubmit}
                className="pt-4 border-t border-[#E4E1D9] space-y-4"
              >
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#141517]">
                    حدد عناصر التعديل المطلوبة:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {REVISION_AREAS.map((area) => {
                      const active = selectedAreas.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => handleToggleArea(area)}
                          className={`px-3 py-1.5 text-xs rounded-sm border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#141517] text-white border-[#141517]'
                              : 'bg-[#F9F9F7] text-[#141517] border-[#E4E1D9]'
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#141517]">
                    تفاصيل التعديل المطلوب:
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={revisionText}
                    onChange={(e) => setRevisionText(e.target.value)}
                    placeholder="اكتب التعديلات المطلوبة بدقة ليتم توجيهها مباشرة لفريق التنفيذ..."
                    className="w-full p-3 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm text-[#141517] focus:outline-none focus:border-[#9A7440]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#9A7440] hover:bg-[#7B5B2F] text-white text-sm font-medium rounded-sm transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال التعديلات لفريق التصميم</span>
                </button>
              </form>
            )}
          </div>

          {activeOrder.revisions.length > 0 && (
            <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#141517]">
                سجل ملاحظات التعديل ({activeOrder.revisions.length})
              </h3>
              <div className="divide-y divide-[#F1EFEA] space-y-3">
                {activeOrder.revisions.map((rev) => (
                  <div key={rev.id} className="pt-3 first:pt-0 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[#5B5D63]">
                      <span className="font-medium text-[#7B5B2F]">
                        {rev.areas.join(' · ')}
                      </span>
                      <span className="font-mono">{rev.createdAt}</span>
                    </div>
                    <p className="text-[#141517] leading-relaxed">{rev.message}</p>
                    <p className={rev.resolved ? 'text-[#15803D]' : 'text-[#9A3412]'}>
                      {rev.resolved ? 'تم تنفيذ التعديل ورفع نسخة محدثة' : 'قيد التنفيذ لدى فريق التصميم'}
                    </p>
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
