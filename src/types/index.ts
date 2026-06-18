// ─── Auth ───────────────────────────────────────────────────────────────────

export type Role = 'admin' | 'buyer_agent' | 'buyer' | 'seller_agent' | 'seller';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ─── Property ────────────────────────────────────────────────────────────────

export interface PropertyDetail {
  id: string;
  address: string;
  listingPrice: number;
  sellerName: string;
  sellerEmail: string;
  sellerAgentName: string;
  sellerAgentEmail: string;
  propertyDetails: string;
  disclosureDocuments: string[];
  narDocuments: string[];
  createdAt: string;
}

// ─── Transaction ─────────────────────────────────────────────────────────────

export type TransactionStatus =
  | 'draft'
  | 'buyer_agent_signing'
  | 'buyer_signing'
  | 'seller_agent_signing'
  | 'awaiting_seller_email'
  | 'seller_signing'
  | 'completed'
  | 'cancelled';

export interface TransactionParticipant {
  id: string;
  transactionId: string;
  userId: string;
  role: Role;
  signingOrder: number;
  signedAt?: string;
  user: User;
}

export interface Transaction {
  id: string;
  propertyAddress: string;
  buyerName: string;
  buyerEmail: string;
  status: TransactionStatus;
  currentSigningStep: number;
  sellerEmail?: string;
  propertyDetail?: PropertyDetail;
  participants: TransactionParticipant[];
  documents: Document[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface CreateTransactionDto {
  propertyAddress: string;
  buyerName: string;
  buyerEmail: string;
  sellerAgentEmail?: string;
}

// ─── Document ────────────────────────────────────────────────────────────────

export type DocumentType = 'standard' | 'transaction_specific';
export type DocumentStatus = 'pending' | 'tags_placed' | 'signing' | 'signed';

export interface DocumentTag {
  id: string;
  documentId: string;
  type: TagType;
  assignedRole: Role;
  pageNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  required: boolean;
  createdAt: string;
}

export type TagType = 'signature' | 'initials' | 'date' | 'text' | 'checkbox';

export interface Document {
  id: string;
  transactionId: string;
  name: string;
  type: DocumentType;
  status: DocumentStatus;
  filePath: string;
  fileUrl?: string;
  pageCount?: number;
  signingOrder: number;
  tags: DocumentTag[];
  signatures: DocumentSignature[];
  docusealTemplateId?: string;
  createdAt: string;
}

export interface DocumentSignature {
  id: string;
  documentId: string;
  userId: string;
  role: Role;
  signedAt: string;
  signatureData?: string;
  user: User;
}

// ─── Workflow ────────────────────────────────────────────────────────────────

export type WorkflowStatus =
  | 'draft'
  | 'submitted'
  | 'role_3_email_needed'
  | 'role_3_sent'
  | 'completed'
  | 'failed';

export interface Workflow {
  id: string;
  documentId: string;
  createdBy: string;
  status: WorkflowStatus;
  role2Email: string;
  role3Email?: string;
  docusealSubmissionId?: string;
  docusealRole2SubmitterId?: string;
  docusealRole3SubmitterId?: string;
  role2SignedAt?: string;
  role3SignedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Template ────────────────────────────────────────────────────────────────

export interface Template {
  id: string;
  name: string;
  description?: string;
  filePath: string;
  docusealTemplateId?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Audit ───────────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  transactionId: string;
  userId: string;
  action: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
  user: User;
}

// ─── API Generic ─────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

// ─── PDF Designer ────────────────────────────────────────────────────────────

export interface PlacedTag {
  id: string;
  type: TagType;
  assignedRole: Role;
  pageNumber: number;
  x: number;       // percent of page width
  y: number;       // percent of page height
  width: number;   // percent of page width
  height: number;  // percent of page height
  label?: string;
  required: boolean;
}

export interface PageDimensions {
  width: number;
  height: number;
}
