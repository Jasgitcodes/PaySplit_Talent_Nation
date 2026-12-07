export interface KycCountry {
  code: 'NG' | 'GH' | 'KE' | 'ZA' | 'GB' | 'US' | string;
  name: string;
  dialCode: string;
  currency?: string;
  allowedMethods?: string[];
}

export interface KycStatusResponse {
  status?: string;
  overallStatus?: string;
  currentStep?: 'profile' | 'identity' | 'liveness' | 'completed' | string;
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
  method: 'bvn' | 'nin';
  idNumber: string;
}
