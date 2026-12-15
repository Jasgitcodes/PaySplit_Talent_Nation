import { asRecord, pickNumber, pickRecord, pickString, pickValue } from '../../../lib/pick';
import { toList } from '../../../lib/list';
import type {
  AdminKycChecklistItem,
  AdminOverview,
  AdminProfile,
  AdminSalaryPaymentDetail,
  AdminSalaryPaymentRow,
  AdminUserBeneficiaryRow,
  AdminUserDetail,
  AdminUserRow,
  AdminUserSplitRuleRow,
  AdminUserTransactionRow,
  AdminUserVerification,
  AdminUserWalletActivityRow,
  AdminUserWalletCard,
} from '../types/admin.types';

function unwrap(payload: unknown) {
  const root = asRecord(payload);
  return pickRecord(root, 'data') ?? root;
}

function pickBoolean(source: unknown, ...keys: string[]): boolean | undefined {
  const val = pickValue(source, ...keys);
  if (typeof val === 'boolean') return val;
  if (val === 'true') return true;
  if (val === 'false') return false;
  return undefined;
}

function formatCountry(codeOrName?: string): string {
  if (!codeOrName) return '—';
  if (codeOrName.toUpperCase() === 'NG') return 'Nigeria';
  if (codeOrName.toUpperCase() === 'GH') return 'Ghana';
  if (codeOrName.toUpperCase() === 'KE') return 'Kenya';
  if (codeOrName.toUpperCase() === 'GB') return 'United Kingdom';
  if (codeOrName.toUpperCase() === 'US') return 'United States';
  return codeOrName;
}

function formatKycLabel(isVerified: boolean, rawStatus: string): string {
  if (isVerified) return 'Verified';
  if (rawStatus === 'not_started') return 'Not started';
  if (rawStatus === 'action_required' || rawStatus === 'in_progress' || rawStatus === 'pending') {
    return 'Action required';
  }
  if (rawStatus === 'rejected' || rawStatus === 'failed') return 'Rejected';
  return 'Unverified';
}

export function toAdminOverview(payload: unknown): AdminOverview {
  const r = unwrap(payload);
  const users = pickRecord(r, 'users');
  const salary = pickRecord(r, 'totalSalaryPaid', 'salary', 'salaryPayments');

  const totalUsers = pickNumber(r, 'totalUsers') ?? pickNumber(users, 'total') ?? 0;
  const verifiedUsers = pickNumber(r, 'verifiedUsers') ?? pickNumber(users, 'verified') ?? 0;
  const unverifiedUsers =
    pickNumber(r, 'unverifiedUsers', 'pendingVerification') ??
    pickNumber(users, 'unverified', 'pending') ??
    Math.max(0, totalUsers - verifiedUsers);
  const verificationRate =
    pickNumber(r, 'verificationRate') ??
    pickNumber(users, 'verificationRate') ??
    (totalUsers > 0 ? Math.round((verifiedUsers / totalUsers) * 100) : 0);

  return {
    totalUsers,
    verifiedUsers,
    unverifiedUsers,
    verificationRate,
    totalSalaryPaidKobo:
      pickNumber(salary, 'amount', 'totalPaid', 'totalAmount') ??
      pickNumber(r, 'totalSalaryPaid', 'totalSalaryPaidKobo', 'salaryPaid') ??
      0,
    paidEmployeesCount:
      pickNumber(salary, 'employeeCount', 'employeesCount', 'recipientsCount') ??
      pickNumber(r, 'paidEmployeesCount', 'employeesPaid', 'disbursedEmployeesCount') ??
      0,
  };
}

