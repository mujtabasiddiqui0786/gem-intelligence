import {
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  OrderStatus,
  PlanTier,
  TenderDecision,
  UploadFileType,
  UploadStatus,
  UserRole
} from "./enums";

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  code?: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface UserDTO {
  id: string;
  orgId: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface OrganisationDTO {
  id: string;
  name: string;
  gstin?: string | null;
  gemRegistrationId?: string | null;
  primaryContactName?: string | null;
  primaryContactPhone?: string | null;
  plan: PlanTier;
  createdAt: string;
  updatedAt: string;
}

export interface VendorProfileDTO {
  orgId: string;
  businessType?: string | null;
  categories?: unknown;
  statesServed?: unknown;
  avgOrderValue?: number | null;
  capacityNotes?: string | null;
  keywords?: unknown;
}

export interface TenderDTO {
  id: string;
  source: string;
  externalId: string;
  title: string;
  description?: string | null;
  buyerOrgName?: string | null;
  buyerOrgCode?: string | null;
  department?: string | null;
  categoryCode?: string | null;
  categoryName?: string | null;
  estimatedValue?: number | null;
  emdAmount?: number | null;
  location?: string | null;
  bidStartDate?: string | null;
  bidEndDate?: string | null;
  publishDate?: string | null;
  status?: string | null;
  rawData?: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface TenderAIAnalysisDTO {
  tenderId: string;
  summary?: string | null;
  eligibilityNotes?: string | null;
  documentsRequired?: unknown;
  riskFlags?: unknown;
  parsedItems?: unknown;
  computedFields?: unknown;
  lastProcessedAt?: string | null;
}

export interface OrgTenderScoreDTO {
  orgId: string;
  tenderId: string;
  suitabilityScore: number;
  profitabilityScore?: number | null;
  fitReason?: string | null;
  isStarred: boolean;
  decision: TenderDecision;
  notes?: string | null;
  updatedAt: string;
}

export interface BuyerDTO {
  id: string;
  name: string;
  code?: string | null;
  department?: string | null;
  state?: string | null;
  totalTenders?: number | null;
  avgTenderValue?: number | null;
  medianTenderValue?: number | null;
  avgAwardTimeDays?: number | null;
  otherStats?: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerStatsDTO {
  buyerId: string;
  year: number;
  totalTenders: number;
  totalValue?: number | null;
  categoryBreakdown?: unknown;
  createdAt: string;
}

export interface OrgUploadDTO {
  id: string;
  orgId: string;
  userId: string;
  fileName: string;
  fileType: UploadFileType;
  storagePath: string;
  status: UploadStatus;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrgOrderDTO {
  id: string;
  orgId: string;
  tenderId?: string | null;
  buyerId?: string | null;
  orderRef: string;
  orderDate: string;
  orderAmount: number;
  itemDescription?: string | null;
  status: OrderStatus;
  expectedDeliveryDate?: string | null;
  actualDeliveryDate?: string | null;
  paymentReceivedDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationDTO {
  id: string;
  orgId: string;
  type: NotificationType;
  payload: unknown;
  channel: NotificationChannel;
  status: NotificationStatus;
  createdAt: string;
  sentAt?: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthRegisterInput {
  email: string;
  password: string;
  name: string;
  organisationName: string;
  role?: UserRole;
}

export interface AuthLoginInput {
  email: string;
  password: string;
}

export interface TenderFilters extends PaginationQuery {
  q?: string;
  categoryCode?: string;
  location?: string;
  buyerId?: string;
  minValue?: number;
  maxValue?: number;
  status?: string;
  closingBefore?: string;
}

export interface UploadRequest {
  fileType: UploadFileType;
  fileName?: string;
}

export interface AlertConfig {
  email?: string | null;
  whatsappWebhook?: string | null;
  preferences?: Record<string, boolean>;
}

