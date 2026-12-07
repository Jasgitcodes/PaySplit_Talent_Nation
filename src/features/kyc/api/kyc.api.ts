import { apiClient } from '../../../lib/api-client';
import type {
  KycCountry,
  KycStatusResponse,
  NigeriaIdentityDto,
  UpdateKycProfileDto,
} from '../types/kyc.types';

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const kycApi = {
  async getCountries(): Promise<KycCountry[]> {
    const res = await apiClient.get('/api/v1/kyc/countries');
    const data = unwrap<KycCountry[] | { countries: KycCountry[] }>(res.data);
    if (Array.isArray(data)) return data;
    return data.countries ?? [];
  },

  async getStatus(): Promise<KycStatusResponse> {
    const res = await apiClient.get('/api/v1/kyc/status');
    return unwrap<KycStatusResponse>(res.data);
  },

  async updateProfile(dto: UpdateKycProfileDto): Promise<KycStatusResponse> {
    const res = await apiClient.put('/api/v1/kyc/profile', dto);
    return unwrap<KycStatusResponse>(res.data);
  },

  async verifyNigeriaIdentity(dto: NigeriaIdentityDto): Promise<KycStatusResponse> {
    const res = await apiClient.post('/api/v1/kyc/identity/nigeria', dto);
    return unwrap<KycStatusResponse>(res.data);
  },

  async uploadInternationalIdentity(params: {
    documentType: 'passport' | 'drivers_license';
    front: File;
    back?: File;
  }): Promise<KycStatusResponse> {
    const formData = new FormData();
    formData.append('documentType', params.documentType);
    formData.append('front', params.front);
    if (params.back) {
      formData.append('back', params.back);
    }

    const res = await apiClient.post('/api/v1/kyc/identity/international', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<KycStatusResponse>(res.data);
  },

  async submitLiveness(selfie: File | Blob): Promise<KycStatusResponse> {
    const formData = new FormData();
    const file =
      selfie instanceof File
        ? selfie
        : new File([selfie], 'liveness-selfie.jpg', { type: selfie.type || 'image/jpeg' });
    formData.append('selfie', file);

    const res = await apiClient.post('/api/v1/kyc/liveness', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<KycStatusResponse>(res.data);
  },
};