export function toAdminProfile(payload: unknown): AdminProfile {
  const r = unwrap(payload);
  const user = pickRecord(r, 'admin', 'user', 'profile') ?? r;
  const firstName = pickString(user, 'firstName') ?? '';
  const lastName = pickString(user, 'lastName') ?? '';
  const fullName = pickString(user, 'fullName', 'name') ?? (`${firstName} ${lastName}`.trim() || 'Admin');

  return {
    id: pickString(user, 'id', '_id', 'accountId') ?? '',
    firstName,
    lastName,
    fullName,
    email: pickString(user, 'email', 'accountId') ?? '',
    phoneNumber: pickString(user, 'phoneNumber', 'phone') ?? '',
    role: pickString(user, 'roleLabel', 'role') ?? 'Super Admin',
    profileImageUrl: pickString(user, 'profileImageUrl', 'avatarUrl'),
    createdAt: pickString(user, 'createdAt', 'memberSince'),
    passwordUpdatedAt: pickString(user, 'passwordUpdatedAt', 'lastPasswordChangeAt'),
  };
}

function isSameMonth(value?: string): boolean {
  if (!value) return false;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return d.getUTCFullYear() === now.getUTCFullYear() && d.getUTCMonth() === now.getUTCMonth();
}

export function toAdminUserRow(payload: unknown): AdminUserRow {
  const r = asRecord(payload);
  const kyc = pickRecord(r, 'kyc', 'verification');
  const salaryAccount = pickRecord(r, 'salaryAccount', 'account');
  const salary = pickRecord(r, 'salary');
  const payIn = pickRecord(r, 'payIn');

  const firstName = pickString(r, 'firstName') ?? '';
  const lastName = pickString(r, 'lastName') ?? '';
  const fullName = pickString(r, 'fullName', 'name') ?? (`${firstName} ${lastName}`.trim() || 'Unknown User');
  const kycStatusRaw = (pickString(r, 'kycStatus', 'verificationStatus') ?? pickString(kyc, 'status') ?? '').toLowerCase();
  const isVerified =
    pickBoolean(r, 'isVerified', 'verified', 'kycVerified') ??
    pickBoolean(kyc, 'verified', 'isVerified') ??
    (kycStatusRaw === 'verified' || kycStatusRaw === 'approved');
  const isActive = pickBoolean(r, 'isActive');

  return {
    id: pickString(r, 'id', '_id', 'userId') ?? '',
    firstName,
    lastName,
    fullName,
    email: pickString(r, 'email') ?? '',
    profileImageUrl: pickString(r, 'profileImageUrl', 'avatarUrl'),
    country: formatCountry(pickString(r, 'country', 'countryName', 'countryCode')),
    joinedAt: pickString(r, 'joinedAt', 'createdAt'),
    isVerified,
    verificationLabel: formatKycLabel(isVerified, kycStatusRaw),
    verificationMethod: pickString(r, 'verificationMethod', 'kycMethod') ?? pickString(kyc, 'summary', 'methodLabel', 'method'),
    accountStatus:
      pickString(r, 'status', 'accountStatus') ?? (isActive === false ? 'Inactive' : 'Active'),
    salaryAccountBank: pickString(r, 'salaryAccountBank', 'bankName') ?? pickString(salaryAccount, 'bankName'),
    salaryAccountNumber:
      pickString(r, 'salaryAccountNumber', 'maskedAccountNumber') ??
      pickString(salaryAccount, 'maskedAccountNumber', 'accountNumber'),
    totalPaidKobo: pickNumber(r, 'totalSalaryPaid', 'totalAmountPaid', 'totalPaid') ?? 0,
    payDay: pickNumber(salary, 'paydayDay', 'payDay') ?? pickNumber(r, 'payDay', 'payday', 'expectedSalaryDay'),
    salaryAmountKobo:
      pickNumber(salary, 'monthlyAmount', 'amount') ?? pickNumber(r, 'salaryAmount', 'monthlySalary', 'salary'),
    payInEligible:
      pickBoolean(r, 'payInEligible') ?? pickBoolean(payIn, 'eligible', 'allowed') ?? false,
    payInReason: pickString(payIn, 'message', 'reason'),
    paidThisCycle:
      pickBoolean(r, 'paidThisCycle', 'isPaid') ?? isSameMonth(pickString(r, 'lastPaidAt')),
  };
}

