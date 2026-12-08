import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import api from '../api';

// Must match the enums in backend/models/Profile.js
const DIETS = [
  ['vegetarian', 'Vegetarian'],
  ['non-vegetarian', 'Non-vegetarian'],
  ['eggetarian', 'Eggetarian'],
  ['vegan', 'Vegan'],
  ['jain', 'Jain'],
  ['other', 'Other'],
];
const WORK_MODES = [
  ['office', 'Work from office'],
  ['remote', 'Work from home'],
  ['hybrid', 'Hybrid'],
  ['student', 'Student'],
];
const MAX_INTERESTS = 20;
const MAX_BIO = 1000;

const EMPTY_FORM = {
  city: '',
  area: '',
  budgetMin: '',
  budgetMax: '',
  sleepSchedule: 0.5,
  cleanliness: null,
  noiseTolerance: null,
  guestsFrequency: null,
  smokes: null,
  okWithSmoker: null,
  diet: '',
  workMode: '',
  interests: [],
  bio: '',
};

// Saved profile -> form state (inputs hold strings; unanswered stays null)
const fromProfile = (p) => ({
  city: p.city ?? '',
  area: p.area ?? '',
  budgetMin: p.budgetMin != null ? String(p.budgetMin) : '',
  budgetMax: p.budgetMax != null ? String(p.budgetMax) : '',
  sleepSchedule: p.sleepSchedule ?? 0.5,
  cleanliness: p.cleanliness ?? null,
  noiseTolerance: p.noiseTolerance ?? null,
  guestsFrequency: p.guestsFrequency ?? null,
  smokes: p.smokes ?? null,
  okWithSmoker: p.okWithSmoker ?? null,
  diet: p.diet ?? '',
  workMode: p.workMode ?? '',
  interests: p.interests ?? [],
  bio: p.bio ?? '',
});

// Form state -> PUT /api/profiles/me body. Cleared selects become null
// (an empty string would fail the server's enum check).
const toPayload = (f) => ({
  city: f.city.trim(),
  area: f.area.trim(),
  budgetMin: Number(f.budgetMin),
  budgetMax: Number(f.budgetMax),
  sleepSchedule: Number(f.sleepSchedule),
  cleanliness: f.cleanliness,
  noiseTolerance: f.noiseTolerance,
  guestsFrequency: f.guestsFrequency,
  smokes: f.smokes,
  okWithSmoker: f.okWithSmoker,
  diet: f.diet || null,
  workMode: f.workMode || null,
  interests: f.interests,
  bio: f.bio.trim(),
});

const validate = (f) => {
  const errors = {};
  if (!f.city.trim()) errors.city = 'Please enter a city';
  const min = Number(f.budgetMin);
  const max = Number(f.budgetMax);
  if (f.budgetMin === '' || !Number.isFinite(min) || min < 0) errors.budgetMin = 'Enter a minimum budget';
  if (f.budgetMax === '' || !Number.isFinite(max) || max < 0) errors.budgetMax = 'Enter a maximum budget';
  else if (!errors.budgetMin && max < min) errors.budgetMax = 'Maximum must be at least the minimum';
  for (const key of ['cleanliness', 'noiseTolerance', 'guestsFrequency']) {
    if (f[key] == null) errors[key] = 'Please pick a value';
  }
  for (const key of ['smokes', 'okWithSmoker']) {
    if (f[key] == null) errors[key] = 'Please choose yes or no';
  }
  return errors;
};

const sleepLabel = (v) => (v < 0.34 ? 'Early bird' : v > 0.66 ? 'Night owl' : 'Somewhere in between');

const inputClass = (error) =>
  `w-full rounded-xl border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
    error ? 'border-red-400' : 'border-gray-300'
  }`;

const FieldError = ({ id, error }) =>
  error ? (
    <p id={id} className="mt-1 text-sm text-red-600">
      {error}
    </p>
  ) : null;

const Section = ({ title, children }) => (
  <section className="space-y-5">
    <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">{title}</h4>
    {children}
  </section>
);

// Row of radio "chips"; options = [[value, label], ...]
const ChoiceGroup = ({ name, legend, hint, options, value, onChange, error }) => (
  <fieldset aria-describedby={error ? `${name}-error` : undefined}>
    <legend className="block font-medium text-gray-700 mb-2">{legend}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map(([optValue, optLabel]) => (
        <label key={String(optValue)} className="cursor-pointer">
          <input
            type="radio"
            name={name}
            className="sr-only peer"
            checked={value === optValue}
            onChange={() => onChange(optValue)}
          />
          <span className="inline-flex min-w-[3rem] justify-center rounded-xl border border-gray-300 px-4 py-2 text-gray-700 transition-colors hover:border-emerald-400 peer-checked:border-emerald-500 peer-checked:bg-emerald-500 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400">
            {optLabel}
          </span>
        </label>
      ))}
    </div>
    {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    <FieldError id={`${name}-error`} error={error} />
  </fieldset>
);

const SCALE = [1, 2, 3, 4, 5].map((n) => [n, String(n)]);

