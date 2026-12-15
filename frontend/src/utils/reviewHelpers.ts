import type { ReviewStatus } from '../types/reviewTypes';

export type RiskLevel = 'high' | 'medium' | 'low';

// Reviews with a risk score above 60 are highlighted in red
export const highRiskThreshold = 60;
export const mediumRiskThreshold = 30;

export const getRiskLevel = (riskScore: number): RiskLevel => {
  if (riskScore > highRiskThreshold) return 'high';
  if (riskScore > mediumRiskThreshold) return 'medium';
  return 'low';
};

export const isHighRisk = (riskScore: number): boolean => getRiskLevel(riskScore) === 'high';

export const riskLevelColor: Record<RiskLevel, 'error' | 'warning' | 'success'> = {
  high: 'error',
  medium: 'warning',
  low: 'success',
};

export const statusColor: Record<ReviewStatus, 'warning' | 'success' | 'error'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
};

export const truncateText = (text: string, maxLength = 80): string =>
  text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text;

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatDate = (isoDate: string): string => dateFormatter.format(new Date(isoDate));

export const capitalize = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);
