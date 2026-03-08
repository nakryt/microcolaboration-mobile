import { apiCallUnwrap, type QueryParams } from './client';

export type VoucherStatus = 'active' | 'redeemed' | 'expired' | 'cancelled';

export interface Voucher {
  id: string;
  code: string;
  collaborationId: string;
  issuedByBusinessId: string;
  issuedToBusinessId: string | null;
  status: VoucherStatus;
  discountPercent: number | null;
  discountCents: number | null;
  description: string | null;
  expiresAt: string | null;
  redeemedAt: string | null;
  createdAt: string;
}

export interface CreateVoucherPayload {
  collaborationId: string;
  discountPercent?: number;
  discountCents?: number;
  description?: string;
  expiresAt?: string;
}

export interface VoucherStats {
  collaborationId: string;
  totalIssued: number;
  totalRedeemed: number;
  totalExpired: number;
  totalCancelled: number;
  redemptionRate: number;
}

export const vouchersApi = {
  list: (params?: { status?: VoucherStatus; collaborationId?: string }): Promise<Voucher[]> =>
    apiCallUnwrap<Voucher[]>('/vouchers', {
      query: params as QueryParams,
    }),

  getById: (id: string): Promise<Voucher> =>
    apiCallUnwrap<Voucher>(`/vouchers/${id}`),

  create: (payload: CreateVoucherPayload): Promise<Voucher> =>
    apiCallUnwrap<Voucher>('/vouchers', { method: 'POST', body: payload }),

  redeem: (code: string): Promise<Voucher> =>
    apiCallUnwrap<Voucher>('/vouchers/redeem', { method: 'POST', body: { code } }),

  getStats: (collaborationId: string): Promise<VoucherStats> =>
    apiCallUnwrap<VoucherStats>(`/vouchers/stats/${collaborationId}`),
};
