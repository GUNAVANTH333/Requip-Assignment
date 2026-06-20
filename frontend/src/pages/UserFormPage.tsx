import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usersApi } from '../api/users';
import { ApiError } from '../api/client';
import { validateUser, type FormErrors } from '../validation';
import type { UserInput } from '../types';

const EMPTY: UserInput = {
  name: '',
  email: '',
  primaryMobile: '',
  secondaryMobile: '',
  aadhaar: '',
  pan: '',
  dateOfBirth: '',
  placeOfBirth: '',
  currentAddress: '',
  permanentAddress: '',
};

// Field definitions drive the form so create/edit share one layout.
const FIELDS: { key: keyof UserInput; label: string; type?: string; textarea?: boolean }[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'primaryMobile', label: 'Primary mobile' },
  { key: 'secondaryMobile', label: 'Secondary mobile (optional)' },
  { key: 'aadhaar', label: 'Aadhaar (12 digits)' },
  { key: 'pan', label: 'PAN (ABCDE1234F)' },
  { key: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { key: 'placeOfBirth', label: 'Place of birth' },
  { key: 'currentAddress', label: 'Current address', textarea: true },
  { key: 'permanentAddress', label: 'Permanent address', textarea: true },
];

export default function UserFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState<UserInput>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // In edit mode, prefill from the API. Aadhaar/PAN are never returned, so they
  // stay blank and are only sent if the user re-enters them.
  useEffect(() => {
    if (!isEdit || !id) return;
    let active = true;
    (async () => {
      try {
        const user = await usersApi.get(id);
        if (!active) return;
        setValues({
          name: user.name,
          email: user.email,
          primaryMobile: user.primaryMobile,
          secondaryMobile: user.secondaryMobile ?? '',
          aadhaar: '',
          pan: '',
          dateOfBirth: user.dateOfBirth.slice(0, 10),
          placeOfBirth: user.placeOfBirth,
          currentAddress: user.currentAddress,
          permanentAddress: user.permanentAddress,
        });
      } catch (err) {
        setFormError(err instanceof ApiError ? err.message : 'Failed to load user');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function setField(key: keyof UserInput, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const clientErrors = validateUser(values, { isEdit });
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (isEdit && id) {
        // Only send fields with a value (omit blank aadhaar/pan/secondaryMobile).
        const payload: Partial<UserInput> = {};
        (Object.keys(values) as (keyof UserInput)[]).forEach((k) => {
          if (values[k] !== '') payload[k] = values[k];
        });
        await usersApi.update(id, payload);
      } else {
        const payload = { ...values };
        if (!payload.secondaryMobile) delete payload.secondaryMobile;
        await usersApi.create(payload);
      }
      navigate('/');
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        // Map backend field errors onto the form.
        const mapped: FormErrors = {};
        err.details.forEach((d) => {
          mapped[d.field as keyof UserInput] = d.message;
        });
        setErrors(mapped);
        setFormError('Please fix the highlighted fields.');
      } else {
        setFormError(err instanceof ApiError ? err.message : 'Failed to save user');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <main className="page"><p className="muted">Loading…</p></main>;

  return (
    <main className="page">
      <header className="page-header">
        <h1>{isEdit ? 'Edit user' : 'New user'}</h1>
        <button className="button secondary" onClick={() => navigate('/')}>
          Cancel
        </button>
      </header>

      {formError && (
        <p className="banner banner-error" role="alert">
          {formError}
        </p>
      )}

      <form className="card form" onSubmit={onSubmit} noValidate>
        {FIELDS.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={f.key}>{f.label}</label>
            {f.textarea ? (
              <textarea
                id={f.key}
                value={values[f.key] ?? ''}
                onChange={(e) => setField(f.key, e.target.value)}
              />
            ) : (
              <input
                id={f.key}
                type={f.type ?? 'text'}
                value={values[f.key] ?? ''}
                onChange={(e) => setField(f.key, e.target.value)}
              />
            )}
            {errors[f.key] && (
              <span className="field-error" role="alert">
                {errors[f.key]}
              </span>
            )}
          </div>
        ))}
        {isEdit && (
          <p className="muted small">
            Aadhaar and PAN are write-only and never displayed. Leave blank to keep unchanged.
          </p>
        )}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create user'}
        </button>
      </form>
    </main>
  );
}
