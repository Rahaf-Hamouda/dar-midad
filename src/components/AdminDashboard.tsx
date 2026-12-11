import {
  Ban,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  KeyRound,
  Layers,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  buildClientPortalUrl,
  buildDesignerCodeUrl,
  buildWhatsAppDeliveryMessage,
  buildWhatsAppHref,
  CATEGORY_META,
  COLOR_META,
  formatSYP,
  ORDER_STATUS_META,
} from '../data/seedData';
import {
  ColorTone,
  DesignCategory,
  DesignerAdmin,
  DownloadAuditLog,
  OrderRecord,
  TemplateItem,
} from '../types';

interface AdminDashboardProps {
  brandName: string;
  onChangeBrandName: (name: string) => void;
  templates: TemplateItem[];
  designers: DesignerAdmin[];
  orders: OrderRecord[];
  auditLogs: DownloadAuditLog[];
  onOpenNewOrder: () => void;
  onSuperAdminDownload: (template: TemplateItem) => void;
  onAddTemplate: (template: Omit<TemplateItem, 'id' | 'code'>) => void;
  onAddDesigner: (name: string, specialty: string, categories: DesignCategory[]) => void;
  onToggleDesignerCategory: (designerId: string, category: DesignCategory) => void;
  onToggleDesignerStatus: (designerId: string, reason?: string) => void;
  onAssignDesignerToOrder: (orderId: string, designerId: string | undefined) => void;
  onToggleOrderCodeRevoke: (orderId: string) => void;
  onRegenerateOrderCode: (orderId: string) => void;
  onMarkWhatsAppSent: (orderId: string) => void;
  onOpenClientPortal: (token: string) => void;
  onOpenDesignerWithCode: (code: string) => void;
}

type AdminTab = 'orders' | 'designers' | 'templates' | 'audit';

const ALL_CATEGORIES: DesignCategory[] = [
  'business-cards',
  'brand-identity',
  'brochures',
  'packaging',
  'menus',
  'invitations',
];

const ALL_COLORS: ColorTone[] = ['white', 'black', 'navy', 'emerald', 'gold', 'burgundy'];

