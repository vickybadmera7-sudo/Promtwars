import { CheckCircle2, ChevronDown, ChevronUp, ListChecks, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BRANCH_LABELS,
  CATEGORY_LABELS,
  ROLE_LABELS,
  filterEligibleSchemes,
} from '../data/militaryWelfareData.ts';
import { generateActionPlan } from '../services/sahayakApi.ts';
import {
  FAMILY_ROLES,
  NEED_CATEGORIES,
  SERVICE_BRANCHES,
  type ActionPlanResult,
  type FamilyRole,
  type NeedCategory,
  type ServiceBranch,
  type SupportLanguage,
} from '../shared/types.ts';

interface EligibilityFinderProps {
  language: SupportLanguage;
  role: FamilyRole;
  branch: ServiceBranch;
  onRoleChange: (role: FamilyRole) => void;
  onBranchChange: (branch: ServiceBranch) => void;
  onAddChecklistTask: (title: string, category: string) => void;
}

export function EligibilityFinder({
  language,
  role,
  branch,
  onRoleChange,
  onBranchChange,
  onAddChecklistTask,
}: EligibilityFinderProps) {
  const [category, setCategory] = useState<NeedCategory | 'all'>('all');
  const [stateName, setStateName] = useState('All India');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSchemeId, setExpandedSchemeId] = useState<string | null>(null);
  const [actionPlan, setActionPlan] = useState<ActionPlanResult | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const matchedSchemes = useMemo(() => {
    const byProfile = filterEligibleSchemes({
      role,
      branch,
      category,
      stateName,
      isUrgent: false,
    });
    const q = searchQuery.trim().toLowerCase();
    if (!q) return byProfile;
    return byProfile.filter(
      (scheme) =>
        scheme.title.toLowerCase().includes(q) ||
        scheme.benefitSummary.toLowerCase().includes(q) ||
        scheme.authority.toLowerCase().includes(q),
    );
  }, [role, branch, category, stateName, searchQuery]);

  async function handleGenerateActionPlan() {
    if (matchedSchemes.length === 0 || planLoading) return;
    setPlanLoading(true);
    setPlanError(null);
    try {
      const result = await generateActionPlan({
        role,
        branch,
        category,
        stateName: stateName.trim() || 'All India',
        schemeTitles: matchedSchemes.map((s) => s.title),
        language,
      });
      setActionPlan(result);
    } catch (error: unknown) {
      setPlanError(
        error instanceof Error
          ? error.message
          : 'Could not generate AI action plan right now.',
      );
    } finally {
      setPlanLoading(false);
    }
  }

  function handleSaveTask(title: string, taskCategory: string) {
    onAddChecklistTask(title, taskCategory);
    setSavedToast(`Added "${title.slice(0, 40)}..." to your Family Checklist.`);
    window.setTimeout(() => setSavedToast(null), 3500);
  }

  return (
    <section
      id="eligibility-finder"
      className="border-b border-stone-200 bg-[#faf8f4] py-12 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8c4a19]">
              02. Entitlements & Grants
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#1a1f1b]">
              Scheme & Benefit Eligibility Finder
            </h2>
          </div>
          <p className="max-w-md text-sm text-stone-600">
            Filter verified central, tri-service, and Sainik Board schemes tailored to your family
            status.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-stone-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="finder-role" className="block text-xs font-semibold text-stone-700">
              Family Role
            </label>
            <select
              id="finder-role"
              value={role}
              onChange={(e) => onRoleChange(e.target.value as FamilyRole)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-[#faf8f4] px-3 py-2 text-sm text-[#1a1f1b]"
            >
              {FAMILY_ROLES.map((item) => (
                <option key={item} value={item}>
                  {ROLE_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="finder-branch" className="block text-xs font-semibold text-stone-700">
              Service Branch
            </label>
            <select
              id="finder-branch"
              value={branch}
              onChange={(e) => onBranchChange(e.target.value as ServiceBranch)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-[#faf8f4] px-3 py-2 text-sm text-[#1a1f1b]"
            >
              {SERVICE_BRANCHES.map((item) => (
                <option key={item} value={item}>
                  {BRANCH_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="finder-category" className="block text-xs font-semibold text-stone-700">
              Support Focus
            </label>
            <select
              id="finder-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as NeedCategory | 'all')}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-[#faf8f4] px-3 py-2 text-sm text-[#1a1f1b]"
            >
              <option value="all">All Categories</option>
              {NEED_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {CATEGORY_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="finder-state" className="block text-xs font-semibold text-stone-700">
              State / District
            </label>
            <input
              id="finder-state"
              type="text"
              maxLength={60}
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="e.g. Rajasthan, Pune"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-[#faf8f4] px-3 py-2 text-sm text-[#1a1f1b]"
            />
          </div>

          <div>
            <label htmlFor="finder-search" className="block text-xs font-semibold text-stone-700">
              Search Schemes
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500"
                aria-hidden="true"
              />
              <input
                id="finder-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SPARSH, PMSS..."
                className="min-h-[44px] w-full rounded-lg border border-stone-300 bg-[#faf8f4] py-2 pl-9 pr-3 text-sm text-[#1a1f1b]"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-stone-700">
            Showing{' '}
            <span className="font-mono font-semibold tabular-nums text-[#1a1f1b]">
              {matchedSchemes.length}
            </span>{' '}
            matching welfare programs for {ROLE_LABELS[role]}.
          </p>

          <button
            type="button"
            onClick={handleGenerateActionPlan}
            disabled={matchedSchemes.length === 0 || planLoading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#8c4a19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#733c13] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            <span>{planLoading ? 'Generating Plan...' : 'Generate AI Action Plan'}</span>
          </button>
        </div>

        {savedToast && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 flex items-center gap-2 rounded-lg border border-[#1d4e3e]/30 bg-[#edf3f0] px-4 py-3 text-sm text-[#1a1f1b]"
          >
            <CheckCircle2 className="h-4 w-4 text-[#1d4e3e] shrink-0" aria-hidden="true" />
            <span>{savedToast}</span>
          </div>
        )}

        {planError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {planError}
          </div>
        )}

        {actionPlan && (
          <div
            aria-live="polite"
            className="mt-6 rounded-xl border border-[#1d4e3e]/30 bg-white p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-4">
              <h3 className="font-display text-2xl font-semibold text-[#1a1f1b]">
                Personalized Family Action Plan
              </h3>
              <span className="text-xs font-medium text-stone-600">
                {ROLE_LABELS[role]} · {stateName || 'All India'}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-stone-800">{actionPlan.overview}</p>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8c4a19]">
                  Priority Actions
                </h4>
                <ol className="mt-3 space-y-2.5">
                  {actionPlan.priorityActions.map((step, index) => (
                    <li
                      key={`plan-step-${index}`}
                      className="flex items-start justify-between gap-3 text-sm text-stone-800"
                    >
                      <span>
                        <span className="font-mono text-xs font-semibold text-[#1d4e3e] mr-2">
                          {index + 1}.
                        </span>
                        {step}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSaveTask(step, 'Action Plan')}
                        className="min-h-[32px] rounded border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Save
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8c4a19]">
                  Document Folder Checklist
                </h4>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-stone-800">
                  {actionPlan.documentChecklist.map((doc, index) => (
                    <li key={`plan-doc-${index}`}>{doc}</li>
                  ))}
                </ul>
                {actionPlan.localOfficeGuidance && (
                  <p className="mt-4 border-t border-stone-200 pt-3 text-xs leading-relaxed text-stone-600">
                    <strong className="text-stone-800">Where to submit:</strong>{' '}
                    {actionPlan.localOfficeGuidance}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {matchedSchemes.length === 0 ? (
          <div className="mt-6 rounded-xl border border-stone-200 bg-white p-8 text-center">
            <p className="font-display text-lg font-semibold text-[#1a1f1b]">
              No schemes match the current filter combination
            </p>
            <p className="mt-2 text-sm text-stone-600">
              Try resetting Support Focus to “All Categories” or clearing your search box.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 min-h-[44px] rounded-lg border border-stone-300 bg-[#faf8f4] px-5 py-2 text-sm font-semibold text-[#1a1f1b] hover:bg-stone-100 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {matchedSchemes.map((scheme) => {
              const isExpanded = expandedSchemeId === scheme.id;
              return (
                <article
                  key={scheme.id}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6"
                >
                  <div>
                    <p className="text-xs text-stone-600">
                      <span>{CATEGORY_LABELS[scheme.category]}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{scheme.authority}</span>
                    </p>

                    <h3 className="mt-2 font-display text-xl font-semibold text-[#1a1f1b]">
                      {scheme.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-stone-700">
                      {scheme.benefitSummary}
                    </p>

                    <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-stone-200 pt-4 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-stone-500">Benefit Scope</dt>
                        <dd className="mt-0.5 font-mono font-medium tabular-nums text-[#1a1f1b]">
                          {scheme.financialCap}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-stone-500">Official Channel</dt>
                        <dd className="mt-0.5 font-medium text-[#1d4e3e]">
                          {scheme.officialPortal}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 border-t border-stone-200 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedSchemeId(isExpanded ? null : scheme.id)
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#1d4e3e] hover:underline underline-offset-4 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Documents' : 'View Required Documents'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSaveTask(
                            `Apply / verify eligibility for ${scheme.title} (${scheme.officialPortal})`,
                            CATEGORY_LABELS[scheme.category],
                          )
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-[#faf8f4] px-3.5 py-2 text-xs font-semibold text-[#1a1f1b] hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add to Checklist</span>
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-700">
                        <p className="font-semibold text-stone-900">Required Documents:</p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4">
                          {scheme.requiredDocuments.map((doc, idx) => (
                            <li key={`${scheme.id}-doc-${idx}`}>{doc}</li>
                          ))}
                        </ul>
                        <p className="mt-2.5 text-stone-600">
                          <strong className="text-stone-800">Submission Channel:</strong>{' '}
                          {scheme.processingChannel}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
