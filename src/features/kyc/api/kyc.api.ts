import { apiClient } from '../../../lib/api-client';
import type {
  InternationalIdentityDto,
  KycCountry,
  KycStatusResponse,
  NigeriaIdentityDto,
  UpdateKycProfileDto,
} from '../types/kyc.types';

/** Raw endpoint calls. Components should use the hooks in kyc.queries.ts instead. */
export const kycApi = {
  getCountries: () => apiClient.get<KycCountry[]>('/api/v1/kyc/countries').then((r) => r.data),

  getStatus: () => apiClient.get<KycStatusResponse>('/api/v1/kyc/status').then((r) => r.data),

  updateProfile: (dto: UpdateKycProfileDto) =>
    apiClient.put<KycStatusResponse>('/api/v1/kyc/profile', dto).then((r) => r.data),

  verifyNigeriaIdentity: (dto: NigeriaIdentityDto) =>
    apiClient.post<KycStatusResponse>('/api/v1/kyc/identity/nigeria', dto).then((r) => r.data),

  uploadInternationalIdentity: ({ documentType, front, back }: InternationalIdentityDto) => {
    const form = new FormData();
    form.append('documentType', documentType);
    form.append('front', front);
    if (back) form.append('back', back);
    // Axios sets the multipart Content-Type (with boundary) for FormData bodies.
    return apiClient
      .post<KycStatusResponse>('/api/v1/kyc/identity/international', form)
      .then((r) => r.data);
  },

  submitLiveness: (selfie: File | Blob) => {
    const file =
      selfie instanceof File
        ? selfie
        : new File([selfie], 'liveness-selfie.jpg', { type: selfie.type || 'image/jpeg' });
    const form = new FormData();
    form.append('selfie', file);
    return apiClient.post<KycStatusResponse>('/api/v1/kyc/liveness', form).then((r) => r.data);
  },
};
