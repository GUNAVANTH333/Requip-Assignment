import type { UserInput } from './types';

// Client-side validation mirroring the backend rules. This is for UX only —
// the backend remains the source of truth and re-validates everything.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

// Normalize like the backend (+91 / 91 / leading 0 / separators), then check 6-9 start.
function isValidMobile(value: string): boolean {
  let s = value.replace(/[\s\-()]/g, '');
  if (s.startsWith('+91')) s = s.slice(3);
  else if (s.startsWith('91') && s.length === 12) s = s.slice(2);
  if (s.startsWith('0') && s.length === 11) s = s.slice(1);
  return /^[6-9]\d{9}$/.test(s);
}

export type FormErrors = Partial<Record<keyof UserInput, string>>;

// In edit mode aadhaar/pan may be left blank (they're never returned, so we
// only validate/send them when the user actually types a value).
export function validateUser(values: UserInput, opts: { isEdit: boolean }): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) errors.name = 'Name is required';
  if (!EMAIL.test(values.email)) errors.email = 'Enter a valid email address';
  if (!isValidMobile(values.primaryMobile))
    errors.primaryMobile = 'Enter a valid 10-digit Indian mobile (starts 6-9)';
  if (values.secondaryMobile && !isValidMobile(values.secondaryMobile))
    errors.secondaryMobile = 'Enter a valid 10-digit Indian mobile (starts 6-9)';

  const aadhaarRequired = !opts.isEdit || values.aadhaar.length > 0;
  if (aadhaarRequired && !/^\d{12}$/.test(values.aadhaar))
    errors.aadhaar = 'Aadhaar must be exactly 12 digits';

  const panRequired = !opts.isEdit || values.pan.length > 0;
  if (panRequired && !PAN.test(values.pan)) errors.pan = 'PAN must match ABCDE1234F';

  if (!values.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
  else if (new Date(values.dateOfBirth).getTime() >= Date.now())
    errors.dateOfBirth = 'Date of birth must be in the past';

  if (!values.placeOfBirth.trim()) errors.placeOfBirth = 'Place of birth is required';
  if (!values.currentAddress.trim()) errors.currentAddress = 'Current address is required';
  if (!values.permanentAddress.trim()) errors.permanentAddress = 'Permanent address is required';

  return errors;
}
