import { BookOpen, Check, Copy, Download, FileText } from 'lucide-react';
import { useState } from 'react';
import { LETTER_TYPE_LABELS } from '../data/militaryWelfareData.ts';
import { draftOfficialLetter } from '../services/sahayakApi.ts';
import {
  LETTER_TYPES,
  type DraftLetterResult,
  type LetterType,
  type SupportLanguage,
} from '../shared/types.ts';

interface LetterDrafterProps {
  language: SupportLanguage;
}

export function LetterDrafter({ language }: LetterDrafterProps) {
  const [letterType, setLetterType] = useState<LetterType>('sparsh_pension_correction');
  const [applicantName, setApplicantName] = useState('');
  const [relationToPersonnel, setRelationToPersonnel] = useState('');
  const [serviceNumberOrPpo, setServiceNumberOrPpo] = useState('');
  const [unitOrRecordOffice, setUnitOrRecordOffice] = useState('');
  const [districtAndState, setDistrictAndState] = useState('');
  const [situationDetails, setSituationDetails] = useState('');
  const [draft, setDraft] = useState<DraftLetterResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [scholarImgError, setScholarImgError] = useState(false);

  function handleFillExample() {
    setLetterType('sparsh_pension_correction');
    setApplicantName('Smt. Kavita Devi');
    setRelationToPersonnel('Wife of Late Havildar Rajesh Kumar (Veer Nari)');
    setServiceNumberOrPpo('PPO No. 409201800451 / Service No. 14892104K');
    setUnitOrRecordOffice('Record Office, Rajputana Rifles / PCDA (Pensions) Prayagraj');
    setDistrictAndState('Jhunjhunu, Rajasthan');
    setSituationDetails(
      'My family pension was migrated to SPARSH in September, but the last two monthly disbursements were held due to a minor spelling mismatch between my Aadhaar card and the PPO record. All bank KYC and Digital Life Certificate steps are complete.',
    );
    setErrorMessage(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await draftOfficialLetter({
        letterType,
        applicantName,
        relationToPersonnel,
        serviceNumberOrPpo,
        unitOrRecordOffice,
        districtAndState,
        situationDetails,
        language,
      });
      setDraft(result);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to draft the application right now. Please check your entries.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopy() {
    if (!draft) return;
    const text = `To:\n${draft.recipientOffice}\n\nSubject: ${draft.subject}\n\n${draft.letterBody}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMessage('Clipboard copy was blocked by browser settings. Please use Download.');
    }
  }

  function handleDownload() {
    if (!draft) return;
    const text = `To:\n${draft.recipientOffice}\n\nSubject: ${draft.subject}\n\n${draft.letterBody}\n\n---\nEnclosures:\n${draft.attachmentsRequired.map((a) => `- ${a}`).join('\n')}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sainik-sambal-${letterType}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="letter-drafter" className="border-b border-stone-200 bg-white py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8c4a19]">
              03. Official Application Drafter
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#1a1f1b]">
              Draft Formal Defence Welfare Letters
            </h2>
          </div>

          <button
            type="button"
            onClick={handleFillExample}
            className="min-h-[40px] self-start rounded-lg border border-stone-300 bg-[#faf8f4] px-4 py-2 text-xs font-semibold text-[#1a1f1b] hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Fill Sample Scenario
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 space-y-4 rounded-xl border border-stone-200 bg-[#faf8f4] p-6"
          >
            <div>
              <label htmlFor="letter-type" className="block text-xs font-semibold text-stone-700">
                Application Purpose
              </label>
              <select
                id="letter-type"
                value={letterType}
                onChange={(e) => setLetterType(e.target.value as LetterType)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
              >
                {LETTER_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {LETTER_TYPE_LABELS[item]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="applicant-name"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Applicant Full Name *
                </label>
                <input
                  id="applicant-name"
                  type="text"
                  required
                  maxLength={80}
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="e.g. Smt. Kavita Devi"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
                />
              </div>

              <div>
                <label
                  htmlFor="applicant-relation"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Relationship & Personnel Rank *
                </label>
                <input
                  id="applicant-relation"
                  type="text"
                  required
                  maxLength={80}
                  value={relationToPersonnel}
                  onChange={(e) => setRelationToPersonnel(e.target.value)}
                  placeholder="e.g. Spouse of Havildar..."
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="service-ppo"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Service No. / PPO No.
                </label>
                <input
                  id="service-ppo"
                  type="text"
                  maxLength={50}
                  value={serviceNumberOrPpo}
                  onChange={(e) => setServiceNumberOrPpo(e.target.value)}
                  placeholder="Optional placeholder used if blank"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
                />
              </div>

              <div>
                <label
                  htmlFor="district-state"
                  className="block text-xs font-semibold text-stone-700"
                >
                  District & State
                </label>
                <input
                  id="district-state"
                  type="text"
                  maxLength={100}
                  value={districtAndState}
                  onChange={(e) => setDistrictAndState(e.target.value)}
                  placeholder="e.g. Dehradun, Uttarakhand"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="record-office"
                className="block text-xs font-semibold text-stone-700"
              >
                Target Office / Unit / Polyclinic
              </label>
              <input
                id="record-office"
                type="text"
                maxLength={100}
                value={unitOrRecordOffice}
                onChange={(e) => setUnitOrRecordOffice(e.target.value)}
                placeholder="e.g. Zila Sainik Board or PCDA (Pensions)"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#1a1f1b]"
              />
            </div>

            <div>
              <label
                htmlFor="situation-details"
                className="block text-xs font-semibold text-stone-700"
              >
                Describe Your Request or Grievance *
              </label>
              <textarea
                id="situation-details"
                required
                rows={4}
                maxLength={1200}
                value={situationDetails}
                onChange={(e) => setSituationDetails(e.target.value)}
                placeholder="Write in plain words what happened, dates if known, and what relief or correction is needed..."
                className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-[#1a1f1b]"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1d4e3e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163d30] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{isLoading ? 'Drafting Official Letter...' : 'Generate Formal Application'}</span>
            </button>
          </form>

          <div className="lg:col-span-6 flex flex-col gap-6">
            {draft ? (
              <div
                aria-live="polite"
                className="flex flex-1 flex-col justify-between rounded-xl border border-stone-200 bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Ready for Print or Portal Upload
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[#1a1f1b]">
                        {draft.subject}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-[#faf8f4] px-3.5 py-2 text-xs font-semibold text-[#1a1f1b] hover:bg-stone-100 cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#1d4e3e]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1d4e3e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163d30] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download .txt</span>
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-stone-600">
                    <strong className="text-stone-900">Addressed To:</strong> {draft.recipientOffice}
                  </p>

                  <pre className="mt-3 max-h-[340px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-stone-200 bg-[#faf8f4] p-4 font-sans text-sm leading-relaxed text-[#1a1f1b]">
                    {draft.letterBody}
                  </pre>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-stone-200 pt-4 sm:grid-cols-2">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                        Attachments to Enclose
                      </h4>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-stone-700">
                        {draft.attachmentsRequired.map((item, idx) => (
                          <li key={`attach-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                        Submission Path
                      </h4>
                      <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-stone-700">
                        {draft.submissionSteps.map((step, idx) => (
                          <li key={`sub-${idx}`}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between rounded-xl border border-stone-200 bg-[#faf8f4] overflow-hidden">
                <div className="p-6">
                  <h3 className="font-display text-xl font-semibold text-[#1a1f1b]">
                    Why Formal Wording Matters
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700">
                    Record offices, PCDA pension cells, and Zila Sainik Boards process requests
                    much faster when PPO identifiers, relationship details, and specific reliefs
                    are clearly structured. Fill the form on the left—or click “Fill Sample
                    Scenario”—to generate a respectful application letter in seconds.
                  </p>
                </div>

                <figure className="border-t border-stone-200 bg-white">
                  <div className="aspect-[4/3] bg-stone-200">
                    {!scholarImgError ? (
                      <img
                        src="/src/assets/images/education_scholarship_support_1796815630437.jpg"
                        alt="Military dependent college student studying in a quiet sunlit library"
                        referrerPolicy="no-referrer"
                        onError={() => setScholarImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                        <BookOpen className="h-8 w-8 text-[#1d4e3e]" aria-hidden="true" />
                        <p className="mt-2 text-sm font-medium text-[#1a1f1b]">
                          Education & Welfare Applications
                        </p>
                      </div>
                    )}
                  </div>
                  <figcaption className="border-t border-stone-200 px-4 py-3 text-xs text-stone-600">
                    Supports PMSS scholarship endorsements, ECHS medical appeals, and SPARSH
                    rectification letters.
                  </figcaption>
                </figure>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