export function toAdminUserDetail(payload: unknown): AdminUserDetail {
  const r = unwrap(payload);
  const user = pickRecord(r, 'user') ?? r;
  const kyc = pickRecord(user, 'kyc');
  const salary = pickRecord(user, 'salary');
  const stats = pickRecord(r, 'stats', 'summary') ?? r;
  const walletsStats = pickRecord(stats, 'wallets');
  const benStats = pickRecord(stats, 'beneficiaries');

  const firstName = pickString(user, 'firstName') ?? '';
  const lastName = pickString(user, 'lastName') ?? '';
  const fullName = pickString(user, 'fullName', 'name') ?? (`${firstName} ${lastName}`.trim() || 'User');
  const kycStatusRaw = (pickString(user, 'kycStatus', 'verificationStatus') ?? pickString(kyc, 'status') ?? '').toLowerCase();
  const isVerified =
    pickBoolean(user, 'isVerified', 'verified', 'kycVerified') ??
    pickBoolean(kyc, 'verified', 'isVerified') ??
    (kycStatusRaw === 'verified' || kycStatusRaw === 'approved');

  const expectedDateStr = pickString(stats, 'expectedSalaryDate');
  const expectedDayFromDate = expectedDateStr ? Number(expectedDateStr.split('-')[2]) : undefined;

  return {
    id: pickString(user, 'id', '_id') ?? '',
    firstName,
    lastName,
    fullName,
    email: pickString(user, 'email') ?? '',
    profileImageUrl: pickString(user, 'profileImageUrl', 'avatarUrl'),
    country: formatCountry(pickString(user, 'country', 'countryName', 'countryCode')),
    joinedAt: pickString(user, 'joinedAt', 'createdAt'),
    isVerified,
    verificationLabel: isVerified ? 'Verified' : 'Unverified',
    activeWalletsCount:
      pickNumber(walletsStats, 'count') ??
      pickNumber(stats, 'activeWalletsCount', 'activeWallets', 'walletsCount') ??
      0,
    cumulativeWalletBalanceKobo:
      pickNumber(walletsStats, 'totalBalance', 'balance') ??
      pickNumber(stats, 'cumulativeWalletBalance', 'totalWalletBalance', 'walletsBalance') ??
      0,
    savedBeneficiariesCount:
      pickNumber(benStats, 'count') ??
      pickNumber(stats, 'savedBeneficiariesCount', 'beneficiariesCount', 'savedBeneficiaries') ??
      0,
    beneficiaryCategoriesCount:
      pickNumber(benStats, 'categoryCount', 'categoriesCount') ??
      pickNumber(stats, 'beneficiaryCategoriesCount', 'categoriesCount') ??
      0,
    activeSplitRulesCount:
      pickNumber(stats, 'activeSplitRules', 'activeSplitRulesCount', 'splitRulesCount') ?? 0,
    expectedSalaryDay:
      pickNumber(salary, 'paydayDay', 'payDay') ??
      pickNumber(stats, 'expectedSalaryDay', 'payDay', 'payday') ??
      (expectedDayFromDate && Number.isFinite(expectedDayFromDate) ? expectedDayFromDate : undefined),
  };
}

export function toAdminSalaryPaymentRow(payload: unknown): AdminSalaryPaymentRow {
  const r = asRecord(payload);
  const employee = pickRecord(r, 'employee', 'user');

  return {
    reference: pickString(r, 'reference', 'payId', 'id') ?? '',
    userId: pickString(r, 'userId') ?? pickString(employee, 'id'),
    employeeName:
      pickString(r, 'employeeName', 'userName') ??
      pickString(employee, 'fullName', 'name') ??
      'Employee',
    employeeEmail: pickString(r, 'employeeEmail', 'userEmail') ?? pickString(employee, 'email') ?? '',
    status: pickString(r, 'status') ?? 'completed',
    amountKobo: pickNumber(r, 'amount', 'amountKobo') ?? 0,
    createdAt: pickString(r, 'createdAt', 'paidAt', 'date'),
    senderName: pickString(r, 'senderName', 'source', 'employerName'),
    narration: pickString(r, 'narration', 'description'),
    providerReference: pickString(r, 'providerReference', 'externalReference'),
  };
}

