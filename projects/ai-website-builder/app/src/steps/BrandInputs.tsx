import { useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Assistant } from '../components/Assistant'
import { templates } from '../content/catalog'
import { inputs as copy, recovery, toneOptions } from '../content/messages'
import { isHex } from '../lib/color'
import { LOGO_TYPES, MAX_LOGO_BYTES, checkInspirationLink } from '../lib/simulatedAi'
import type { BrandInputs as Inputs, StartPath } from '../types'

interface Props {
  path: StartPath
  inputs: Inputs
  onChange: (patch: Partial<Inputs>) => void
  onSwitchPath: () => void
  onBack: () => void
  onSubmit: () => void
  failNextLink: boolean
  onLinkFailureUsed: () => void
}

type LinkStatus = 'idle' | 'checking' | 'ok' | 'invalid' | 'unavailable'

export function BrandInputs(props: Props) {
  const { path, inputs, onChange } = props
  const [showErrors, setShowErrors] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [linkStatus, setLinkStatus] = useState<LinkStatus>(inputs.inspirationUrl ? 'ok' : 'idle')
  const [colorDraft, setColorDraft] = useState('#')

  const nameMissing = inputs.businessName.trim() === ''
  const descMissing = inputs.description.trim() === ''
  const templateMissing = path === 'template' && !inputs.templateId
  const canContinue = !nameMissing && !descMissing && !templateMissing && linkStatus !== 'checking'

  function handleLogo(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadError(null)
    if (!LOGO_TYPES.includes(file.type)) {
      setUploadError(recovery.uploadWrongType)
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      setUploadError(recovery.uploadTooLarge((file.size / 1024 / 1024).toFixed(1)))
      return
    }
    const reader = new FileReader()
    reader.onload = () => onChange({ logoDataUrl: String(reader.result), logoFileName: file.name })
    reader.onerror = () => setUploadError(recovery.uploadUnreadable)
    reader.readAsDataURL(file)
  }

  async function handleLinkBlur() {
    const url = inputs.inspirationUrl.trim()
    if (!url) return setLinkStatus('idle')
    if (!/^https?:\/\/\S+\.\S+/i.test(url)) return setLinkStatus('invalid')
    setLinkStatus('checking')
    const fail = props.failNextLink
    if (fail) props.onLinkFailureUsed()
    const ok = await checkInspirationLink(url, fail)
    setLinkStatus(ok ? 'ok' : 'unavailable')
  }

  function addColor() {
    const value = colorDraft.trim()
    if (!isHex(value) || inputs.colors.length >= 3) return
    onChange({ colors: [...inputs.colors, value.toLowerCase()] })
    setColorDraft('#')
  }

  function toggleTone(word: string) {
    const has = inputs.toneWords.includes(word)
    if (!has && inputs.toneWords.length >= 3) return
    onChange({ toneWords: has ? inputs.toneWords.filter((w) => w !== word) : [...inputs.toneWords, word] })
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!canContinue) {
      setShowErrors(true)
      return
    }
    // An unreachable link is skipped, not a blocker.
    if (linkStatus === 'unavailable' || linkStatus === 'invalid') onChange({ inspirationUrl: '' })
    props.onSubmit()
  }

  return (
    <section className="step" aria-labelledby="inputs-title">
      <h1 tabIndex={-1} id="inputs-title">{copy.title}</h1>
      <Assistant
        action={
          <button type="button" className="link-button" onClick={props.onSwitchPath}>
            {path === 'template' ? 'Use my brand assets instead' : 'Start from a template instead'}
          </button>
        }
      >
        {path === 'template' ? copy.assistantTemplate : copy.assistantBrand}
      </Assistant>

      <form onSubmit={submit} noValidate>
        <Group title={copy.groups.about.title} hint={copy.groups.about.hint}>
          <TextField
            label={copy.fields.businessName.label}
            help={copy.fields.businessName.help}
            value={inputs.businessName}
            onChange={(v) => onChange({ businessName: v })}
            error={showErrors && nameMissing ? 'Add your business name.' : undefined}
            required
          />
          <TextField
            label={copy.fields.description.label}
            help={copy.fields.description.help}
            placeholder={copy.fields.description.placeholder}
            value={inputs.description}
            onChange={(v) => onChange({ description: v })}
            error={showErrors && descMissing ? 'Tell me what your business does.' : undefined}
            multiline
            required
          />
        </Group>

        {path === 'template' && (
          <Group title={copy.groups.template.title} hint={copy.groups.template.hint}>
            <div className="template-grid" role="radiogroup" aria-label="Templates">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={inputs.templateId === t.id}
                  className={`template-card${inputs.templateId === t.id ? ' is-selected' : ''}`}
                  onClick={() => onChange({ templateId: t.id })}
                >
                  <span className="template-card__swatches" aria-hidden="true">
                    {t.palette.map((c) => (
                      <span key={c} style={{ background: c }} />
                    ))}
                  </span>
                  <span className="template-card__name">{t.name}</span>
                  <span className="template-card__for">{t.bestFor}</span>
                </button>
              ))}
            </div>
            {showErrors && templateMissing && <p className="field__error">Pick a template to continue.</p>}
          </Group>
        )}

        {path === 'brand' && (
          <>
            <Group title={copy.groups.assets.title} hint={copy.groups.assets.hint}>
              <div className="field">
                <span className="field__label">{copy.fields.logo.label}</span>
                <span className="field__help">{copy.fields.logo.help}</span>
                {inputs.logoDataUrl ? (
                  <div className="logo-preview">
                    <img src={inputs.logoDataUrl} alt="Your logo" />
                    <span>{inputs.logoFileName}</span>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => onChange({ logoDataUrl: null, logoFileName: null })}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="upload">
                    <input type="file" accept={LOGO_TYPES.join(',')} onChange={handleLogo} />
                    <span>Upload a logo</span>
                  </label>
                )}
                {uploadError && <Assistant tone="warning">{uploadError}</Assistant>}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="color-draft">
                  {copy.fields.colors.label}
                </label>
                <span className="field__help">{copy.fields.colors.help}</span>
                <div className="color-row">
                  {inputs.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className="color-chip"
                      onClick={() => onChange({ colors: inputs.colors.filter((x) => x !== c) })}
                      aria-label={`Remove ${c}`}
                    >
                      <span style={{ background: c }} aria-hidden="true" />
                      {c} ×
                    </button>
                  ))}
                  {inputs.colors.length < 3 && (
                    <>
                      <input
                        type="color"
                        aria-label="Pick a color"
                        value={isHex(colorDraft) && colorDraft.length === 7 ? colorDraft : '#888888'}
                        onChange={(e) => setColorDraft(e.target.value)}
                      />
                      <input
                        id="color-draft"
                        className="color-text"
                        value={colorDraft}
                        onChange={(e) => setColorDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addColor()
                          }
                        }}
                        placeholder="#1f2a44"
                      />
                      <button type="button" className="button button--small" onClick={addColor} disabled={!isHex(colorDraft)}>
                        Add
                      </button>
                    </>
                  )}
                </div>
              </div>
            </Group>

            <Group title={copy.groups.inspiration.title} hint={copy.groups.inspiration.hint}>
              <TextField
                label={copy.fields.inspirationUrl.label}
                help={copy.fields.inspirationUrl.help}
                placeholder={copy.fields.inspirationUrl.placeholder}
                value={inputs.inspirationUrl}
                onChange={(v) => {
                  onChange({ inspirationUrl: v })
                  setLinkStatus('idle')
                }}
                onBlur={handleLinkBlur}
                type="url"
              />
              {linkStatus === 'checking' && <Assistant live>Checking that link…</Assistant>}
              {linkStatus === 'ok' && <p className="field__ok">✓ I can use this link.</p>}
              {linkStatus === 'invalid' && <Assistant tone="warning">{recovery.linkInvalid}</Assistant>}
              {linkStatus === 'unavailable' && <Assistant tone="warning">{recovery.linkUnavailable}</Assistant>}
            </Group>
          </>
        )}

        <Group title={copy.fields.tone.label} hint="Optional">
          <span className="field__help">{copy.fields.tone.help}</span>
          <div className="chip-row">
            {toneOptions.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={inputs.toneWords.includes(w)}
                className={`chip${inputs.toneWords.includes(w) ? ' is-selected' : ''}`}
                onClick={() => toggleTone(w)}
              >
                {w}
              </button>
            ))}
          </div>
        </Group>

        {showErrors && !canContinue && (
          <p className="field__error" role="alert">
            {copy.requiredMissing}
          </p>
        )}
        <div className="actions">
          <button type="button" className="button button--ghost" onClick={props.onBack}>
            Back
          </button>
          <button type="submit" className="button">
            {copy.continue}
          </button>
        </div>
      </form>
    </section>
  )
}