export default function RoommateSurvey({ onSaved, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('loading'); // loading | ready | authError | forbidden | loadError
  const [reloadKey, setReloadKey] = useState(0);
  const [isNew, setIsNew] = useState(true);
  const [interestDraft, setInterestDraft] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // Load saved answers; 404 just means no survey yet.
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    api
      .get('/api/profiles/me')
      .then(({ data }) => {
        if (cancelled) return;
        setForm(fromProfile(data));
        setIsNew(false);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        const code = err.response?.status;
        if (code === 404) {
          setIsNew(true);
          setStatus('ready');
        } else if (code === 401) setStatus('authError');
        else if (code === 403) setStatus('forbidden');
        else setStatus('loadError');
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  // Adds the typed interest (if any); returns the resulting list.
  const commitInterest = () => {
    const value = interestDraft.trim().toLowerCase().slice(0, 40);
    setInterestDraft('');
    if (!value || form.interests.includes(value) || form.interests.length >= MAX_INTERESTS) {
      return form.interests;
    }
    const next = [...form.interests, value];
    setField('interests', next);
    return next;
  };

  const handleInterestKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitInterest();
    } else if (e.key === 'Backspace' && !interestDraft && form.interests.length) {
      setField('interests', form.interests.slice(0, -1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    const current = { ...form, interests: commitInterest() };
    const clientErrors = validate(current);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      setMessage('Please answer the highlighted questions.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/api/profiles/me', toPayload(current));
      setForm(fromProfile(data));
      setIsNew(false);
      if (onSaved) onSaved(data);
    } catch (err) {
      const code = err.response?.status;
      if (code === 400 && err.response.data?.errors) {
        setErrors(err.response.data.errors);
        setMessage('Some answers need fixing.');
      } else if (code === 401) {
        setStatus('authError');
      } else {
        setMessage('Could not save your survey. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <div className="flex items-start justify-between mb-6">
      <div>
        <p className="text-sm text-gray-500 mb-1">Roommate survey</p>
        <h3 id="survey-title" className="text-2xl font-bold text-gray-800">
          Tell us about your place and lifestyle
        </h3>
      </div>
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close survey"
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );

  if (status !== 'ready') {
    return (
      <div>
        {header}
        {status === 'loading' && (
          <div className="flex items-center justify-center h-48" role="status" aria-label="Loading your answers">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500" />
          </div>
        )}
        {status === 'authError' && (
          <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl">
            Your session has expired.{' '}
            <Link to="/login" className="font-semibold underline">
              Log in again
            </Link>{' '}
            to fill in the survey.
          </div>
        )}
        {status === 'forbidden' && (
          <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl">
            The roommate survey is only available for roommate-seeker accounts.
          </div>
        )}
        {status === 'loadError' && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center justify-between gap-4">
            <span>Couldn't load your survey. Check your connection and try again.</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="shrink-0 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {header}
      {!isNew && (
        <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl mb-6 text-sm">
          These are your saved answers. Update anything that has changed.
        </div>
      )}

      <div className="space-y-8">
        <Section title="Where and budget">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="city" className="block font-medium text-gray-700 mb-1">
                City <span className="text-red-500">*</span>
              </label>
              <input
                id="city"
                type="text"
                maxLength={80}
                value={form.city}
                onChange={(e) => setField('city', e.target.value)}
                className={inputClass(errors.city)}
                placeholder="e.g. Delhi"
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'city-error' : undefined}
              />
              <FieldError id="city-error" error={errors.city} />
            </div>
            <div>
              <label htmlFor="area" className="block font-medium text-gray-700 mb-1">
                Preferred area
              </label>
              <input
                id="area"
                type="text"
                maxLength={80}
                value={form.area}
                onChange={(e) => setField('area', e.target.value)}
                className={inputClass(errors.area)}
                placeholder="e.g. Dwarka"
              />
              <FieldError id="area-error" error={errors.area} />
            </div>
            {[
              ['budgetMin', 'Minimum budget (₹/month)', '8000'],
              ['budgetMax', 'Maximum budget (₹/month)', '12000'],
            ].map(([key, label, placeholder]) => (
              <div key={key}>
                <label htmlFor={key} className="block font-medium text-gray-700 mb-1">
                  {label} <span className="text-red-500">*</span>
                </label>
                <input
                  id={key}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={500}
                  value={form[key]}
                  onChange={(e) => setField(key, e.target.value)}
                  className={inputClass(errors[key])}
                  placeholder={placeholder}
                  aria-invalid={Boolean(errors[key])}
                  aria-describedby={errors[key] ? `${key}-error` : undefined}
                />
                <FieldError id={`${key}-error`} error={errors[key]} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Daily rhythm">
          <div>
            <label htmlFor="sleepSchedule" className="block font-medium text-gray-700 mb-1">
              Sleep schedule: <span className="text-emerald-700">{sleepLabel(form.sleepSchedule)}</span>
            </label>
            <input
              id="sleepSchedule"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={form.sleepSchedule}
              onChange={(e) => setField('sleepSchedule', Number(e.target.value))}
              className="w-full accent-emerald-500"
              aria-valuetext={sleepLabel(form.sleepSchedule)}
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Early bird</span>
              <span>Night owl</span>
            </div>
            <FieldError id="sleepSchedule-error" error={errors.sleepSchedule} />
          </div>
          <ChoiceGroup
            name="workMode"
            legend="Work or study"
            options={[...WORK_MODES, ['', 'Prefer not to say']]}
            value={form.workMode}
            onChange={(v) => setField('workMode', v)}
            error={errors.workMode}
          />
        </Section>

        <Section title="Home habits">
          <ChoiceGroup
            name="cleanliness"
            legend={<>How tidy do you keep shared spaces? <span className="text-red-500">*</span></>}
            hint="1 = relaxed about mess, 5 = spotless"
            options={SCALE}
            value={form.cleanliness}
            onChange={(v) => setField('cleanliness', v)}
            error={errors.cleanliness}
          />
          <ChoiceGroup
            name="noiseTolerance"
            legend={<>How much noise are you comfortable with? <span className="text-red-500">*</span></>}
            hint="1 = need quiet, 5 = noise doesn't bother me"
            options={SCALE}
            value={form.noiseTolerance}
            onChange={(v) => setField('noiseTolerance', v)}
            error={errors.noiseTolerance}
          />
          <ChoiceGroup
            name="guestsFrequency"
            legend={<>How often do you have guests over? <span className="text-red-500">*</span></>}
            hint="1 = rarely, 5 = very often"
            options={SCALE}
            value={form.guestsFrequency}
            onChange={(v) => setField('guestsFrequency', v)}
            error={errors.guestsFrequency}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <ChoiceGroup
              name="smokes"
              legend={<>Do you smoke? <span className="text-red-500">*</span></>}
              options={[[true, 'Yes'], [false, 'No']]}
              value={form.smokes}
              onChange={(v) => setField('smokes', v)}
              error={errors.smokes}
            />
            <ChoiceGroup
              name="okWithSmoker"
              legend={<>OK living with a smoker? <span className="text-red-500">*</span></>}
              options={[[true, 'Yes'], [false, 'No']]}
              value={form.okWithSmoker}
              onChange={(v) => setField('okWithSmoker', v)}
              error={errors.okWithSmoker}
            />
          </div>
          <div>
            <label htmlFor="diet" className="block font-medium text-gray-700 mb-1">
              Diet
            </label>
            <select
              id="diet"
              value={form.diet}
              onChange={(e) => setField('diet', e.target.value)}
              className={inputClass(errors.diet)}
            >
              <option value="">Prefer not to say</option>
              {DIETS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <FieldError id="diet-error" error={errors.diet} />
          </div>
        </Section>

        <Section title="About you">
          <div>
            <label htmlFor="interests" className="block font-medium text-gray-700 mb-1">
              Interests
            </label>
            <div
              className={`flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 focus-within:ring-2 focus-within:ring-emerald-400 ${
                errors.interests ? 'border-red-400' : 'border-gray-300'
              }`}
            >
              {form.interests.map((interest) => (
                <span
                  key={interest}
                  className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg text-sm"
                >
                  {interest}
                  <button
                    type="button"
                    onClick={() => setField('interests', form.interests.filter((i) => i !== interest))}
                    aria-label={`Remove ${interest}`}
                    className="hover:text-emerald-950"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {form.interests.length < MAX_INTERESTS && (
                <input
                  id="interests"
                  type="text"
                  maxLength={40}
                  value={interestDraft}
                  onChange={(e) => setInterestDraft(e.target.value)}
                  onKeyDown={handleInterestKeyDown}
                  onBlur={commitInterest}
                  className="flex-1 min-w-[8rem] py-1 focus:outline-none"
                  placeholder={form.interests.length ? 'Add another' : 'e.g. yoga, reading, cooking'}
                />
              )}
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Press Enter or comma to add. {form.interests.length}/{MAX_INTERESTS}
            </p>
            <FieldError id="interests-error" error={errors.interests} />
          </div>
          <div>
            <label htmlFor="bio" className="block font-medium text-gray-700 mb-1">
              Short bio
            </label>
            <textarea
              id="bio"
              rows={4}
              maxLength={MAX_BIO}
              value={form.bio}
              onChange={(e) => setField('bio', e.target.value)}
              className={inputClass(errors.bio)}
              placeholder="A few lines about you and what you'd like in a roommate"
            />
            <p className="mt-1 text-xs text-gray-500 text-right">
              {form.bio.length}/{MAX_BIO}
            </p>
            <FieldError id="bio-error" error={errors.bio} />
          </div>
        </Section>
      </div>

      {message && (
        <div className="mt-6 bg-red-50 text-red-700 p-3 rounded-xl" role="alert">
          {message}
        </div>
      )}

      <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : isNew ? 'Save and find places' : 'Save and continue'}
        </button>
      </div>
    </form>
  );
}
