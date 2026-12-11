import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORY_META, COLOR_META } from '../data/seedData';
import { DesignerAdmin, TemplateItem } from '../types';

interface QuickOrderModalProps {
  isOpen: boolean;
  preselectedTemplate: TemplateItem | null;
  templates: TemplateItem[];
  designers: DesignerAdmin[];
  onClose: () => void;
  onCreateOrder: (payload: {
    clientName: string;
    clientWhatsapp: string;
    templateId: string;
    brief: string;
    printTextDetails: string;
    clientPrice: number;
    designerPayout: number;
    assignedDesignerId?: string;
    deadline: string;
  }) => void;
}

export function QuickOrderModal({
  isOpen,
  preselectedTemplate,
  templates,
  designers,
  onClose,
  onCreateOrder,
}: QuickOrderModalProps) {
  const [templateId, setTemplateId] = useState(
    preselectedTemplate?.id || templates[0]?.id || ''
  );
  const [clientName, setClientName] = useState('');
  const [clientWhatsapp, setClientWhatsapp] = useState('9639');
  const [brief, setBrief] = useState('');
  const [printTextDetails, setPrintTextDetails] = useState('');
  const [clientPrice, setClientPrice] = useState(preselectedTemplate?.clientPrice || 650000);
  const [designerPayout, setDesignerPayout] = useState(
    preselectedTemplate?.designerPayout || 175000
  );
  const [assignedDesignerId, setAssignedDesignerId] = useState('');
  const [deadline, setDeadline] = useState('2026-12-16');

  useEffect(() => {
    if (preselectedTemplate) {
      setTemplateId(preselectedTemplate.id);
      setClientPrice(preselectedTemplate.clientPrice);
      setDesignerPayout(preselectedTemplate.designerPayout);
      setAssignedDesignerId('');
    }
  }, [preselectedTemplate]);

  if (!isOpen) return null;

  const selectedTemplate = templates.find((t) => t.id === templateId) || templates[0];
  const eligibleDesigners = designers.filter(
    (d) =>
      d.status === 'active' &&
      selectedTemplate &&
      d.allowedCategories.includes(selectedTemplate.category)
  );

  const handleTemplateChange = (nextId: string) => {
    setTemplateId(nextId);
    const tpl = templates.find((t) => t.id === nextId);
    if (tpl) {
      setClientPrice(tpl.clientPrice);
      setDesignerPayout(tpl.designerPayout);
      setAssignedDesignerId('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !selectedTemplate) return;
    onCreateOrder({
      clientName: clientName.trim(),
      clientWhatsapp: clientWhatsapp.trim() || '963900000000',
      templateId: selectedTemplate.id,
      brief:
        brief.trim() ||
        'تنفيذ التصميم بنفس طابع القالب المختار مع تجهيز ملف الطباعة بدقة عالية.',
      printTextDetails: printTextDetails.trim() || clientName.trim(),
      clientPrice: Number(clientPrice) || selectedTemplate.clientPrice,
      designerPayout: Number(designerPayout) || selectedTemplate.designerPayout,
      assignedDesignerId: assignedDesignerId || undefined,
      deadline,
    });
    setClientName('');
    setBrief('');
    setPrintTextDetails('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F1EFEA] pb-4">
          <div>
            <p className="text-xs font-medium text-[#7B5B2F]">
              إصدار طلب جديد وتوليد كود تحميل محصور تلقائياً
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141517] mt-1">
              إنشاء طلب تصميم وطباعة
            </h2>
          </div>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="text-[#5B5D63] hover:text-[#141517] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B5D63]">اسم الزبون / الشركة</label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="مثال: استوديو الفن المعماري — دمشق"
                className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B5D63]">
                رقم واتساب الزبون (يُحفظ للإدارة فقط)
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={clientWhatsapp}
                onChange={(e) => setClientWhatsapp(e.target.value)}
                placeholder="963944123456"
                className="w-full px-3 py-2 text-sm font-mono bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm text-left"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5B5D63]">القالب المختار من الكتالوج</label>
            <select
              value={templateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({CATEGORY_META[t.category].shortLabel} · {COLOR_META[t.color].label})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B5D63]">سعر الزبون (ل.س)</label>
              <input
                type="number"
                step={10000}
                min={50000}
                value={clientPrice}
                onChange={(e) => setClientPrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B5D63]">أجر المصمم (ل.س)</label>
              <input
                type="number"
                step={5000}
                min={20000}
                value={designerPayout}
                onChange={(e) => setDesignerPayout(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B5D63]">موعد التسليم</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5B5D63]">
              توجيه المصمم (المخوّلون لهذا النوع فقط):
            </label>
            <select
              value={assignedDesignerId}
              onChange={(e) => setAssignedDesignerId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
            >
              <option value="">
                إتاحة الطلب للمصممين المخوّلين لاختياره
              </option>
              {eligibleDesigners.map((d) => (
                <option key={d.id} value={d.id}>
                  إسناد مباشر إلى: {d.name} ({d.specialty})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5B5D63]">
              البيانات المطلوب طباعتها على التصميم
            </label>
            <input
              type="text"
              value={printTextDetails}
              onChange={(e) => setPrintTextDetails(e.target.value)}
              placeholder="الاسم، المسمى الوظيفي، العنوان، البريد الإلكتروني..."
              className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5B5D63]">ملاحظات التصميم</label>
            <textarea
              rows={2}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="أي تفاصيل فنية حول التوازن اللوني أو الحفر أو نوع الخط..."
              className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-medium text-[#5B5D63] hover:text-[#141517] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs sm:text-sm font-medium bg-[#141517] hover:bg-[#2A2C30] text-white rounded-sm transition-colors cursor-pointer"
            >
              إنشاء الطلب وتوليد كود التحميل
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