function Group({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <fieldset className="group">
      <legend>
        {title} <span className={`badge${hint === 'Optional' ? ' badge--optional' : ''}`}>{hint}</span>
      </legend>
      {children}
    </fieldset>
  )
}

interface TextFieldProps {
  label: string
  help: string
  value: string
  onChange: (v: string) => void
  onBlur?: () => void
  placeholder?: string
  error?: string
  multiline?: boolean
  required?: boolean
  type?: string
}

function TextField(p: TextFieldProps) {
  const id = useId()
  const helpId = `${id}-help`
  const errId = `${id}-err`
  const shared = {
    id,
    value: p.value,
    placeholder: p.placeholder,
    required: p.required,
    onBlur: p.onBlur,
    'aria-invalid': p.error ? true : undefined,
    'aria-describedby': p.error ? `${helpId} ${errId}` : helpId,
  }
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {p.label}
      </label>
      <span className="field__help" id={helpId}>
        {p.help}
      </span>
      {p.multiline ? (
        <textarea rows={3} {...shared} onChange={(e) => p.onChange(e.target.value)} />
      ) : (
        <input type={p.type ?? 'text'} {...shared} onChange={(e) => p.onChange(e.target.value)} />
      )}
      {p.error && (
        <span className="field__error" id={errId}>
          {p.error}
        </span>
      )}
    </div>
  )
}
