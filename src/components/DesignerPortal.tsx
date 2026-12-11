import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ImagePlus,
  KeyRound,
  Lock,
  ShieldAlert,
  Upload,
  Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CATEGORY_META,
  COLOR_META,
  formatSYP,
  ORDER_STATUS_META,
  STUDIO_IMAGES,
} from '../data/seedData';
import {
  DesignerAdmin,
  OrderRecord,
  TemplateItem,
} from '../types';
import { SpecimenVisual } from './SpecimenVisual';

interface DesignerPortalProps {
  brandName: string;
  designers: DesignerAdmin[];
  activeDesignerId: string;
  onSelectDesigner: (id: string) => void;
  initialCodeInput: string;
  orders: OrderRecord[];
  templates: TemplateItem[];
  onClaimOpenOrder: (orderId: string, designerId: string) => void;
  onDesignerDownloadAttempt: (
    designer: DesignerAdmin,
    template: TemplateItem,
    codeUsed?: string
  ) => { allowed: boolean; message: string };
  onUploadProof: (
    orderId: string,
    designerId: string,
    imageUrl: string,
    notes: string
  ) => void;
}

type DesignerTab = 'active' | 'available' | 'library' | 'earnings';

export function DesignerPortal({
  brandName,
  designers,
  activeDesignerId,
  onSelectDesigner,
  initialCodeInput,
  orders,
  templates,
  onClaimOpenOrder,
  onDesignerDownloadAttempt,
  onUploadProof,
}: DesignerPortalProps) {
  const [activeTab, setActiveTab] = useState<DesignerTab>('active');
  const [codeInput, setCodeInput] = useState(initialCodeInput);

  useEffect(() => {
    setCodeInput(initialCodeInput);
  }, [initialCodeInput]);

  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [uploadDrafts, setUploadDrafts] = useState<
    Record<string, { imageUrl: string; notes: string }>
  >({});

  const activeDesigner = useMemo(
    () => designers.find((d) => d.id === activeDesignerId) || designers[0],
    [designers, activeDesignerId]
  );

  const myOrders = useMemo(
    () => orders.filter((o) => o.assignedDesignerId === activeDesigner.id),
    [orders, activeDesigner.id]
  );

  const openPoolOrders = useMemo(
    () => orders.filter((o) => o.status === 'open_pool'),
    [orders]
  );

  const isSuspended = activeDesigner.status === 'suspended';

  const approvedEarnings =
    activeDesigner.baseEarned +
    myOrders
      .filter((o) => o.status === 'approved')
      .reduce((sum, o) => sum + o.designerPayout, 0);

  const pendingEarnings = myOrders
    .filter((o) => o.status !== 'approved')
    .reduce((sum, o) => sum + o.designerPayout, 0);

  const handleVerifyAndDownloadCode = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim().toUpperCase();
    if (!trimmed) return;

    if (isSuspended) {
      setFeedbackBanner({
        type: 'error',
        text: 'حسابك موقوف حالياً وتم إبطال جميع أكواد التحميل الخاصة بك من قبل الإدارة.',
      });
      return;
    }

    const matchingOrder = orders.find(
      (o) => o.scopedDownloadCode.toUpperCase() === trimmed
    );

    if (!matchingOrder) {
      setFeedbackBanner({
        type: 'error',
        text: `الكود (${trimmed}) غير صحيح أو غير موجود في النظام.`,
      });
      return;
    }

    if (matchingOrder.codeRevoked) {
      setFeedbackBanner({
        type: 'error',
        text: `تم إبطال الكود (${trimmed}) من قبل الإدارة ولا يمكن استخدامه للتحميل.`,
      });
      return;
    }

    if (
      matchingOrder.assignedDesignerId &&
      matchingOrder.assignedDesignerId !== activeDesigner.id
    ) {
      setFeedbackBanner({
        type: 'error',
        text: 'هذا الكود مخصص لمصمم آخر. يرجى طلب كود جديد من الإدارة.',
      });
      return;
    }

    const tpl = templates.find((t) => t.id === matchingOrder.templateId);
    if (!tpl) return;

    const result = onDesignerDownloadAttempt(activeDesigner, tpl, trimmed);
    setFeedbackBanner({
      type: result.allowed ? 'success' : 'error',
      text: result.message,
    });
  };

  const handleFileChange = (orderId: string, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadDrafts((prev) => ({
          ...prev,
          [orderId]: {
            imageUrl: reader.result as string,
            notes: prev[orderId]?.notes || '',
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAttachStudioMock = (order: OrderRecord) => {
    const sampleImg =
      order.category === 'business-cards' && order.colorTone === 'black'
        ? STUDIO_IMAGES.blackCard
        : order.category === 'packaging'
          ? STUDIO_IMAGES.packaging
          : order.category === 'brochures'
            ? STUDIO_IMAGES.brochure
            : order.category === 'menus'
              ? STUDIO_IMAGES.menu
              : STUDIO_IMAGES.whiteCard;

    setUploadDrafts((prev) => ({
      ...prev,
      [order.id]: {
        imageUrl: sampleImg,
        notes:
          prev[order.id]?.notes ||
          'تم تنفيذ التصميم وفق المواصفات المطلوبة وتجهيز ملف المعاينة بدقة عالية للطباعة.',
      },
    }));
  };

  const handleSubmitProof = (orderId: string) => {
    const draft = uploadDrafts[orderId];
    if (!draft?.imageUrl) {
      setFeedbackBanner({
        type: 'error',
        text: 'يرجى رفع صورة التصميم النهائي أولاً قبل الإرسال للتسليم.',
      });
      return;
    }
    onUploadProof(
      orderId,
      activeDesigner.id,
      draft.imageUrl,
      draft.notes || 'تم رفع التصميم النهائي للمعاينة.'
    );
    setUploadDrafts((prev) => {
      const next = { ...prev };
      delete next[orderId];
      return next;
    });
    setFeedbackBanner({
      type: 'success',
      text: 'تم رفع صورة التصميم بنجاح وإحالتها للإدارة لتسليمها للزبون عبر واتساب.',
    });
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 pb-24 space-y-8">
      {/* Top Designer Account Bar */}
      <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#7B5B2F]">
            قسم المصممين · {brandName}
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141517]">
            مساحة المصمم — {activeDesigner.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B5D63]">
            <span>صلاحية التحميل المفعّلة:</span>
            <strong className="text-[#141517]">
              {activeDesigner.allowedCategories
                .map((c) => CATEGORY_META[c].shortLabel)
                .join(' · ')}
            </strong>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="text-xs text-[#5B5D63] whitespace-nowrap">
            الحساب النشط:
          </label>
          <select
            value={activeDesigner.id}
            onChange={(e) => {
              onSelectDesigner(e.target.value);
              setFeedbackBanner(null);
            }}
            className="px-3.5 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm text-[#141517] focus:outline-none focus:border-[#9A7440]"
          >
            {designers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.status === 'suspended' ? 'موقوف' : d.specialty}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`p-4 rounded-sm border flex items-center justify-between gap-4 text-sm ${
            feedbackBanner.type === 'success'
              ? 'bg-[#EAF5EF] border-[#B7DFC7] text-[#0F5132]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedbackBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span>{feedbackBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            إخفاء
          </button>
        </div>
      )}

      {/* Suspended Lockout Screen */}
      {isSuspended ? (
        <div className="bg-[#FFFFFF] border border-[#FECACA] rounded-sm p-10 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-sm bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141517]">
            تم تعليق صلاحية هذا الحساب وإبطال جميع أكواده
          </h2>
          <p className="text-sm text-[#5B5D63] leading-relaxed">
            {activeDesigner.suspensionReason ||
              'تم إيقاف الوصول إلى ملفات القوالب والطلبات من قبل الإدارة الرئيسية.'}
          </p>
        </div>
      ) : (
        <>
          {/* Scoped Download Code Entry Bar */}
          <form
            onSubmit={handleVerifyAndDownloadCode}
            className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#7B5B2F]">
                <KeyRound className="w-4 h-4" />
                <span>التحميل عبر كود التصريح الممنوح من الإدارة</span>
              </div>
              <p className="text-xs text-[#5B5D63]">
                أدخل كود التصميم الخاص بالطلب (مثل{' '}
                <button
                  type="button"
                  onClick={() => setCodeInput('PR-BC-4108')}
                  className="font-mono text-[#141517] underline cursor-pointer"
                >
                  PR-BC-4108
                </button>{' '}
                أو{' '}
                <button
                  type="button"
                  onClick={() => setCodeInput('PR-PK-5514')}
                  className="font-mono text-[#141517] underline cursor-pointer"
                >
                  PR-PK-5514
                </button>
                ) لتحميل القالب المصرّح به فقط.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <input
                type="text"
                dir="ltr"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="PR-BC-4108"
                className="flex-1 md:w-48 px-3.5 py-2.5 text-sm font-mono uppercase bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm text-[#141517] focus:outline-none focus:border-[#9A7440]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] text-xs sm:text-sm font-medium rounded-sm cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>تحقق وحمّل</span>
              </button>
            </div>
          </form>

          {/* Navigation Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E4E1D9] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'active' as DesignerTab, label: `تصاميمي النشطة (${myOrders.length})` },
                {
                  id: 'available' as DesignerTab,
                  label: `التصاميم المطلوبة (${openPoolOrders.length})`,
                },
                { id: 'library' as DesignerTab, label: 'مكتبة القوالب' },
                { id: 'earnings' as DesignerTab, label: 'مستحقاتي المالية' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === t.id
                      ? 'bg-[#141517] text-[#F9F9F7]'
                      : 'bg-[#FFFFFF] border border-[#E4E1D9] text-[#5B5D63] hover:text-[#141517]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#7B5B2F]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>أرقام الزبائن محجوبة — جميع التعديلات والتسليم عبر المنصة</span>
            </div>
          </div>

          {/* TAB 1: ACTIVE DESIGNS & PROOF UPLOAD */}
          {activeTab === 'active' && (
            <div className="space-y-6">
              {myOrders.length === 0 ? (
                <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-10 text-center space-y-3">
                  <p className="font-editorial text-2xl text-[#141517]">
                    لا توجد تصاميم قيد التنفيذ حالياً
                  </p>
                  <p className="text-sm text-[#5B5D63]">
                    انتقل إلى «التصاميم المطلوبة» لاختيار طلب جديد ومعرفة أجره عند الإنجاز.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('available')}
                    className="px-5 py-2.5 bg-[#141517] text-white text-xs font-medium rounded-sm cursor-pointer"
                  >
                    استعراض التصاميم المطلوبة
                  </button>
                </div>
              ) : (
                myOrders.map((order) => {
                  const template = templates.find((t) => t.id === order.templateId);
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const draft = uploadDrafts[order.id];
                  const latestProof = order.proofs[order.proofs.length - 1];
                  const pendingRevisions = order.revisions.filter((r) => !r.resolved);

                  return (
                    <div
                      key={order.id}
                      className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 sm:p-6 space-y-6"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B5D63]">
                            <span className="font-mono font-semibold text-[#141517]">
                              {order.orderNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{CATEGORY_META[order.category].shortLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{COLOR_META[order.colorTone].label}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold ${statusMeta.textColor}`}>
                              {statusMeta.label}
                            </span>
                          </div>

                          <h3 className="text-lg font-semibold text-[#141517]">
                            {order.templateTitle}
                          </h3>

                          <p className="text-xs text-[#5B5D63]">
                            العميل: <strong className="text-[#141517]">{order.clientName}</strong> ·
                            رقم الواتساب: <span className="font-mono text-[#8A8C92]">محجوب</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                          <div className="text-left">
                            <p className="text-[11px] text-[#5B5D63]">أجرك عند الإنجاز</p>
                            <p className="font-mono tabular-nums text-base font-semibold text-[#7B5B2F]">
                              {formatSYP(order.designerPayout)}
                            </p>
                          </div>

                          {template && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onDesignerDownloadAttempt(
                                  activeDesigner,
                                  template,
                                  order.scopedDownloadCode
                                );
                                setFeedbackBanner({
                                  type: res.allowed ? 'success' : 'error',
                                  text: res.message,
                                });
                              }}
                              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#141517] text-[#141517] hover:bg-[#141517] hover:text-white rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>تحميل القالب ({order.scopedDownloadCode})</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-sm bg-[#F9F9F7] border border-[#E4E1D9] text-xs">
                        <div className="space-y-1">
                          <p className="font-semibold text-[#141517]">ملاحظات التنفيذ:</p>
                          <p className="text-[#5B5D63] leading-relaxed">{order.brief}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-[#141517]">النصوص المعتمدة للطباعة:</p>
                          <p className="text-[#5B5D63] leading-relaxed">{order.printTextDetails}</p>
                        </div>
                      </div>

                      {pendingRevisions.length > 0 && (
                        <div className="p-4 rounded-sm bg-[#FDF0EB] border border-[#F5C6B3] space-y-2">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#9A3412]">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>طلب تعديل جديد من الزبون</span>
                          </div>
                          {pendingRevisions.map((rev) => (
                            <div key={rev.id} className="text-xs space-y-1">
                              <p className="text-[#7B5B2F] font-medium">
                                نقاط التعديل: {rev.areas.join(' · ')}
                              </p>
                              <p className="text-[#141517] leading-relaxed">{rev.message}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {order.status !== 'approved' ? (
                        <div className="pt-4 border-t border-[#F1EFEA] space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#141517]">
                              رفع صورة التصميم النهائي للتسليم
                            </p>
                            <button
                              type="button"
                              onClick={() => handleAttachStudioMock(order)}
                              className="text-xs font-medium text-[#9A7440] hover:text-[#7B5B2F] underline cursor-pointer self-start sm:self-auto"
                            >
                              إرفاق نموذج بروفة من الاستوديو
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                            <div className="md:col-span-5">
                              <label className="flex flex-col items-center justify-center gap-2 p-5 border border-dashed border-[#C9C4B8] hover:border-[#9A7440] rounded-sm bg-[#F9F9F7] cursor-pointer text-center min-h-[140px]">
                                {draft?.imageUrl ? (
                                  <img
                                    src={draft.imageUrl}
                                    alt="معاينة الصورة المختارة للرفع"
                                    referrerPolicy="no-referrer"
                                    className="max-h-32 rounded-sm object-contain"
                                  />
                                ) : (
                                  <>
                                    <ImagePlus className="w-6 h-6 text-[#7B5B2F]" />
                                    <span className="text-xs font-medium text-[#141517]">
                                      اختر صورة البروفة النهائية (PNG / JPG)
                                    </span>
                                    <span className="text-[11px] text-[#5B5D63]">
                                      تُرسل للزبون عبر رابط المعاينة الرسمي للمطبعة
                                    </span>
                                  </>
                                )}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleFileChange(order.id, e.target.files?.[0])
                                  }
                                />
                              </label>
                            </div>

                            <div className="md:col-span-7 space-y-3">
                              <textarea
                                rows={3}
                                value={draft?.notes || ''}
                                onChange={(e) =>
                                  setUploadDrafts((prev) => ({
                                    ...prev,
                                    [order.id]: {
                                      imageUrl: prev[order.id]?.imageUrl || '',
                                      notes: e.target.value,
                                    },
                                  }))
                                }
                                placeholder="ملاحظات المصمم حول التعديلات أو تفاصيل الألوان..."
                                className="w-full p-3 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm text-[#141517] focus:outline-none focus:border-[#9A7440]"
                              />

                              <div className="flex flex-wrap items-center justify-between gap-3">
                                {latestProof ? (
                                  <span className="text-xs text-[#5B5D63]">
                                    آخر نسخة مرفوعة: النسخة {latestProof.version} ({latestProof.uploadedAt})
                                  </span>
                                ) : (
                                  <span className="text-xs text-[#5B5D63]">
                                    لم يتم رفع أي نسخة بعد
                                  </span>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleSubmitProof(order.id)}
                                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141517] hover:bg-[#2A2C30] text-white text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer"
                                >
                                  <Upload className="w-4 h-4" />
                                  <span>
                                    {latestProof
                                      ? `رفع النسخة ${latestProof.version + 1} للتسليم`
                                      : 'رفع التصميم للتسليم'}
                                  </span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-4 border-t border-[#F1EFEA] text-xs text-[#15803D] font-semibold">
                          تم اعتماد هذا التصميم للطباعة النهائية واحتساب أجرك ({formatSYP(order.designerPayout)}).
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: OPEN DESIGN JOBS */}
          {activeTab === 'available' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {openPoolOrders.length === 0 ? (
                <div className="md:col-span-2 bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-10 text-center text-sm text-[#5B5D63]">
                  تم استلام جميع الطلبات المتاحة حالياً.
                </div>
              ) : (
                openPoolOrders.map((order) => {
                  const isAllowedCategory = activeDesigner.allowedCategories.includes(
                    order.category
                  );
                  const tpl = templates.find((t) => t.id === order.templateId);

                  return (
                    <div
                      key={order.id}
                      className={`bg-[#FFFFFF] border rounded-sm overflow-hidden flex flex-col justify-between ${
                        isAllowedCategory ? 'border-[#E4E1D9]' : 'border-[#E4E1D9] opacity-75'
                      }`}
                    >
                      <div>
                        {tpl && (
                          <div className="h-44 overflow-hidden border-b border-[#F1EFEA]">
                            <SpecimenVisual template={tpl} brandName={brandName} />
                          </div>
                        )}
                        <div className="p-5 space-y-3">
                          <div className="flex items-center justify-between text-xs text-[#5B5D63]">
                            <span>
                              {CATEGORY_META[order.category].shortLabel} ·{' '}
                              {COLOR_META[order.colorTone].label}
                            </span>
                            <span className="font-mono">{order.orderNumber}</span>
                          </div>

                          <h3 className="text-base font-semibold text-[#141517]">
                            {order.templateTitle}
                          </h3>

                          <p className="text-xs text-[#5B5D63] leading-relaxed">{order.brief}</p>

                          <div className="pt-2 border-t border-[#F1EFEA] flex items-center justify-between text-xs">
                            <span className="text-[#5B5D63]">
                              التسليم: <strong className="font-mono text-[#141517]">{order.deadline}</strong>
                            </span>
                            <span className="font-mono tabular-nums text-sm font-semibold text-[#7B5B2F]">
                              أجر التصميم: {formatSYP(order.designerPayout)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5">
                        {isAllowedCategory ? (
                          <button
                            type="button"
                            onClick={() => {
                              onClaimOpenOrder(order.id, activeDesigner.id);
                              setActiveTab('active');
                              setFeedbackBanner({
                                type: 'success',
                                text: `تم استلام الطلب ${order.orderNumber} بنجاح وفتح كود التحميل (${order.scopedDownloadCode}) في تصاميمك النشطة.`,
                              });
                            }}
                            className="w-full py-2.5 px-4 bg-[#141517] hover:bg-[#2A2C30] text-white text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer"
                          >
                            استلام التصميم ({formatSYP(order.designerPayout)} عند الإنجاز)
                          </button>
                        ) : (
                          <div className="w-full py-2.5 px-4 bg-[#F1EFEA] text-[#5B5D63] text-xs font-medium rounded-sm flex items-center justify-center gap-2">
                            <Lock className="w-3.5 h-3.5" />
                            <span>
                              مقفل — صلاحيتك لا تشمل قسم {CATEGORY_META[order.category].shortLabel}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: SCOPED TEMPLATE LIBRARY */}
          {activeTab === 'library' && (
            <div className="space-y-3">
              <p className="text-xs text-[#5B5D63] bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm px-4 py-3">
                هذه المكتبة للعرض فقط. ملفات القوالب تُحمّل بكود الطلب أو برابط التحميل الذي
                ترسله لك الإدارة.
              </p>
              <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-[#F9F9F7] border-b border-[#E4E1D9] text-xs text-[#5B5D63]">
                  <tr>
                    <th className="py-3 px-4 font-medium">القالب</th>
                    <th className="py-3 px-4 font-medium">النوع · اللون</th>
                    <th className="py-3 px-4 font-medium">أجر التنفيذ</th>
                    <th className="py-3 px-4 font-medium">الصلاحية</th>
                    <th className="py-3 px-4 font-medium text-left">التحميل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFEA]">
                  {templates.map((tpl) => {
                    const allowed = activeDesigner.allowedCategories.includes(tpl.category);
                    return (
                      <tr key={tpl.id} className="hover:bg-[#FAF9F7]">
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#141517]">{tpl.title}</p>
                          <p className="font-mono text-[11px] text-[#8A8C92]">{tpl.code}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#5B5D63] whitespace-nowrap">
                          {CATEGORY_META[tpl.category].shortLabel} · {COLOR_META[tpl.color].label}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs font-semibold text-[#7B5B2F] whitespace-nowrap">
                          {formatSYP(tpl.designerPayout)}
                        </td>
                        <td className="py-3 px-4 text-xs whitespace-nowrap">
                          {allowed ? (
                            <span className="text-[#15803D] font-medium">مصرّح به</span>
                          ) : (
                            <span className="text-[#B91C1C] font-medium">غير مصرّح به</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-left whitespace-nowrap">
                          {allowed ? (
                            <span className="inline-flex items-center gap-1.5 text-xs text-[#5B5D63]">
                              <Lock className="w-3.5 h-3.5" />
                              <span>عرض فقط — بكود الطلب</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]">
                              <Lock className="w-3.5 h-3.5" />
                              <span>مقيد بالصلاحية</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DESIGNER EARNINGS */}
          {activeTab === 'earnings' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5">
                  <div className="flex items-center gap-2 text-xs text-[#5B5D63]">
                    <Wallet className="w-4 h-4 text-[#15803D]" />
                    <span>المستحقات المعتمدة للتحويل</span>
                  </div>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#15803D] mt-2">
                    {formatSYP(approvedEarnings)}
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5">
                  <p className="text-xs text-[#5B5D63]">قيمة تصاميم قيد التنفيذ والمراجعة</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#7B5B2F] mt-2">
                    {formatSYP(pendingEarnings)}
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5">
                  <p className="text-xs text-[#5B5D63]">إجمالي التصاميم المنجزة</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#141517] mt-2">
                    {activeDesigner.completedCount}
                  </p>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-[#F9F9F7] border-b border-[#E4E1D9] text-xs text-[#5B5D63]">
                    <tr>
                      <th className="py-3 px-4 font-medium">رقم الطلب</th>
                      <th className="py-3 px-4 font-medium">التصميم</th>
                      <th className="py-3 px-4 font-medium">الحالة</th>
                      <th className="py-3 px-4 font-medium text-left">المستحق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEA]">
                    {myOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 px-4 font-mono text-xs">{o.orderNumber}</td>
                        <td className="py-3 px-4 text-xs font-medium text-[#141517]">
                          {o.templateTitle}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span className={ORDER_STATUS_META[o.status].textColor}>
                            {ORDER_STATUS_META[o.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs font-semibold text-left text-[#141517] whitespace-nowrap">
                          {formatSYP(o.designerPayout)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
