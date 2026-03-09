import { apiCallUnwrap, type QueryParams } from './client';

// ─── Voucher status ───────────────────────────────────────────────────────────

export type VoucherStatus = 'pending_claim' | 'active' | 'redeemed' | 'expired' | 'cancelled';

// ─── Core entity ──────────────────────────────────────────────────────────────

export interface Voucher {
  id: string;
  code: string;
  collaborationId: string;
  issuedByBusinessId: string;
  redeemableAtBusinessId: string;
  discountPercent: number;
  status: VoucherStatus;
  issuanceType: 'qr_scan' | 'manual';
  maxRedemptions: number;
  redemptionCount: number;
  expiresAt: string | null;
  issuedAt: string;
  claimedAt: string | null;
  redeemedAt: string | null;
  metadata: Record<string, unknown> | null;
}

// ─── Response shapes ──────────────────────────────────────────────────────────

export interface VoucherListResponse {
  data: Voucher[];
  total: number;
  page: number;
  limit: number;
}

export interface IssueVoucherResponse {
  voucherId: string;
  claimToken: string;
  claimUrl: string;
  discountPercent: number;
  redeemableAtBusinessName: string;
  expiresAt: string | null;
}

export interface VoucherStats {
  collaborationId: string;
  totalIssued: number;
  totalClaimed: number;
  totalRedeemed: number;
  totalExpired: number;
  totalActive: number;
  conversionRate: number;
}

export interface ClaimPreviewResponse {
  discountPercent: number;
  redeemableAtBusinessName: string;
  redeemableAtBusinessCity: string;
  collaborationId: string;
  claimToken: string;
}

export interface ClaimVoucherResponse {
  code: string;
  discountPercent: number;
  redeemableAtBusinessName: string;
  redeemableAtBusinessCity: string;
  expiresAt: string | null;
}

export interface ValidateVoucherResponse {
  voucherId: string;
  code: string;
  discountPercent: number;
  status: VoucherStatus;
  issuedByBusinessName: string;
  expiresAt: string | null;
  redemptionCount: number;
  maxRedemptions: number;
}

export interface RedeemVoucherResponse {
  success: boolean;
  voucherId: string;
  code: string;
  discountPercent: number;
  redeemedAt: string;
}

// ─── Request payloads ─────────────────────────────────────────────────────────

export interface IssueVoucherPayload {
  collaborationId: string;
  issuanceType?: 'qr_scan' | 'manual';
}

export interface ClaimVoucherPayload {
  customerEmail?: string;
  customerPhone?: string;
}

export interface RedeemVoucherPayload {
  staffNote?: string;
}

export interface VoucherListParams {
  collaborationId?: string;
  status?: VoucherStatus;
  page?: number;
  limit?: number;
}

// ─── API module ───────────────────────────────────────────────────────────────

export const vouchersApi = {
  /** GET /vouchers/issued — JWT required */
  getIssued: (params?: VoucherListParams): Promise<VoucherListResponse> =>
    apiCallUnwrap<VoucherListResponse>('/vouchers/issued', {
      // CR-V13: VoucherListParams values are all string|number|undefined — compatible with QueryParams at runtime.
      // `satisfies` requires an index signature which would weaken VoucherListParams typing; `as` is intentional here.
      query: params as QueryParams,
    }),

  /** GET /vouchers/redeemable — JWT required */
  getRedeemable: (params?: VoucherListParams): Promise<VoucherListResponse> =>
    apiCallUnwrap<VoucherListResponse>('/vouchers/redeemable', {
      // CR-V13: VoucherListParams values are all string|number|undefined — compatible with QueryParams at runtime.
      // `satisfies` requires an index signature which would weaken VoucherListParams typing; `as` is intentional here.
      query: params as QueryParams,
    }),

  /** GET /vouchers/stats/:collaborationId — JWT required */
  getStats: (collaborationId: string): Promise<VoucherStats> =>
    apiCallUnwrap<VoucherStats>(`/vouchers/stats/${encodeURIComponent(collaborationId)}`),

  /** GET /vouchers/claim/:claimToken — PUBLIC, no auth */
  getClaimPreview: (claimToken: string): Promise<ClaimPreviewResponse> =>
    apiCallUnwrap<ClaimPreviewResponse>(`/vouchers/claim/${encodeURIComponent(claimToken)}`, { skipAuth: true }),

  /** POST /vouchers/claim/:claimToken — PUBLIC, no auth */
  claimVoucher: (claimToken: string, payload: ClaimVoucherPayload): Promise<ClaimVoucherResponse> =>
    apiCallUnwrap<ClaimVoucherResponse>(`/vouchers/claim/${encodeURIComponent(claimToken)}`, {
      method: 'POST',
      body: payload,
      skipAuth: true,
    }),

  /** GET /vouchers/validate/:code — JWT required */
  validateVoucher: (code: string): Promise<ValidateVoucherResponse> =>
    apiCallUnwrap<ValidateVoucherResponse>(`/vouchers/validate/${encodeURIComponent(code)}`),

  /** POST /vouchers/issue — JWT required */
  issueVoucher: (payload: IssueVoucherPayload): Promise<IssueVoucherResponse> =>
    apiCallUnwrap<IssueVoucherResponse>('/vouchers/issue', {
      method: 'POST',
      body: payload,
    }),

  /** POST /vouchers/:code/redeem — JWT required */
  redeemVoucher: (code: string, payload?: RedeemVoucherPayload): Promise<RedeemVoucherResponse> =>
    apiCallUnwrap<RedeemVoucherResponse>(`/vouchers/${encodeURIComponent(code)}/redeem`, {
      method: 'POST',
      body: payload ?? {},
    }),
};
