import { useEffect, useRef, useState } from 'react';
import { EligibilityFinder } from './components/EligibilityFinder.tsx';
import { Header } from './components/Header.tsx';
import { HelplinesAndChecklist } from './components/HelplinesAndChecklist.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { LetterDrafter } from './components/LetterDrafter.tsx';
import { SahayakAssistant } from './components/SahayakAssistant.tsx';
import { DEFAULT_CHECKLIST_TASKS } from './data/militaryWelfareData.ts';
import type {
  ChecklistTask,
  FamilyRole,
  ServiceBranch,
  SupportLanguage,
} from './shared/types.ts';

const CHECKLIST_STORAGE_KEY = 'sainik_sambal_checklist_v1';
const LARGE_TEXT_STORAGE_KEY = 'sainik_sambal_large_text';

function loadInitialTasks(): ChecklistTask[] {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return [...DEFAULT_CHECKLIST_TASKS];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is ChecklistTask =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.completed === 'boolean',
      );
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return [...DEFAULT_CHECKLIST_TASKS];
}

export default function App() {
  const [language, setLanguage] = useState<SupportLanguage>('english');
  const [role, setRole] = useState<FamilyRole>('veteran_family');
  const [branch, setBranch] = useState<ServiceBranch>('army');
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(LARGE_TEXT_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [tasks, setTasks] = useState<ChecklistTask[]>(loadInitialTasks);
  const sahayakInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
    try {
      window.localStorage.setItem(LARGE_TEXT_STORAGE_KEY, String(largeText));
    } catch {
      // Ignore storage failures
    }
  }, [largeText]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage failures
    }
  }, [tasks]);

  function focusSahayak() {
    const el = document.getElementById('sahayak-assistant');
    el?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => {
      sahayakInputRef.current?.focus();
    }, 300);
  }

  function handleAddTask(title: string, category: string) {
    setTasks((prev) => {
      if (prev.some((item) => item.title.toLowerCase() === title.toLowerCase())) {
        return prev;
      }
      return [
        {
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          category,
          completed: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }

  function handleToggleTask(id: string) {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  }

  function handleDeleteTask(id: string) {
    setTasks((prev) => prev.filter((item) => item.id !== id));
  }

  function handleResetTasks() {
    setTasks([...DEFAULT_CHECKLIST_TASKS]);
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1a1f1b]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#1d4e3e] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Header onAskSahayakClick={focusSahayak} />

      <main id="main-content">
        <HeroSection
          language={language}
          onLanguageChange={setLanguage}
          largeText={largeText}
          onToggleLargeText={() => setLargeText((prev) => !prev)}
          onStartGuidance={focusSahayak}
        />

        <SahayakAssistant
          language={language}
          role={role}
          branch={branch}
          onRoleChange={setRole}
          onBranchChange={setBranch}
          onAddChecklistTask={handleAddTask}
          inputRef={sahayakInputRef}
        />

        <EligibilityFinder
          language={language}
          role={role}
          branch={branch}
          onRoleChange={setRole}
          onBranchChange={setBranch}
          onAddChecklistTask={handleAddTask}
        />

        <LetterDrafter language={language} />

        <HelplinesAndChecklist
          tasks={tasks}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
          onResetTasks={handleResetTasks}
        />
      </main>

      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 text-xs text-stone-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <strong className="font-display text-sm text-[#1a1f1b]">Sainik Sambal</strong> —
            Informational welfare guidance for Indian Armed Forces families. Always confirm final
            submissions via official MoD / KSB / Zila Sainik Board portals.
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <a href="#sahayak-assistant" className="hover:text-[#1a1f1b] hover:underline">
              Sahayak AI
            </a>
            <a href="#eligibility-finder" className="hover:text-[#1a1f1b] hover:underline">
              Benefits
            </a>
            <a href="#letter-drafter" className="hover:text-[#1a1f1b] hover:underline">
              Letters
            </a>
            <a href="#helplines-checklist" className="hover:text-[#1a1f1b] hover:underline">
              Helplines
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