export function AdminDashboard({
  brandName,
  onChangeBrandName,
  templates,
  designers,
  orders,
  auditLogs,
  onOpenNewOrder,
  onSuperAdminDownload,
  onAddTemplate,
  onAddDesigner,
  onToggleDesignerCategory,
  onToggleDesignerStatus,
  onAssignDesignerToOrder,
  onToggleOrderCodeRevoke,
  onRegenerateOrderCode,
  onMarkWhatsAppSent,
  onOpenClientPortal,
  onOpenDesignerWithCode,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [whatsAppModalOrder, setWhatsAppModalOrder] = useState<OrderRecord | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Add Designer form state
  const [showAddDesigner, setShowAddDesigner] = useState(false);
  const [newDesignerName, setNewDesignerName] = useState('');
  const [newDesignerSpecialty, setNewDesignerSpecialty] = useState('');
  const [newDesignerCats, setNewDesignerCats] = useState<DesignCategory[]>(['business-cards']);

  // Add Template form state
  const [showAddTemplate, setShowAddTemplate] = useState(false);
  const [tplTitle, setTplTitle] = useState('');
  const [tplSubtitle, setTplSubtitle] = useState('');
  const [tplCategory, setTplCategory] = useState<DesignCategory>('business-cards');
  const [tplColor, setTplColor] = useState<ColorTone>('white');
  const [tplPaper, setTplPaper] = useState('ورق قطني فاخر 600 غرام');
  const [tplFinish, setTplFinish] = useState('حفر غائر + ختم ذهبي');
  const [tplDimensions, setTplDimensions] = useState('90 × 50 مم');
  const [tplClientPrice, setTplClientPrice] = useState(650000);
  const [tplDesignerPayout, setTplDesignerPayout] = useState(175000);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback confirmation
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredOrders = orders.filter((o) =>
    statusFilter === 'all' ? true : o.status === statusFilter
  );

  const totalRevenue = orders.reduce((acc, o) => acc + o.clientPrice, 0);
  const totalDesignerPayouts = orders
    .filter((o) => o.status === 'approved')
    .reduce((acc, o) => acc + o.designerPayout, 0);
  const awaitingDeliveryCount = orders.filter(
    (o) => o.status === 'awaiting_client' || o.status === 'revision_requested'
  ).length;

  const handleCreateDesigner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesignerName.trim() || newDesignerCats.length === 0) return;
    onAddDesigner(
      newDesignerName.trim(),
      newDesignerSpecialty.trim() || 'تصميم مطبوعات مخصص',
      newDesignerCats
    );
    setNewDesignerName('');
    setNewDesignerSpecialty('');
    setNewDesignerCats(['business-cards']);
    setShowAddDesigner(false);
  };

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplTitle.trim()) return;
    onAddTemplate({
      title: tplTitle.trim(),
      subtitle: tplSubtitle.trim() || 'قالب طباعة فاخر قابل للتخصيص الكامل',
      category: tplCategory,
      color: tplColor,
      paperSpec: tplPaper,
      finish: tplFinish,
      dimensions: tplDimensions,
      sourceFileName: `${CATEGORY_META[tplCategory].codePrefix}_Custom_Source.ai`,
      clientPrice: Number(tplClientPrice) || 500000,
      designerPayout: Number(tplDesignerPayout) || 150000,
      specimenStyle:
        tplCategory === 'packaging'
          ? 'rigid-box'
          : tplCategory === 'brochures' || tplCategory === 'brand-identity'
            ? 'editorial-fold'
            : tplCategory === 'invitations'
              ? 'crest-invitation'
              : tplColor === 'black' || tplColor === 'navy'
                ? 'foil-dark'
                : 'cotton-letterpress',
      featured: false,
    });
    setTplTitle('');
    setTplSubtitle('');
    setShowAddTemplate(false);
  };

  const navItems: { id: AdminTab; label: string; icon: typeof Layers; count?: number }[] = [
    { id: 'orders', label: 'الطلبات وتوصيل واتساب', icon: FileCheck2, count: orders.length },
    { id: 'designers', label: 'المصممون والصلاحيات', icon: Users, count: designers.length },
    { id: 'templates', label: 'مكتبة التحميل الكامل', icon: Layers, count: templates.length },
    { id: 'audit', label: 'سجل التحميل والرقابة', icon: ShieldCheck, count: auditLogs.length },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 space-y-1">
            <p className="text-xs text-[#7B5B2F] font-medium">الإدارة الرئيسية</p>
            <h1 className="font-editorial text-2xl font-bold text-[#141517]">
              لوحة التحكم والإنتاج
            </h1>
            <p className="text-xs text-[#5B5D63] pt-1 leading-relaxed">
              صلاحية تحميل كاملة لجميع الملفات، إدارة أكواد المصممين، وحفظ أرقام الزبائن.
            </p>
          </div>

          <nav className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141517] text-[#F9F9F7]'
                      : 'text-[#5B5D63] hover:text-[#141517] hover:bg-[#F9F9F7]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono tabular-nums text-xs ${
                        active ? 'text-[#D5B57D]' : 'text-[#8A8C92]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Financial & Operational Summary in SYP */}
          <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 divide-y divide-[#F1EFEA] text-sm">
            <div className="pb-3 space-y-0.5">
              <span className="text-xs text-[#5B5D63]">إجمالي قيمة الطلبات</span>
              <p className="font-mono tabular-nums font-semibold text-[#141517]">
                {formatSYP(totalRevenue)}
              </p>
            </div>
            <div className="py-3 space-y-0.5">
              <span className="text-xs text-[#5B5D63]">مستحقات مصممين معتمدة</span>
              <p className="font-mono tabular-nums font-semibold text-[#15803D]">
                {formatSYP(totalDesignerPayouts)}
              </p>
            </div>
            <div className="pt-3 flex items-center justify-between">
              <span className="text-xs text-[#5B5D63]">بانتظار معاينة / تعديل</span>
              <span className="font-mono tabular-nums font-semibold text-[#9A7440]">
                {awaitingDeliveryCount}
              </span>
            </div>
          </div>

          {/* Live Brand Name Customization for the Press Owner */}
          <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 space-y-2.5">
            <label
              htmlFor="brand-name-input"
              className="block text-xs font-medium text-[#5B5D63]"
            >
              اسم المطبعة / العلامة التجارية
            </label>
            <input
              id="brand-name-input"
              type="text"
              value={brandName}
              onChange={(e) => onChangeBrandName(e.target.value)}
              placeholder="اكتب اسم مطبعتك..."
              className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm text-[#141517] focus:outline-none focus:border-[#9A7440]"
            />
            <p className="text-[11px] text-[#8A8C92] leading-relaxed">
              يتحدث الاسم مباشرة في الموقع ورسائل واتساب وملفات القوالب.
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4E1D9]">
            <div>
              <p className="text-xs text-[#5B5D63]">
                الإدارة /{' '}
                <span className="text-[#141517] font-medium">
                  {navItems.find((i) => i.id === activeTab)?.label}
                </span>
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141517] mt-1">
                {navItems.find((i) => i.id === activeTab)?.label}
              </h2>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {activeTab === 'designers' && (
                <button
                  type="button"
                  onClick={() => setShowAddDesigner((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>إضافة مصمم</span>
                </button>
              )}

              {activeTab === 'templates' && (
                <button
                  type="button"
                  onClick={() => setShowAddTemplate((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة قالب للكتالوج</span>
                </button>
              )}

              {activeTab === 'orders' && (
                <button
                  type="button"
                  onClick={onOpenNewOrder}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141517] hover:bg-[#2A2C30] text-[#F9F9F7] text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>إنشاء طلب وإصدار كود</span>
                </button>
              )}
            </div>
          </div>

          {/* TAB 1: ORDERS & WHATSAPP RELAY */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'open_pool', label: 'متاح للمصممين' },
                  { id: 'assigned', label: 'مُسند بكود' },
                  { id: 'awaiting_client', label: 'بانتظار الزبون' },
                  { id: 'revision_requested', label: 'مطلوب تعديل' },
                  { id: 'approved', label: 'معتمد للطباعة' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === tab.id
                        ? 'bg-[#141517] text-[#F9F9F7]'
                        : 'bg-[#FFFFFF] border border-[#E4E1D9] text-[#5B5D63] hover:text-[#141517]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const eligibleDesigners = designers.filter(
                    (d) =>
                      d.status === 'active' && d.allowedCategories.includes(order.category)
                  );
                  const latestProof = order.proofs[order.proofs.length - 1];
                  const activeRevision = order.revisions.find((r) => !r.resolved);

                  return (
                    <div
                      key={order.id}
                      className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-5 sm:p-6 space-y-5"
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

                          <h3 className="text-base sm:text-lg font-semibold text-[#141517]">
                            {order.clientName} — {order.templateTitle}
                          </h3>

                          <p className="text-xs text-[#5B5D63]">
                            واتساب الزبون (للإدارة فقط):{' '}
                            <span dir="ltr" className="font-mono text-[#141517] font-medium">
                              +{order.clientWhatsapp}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-6 shrink-0 text-left">
                          <div>
                            <p className="text-[11px] text-[#5B5D63]">سعر الزبون</p>
                            <p className="font-mono tabular-nums text-sm font-semibold text-[#141517]">
                              {formatSYP(order.clientPrice)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#5B5D63]">أجر المصمم</p>
                            <p className="font-mono tabular-nums text-sm font-semibold text-[#7B5B2F]">
                              {formatSYP(order.designerPayout)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Scoped Designer Assignment & Code Control */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#F1EFEA]">
                        <div className="space-y-2">
                          <label className="block text-xs font-medium text-[#5B5D63]">
                            المصمم المخوّل لقسم ({CATEGORY_META[order.category].shortLabel}):
                          </label>
                          <select
                            value={order.assignedDesignerId || ''}
                            onChange={(e) =>
                              onAssignDesignerToOrder(
                                order.id,
                                e.target.value ? e.target.value : undefined
                              )
                            }
                            className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm text-[#141517] focus:outline-none focus:border-[#9A7440]"
                          >
                            <option value="">
                              متاح لجميع المصممين المخوّلين لقسم {CATEGORY_META[order.category].shortLabel}
                            </option>
                            {eligibleDesigners.map((des) => (
                              <option key={des.id} value={des.id}>
                                {des.name} ({des.specialty})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#5B5D63]">
                              كود ورابط التحميل المحصور:
                            </span>
                            <span
                              className={
                                order.codeRevoked
                                  ? 'text-[#B91C1C] font-medium'
                                  : 'text-[#15803D] font-medium'
                              }
                            >
                              {order.codeRevoked ? 'الكود مُبطل' : 'نشط ومقيّد بالنوع'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              dir="ltr"
                              className={`font-mono text-xs px-3 py-2 rounded-sm border ${
                                order.codeRevoked
                                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C] line-through'
                                  : 'bg-[#F9F9F7] border-[#E4E1D9] text-[#141517] font-semibold'
                              }`}
                            >
                              {order.scopedDownloadCode}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                copyText(
                                  buildDesignerCodeUrl(order.scopedDownloadCode),
                                  `code-${order.id}`
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E4E1D9] hover:border-[#141517] rounded-sm text-[#141517] cursor-pointer"
                            >
                              {copiedId === `code-${order.id}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                                  <span>تم النسخ</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>نسخ رابط التحميل</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenDesignerWithCode(order.scopedDownloadCode)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-[#7B5B2F] hover:bg-[#F7F1E6] rounded-sm cursor-pointer"
                              title="فتح الكود في بوابة المصمم"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>فتح</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onRegenerateOrderCode(order.id)}
                              className="p-2 text-[#5B5D63] hover:text-[#141517] rounded-sm cursor-pointer"
                              title="توليد كود جديد"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleOrderCodeRevoke(order.id)}
                              className="text-xs px-2.5 py-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-sm cursor-pointer"
                            >
                              {order.codeRevoked ? 'تفعيل' : 'إبطال'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {activeRevision && (
                        <div className="p-3.5 rounded-sm bg-[#FDF0EB] border border-[#F5C6B3] text-xs space-y-1">
                          <p className="font-semibold text-[#9A3412]">
                            ملاحظة تعديل واردة من الزبون ({activeRevision.areas.join(' · ')}):
                          </p>
                          <p className="text-[#141517]">{activeRevision.message}</p>
                        </div>
                      )}

                      <div className="pt-4 border-t border-[#F1EFEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 text-xs text-[#5B5D63]">
                          {latestProof ? (
                            <>
                              <img
                                src={latestProof.imageUrl}
                                alt="معاينة التصميم المرفوع"
                                referrerPolicy="no-referrer"
                                className="w-12 h-9 rounded-sm object-cover border border-[#E4E1D9]"
                              />
                              <div>
                                <p className="text-[#141517] font-medium">
                                  تم رفع بروفة التصميم (النسخة {latestProof.version})
                                </p>
                                <p className="text-[11px]">
                                  {order.whatsappSentAt
                                    ? `أُرسلت عبر واتساب: ${order.whatsappSentAt}`
                                    : 'جاهزة للإرسال للزبون عبر واتساب'}
                                </p>
                              </div>
                            </>
                          ) : (
                            <span>بانتظار رفع الصورة النهائية من المصمم...</span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenClientPortal(order.clientPortalToken)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E4E1D9] hover:border-[#141517] rounded-sm text-[#141517] cursor-pointer whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>صفحة الزبون</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setWhatsAppModalOrder(order)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#15803D] hover:bg-[#166534] text-white rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>إرسال عبر واتساب</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: DESIGNER ADMINS & SCOPED PERMISSIONS + SUSPENSION */}
          {activeTab === 'designers' && (
            <div className="space-y-6">
              {showAddDesigner && (
                <form
                  onSubmit={handleCreateDesigner}
                  className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-base text-[#141517]">
                      إضافة مصمم جديد بصلاحية تحميل محصورة
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddDesigner(false)}
                      className="text-[#5B5D63] hover:text-[#141517] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">اسم المصمم</label>
                      <input
                        type="text"
                        required
                        value={newDesignerName}
                        onChange={(e) => setNewDesignerName(e.target.value)}
                        placeholder="مثال: طارق الخالدي"
                        className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">التخصص</label>
                      <input
                        type="text"
                        value={newDesignerSpecialty}
                        onChange={(e) => setNewDesignerSpecialty(e.target.value)}
                        placeholder="مثال: بزنس كارت وهويات"
                        className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[#5B5D63]">
                      الأنواع المسموح له بتحميلها فقط:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ALL_CATEGORIES.map((cat) => {
                        const selected = newDesignerCats.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setNewDesignerCats((prev) =>
                                prev.includes(cat)
                                  ? prev.filter((c) => c !== cat)
                                  : [...prev, cat]
                              )
                            }
                            className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#141517] text-white border-[#141517]'
                                : 'bg-[#F9F9F7] text-[#141517] border-[#E4E1D9]'
                            }`}
                          >
                            {CATEGORY_META[cat].shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddDesigner(false)}
                      className="px-4 py-2 text-xs text-[#5B5D63] cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-medium bg-[#141517] text-white rounded-sm cursor-pointer"
                    >
                      حفظ المصمم وتفعيل صلاحياته
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {designers.map((des) => {
                  const isSuspended = des.status === 'suspended';
                  const activeOrderEarnings = orders
                    .filter((o) => o.assignedDesignerId === des.id && o.status === 'approved')
                    .reduce((acc, o) => acc + o.designerPayout, 0);

                  return (
                    <div
                      key={des.id}
                      className={`bg-[#FFFFFF] border rounded-sm p-5 sm:p-6 space-y-5 ${
                        isSuspended ? 'border-[#FECACA] bg-[#FFFCFC]' : 'border-[#E4E1D9]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-11 h-11 rounded-sm flex items-center justify-center font-semibold text-sm shrink-0 ${
                              isSuspended
                                ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                : 'bg-[#141517] text-[#F9F9F7]'
                            }`}
                          >
                            {des.initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 text-xs">
                              <h3 className="text-base font-semibold text-[#141517]">{des.name}</h3>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  isSuspended
                                    ? 'text-[#B91C1C] font-semibold'
                                    : 'text-[#15803D] font-semibold'
                                }
                              >
                                {isSuspended ? 'موقوف ومفصول' : 'نشط'}
                              </span>
                            </div>
                            <p className="text-xs text-[#5B5D63] mt-0.5">
                              {des.specialty} · انضم في {des.joinedAt}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div>
                            <p className="text-[11px] text-[#5B5D63]">تصاميم منجزة</p>
                            <p className="font-mono tabular-nums text-sm font-semibold text-[#141517]">
                              {des.completedCount}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#5B5D63]">إجمالي المستحقات</p>
                            <p className="font-mono tabular-nums text-sm font-semibold text-[#7B5B2F]">
                              {formatSYP(des.baseEarned + activeOrderEarnings)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {isSuspended && des.suspensionReason && (
                        <div className="flex items-center gap-2 p-3 rounded-sm bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                          <ShieldAlert className="w-4 h-4 shrink-0" />
                          <span>سبب الفصل: {des.suspensionReason}</span>
                        </div>
                      )}

                      <div className="space-y-2.5 pt-4 border-t border-[#F1EFEA]">
                        <p className="text-xs font-medium text-[#5B5D63]">
                          الأقسام المسموح بتحميل قوالبها لهذا المصمم:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {ALL_CATEGORIES.map((cat) => {
                            const allowed = des.allowedCategories.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                disabled={isSuspended}
                                onClick={() => onToggleDesignerCategory(des.id, cat)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer disabled:opacity-50 ${
                                  allowed
                                    ? 'bg-[#141517] text-[#F9F9F7] border-[#141517]'
                                    : 'bg-[#F9F9F7] text-[#5B5D63] border-[#E4E1D9] hover:border-[#141517]'
                                }`}
                              >
                                {allowed ? '✓ ' : '+ '}
                                {CATEGORY_META[cat].shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#F1EFEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs text-[#5B5D63]">
                          في حال مخالفة سياسة عدم التواصل المباشر مع الزبون يتم الفصل وإبطال جميع الأكواد فوراً.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleDesignerStatus(
                              des.id,
                              isSuspended
                                ? undefined
                                : 'مخالفة سياسة عدم التواصل المباشر مع الزبون — فصل فوري وإبطال الأكواد'
                            )
                          }
                          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                            isSuspended
                              ? 'border border-[#15803D] text-[#15803D] hover:bg-[#EAF5EF]'
                              : 'bg-[#B91C1C] hover:bg-[#991B1B] text-white'
                          }`}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>
                            {isSuspended
                              ? 'إعادة تفعيل المصمم'
                              : 'فصل المصمم وإبطال جميع أكواده'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: FULL SUPER ADMIN TEMPLATE VAULT */}
          {activeTab === 'templates' && (
            <div className="space-y-6">
              {showAddTemplate && (
                <form
                  onSubmit={handleCreateTemplate}
                  className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-base text-[#141517]">
                      إضافة قالب جديد إلى الكتالوج
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddTemplate(false)}
                      className="text-[#5B5D63] hover:text-[#141517] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">اسم التصميم</label>
                      <input
                        type="text"
                        required
                        value={tplTitle}
                        onChange={(e) => setTplTitle(e.target.value)}
                        placeholder="مثال: بزنس كارت أبيض ناعم — ختم فضي"
                        className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">وصف مختصر</label>
                      <input
                        type="text"
                        value={tplSubtitle}
                        onChange={(e) => setTplSubtitle(e.target.value)}
                        placeholder="تفاصيل القالب والمجال المناسب"
                        className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">نوع التصميم</label>
                      <select
                        value={tplCategory}
                        onChange={(e) => setTplCategory(e.target.value as DesignCategory)}
                        className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      >
                        {ALL_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {CATEGORY_META[c].label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">اللون الأساسي</label>
                      <select
                        value={tplColor}
                        onChange={(e) => setTplColor(e.target.value as ColorTone)}
                        className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      >
                        {ALL_COLORS.map((c) => (
                          <option key={c} value={c}>
                            {COLOR_META[c].label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">مواصفات الورق</label>
                      <input
                        type="text"
                        value={tplPaper}
                        onChange={(e) => setTplPaper(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">التشطيب والأبعاد</label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={tplFinish}
                          onChange={(e) => setTplFinish(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                        />
                        <input
                          type="text"
                          value={tplDimensions}
                          onChange={(e) => setTplDimensions(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">سعر الزبون (ل.س)</label>
                      <input
                        type="number"
                        step={10000}
                        min={50000}
                        value={tplClientPrice}
                        onChange={(e) => setTplClientPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#5B5D63]">أجر المصمم (ل.س)</label>
                      <input
                        type="number"
                        step={5000}
                        min={20000}
                        value={tplDesignerPayout}
                        onChange={(e) => setTplDesignerPayout(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddTemplate(false)}
                      className="px-4 py-2 text-xs text-[#5B5D63] cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-medium bg-[#141517] text-white rounded-sm cursor-pointer"
                    >
                      نشر القالب في الكتالوج
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-[#F9F9F7] border-b border-[#E4E1D9] text-xs text-[#5B5D63]">
                    <tr>
                      <th className="py-3 px-4 font-medium">الكود</th>
                      <th className="py-3 px-4 font-medium">القالب</th>
                      <th className="py-3 px-4 font-medium">النوع · اللون</th>
                      <th className="py-3 px-4 font-medium">السعر / أجر المصمم</th>
                      <th className="py-3 px-4 font-medium text-left">تحميل كامل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEA]">
                    {templates.map((tpl) => (
                      <tr key={tpl.id} className="hover:bg-[#FAF9F7]">
                        <td className="py-3 px-4 font-mono text-xs text-[#5B5D63] whitespace-nowrap">
                          {tpl.code}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#141517]">{tpl.title}</p>
                          <p className="font-mono text-[11px] text-[#8A8C92]">{tpl.sourceFileName}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#5B5D63] whitespace-nowrap">
                          {CATEGORY_META[tpl.category].shortLabel} · {COLOR_META[tpl.color].label}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs whitespace-nowrap">
                          <div className="font-semibold text-[#141517]">
                            {formatSYP(tpl.clientPrice)}
                          </div>
                          <div className="text-[#8A8C92]">
                            أجر المصمم: {formatSYP(tpl.designerPayout)}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-left whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSuperAdminDownload(tpl)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#141517] hover:bg-[#2A2C30] text-white rounded-sm cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>تحميل فوري</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: SECURITY & DOWNLOAD AUDIT LOG */}
          {activeTab === 'audit' && (
            <div className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-[#F9F9F7] border-b border-[#E4E1D9] text-xs text-[#5B5D63]">
                  <tr>
                    <th className="py-3 px-4 font-medium">الوقت</th>
                    <th className="py-3 px-4 font-medium">المستخدم</th>
                    <th className="py-3 px-4 font-medium">القالب</th>
                    <th className="py-3 px-4 font-medium">الكود</th>
                    <th className="py-3 px-4 font-medium">النتيجة والتفاصيل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFEA]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF9F7]">
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#5B5D63] whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">
                        <span className="font-medium text-[#141517]">{log.actorName}</span>
                        <span className="text-[#8A8C92]">
                          {' '}
                          ({log.actorRole === 'super_admin' ? 'إدارة' : 'مصمم'})
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#141517]">{log.templateTitle}</td>
                      <td className="py-3 px-4 font-mono text-xs text-[#5B5D63] whitespace-nowrap">
                        {log.codeUsed || 'صلاحية كاملة'}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <span
                          className={`font-semibold ${
                            log.status === 'allowed' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {log.status === 'allowed' ? 'مسموح' : 'محظور'}
                        </span>
                        <span className="text-[#5B5D63]"> — {log.reason}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* WhatsApp Client Delivery Relay Modal */}
      {whatsAppModalOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setWhatsAppModalOrder(null)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#E4E1D9] rounded-sm max-w-xl w-full p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F1EFEA] pb-4">
              <div>
                <p className="text-xs font-medium text-[#15803D]">
                  إرسال بروفة التصميم عبر واتساب {brandName}
                </p>
                <h3 className="font-editorial text-2xl font-bold text-[#141517] mt-1">
                  طلب رقم {whatsAppModalOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWhatsAppModalOrder(null)}
                className="text-[#5B5D63] hover:text-[#141517] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-[#5B5D63]">
              <p>
                الزبون: <strong className="text-[#141517]">{whatsAppModalOrder.clientName}</strong> ·
                واتساب:{' '}
                <span dir="ltr" className="font-mono text-[#141517]">
                  +{whatsAppModalOrder.clientWhatsapp}
                </span>
              </p>
              <p>
                رابط المعاينة الخاص:{' '}
                <span dir="ltr" className="font-mono text-[#7B5B2F] break-all">
                  {buildClientPortalUrl(whatsAppModalOrder.clientPortalToken)}
                </span>
              </p>
            </div>

            <div className="bg-[#F9F9F7] border border-[#E4E1D9] rounded-sm p-4 text-xs sm:text-sm text-[#141517] whitespace-pre-line leading-relaxed">
              {buildWhatsAppDeliveryMessage(whatsAppModalOrder, brandName)}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  copyText(
                    buildWhatsAppDeliveryMessage(whatsAppModalOrder, brandName),
                    `wa-msg-${whatsAppModalOrder.id}`
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#E4E1D9] hover:border-[#141517] rounded-sm text-[#141517] cursor-pointer"
              >
                {copiedId === `wa-msg-${whatsAppModalOrder.id}` ? (
                  <>
                    <Check className="w-4 h-4 text-[#15803D]" />
                    <span>تم نسخ نص الرسالة</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ نص الرسالة</span>
                  </>
                )}
              </button>

              <a
                href={buildWhatsAppHref(whatsAppModalOrder, brandName)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMarkWhatsAppSent(whatsAppModalOrder.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#15803D] hover:bg-[#166534] text-white rounded-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>فتح واتساب وإرسال للزبون</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
