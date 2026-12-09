import { Check, Copy, PhoneCall, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { VERIFIED_HELPLINES } from '../data/militaryWelfareData.ts';
import type { ChecklistTask, HelplineContact } from '../shared/types.ts';

interface HelplinesAndChecklistProps {
  tasks: ChecklistTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, category: string) => void;
  onDeleteTask: (id: string) => void;
  onResetTasks: () => void;
}

const HELPLINE_FILTERS: ReadonlyArray<{
  id: HelplineContact['category'] | 'all';
  label: string;
}> = [
  { id: 'all', label: 'All Lines' },
  { id: 'emergency', label: 'Emergency' },
  { id: 'pension', label: 'Pension' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'mental_health', label: 'Wellness' },
  { id: 'welfare', label: 'Welfare' },
];

export function HelplinesAndChecklist({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onResetTasks,
}: HelplinesAndChecklistProps) {
  const [helplineCategory, setHelplineCategory] = useState<HelplineContact['category'] | 'all'>(
    'all',
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customTaskTitle, setCustomTaskTitle] = useState('');

  const visibleHelplines = useMemo(() => {
    if (helplineCategory === 'all') return VERIFIED_HELPLINES;
    return VERIFIED_HELPLINES.filter((item) => item.category === helplineCategory);
  }, [helplineCategory]);

  const completedCount = tasks.filter((t) => t.completed).length;

  async function handleCopyPhone(id: string, phone: string) {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  }

  function handleAddCustomTask(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customTaskTitle.trim();
    if (cleaned.length < 3) return;
    onAddTask(cleaned, 'Family Reminder');
    setCustomTaskTitle('');
  }

  return (
    <section
      id="helplines-checklist"
      className="bg-[#faf8f4] py-12 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8c4a19]">
              04. Direct Assistance
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#1a1f1b]">
              Verified Military & Crisis Helplines
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Toll-free official helplines available across India. Tap any number to dial or copy.
            </p>

            <div
              className="mt-5 flex flex-wrap gap-1.5 rounded-lg border border-stone-200 bg-[#f3efe6] p-1"
              role="group"
              aria-label="Filter helplines by category"
            >
              {HELPLINE_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={helplineCategory === filter.id}
                  onClick={() => setHelplineCategory(filter.id)}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    helplineCategory === filter.id
                      ? 'bg-white text-[#1a1f1b] shadow-sm'
                      : 'text-stone-600 hover:text-[#1a1f1b]'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="mt-5 divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
              {visibleHelplines.map((line) => (
                <div
                  key={line.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div>
                    <p className="text-xs text-stone-500">
                      <span>{line.organization}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{line.hours}</span>
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-semibold text-[#1a1f1b]">
                      {line.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {line.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${line.phone.replace(/[^0-9+]/g, '')}`}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1d4e3e] px-3.5 py-2 font-mono text-sm font-medium tabular-nums text-white hover:bg-[#163d30] whitespace-nowrap shrink-0"
                    >
                      <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{line.phone}</span>
                    </a>
                    <button
                      type="button"
                      aria-label={`Copy ${line.name} number ${line.phone}`}
                      onClick={() => handleCopyPhone(line.id, line.phone)}
                      className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-stone-300 bg-[#faf8f4] text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      {copiedId === line.id ? (
                        <Check className="h-4 w-4 text-[#1d4e3e]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="sr-only" aria-live="polite">
              {copiedId ? 'Helpline number copied to clipboard.' : ''}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8c4a19]">
                    Family Action Tracker
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#1a1f1b]">
                    Document & Follow-Up Checklist
                  </h2>
                </div>

                <span className="font-mono text-sm font-medium tabular-nums text-[#1d4e3e]">
                  {completedCount}/{tasks.length}
                </span>
              </div>

              <form onSubmit={handleAddCustomTask} className="mt-4 flex gap-2">
                <label htmlFor="custom-task-input" className="sr-only">
                  Add a personal family reminder
                </label>
                <input
                  id="custom-task-input"
                  type="text"
                  maxLength={140}
                  value={customTaskTitle}
                  onChange={(e) => setCustomTaskTitle(e.target.value)}
                  placeholder="Add reminder (e.g. Visit ZSB for I-Card)..."
                  className="min-h-[44px] flex-1 rounded-lg border border-stone-300 bg-[#faf8f4] px-3 py-2 text-sm text-[#1a1f1b]"
                />
                <button
                  type="submit"
                  disabled={customTaskTitle.trim().length < 3}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1d4e3e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163d30] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </form>

              {tasks.length === 0 ? (
                <div className="mt-6 rounded-lg border border-stone-200 bg-[#faf8f4] p-6 text-center">
                  <p className="text-sm text-stone-700">
                    No tasks saved yet. Save actions from Sahayak AI or add a reminder above.
                  </p>
                </div>
              ) : (
                <ul className="mt-5 divide-y divide-stone-200">
                  {tasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-start justify-between gap-3 py-3.5"
                    >
                      <label className="flex flex-1 cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => onToggleTask(task.id)}
                          className="mt-1 h-4 w-4 accent-[#1d4e3e] cursor-pointer"
                        />
                        <span>
                          <span
                            className={`block text-sm ${
                              task.completed
                                ? 'line-through text-stone-400'
                                : 'text-[#1a1f1b]'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-stone-500">
                            {task.category}
                          </span>
                        </span>
                      </label>

                      <button
                        type="button"
                        aria-label={`Remove task: ${task.title}`}
                        onClick={() => onDeleteTask(task.id)}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded text-stone-500 hover:bg-stone-100 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex items-center justify-between border-t border-stone-200 pt-4 text-xs text-stone-500">
                <span>Saved privately in this browser</span>
                <button
                  type="button"
                  onClick={onResetTasks}
                  className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-stone-700 hover:text-[#1a1f1b] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restore Defaults</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