export function toAdminSalaryPaymentDetail(payload: unknown): AdminSalaryPaymentDetail {
  const r = unwrap(payload);
  const base = toAdminSalaryPaymentRow(r);
  const salaryAccount = pickRecord(r, 'salaryAccount', 'account');

  return {
    ...base,
    accountNumber: pickString(r, 'accountNumber') ?? pickString(salaryAccount, 'accountNumber'),
    bankName: pickString(r, 'bankName') ?? pickString(salaryAccount, 'bankName'),
    completedAt: pickString(r, 'completedAt', 'settledAt'),
    receipt: pickRecord(r, 'receipt'),
  };
}

export function toAdminUserTransactionRow(payload: unknown): AdminUserTransactionRow {
  const r = asRecord(payload);
  const categoryObj = pickRecord(r, 'category');
  const destObj = pickRecord(r, 'destination');
  const dirRaw = (pickString(r, 'direction') ?? '').toLowerCase();
  const typeRaw = (pickString(r, 'type') ?? '').toLowerCase();
  const direction: 'in' | 'out' =
    dirRaw === 'in' || dirRaw === 'credit' || typeRaw === 'salary' ? 'in' : 'out';

  return {
    reference: pickString(r, 'reference', 'id') ?? '',
    destination:
      pickString(r, 'title', 'destinationName', 'narration', 'senderName') ??
      pickString(destObj, 'name') ??
      pickString(r, 'destination') ??
      'Transaction',
    category: pickString(r, 'categoryName') ?? pickString(categoryObj, 'name') ?? pickString(r, 'category') ?? 'General',
    date: pickString(r, 'date', 'createdAt'),
    status: pickString(r, 'status') ?? 'success',
    amountKobo: Math.abs(pickNumber(r, 'amount', 'amountKobo') ?? 0),
    direction,
    type: pickString(r, 'type'),
    narration: pickString(r, 'narration'),
    providerReference: pickString(r, 'providerReference'),
  };
}

export function toAdminUserSplitRuleRow(payload: unknown): AdminUserSplitRuleRow {
  const r = asRecord(payload);
  const dest = pickRecord(r, 'destination');
  const methodTypeRaw = (pickString(r, 'method', 'allocationType', 'type') ?? 'percentage').toLowerCase();
  const isFixed = methodTypeRaw === 'fixed' || methodTypeRaw === 'amount';
  const rawVal = pickNumber(r, 'value', 'amount', 'percentage') ?? 0;

  return {
    id: pickString(r, 'id', '_id') ?? '',
    name: pickString(r, 'name', 'ruleName') ?? 'Split Rule',
    destination:
      pickString(r, 'destinationName') ?? pickString(dest, 'label', 'name') ?? 'Destination',
    destinationType: pickString(r, 'destinationType') ?? pickString(dest, 'type'),
    methodType: isFixed ? 'fixed' : 'percentage',
    methodDisplay: pickString(r, 'displayValue') ?? (isFixed ? `${rawVal}` : `${rawVal}%`),
    createdAt: pickString(r, 'createdAt', 'dateCreated'),
    allocatedThisMonthKobo: pickNumber(r, 'allocatedThisMonth', 'allocatedThisMonthKobo', 'monthlyAllocated') ?? 0,
    status: (pickString(r, 'status') ?? 'active').toLowerCase() === 'paused' ? 'paused' : 'active',
  };
}

export function toAdminUserWalletCard(payload: unknown, index: number): AdminUserWalletCard {
  const r = asRecord(payload);
  const categoryObj = pickRecord(r, 'category');
  const balanceKobo = pickNumber(r, 'balance', 'currentBalance', 'balanceKobo') ?? 0;
  const targetKobo = pickNumber(r, 'targetAmount', 'target', 'goalAmount') ?? 0;
  const computedPct = targetKobo > 0 ? Math.min(100, Math.round((balanceKobo / targetKobo) * 100)) : 0;

  return {
    id: pickString(r, 'id', '_id') ?? `wallet-${index}`,
    name: pickString(r, 'name', 'title') ?? 'Wallet',
    category: pickString(r, 'categoryName') ?? pickString(categoryObj, 'name') ?? pickString(r, 'category') ?? 'Savings',
    balanceKobo,
    targetKobo,
    progressPercent: pickNumber(r, 'progressPercent', 'progress') ?? computedPct,
    createdAt: pickString(r, 'createdAt'),
    accentHex: pickString(r, 'accentHex', 'color'),
    colorIndex: index % 3,
  };
}

