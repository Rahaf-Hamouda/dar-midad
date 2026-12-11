import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CatalogView } from './components/CatalogView';
import { ClientPortal } from './components/ClientPortal';
import { DesignerPortal } from './components/DesignerPortal';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { QuickOrderModal } from './components/QuickOrderModal';
import {
  CATEGORY_META,
  generateClientToken,
  generateScopedCode,
  INITIAL_AUDIT_LOGS,
  INITIAL_DESIGNERS,
  INITIAL_ORDERS,
  INITIAL_TEMPLATES,
  triggerSourceFileDownload,
} from './data/seedData';
import {
  AppView,
  CatalogFilterState,
  ColorTone,
  DesignCategory,
  DesignerAdmin,
  DownloadAuditLog,
  OrderRecord,
  TemplateItem,
} from './types';

const STORAGE_KEY = 'print_atelier_state_v2_syp';

interface PersistedState {
  brandName: string;
  templates: TemplateItem[];
  designers: DesignerAdmin[];
  orders: OrderRecord[];
  auditLogs: DownloadAuditLog[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        Array.isArray(parsed.templates) &&
        Array.isArray(parsed.designers) &&
        Array.isArray(parsed.orders)
      ) {
        return {
          brandName: parsed.brandName || 'دار مِداد',
          templates: parsed.templates,
          designers: parsed.designers,
          orders: parsed.orders,
          auditLogs: parsed.auditLogs || INITIAL_AUDIT_LOGS,
        };
      }
    }
  } catch {
    // Fallback to initial data
  }
  return {
    brandName: 'دار مِداد',
    templates: INITIAL_TEMPLATES,
    designers: INITIAL_DESIGNERS,
    orders: INITIAL_ORDERS,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

function formatNow(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export default function App() {
  const [initialData] = useState<PersistedState>(() => loadInitialState());
  const [brandName, setBrandName] = useState<string>(initialData.brandName);
  const [templates, setTemplates] = useState<TemplateItem[]>(initialData.templates);
  const [designers, setDesigners] = useState<DesignerAdmin[]>(initialData.designers);
  const [orders, setOrders] = useState<OrderRecord[]>(initialData.orders);
  const [auditLogs, setAuditLogs] = useState<DownloadAuditLog[]>(initialData.auditLogs);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [catalogFilters, setCatalogFilters] = useState<CatalogFilterState>({
    category: 'all',
    color: 'all',
    search: '',
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [activeDesignerId, setActiveDesignerId] = useState<string>(
    initialData.designers[0]?.id || 'des-sara'
  );
  const [designerCodeInput, setDesignerCodeInput] = useState<string>('');
  const [activeClientToken, setActiveClientToken] = useState<string>(
    initialData.orders[0]?.clientPortalToken || 'CL-1041-WHT'
  );

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [preselectedOrderTemplate, setPreselectedOrderTemplate] =
    useState<TemplateItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view') as AppView | null;
    const catParam = params.get('category') as DesignCategory | null;
    const colorParam = params.get('color') as ColorTone | null;
    const tplParam = params.get('template');
    const codeParam = params.get('code');
    const tokenParam = params.get('token');

    if (viewParam && ['home', 'catalog', 'admin', 'designer', 'client'].includes(viewParam)) {
      setActiveView(viewParam);
    }

    if (catParam || colorParam) {
      setCatalogFilters({
        category: catParam || 'all',
        color: colorParam || 'all',
        search: '',
      });
    }

    if (tplParam) {
      setSelectedTemplateId(tplParam);
    }

    if (codeParam) {
      setDesignerCodeInput(codeParam);
      const matchedOrder = orders.find(
        (o) => o.scopedDownloadCode.toUpperCase() === codeParam.toUpperCase()
      );
      if (matchedOrder?.assignedDesignerId) {
        setActiveDesignerId(matchedOrder.assignedDesignerId);
      }
    }

    if (tokenParam) {
      setActiveClientToken(tokenParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        brandName,
        templates,
        designers,
        orders,
        auditLogs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [brandName, templates, designers, orders, auditLogs]);

  const syncBrowserUrl = (
    view: AppView,
    extra?: { category?: string; color?: string; code?: string; token?: string }
  ) => {
    const params = new URLSearchParams();
    if (view !== 'home') params.set('view', view);
    if (view === 'catalog') {
      if (extra?.category && extra.category !== 'all') params.set('category', extra.category);
      if (extra?.color && extra.color !== 'all') params.set('color', extra.color);
    }
    if (view === 'designer' && extra?.code) {
      params.set('code', extra.code);
    }
    if (view === 'client' && extra?.token) {
      params.set('token', extra.token);
    }
    const query = params.toString();
    const nextUrl = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;
    window.history.replaceState({}, '', nextUrl);
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    if (view === 'catalog') {
      syncBrowserUrl('catalog', {
        category: catalogFilters.category,
        color: catalogFilters.color,
      });
    } else if (view === 'client') {
      syncBrowserUrl('client', { token: activeClientToken });
    } else {
      syncBrowserUrl(view);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFilteredCatalog = (
    category: DesignCategory | 'all',
    color: ColorTone | 'all'
  ) => {
    const nextFilters: CatalogFilterState = { category, color, search: '' };
    setCatalogFilters(nextFilters);
    setActiveView('catalog');
    syncBrowserUrl('catalog', { category, color });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCatalogFilterChange = (next: CatalogFilterState) => {
    setCatalogFilters(next);
    syncBrowserUrl('catalog', { category: next.category, color: next.color });
  };

  const handleOpenDesignerWithCode = (code: string) => {
    setDesignerCodeInput(code);
    const matchedOrder = orders.find(
      (o) => o.scopedDownloadCode.toUpperCase() === code.toUpperCase()
    );
    if (matchedOrder?.assignedDesignerId) {
      setActiveDesignerId(matchedOrder.assignedDesignerId);
    }
    setActiveView('designer');
    syncBrowserUrl('designer', { code });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenClientWithToken = (token: string) => {
    setActiveClientToken(token);
    setActiveView('client');
    syncBrowserUrl('client', { token });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const appendAudit = (entry: Omit<DownloadAuditLog, 'id' | 'timestamp'>) => {
    const nextLog: DownloadAuditLog = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: formatNow(),
    };
    setAuditLogs((prev) => [nextLog, ...prev]);
  };

  const handleSuperAdminDownload = (template: TemplateItem) => {
    triggerSourceFileDownload(template, brandName);
    appendAudit({
      actorRole: 'super_admin',
      actorName: 'الإدارة الرئيسية',
      templateTitle: template.title,
      category: template.category,
      status: 'allowed',
      reason: 'صلاحية إدارة رئيسية كاملة — تحميل مباشر',
    });
    showToast(`تم تحميل حزمة القالب (${template.code}) بنجاح.`);
  };

  const handleDesignerDownloadAttempt = (
    designer: DesignerAdmin,
    template: TemplateItem,
    codeUsed?: string
  ): { allowed: boolean; message: string } => {
    if (designer.status === 'suspended') {
      appendAudit({
        actorRole: 'designer',
        actorName: designer.name,
        templateTitle: template.title,
        category: template.category,
        codeUsed,
        status: 'blocked',
        reason: 'الحساب موقوف وتم إبطال جميع الصلاحيات',
      });
      return {
        allowed: false,
        message: 'تم رفض التحميل: حساب المصمم موقوف من قبل الإدارة.',
      };
    }

    const hasCategoryPermission = designer.allowedCategories.includes(template.category);
    if (!hasCategoryPermission) {
      appendAudit({
        actorRole: 'designer',
        actorName: designer.name,
        templateTitle: template.title,
        category: template.category,
        codeUsed: codeUsed || 'بدون تصريح',
        status: 'blocked',
        reason: `صلاحية المصمم لا تشمل قسم (${CATEGORY_META[template.category].shortLabel})`,
      });
      return {
        allowed: false,
        message: `غير مصرّح لك بتحميل هذا النوع (${CATEGORY_META[template.category].shortLabel}). صلاحيتك محصورة في: ${designer.allowedCategories
          .map((c) => CATEGORY_META[c].shortLabel)
          .join(' · ')}.`,
      };
    }

    triggerSourceFileDownload(template, brandName, codeUsed);
    appendAudit({
      actorRole: 'designer',
      actorName: designer.name,
      templateTitle: template.title,
      category: template.category,
      codeUsed: codeUsed || 'صلاحية تخصص',
      status: 'allowed',
      reason: `تم التحقق من صلاحية قسم (${CATEGORY_META[template.category].shortLabel}) بنجاح`,
    });
    return {
      allowed: true,
      message: `تم التحقق وتحميل ملف القالب (${template.code}) بنجاح.`,
    };
  };

  const handleAddTemplate = (payload: Omit<TemplateItem, 'id' | 'code'>) => {
    const prefix = CATEGORY_META[payload.category].codePrefix;
    const code = `${prefix}-${Math.floor(800 + Math.random() * 199)}`;
    const newTpl: TemplateItem = {
      ...payload,
      id: `tpl-${Date.now()}`,
      code,
    };
    setTemplates((prev) => [newTpl, ...prev]);
    showToast(`تم نشر القالب الجديد (${code}) في كتالوج الموقع.`);
  };

  const handleAddDesigner = (
    name: string,
    specialty: string,
    allowedCategories: DesignCategory[]
  ) => {
    const parts = name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`
        : name.trim().slice(0, 2);
    const nextDesigner: DesignerAdmin = {
      id: `des-${Date.now()}`,
      name,
      specialty,
      initials,
      allowedCategories,
      status: 'active',
      joinedAt: formatNow().slice(0, 10),
      completedCount: 0,
      baseEarned: 0,
    };
    setDesigners((prev) => [...prev, nextDesigner]);
    showToast(`تمت إضافة المصمم (${name}) بصلاحيات محددة بنجاح.`);
  };

  const handleToggleDesignerCategory = (
    designerId: string,
    category: DesignCategory
  ) => {
    setDesigners((prev) =>
      prev.map((d) => {
        if (d.id !== designerId) return d;
        const exists = d.allowedCategories.includes(category);
        const nextCats = exists
          ? d.allowedCategories.filter((c) => c !== category)
          : [...d.allowedCategories, category];
        return { ...d, allowedCategories: nextCats };
      })
    );
  };

  const handleToggleDesignerStatus = (designerId: string, reason?: string) => {
    const target = designers.find((d) => d.id === designerId);
    const willSuspend = target?.status === 'active';

    setDesigners((prev) =>
      prev.map((d) =>
        d.id === designerId
          ? {
              ...d,
              status: willSuspend ? 'suspended' : 'active',
              suspensionReason: willSuspend ? reason : undefined,
            }
          : d
      )
    );

    if (willSuspend) {
      setOrders((prev) =>
        prev.map((o) =>
          o.assignedDesignerId === designerId ? { ...o, codeRevoked: true } : o
        )
      );
      showToast(
        `تم فصل المصمم (${target?.name}) وإبطال جميع أكواد التحميل المرتبطة به فوراً.`
      );
    } else {
      showToast(`تمت إعادة تفعيل حساب المصمم (${target?.name}).`);
    }
  };

  const handleCreateOrder = (payload: {
    clientName: string;
    clientWhatsapp: string;
    templateId: string;
    brief: string;
    printTextDetails: string;
    clientPrice: number;
    designerPayout: number;
    assignedDesignerId?: string;
    deadline: string;
  }) => {
    const tpl = templates.find((t) => t.id === payload.templateId);
    if (!tpl) return;

    const seq = 1047 + orders.length;
    const scopedCode = generateScopedCode(tpl.category);
    const clientToken = generateClientToken(seq);

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-26-${seq}`,
      clientName: payload.clientName,
      clientWhatsapp: payload.clientWhatsapp,
      category: tpl.category,
      templateId: tpl.id,
      templateTitle: tpl.title,
      colorTone: tpl.color,
      brief: payload.brief,
      printTextDetails: payload.printTextDetails,
      clientPrice: payload.clientPrice,
      designerPayout: payload.designerPayout,
      status: payload.assignedDesignerId ? 'assigned' : 'open_pool',
      assignedDesignerId: payload.assignedDesignerId,
      scopedDownloadCode: scopedCode,
      codeRevoked: false,
      clientPortalToken: clientToken,
      proofs: [],
      revisions: [],
      createdAt: formatNow().slice(0, 10),
      updatedAt: formatNow(),
      deadline: payload.deadline,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveView('admin');
    syncBrowserUrl('admin');
    showToast(
      `تم إنشاء الطلب ${newOrder.orderNumber} وتوليد كود التحميل (${scopedCode}).`
    );
  };

  const handleAssignDesignerToOrder = (
    orderId: string,
    designerId: string | undefined
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              assignedDesignerId: designerId,
              status: designerId
                ? o.status === 'open_pool'
                  ? 'assigned'
                  : o.status
                : 'open_pool',
              updatedAt: formatNow(),
            }
          : o
      )
    );
  };

  const handleClaimOpenOrder = (orderId: string, designerId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              assignedDesignerId: designerId,
              status: 'in_progress',
              updatedAt: formatNow(),
            }
          : o
      )
    );
  };

  const handleToggleOrderCodeRevoke = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, codeRevoked: !o.codeRevoked } : o))
    );
  };

  const handleRegenerateOrderCode = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              scopedDownloadCode: generateScopedCode(o.category),
              codeRevoked: false,
            }
          : o
      )
    );
    showToast('تم توليد كود تحميل محصور جديد للطلب.');
  };

  const handleMarkWhatsAppSent = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, whatsappSentAt: formatNow() } : o
      )
    );
  };

  const handleUploadProof = (
    orderId: string,
    designerId: string,
    imageUrl: string,
    notes: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextVersion = o.proofs.length + 1;
        return {
          ...o,
          status: 'awaiting_client',
          updatedAt: formatNow(),
          proofs: [
            ...o.proofs,
            {
              version: nextVersion,
              imageUrl,
              uploadedAt: formatNow(),
              uploadedByDesignerId: designerId,
              designerNotes: notes,
            },
          ],
          revisions: o.revisions.map((r) => ({ ...r, resolved: true })),
        };
      })
    );
    showToast('تم رفع التصميم النهائي وهو جاهز الآن للمعاينة والإرسال عبر واتساب.');
  };

  const handleApproveDesign = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'approved',
              updatedAt: formatNow(),
              revisions: o.revisions.map((r) => ({ ...r, resolved: true })),
            }
          : o
      )
    );
    if (targetOrder?.assignedDesignerId) {
      setDesigners((prev) =>
        prev.map((d) =>
          d.id === targetOrder.assignedDesignerId
            ? { ...d, completedCount: d.completedCount + 1 }
            : d
        )
      );
    }
    showToast('تم اعتماد التصميم للطباعة النهائية واحتساب مستحقات المصمم.');
  };

  const handleSubmitRevision = (
    orderId: string,
    areas: string[],
    message: string
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'revision_requested',
              updatedAt: formatNow(),
              revisions: [
                ...o.revisions,
                {
                  id: `rev-${Date.now()}`,
                  createdAt: formatNow(),
                  areas,
                  message,
                  resolved: false,
                },
              ],
            }
          : o
      )
    );
    showToast('تم إرسال طلب التعديل إلى فريق التصميم بنجاح.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] text-[#141517]">
      <Navbar
        brandName={brandName}
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenNewOrder={() => {
          setPreselectedOrderTemplate(null);
          setOrderModalOpen(true);
        }}
      />

      <div className="flex-1">
        {activeView === 'home' && (
          <HomeView
            brandName={brandName}
            templates={templates}
            onNavigate={handleNavigate}
            onOpenFilteredCatalog={handleOpenFilteredCatalog}
            onOpenNewOrder={() => {
              setPreselectedOrderTemplate(null);
              setOrderModalOpen(true);
            }}
            onSelectTemplate={(tpl) => {
              setSelectedTemplateId(tpl.id);
              setActiveView('catalog');
              syncBrowserUrl('catalog', { category: tpl.category, color: tpl.color });
            }}
          />
        )}

        {activeView === 'catalog' && (
          <CatalogView
            brandName={brandName}
            templates={templates}
            filters={catalogFilters}
            selectedTemplateId={selectedTemplateId}
            onChangeFilters={handleCatalogFilterChange}
            onSelectTemplate={(tpl) => setSelectedTemplateId(tpl?.id || null)}
            onCreateOrderFromTemplate={(tpl) => {
              setPreselectedOrderTemplate(tpl);
              setOrderModalOpen(true);
            }}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboard
            brandName={brandName}
            onChangeBrandName={(next) => setBrandName(next || 'دار مِداد')}
            templates={templates}
            designers={designers}
            orders={orders}
            auditLogs={auditLogs}
            onOpenNewOrder={() => {
              setPreselectedOrderTemplate(null);
              setOrderModalOpen(true);
            }}
            onSuperAdminDownload={handleSuperAdminDownload}
            onAddTemplate={handleAddTemplate}
            onAddDesigner={handleAddDesigner}
            onToggleDesignerCategory={handleToggleDesignerCategory}
            onToggleDesignerStatus={handleToggleDesignerStatus}
            onAssignDesignerToOrder={handleAssignDesignerToOrder}
            onToggleOrderCodeRevoke={handleToggleOrderCodeRevoke}
            onRegenerateOrderCode={handleRegenerateOrderCode}
            onMarkWhatsAppSent={handleMarkWhatsAppSent}
            onOpenClientPortal={handleOpenClientWithToken}
            onOpenDesignerWithCode={handleOpenDesignerWithCode}
          />
        )}

        {activeView === 'designer' && (
          <DesignerPortal
            brandName={brandName}
            designers={designers}
            activeDesignerId={activeDesignerId}
            onSelectDesigner={setActiveDesignerId}
            initialCodeInput={designerCodeInput}
            orders={orders}
            templates={templates}
            onClaimOpenOrder={handleClaimOpenOrder}
            onDesignerDownloadAttempt={handleDesignerDownloadAttempt}
            onUploadProof={handleUploadProof}
          />
        )}

        {activeView === 'client' && (
          <ClientPortal
            brandName={brandName}
            orders={orders}
            templates={templates}
            activeClientToken={activeClientToken}
            onApproveDesign={handleApproveDesign}
            onSubmitRevision={handleSubmitRevision}
          />
        )}
      </div>

      {/* Authentic Syrian Print-House Footer */}
      <footer className="border-t border-[#E4E1D9] bg-[#FFFFFF]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-[#5B5D63]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="font-editorial text-xl font-bold text-[#141517]">
                {brandName}
              </span>
              <span aria-hidden="true">·</span>
              <span>التصميم الجرافيكي والطباعة الفنية الفاخرة</span>
            </div>
            <p className="text-[11px] text-[#8A8C92]">
              دمشق، الجمهورية العربية السورية · السبت – الخميس، 9:30 صباحاً – 6:30 مساءً
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => handleOpenFilteredCatalog('business-cards', 'white')}
              className="hover:text-[#141517] transition-colors cursor-pointer"
            >
              بزنس كارت أبيض
            </button>
            <button
              type="button"
              onClick={() => handleOpenFilteredCatalog('packaging', 'all')}
              className="hover:text-[#141517] transition-colors cursor-pointer"
            >
              علب وتغليف
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="hover:text-[#141517] transition-colors cursor-pointer"
            >
              بوابة الإدارة
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('designer')}
              className="hover:text-[#141517] transition-colors cursor-pointer"
            >
              بوابة المصممين
            </button>
          </div>
        </div>
      </footer>

      <QuickOrderModal
        isOpen={orderModalOpen}
        preselectedTemplate={preselectedOrderTemplate}
        templates={templates}
        designers={designers}
        onClose={() => setOrderModalOpen(false)}
        onCreateOrder={handleCreateOrder}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 max-w-md bg-[#141517] text-[#F9F9F7] px-5 py-3.5 rounded-sm shadow-lg border border-white/10 text-xs sm:text-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
