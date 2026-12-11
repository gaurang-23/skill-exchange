import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, ShieldCheck, X } from 'lucide-react';
import { fetchMyOfferedSkills } from '../../services/skillService';
import { createExchangeRequest } from '../../services/exchangeService';
import { getErrorMessage } from '../../services/api';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Alert from '../ui/Alert';
import StatusLabel from '../ui/StatusLabel';
import { FORMAT_LABELS, TEACHING_FORMAT_OPTIONS } from '../../utils/constants';

/**
 * 3-step non-monetary skill exchange request & confirmation window:
 *   1. Form (choose requested skill, optional return skill, format, schedule, message)
 *   2. Confirmation summary ("Skill Exchange — No Payment Required")
 *   3. Success screen with unique exchange reference & PENDING status
 */
export default function ExchangeRequestModal({
  isOpen,
  onClose,
  partner, // { id, name, profile: { avatarUrl, city, locality } }
  partnerSkills = [], // list of partner's active offered skills
  defaultRequestedSkill = null, // pre-selected SkillListing if opened from SkillDetailPage
}) {
  const [step, setStep] = useState('form'); // 'form' | 'confirm' | 'done'
  const [mySkills, setMySkills] = useState([]);
  const [loadingMySkills, setLoadingMySkills] = useState(false);

  const [requestedSkillId, setRequestedSkillId] = useState('');
  const [offeredSkillId, setOfferedSkillId] = useState('');
  const [preferredFormat, setPreferredFormat] = useState('BOTH');
  const [preferredSchedule, setPreferredSchedule] = useState('');
  const [message, setMessage] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdExchange, setCreatedExchange] = useState(null);

  // Reset modal state whenever it opens
  useEffect(() => {
    if (!isOpen) return;
    setStep('form');
    setError('');
    setCreatedExchange(null);

    const initialSkill = defaultRequestedSkill || partnerSkills[0] || null;
    setRequestedSkillId(initialSkill ? String(initialSkill.id) : '');
    setPreferredFormat(initialSkill?.teachingFormat || 'BOTH');
    setOfferedSkillId('');
    setPreferredSchedule('');
    setMessage('');

    let active = true;
    setLoadingMySkills(true);
    fetchMyOfferedSkills()
      .then((list) => {
        if (active) setMySkills(list.filter((s) => s.status === 'ACTIVE'));
      })
      .catch(() => {
        if (active) setMySkills([]);
      })
      .finally(() => {
        if (active) setLoadingMySkills(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, defaultRequestedSkill, partnerSkills]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const availablePartnerSkills = useMemo(() => {
    if (defaultRequestedSkill) {
      const exists = partnerSkills.some((s) => s.id === defaultRequestedSkill.id);
      return exists ? partnerSkills : [defaultRequestedSkill, ...partnerSkills];
    }
    return partnerSkills;
  }, [defaultRequestedSkill, partnerSkills]);

  const selectedRequestedSkill = useMemo(
    () => availablePartnerSkills.find((s) => String(s.id) === String(requestedSkillId)) || null,
    [availablePartnerSkills, requestedSkillId]
  );

  const selectedOfferedSkill = useMemo(
    () => mySkills.find((s) => String(s.id) === String(offeredSkillId)) || null,
    [mySkills, offeredSkillId]
  );

  if (!isOpen || !partner) return null;

  const partnerInitials = (partner.name || 'M')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const locationObj = selectedRequestedSkill?.city
    ? { city: selectedRequestedSkill.city, locality: selectedRequestedSkill.locality }
    : { city: partner.profile?.city, locality: partner.profile?.locality };

  const locationText = locationObj.city
    ? [locationObj.locality?.name, locationObj.city.name].filter(Boolean).join(', ')
    : 'Online / to be coordinated';

  const handleReview = (event) => {
    event.preventDefault();
    setError('');
    if (!requestedSkillId) {
      setError('Please choose the skill you want to learn.');
      return;
    }
    setStep('confirm');
  };

  const handleConfirmSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const exchange = await createExchangeRequest({
        requestedSkillId: Number(requestedSkillId),
        offeredSkillId: offeredSkillId ? Number(offeredSkillId) : null,
        preferredFormat,
        preferredSchedule: preferredSchedule.trim() || null,
        message: message.trim() || null,
      });
      setCreatedExchange(exchange);
      setStep('done');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exchange-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-line bg-surface shadow-lg">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              {step === 'form' && 'Step 1 of 2 · Exchange details'}
              {step === 'confirm' && 'Step 2 of 2 · Review & confirm'}
              {step === 'done' && 'Request submitted'}
            </p>
            <h2 id="exchange-modal-title" className="font-display text-xl font-bold text-fg">
              {step === 'form' && 'Request a Skill Exchange'}
              {step === 'confirm' && 'Confirm Skill Exchange'}
              {step === 'done' && 'Exchange Request Sent'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted hover:bg-surface-muted hover:text-fg"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="p-6">
          {error && (
            <div className="mb-4">
              <Alert title="Could not proceed">{error}</Alert>
            </div>
          )}

          {/* STEP 1: REQUEST FORM */}
          {step === 'form' && (
            <form onSubmit={handleReview} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-line pb-4">
                {partner.profile?.avatarUrl ? (
                  <img
                    src={partner.profile.avatarUrl}
                    alt={partner.name}
                    className="h-11 w-11 rounded-md border border-line object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-surface-muted font-display text-sm font-bold">
                    {partnerInitials}
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-fg">{partner.name}</p>
                  <p className="text-xs text-muted">Skill exchange partner</p>
                </div>
              </div>

              {defaultRequestedSkill ? (
                <div>
                  <p className="form-label">Skill you want to learn</p>
                  <div className="rounded-md border border-line bg-surface-muted px-3 py-2 text-sm font-medium text-fg">
                    {defaultRequestedSkill.title}
                  </div>
                </div>
              ) : (
                <Select
                  label="Skill you want to learn"
                  name="requestedSkillId"
                  placeholder="Select a skill"
                  options={availablePartnerSkills.map((s) => ({ value: String(s.id), label: s.title }))}
                  value={requestedSkillId}
                  onChange={(e) => setRequestedSkillId(e.target.value)}
                  required
                />
              )}

              <div>
                <Select
                  label="Skill you can offer in return (optional)"
                  name="offeredSkillId"
                  placeholder={
                    loadingMySkills
                      ? 'Loading your skills...'
                      : mySkills.length > 0
                        ? 'None — or pick one of your skills'
                        : 'You have no active offered skills yet'
                  }
                  options={mySkills.map((s) => ({ value: String(s.id), label: s.title }))}
                  value={offeredSkillId}
                  onChange={(e) => setOfferedSkillId(e.target.value)}
                  disabled={loadingMySkills || mySkills.length === 0}
                />
                {!loadingMySkills && mySkills.length === 0 && (
                  <p className="mt-1 text-xs text-muted">
                    You can still send a request now, or{' '}
                    <Link to="/dashboard/skills" onClick={onClose}>
                      add a skill you can teach
                    </Link>{' '}
                    first.
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Preferred format"
                  name="preferredFormat"
                  options={TEACHING_FORMAT_OPTIONS}
                  value={preferredFormat}
                  onChange={(e) => setPreferredFormat(e.target.value)}
                />
                <Input
                  label="Preferred schedule (optional)"
                  name="preferredSchedule"
                  placeholder="e.g. Weekends 5–7 PM"
                  value={preferredSchedule}
                  onChange={(e) => setPreferredSchedule(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="exchange-message" className="form-label">
                  Message to {partner.name} (optional)
                </label>
                <textarea
                  id="exchange-message"
                  rows={3}
                  className="form-control"
                  placeholder="Introduce yourself, mention your current level, and share what you hope to learn."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button variant="secondary" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">Review Exchange</Button>
              </div>
            </form>
          )}

          {/* STEP 2: NON-MONETARY CONFIRMATION WINDOW */}
          {step === 'confirm' && (
            <div className="space-y-5">
              {/* Partner header */}
              <div className="flex items-center gap-3">
                {partner.profile?.avatarUrl ? (
                  <img
                    src={partner.profile.avatarUrl}
                    alt={partner.name}
                    className="h-12 w-12 rounded-md border border-line object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-md border border-line bg-surface-muted font-display text-base font-bold">
                    {partnerInitials}
                  </div>
                )}
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">Exchange partner</p>
                  <p className="text-base font-semibold text-fg">{partner.name}</p>
                </div>
              </div>

              {/* Exchange summary */}
              <dl className="divide-y divide-line border-y border-line text-sm">
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Skill to learn</dt>
                  <dd className="font-semibold text-fg sm:col-span-2">{selectedRequestedSkill?.title}</dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Skill offered in return</dt>
                  <dd className="text-fg sm:col-span-2">
                    {selectedOfferedSkill ? selectedOfferedSkill.title : 'Not specified (learning request)'}
                  </dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Preferred format</dt>
                  <dd className="text-fg sm:col-span-2">{FORMAT_LABELS[preferredFormat] || preferredFormat}</dd>
                </div>
                {(preferredFormat === 'IN_PERSON' || preferredFormat === 'BOTH') && (
                  <div className="grid gap-1 py-3 sm:grid-cols-3">
                    <dt className="text-muted">Location</dt>
                    <dd className="inline-flex items-center gap-1.5 text-fg sm:col-span-2">
                      <MapPin className="h-4 w-4 text-muted" aria-hidden="true" />
                      <span>{locationText}</span>
                    </dd>
                  </div>
                )}
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Preferred schedule</dt>
                  <dd className="text-fg sm:col-span-2">{preferredSchedule.trim() || 'Flexible / to be agreed'}</dd>
                </div>
                {message.trim() && (
                  <div className="grid gap-1 py-3 sm:grid-cols-3">
                    <dt className="text-muted">Your message</dt>
                    <dd className="whitespace-pre-line text-fg sm:col-span-2">{message.trim()}</dd>
                  </div>
                )}
              </dl>

              {/* Mandatory non-monetary confirmation notice */}
              <div className="flex items-start gap-3 border border-accent/40 bg-accent-soft px-4 py-3 text-sm">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-fg">Skill Exchange — No Payment Required</p>
                  <p className="mt-0.5 text-xs text-muted">
                    This is a mutual peer-to-peer skill exchange. No money is charged or collected at any step.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
                <Button variant="ghost" onClick={() => setStep('form')} disabled={submitting}>
                  Review Exchange
                </Button>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={onClose} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button onClick={handleConfirmSubmit} loading={submitting}>
                    Confirm Exchange Request
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: CONFIRMATION SCREEN */}
          {step === 'done' && createdExchange && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 border border-success/40 bg-surface-muted px-4 py-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-fg">Your exchange request has been sent to {partner.name}.</p>
                  <p className="mt-1 text-sm text-muted">
                    They have been notified and can now accept or decline your request.
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-line border-y border-line text-sm">
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Exchange reference</dt>
                  <dd className="font-mono font-semibold text-fg sm:col-span-2">{createdExchange.reference}</dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Status</dt>
                  <dd className="sm:col-span-2">
                    <StatusLabel tone="warning">{createdExchange.status}</StatusLabel>
                  </dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-muted">Skill requested</dt>
                  <dd className="text-fg sm:col-span-2">{createdExchange.requestedSkill?.title}</dd>
                </div>
                {createdExchange.offeredSkill && (
                  <div className="grid gap-1 py-3 sm:grid-cols-3">
                    <dt className="text-muted">Skill offered</dt>
                    <dd className="text-fg sm:col-span-2">{createdExchange.offeredSkill.title}</dd>
                  </div>
                )}
              </dl>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={onClose}>
                  Close
                </Button>
                <Button as={Link} to="/dashboard/exchanges?tab=outgoing" onClick={onClose}>
                  View in My Exchanges
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