export function toAdminUserWalletActivityRow(payload: unknown): AdminUserWalletActivityRow {
  const r = asRecord(payload);
  const categoryObj = pickRecord(r, 'category');
  const destObj = pickRecord(r, 'destination');
  const dirRaw = (pickString(r, 'direction') ?? '').toLowerCase();

  return {
    reference: pickString(r, 'reference', 'id') ?? '',
    destination:
      pickString(r, 'title', 'walletName') ??
      pickString(destObj, 'name') ??
      pickString(r, 'destination') ??
      'Wallet',
    category: pickString(r, 'categoryName') ?? pickString(categoryObj, 'name') ?? pickString(r, 'category') ?? 'Savings',
    date: pickString(r, 'date', 'createdAt'),
    status: pickString(r, 'status') ?? 'success',
    amountKobo: Math.abs(pickNumber(r, 'amount', 'amountKobo') ?? 0),
    direction: dirRaw === 'in' || dirRaw === 'credit' ? 'in' : 'out',
  };
}

export function toAdminUserBeneficiaryRow(payload: unknown): AdminUserBeneficiaryRow {
  const r = asRecord(payload);
  const categoryObj = pickRecord(r, 'category');

  return {
    id: pickString(r, 'id', '_id') ?? '',
    name: pickString(r, 'name', 'accountName', 'recipientName') ?? 'Beneficiary',
    bankName: pickString(r, 'bankName', 'bank') ?? '—',
    accountNumber: pickString(r, 'maskedAccountNumber', 'accountNumber') ?? '—',
    category: pickString(r, 'categoryName') ?? pickString(categoryObj, 'name') ?? pickString(r, 'category') ?? 'General',
    nextSplit: pickString(r, 'nextSplit', 'nextSplitDate'),
    status: (pickString(r, 'status') ?? 'active').toLowerCase() === 'paused' ? 'paused' : 'active',
  };
}

export function toAdminUserVerification(payload: unknown): AdminUserVerification {
  const r = unwrap(payload);
  const account = pickRecord(r, 'accountDetails', 'salaryAccount') ?? r;
  const details = pickRecord(r, 'otherDetails', 'profile') ?? r;
  const govId = pickRecord(details, 'governmentId');
  const kyc = pickRecord(r, 'kyc') ?? r;
  const checklistRaw = toList<unknown>(kyc, 'checklist', 'kycChecklist', 'items');

  const checklist: AdminKycChecklistItem[] = checklistRaw.map((item, idx) => {
    const c = asRecord(item);
    return {
      id: pickString(c, 'id', 'step', 'key') ?? `kyc-${idx}`,
      title: pickString(c, 'label', 'title', 'name') ?? 'Verification Check',
      status: pickString(c, 'status') ?? 'Pending',
      submittedAt: pickString(c, 'submittedAt', 'createdAt'),
      verifiedBy: pickString(c, 'reviewedBy', 'verifiedBy', 'provider'),
    };
  });

  return {
    accountNumber: pickString(account, 'accountNumber', 'maskedAccountNumber') ?? '—',
    accountName: pickString(account, 'accountName') ?? '—',
    bankName: pickString(account, 'bankName') ?? 'Providus Bank / PaySplit',
    salaryAmountKobo: pickNumber(details, 'salaryAmount', 'monthlySalary', 'salary') ?? 0,
    phoneNumber: pickString(details, 'phoneNumber', 'phone') ?? '—',
    maskedIdentity:
      pickString(govId, 'maskedNumber', 'number') ??
      pickString(details, 'maskedIdentity', 'maskedId', 'governmentId', 'bvn', 'nin') ??
      '—',
    identityType: pickString(govId, 'type') ?? pickString(details, 'identityType', 'idType'),
    checklist,
  };
}
