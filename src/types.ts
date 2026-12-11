export type DesignCategory =
  | 'business-cards'
  | 'brand-identity'
  | 'brochures'
  | 'packaging'
  | 'menus'
  | 'invitations';

export type ColorTone =
  | 'white'
  | 'black'
  | 'navy'
  | 'emerald'
  | 'gold'
  | 'burgundy';

export type AppView = 'home' | 'catalog' | 'admin' | 'designer' | 'client';

export type OrderStatus =
  | 'open_pool'
  | 'assigned'
  | 'in_progress'
  | 'awaiting_client'
  | 'revision_requested'
  | 'approved';

export interface TemplateItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: DesignCategory;
  color: ColorTone;
  paperSpec: string;
  finish: string;
  dimensions: string;
  sourceFileName: string;
  clientPrice: number;
  designerPayout: number;
  imageUrl?: string;
  specimenStyle: 'cotton-letterpress' | 'foil-dark' | 'rigid-box' | 'editorial-fold' | 'crest-invitation' | 'linen-menu';
  featured?: boolean;
}

export interface DesignerAdmin {
  id: string;
  name: string;
  specialty: string;
  initials: string;
  allowedCategories: DesignCategory[];
  status: 'active' | 'suspended';
  suspensionReason?: string;
  joinedAt: string;
  completedCount: number;
  baseEarned: number;
}

export interface DesignProofVersion {
  version: number;
  imageUrl: string;
  uploadedAt: string;
  uploadedByDesignerId: string;
  designerNotes: string;
}

export interface RevisionRequest {
  id: string;
  createdAt: string;
  areas: string[];
  message: string;
  resolved: boolean;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  clientName: string;
  clientWhatsapp: string;
  category: DesignCategory;
  templateId: string;
  templateTitle: string;
  colorTone: ColorTone;
  brief: string;
  printTextDetails: string;
  clientPrice: number;
  designerPayout: number;
  status: OrderStatus;
  assignedDesignerId?: string;
  scopedDownloadCode: string;
  codeRevoked: boolean;
  clientPortalToken: string;
  whatsappSentAt?: string;
  proofs: DesignProofVersion[];
  revisions: RevisionRequest[];
  createdAt: string;
  updatedAt: string;
  deadline: string;
}

export interface DownloadAuditLog {
  id: string;
  timestamp: string;
  actorRole: 'super_admin' | 'designer';
  actorName: string;
  templateTitle: string;
  category: DesignCategory;
  codeUsed?: string;
  status: 'allowed' | 'blocked';
  reason: string;
}

export interface CatalogFilterState {
  category: DesignCategory | 'all';
  color: ColorTone | 'all';
  search: string;
}
