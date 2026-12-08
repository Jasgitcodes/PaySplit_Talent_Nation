export type KycCountryCode = 'NG' | 'GH' | 'KE' | 'ZA' | 'GB' | 'US';
export type NigeriaIdMethod = 'bvn' | 'nin';
export type InternationalDocumentType = 'passport' | 'drivers_license';
export type KycStep = 'profile' | 'identity' | 'liveness' | 'completed';

/** GET /kyc/countries (verified against the live API). */
export interface KycCountry {
  code: KycCountryCode | string;
  name: string;
  dialCode: string;
  currency: string;
  region: 'nigeria' | 'international';
  methods: Array<NigeriaIdMethod | InternationalDocumentType>;
}

/**
 * GET /kyc/status and the response of every KYC step.
 * The spec does not document this body; `currentStep` is the documented resume point.
 */
export interface KycStatusResponse {
  currentStep?: KycStep | string;
  status?: string;
  overallStatus?: string;
  profileCompleted?: boolean;
  identityCompleted?: boolean;
  livenessCompleted?: boolean;
  countryCode?: string;
  phoneNumber?: string;
  method?: string;
  [key: string]: unknown;
}

export interface UpdateKycProfileDto {
  countryCode: string;
  phoneNumber: string;
}

export interface NigeriaIdentityDto {
  method: NigeriaIdMethod;
  idNumber: string;
}

export interface InternationalIdentityDto {
  documentType: InternationalDocumentType;
  front: File;
  back?: File;
}
