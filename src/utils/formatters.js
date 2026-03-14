import { format, formatDistanceToNow, parseISO } from 'date-fns';

// ─── Date Formatters ──────────────────────────────────────────────────────────
export const formatDate = (date) => {
  if (!date) return 'N/A';
  return format(parseISO(date), 'dd MMM yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return format(parseISO(date), 'dd MMM yyyy, hh:mm a');
};

export const formatTimeAgo = (date) => {
  if (!date) return 'N/A';
  return formatDistanceToNow(parseISO(date), { addSuffix: true });
};

// ─── String Formatters ────────────────────────────────────────────────────────
export const capitalizeFirst = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const formatRole = (role) => {
  if (!role) return '';
  return role
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const formatStatus = (status) => {
  if (!status) return '';
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// ─── Number Formatters ────────────────────────────────────────────────────────
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return num.toLocaleString('en-IN');
};

export const formatCurrency = (amount) => {
  if (!amount) return '₹0';
  return `₹${amount.toLocaleString('en-IN')}`;
};