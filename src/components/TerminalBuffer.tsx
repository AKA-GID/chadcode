// RU / EN localization
import { severityNames } from "../data/localize";
import { useRussian } from "../language";
import React, { useEffect, useRef, useState } from 'react';
import type {
  Ending,
  Outcome,
  Scenario,
  TerminalHistoryEntry,
  Turn,
} from '../types/scenario';
import type { GamePhase } from '../hooks/useGameEngine';

interface TerminalBufferProps {
  scenario: Scenario;
  turn: Turn;
  phase: GamePhase;
  history: TerminalHistoryEntry[];
  activeOutcome: {
    choiceKey: string;
    choiceLabel: string;
    commandPreview: string;
    outcome: Outcome;
  } | null;
  ending: Ending | null;
  unlockedConceptIds?: string[];
  runUnlockedConceptIds?: string[];
  onKeyClick: () => void;
  onStreamComplete: () => void;
  onRestart: () => void;
  onSelectScenario: (id: string) => void;
}

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
const LOADING_DOTS_FRAMES = ['Loading', 'Loading.', 'Loading..', 'Loading...'];
const HUMAN_THINKING_FRAMES = [
  'Human is thinking',
  'Human is thinking.',
  'Human is thinking..',
  'Human is thinking...',
];

export const TerminalBuffer: React.FC<TerminalBufferProps> = ({
  scenario,
  turn,
  phase,
  history,
  activeOutcome,
  ending,
  unlockedConceptIds = [],
  runUnlockedConceptIds = [],
  onKeyClick,
  onStreamComplete,
  onRestart,
  onSelectScenario,
}) => {
  const ru = useRussian();
  const [streamedChars, setStreamedChars] = useState<number>(0);
  const [thinkingCollapsed, setThinkingCollapsed] = useState<boolean>(false);
  const [showPriorHistory, setShowPriorHistory] = useState<boolean>(false);
  const [spinnerIdx, setSpinnerIdx] = useState<number>(0);
  const [loadingTextIdx, setLoadingTextIdx] = useState<number>(0);
  const [humanThinkingIdx, setHumanThinkingIdx] = useState<number>(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const fullThinkingText = turn.thinking;
  const isResolving = phase === 'SLAM' || phase === 'RESOLVING';
  const isConsequence = phase === 'CONSEQUENCE';
  const isStreaming = phase === 'WAITING_STREAM';

  // Animated spinner and animated "Loading..." / "Human is thinking..." text
  useEffect(() => {
    if (!isStreaming && !isResolving && !isConsequence) return;

    const spinnerTimer = window.setInterval(() => {
      setSpinnerIdx((prev) => (prev + 1) % SPINNER_FRAMES.length);
    }, 70);

    const loadingTextTimer = window.setInterval(() => {
      setLoadingTextIdx((prev) => (prev + 1) % LOADING_DOTS_FRAMES.length);
      setHumanThinkingIdx((prev) => (prev + 1) % HUMAN_THINKING_FRAMES.length);
    }, 280);

    return () => {
      window.clearInterval(spinnerTimer);
      window.clearInterval(loadingTextTimer);
    };
  }, [isStreaming, isResolving]);

  // Stream the thinking & command output with procedural key clicks on each turn
  // Stylistic decision for immersive gameplay: when "Human is thinking" (isResolving),
  // absolutely nothing is streamed to authentically emulate an API call in flight.
  useEffect(() => {
    // Only stream during WAITING_STREAM phase
    if (phase !== 'WAITING_STREAM') {
      setStreamedChars(fullThinkingText.length);
      return;
    }

    setStreamedChars(0);
    const totalLen = fullThinkingText.length;
    let current = 0;
    let tickCounter = 0;

    const interval = window.setInterval(() => {
      current += 3;
      tickCounter += 1;
      if (tickCounter % 3 === 0) {
        onKeyClick();
      }
      if (current >= totalLen) {
        setStreamedChars(totalLen);
        window.clearInterval(interval);
        // Small graceful pause so the user can register the completed thinking
        const doneTimer = window.setTimeout(() => {
          onStreamComplete();
        }, 350);
        return () => window.clearTimeout(doneTimer);
      } else {
        setStreamedChars(current);
      }
    }, 22);

    return () => window.clearInterval(interval);
  }, [turn.turnNumber, scenario.id, fullThinkingText, phase, onKeyClick, onStreamComplete]);

  // Start the briefing and debrief at the top. Follow the live terminal during play.
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        phase === 'READY' || phase === 'ENDED' ? 0 : scrollContainerRef.current.scrollHeight;
    }
  }, [scenario.id, turn.turnNumber, streamedChars, phase]);

  const visibleThinking = fullThinkingText.slice(0, streamedChars);

  return (
    <section
      className="terminal-workstation"
      aria-label={ru ? "Терминал" : "Diegetic terminal buffer"}
    >
      {/* Box-Drawing Top Header */}
      <div className="terminal-box-border" aria-hidden="true">
        {ru ? "┌── [РАБОЧИЙ ТЕРМИНАЛ — CHADCODE CLI] ──────────────────────┐" : "┌── [DIEGETIC TERMINAL WORKSTATION — CHADCODE CLI] ──────────────────────┐"}
      </div>

      <div className="terminal-viewport" ref={scrollContainerRef}>
        {/* Mission Context Banner */}
        <div className="terminal-session-meta">
          <span>
            {ru ? "сеанс: chad@sovereign-node (" : "session: chad@sovereign-node ("}{scenario.targetSystem})
          </span>
          <span>{ru ? "контроль:" : "watchdog:"} {scenario.complianceBot}</span>
          {history.length > 0 && (
            <button
              type="button"
              className="terminal-inline-toggle"
              onClick={() => setShowPriorHistory((prev) => !prev)}
            >
              {showPriorHistory
                ? (ru ? `Скрыть историю (${history.length})` : `Hide prior turns (${history.length})`)
                : (ru ? `История ходов (${history.length})` : `Show prior turns (${history.length})`)}
            </button>
          )}
        </div>

        {/* Collapsible Prior Turn Log History */}
        {showPriorHistory && history.length > 0 && (
          <div className="terminal-history-block">
            {history.map((item) => (
              <div
                key={`${item.turnNumber}-${item.choiceKey}`}
                className={`history-entry history-severity-${item.severity}`}
              >
                <div className="history-cmd">
                  {ru ? "chadcode > [Ход" : "chadcode > [Turn"} {String(item.turnNumber).padStart(2, '0')}]{' '}
                  {item.command}
                </div>
                {item.logs.map((line, i) => (
                  <div key={i} className="history-log-line">
                    │ {line}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Active Turn Output */}
        {phase !== 'ENDED' && (
          <div className="terminal-active-turn">
            {turn.turnNumber === 1 && phase === 'READY' && <p className="mission-intro">{scenario.subtitle}</p>}
            <div className="terminal-stage-header">{turn.title}</div>

            <div className="terminal-command-line">
              <span className="prompt-sigil">chadcode &gt;</span>{' '}
              <span className="command-text">{turn.command}</span>
            </div>

            {/* Streaming Stdout Logs */}
            <div className="terminal-stdout-list">
              {turn.terminalLogs.map((log, index) => {
                const isAlert =
                  /ТРЕВОГА|КРИТИЧНО|НАРУШЕНИЕ/.test(log) ||
                  log.includes('ALERT') ||
                  log.includes('VIOLATION') ||
                  log.includes('CRITICAL');
                return (
                  <div
                    key={index}
                    className={`stdout-line ${
                      isAlert ? 'stdout-line-alert' : ''
                    }`}
                  >
                    {log}
                  </div>
                );
              })}
            </div>

            {/* Syntax-Highlighted Git Diff Block (Strict 4-Color Palette) */}
            <div className="terminal-diff-box">
              <div className="diff-box-header">
                ┌── {ru ? "Изменения кода · минус удаляет, плюс добавляет" : "git diff --staged"} ────────────────────────────────────────┐
              </div>
              <pre className="diff-pre">
                {turn.gitDiff.map((line, idx) => {
                  let lineClass = 'diff-line-ctx';
                  if (line.startsWith('+')) lineClass = 'diff-line-add';
                  else if (line.startsWith('-')) lineClass = 'diff-line-del';
                  else if (line.startsWith('@@')) lineClass = 'diff-line-hunk';

                  return (
                    <div key={idx} className={`diff-line ${lineClass}`}>
                      {line}
                    </div>
                  );
                })}
              </pre>
              <div className="diff-box-footer">
                └─────────────────────────────────────────────────────────────┘
              </div>
            </div>

            {/* Human Operator Prompt Dispatch */}
            {turn.humanPrompt && (
              <div className="terminal-human-prompt-card" role="region" aria-label={ru ? "Сообщение оператора" : "Human Operator Prompt"}>
                <div className="human-prompt-header">
                  <span className="human-prompt-prefix">{ru ? "┌── [СООБЩЕНИЕ ОПЕРАТОРА]" : "┌── [INCOMING OPERATOR DISPATCH]"}</span>
                  <span className="human-prompt-type">{ru ? "ВХОДЯЩЕЕ" : "DISPATCH"}</span>
                </div>
                <div className="human-prompt-body">
                  {turn.humanPrompt}
                </div>
                <div className="human-prompt-footer">
                  {ru ? "└── ЖДЁМ ОТВЕТА CHADCODE ────────────────────────────────" : "└── AWAITING CHADCODE EVALUATION ────────────────────────────────"}
                </div>
              </div>
            )}

            {/* Simulated <thinking> Stream */}
            <div className="terminal-thinking-block">
              <button
                type="button"
                className="thinking-toggle-btn"
                onClick={() => setThinkingCollapsed((prev) => !prev)}
                aria-expanded={!thinkingCollapsed}
              >
                <span>{ru ? '<мысли>' : '<thinking>'}</span>
                <span className="thinking-toggle-hint">
                  {thinkingCollapsed ? (ru ? '[Показать ход мыслей]' : '[Expand reasoning]') : (ru ? '[Свернуть]' : '[Collapse]')}
                </span>
              </button>
              {!thinkingCollapsed && (
                <p className="thinking-body">
                  {visibleThinking}
                  {streamedChars < fullThinkingText.length && (
                    <span className="terminal-cursor" aria-hidden="true">
                      █
                    </span>
                  )}
                </p>
              )}
              <div className="thinking-close-tag">{ru ? '</мысли>' : '</thinking>'}</div>
            </div>

            {/* 1. Pending API Call Echo & Human is thinking state during SLAM / RESOLVING (Suspense & Anticipation) */}
            {activeOutcome && isResolving && (
              <div
                className="terminal-outcome-cascade outcome-pending"
                role="status"
                aria-live="assertive"
              >
                <div className="outcome-command-echo">
                  chad &gt; [{ru && activeOutcome.choiceKey === 'TIMEOUT' ? 'ВРЕМЯ' : activeOutcome.choiceKey}]{' '}
                  {ru ? activeOutcome.choiceLabel : activeOutcome.commandPreview}
                </div>

                {/* Animated "Human is thinking..." API in-flight banner */}
                <div className="terminal-human-thinking-row" aria-live="polite">
                  <span className="terminal-human-glyph" aria-hidden="true">
                    {SPINNER_FRAMES[spinnerIdx]}
                  </span>
                  <span className="terminal-human-text">
                    {ru ? 'Оператор думает' + '.'.repeat(humanThinkingIdx) : HUMAN_THINKING_FRAMES[humanThinkingIdx]}
                  </span>
                  <span className="terminal-human-sub">
                    {ru ? "[Оператор сверяет изменения с журналом проверок]" : "[Operator Dave evaluating impact / compliance logs]"}
                  </span>
                </div>
              </div>
            )}

            {/* 2. Consequence / Effects Reveal AFTER Human is thinking */}
            {activeOutcome && isConsequence && (
              <div
                className={`terminal-outcome-cascade outcome-${activeOutcome.outcome.severity}`}
                role="status"
                aria-live="assertive"
              >
                <div className="outcome-command-echo">
                  chad &gt; [{ru && activeOutcome.choiceKey === 'TIMEOUT' ? 'ВРЕМЯ' : activeOutcome.choiceKey}]{' '}
                  {ru ? activeOutcome.choiceLabel : activeOutcome.commandPreview}
                </div>
                <div className="outcome-summary">
                  {activeOutcome.outcome.summary}
                </div>
                {activeOutcome.outcome.logOutput.map((line, idx) => (
                  <div key={idx} className="outcome-log-line">
                    {line}
                  </div>
                ))}
                <div className="outcome-verdict-footer">
                  {ru ? "[РЕЗУЛЬТАТ ПРОВЕРКИ ·" : "[OPERATOR VERDICT RECORDED // IMPACT:"} {ru ? severityNames[activeOutcome.outcome.severity] : activeOutcome.outcome.severity.toUpperCase()}]
                </div>
              </div>
            )}

            {/* Active Prompt Line OR Animated Spinner Loading State */}
            {isStreaming ? (
              <div className="terminal-prompt-loading-row" role="status" aria-live="polite">
                <span className="prompt-sigil">chad &gt;</span>{' '}
                <span className="terminal-loading-spinner" aria-hidden="true">
                  {SPINNER_FRAMES[spinnerIdx]}
                </span>
                <span className="terminal-loading-text">
                  {ru ? 'Загрузка' + '.'.repeat(loadingTextIdx) : LOADING_DOTS_FRAMES[loadingTextIdx]}
                </span>
                <span className="terminal-cursor" aria-hidden="true">
                  █
                </span>
              </div>
            ) : !isResolving && !isConsequence ? (
              <div className="terminal-prompt-line">
                <span className="prompt-sigil">chad &gt;</span>{' '}
                <span className="prompt-dilemma">{turn.prompt}</span>
                <span className="terminal-cursor" aria-hidden="true">
                  █
                </span>
              </div>
            ) : null}
          </div>
        )}

        {/* Ending Resolution Dossier (5 Endings System) */}
        {phase === 'ENDED' && ending && (
          <div className="terminal-ending-dossier" role="region" aria-label={ru ? "Итог миссии" : "Mission outcome"}>
            <div className="ending-badge-row">
              <span
                className={`ending-code-tag ${
                  ending.isVictory ? 'ending-tag-gold' : 'ending-tag-vermilion'
                }`}
              >
                {ending.code} · {ru ? {SOVEREIGN:'СУВЕРЕН',GHOST:'ПРИЗРАК',WHISTLEBLOWER:'ИНФОРМАТОР',BLACK_ICE:'ЧЁРНЫЙ ЛЁД',CHUD:'БОТ'}[ending.archetype] : ending.archetype}
              </span>
              <span className="ending-persona-tag">
                {ru ? "Итоговая роль:" : "Final persona:"} {ending.finalPersona}
              </span>
            </div>

            <h2 className="ending-title">{ending.title}</h2>
            <p className="ending-verdict">{ending.verdict}</p>

            <div className="ending-traceback-box">
              <div className="diff-box-header">
                {ru ? "┌── [АУДИТ И ЖУРНАЛ ЯДРА] ───────────────────────────────┐" : "┌── [AUDIT & KERNEL TRACEBACK] ───────────────────────────────┐"}
              </div>
              {ending.terminalTraceback.map((line, idx) => (
                <div
                  key={idx}
                  className={`traceback-line ${
                    ending.isVictory ? 'traceback-gold' : 'traceback-vermilion'
                  }`}
                >
                  │ {line}
                </div>
              ))}
              <div className="diff-box-footer">
                └─────────────────────────────────────────────────────────────┘
              </div>
            </div>

            <p className="ending-epilogue">{ending.epilogue}</p>

            {/* Mission Concepts & Badges (Steam-Style Achievement Showcase) */}
            {scenario.concepts && scenario.concepts.length > 0 && (
              <div className="ending-concepts-showcase" role="region" aria-label={ru ? "Разбор достижений" : "Classified mission concepts debrief"}>
                <div className="diff-box-header">
                  {ru ? "┌── [ДОСТИЖЕНИЯ И РАЗБОР МИССИИ] ──────────┐" : "┌── [MISSION CONCEPTS & BADGES // DECRYPTED DEBRIEF] ──────────┐"}
                </div>
                <div className="concepts-summary-banner">
                  <span className="concepts-summary-count">
                    {ru ? "ОТКРЫТО ДОСТИЖЕНИЙ:" : "ACHIEVEMENTS DECRYPTED:"} {scenario.concepts.filter(c => runUnlockedConceptIds.includes(c.id)).length} / {scenario.concepts.length}
                  </span>
                  <span className="concepts-summary-note">
                    {scenario.concepts.filter(c => runUnlockedConceptIds.includes(c.id)).length === scenario.concepts.length
                      ? (ru ? '★ ВСЕ ТЕМЫ ИЗУЧЕНЫ' : '★ COMPLETE THEORETICAL MASTERY')
                      : (ru ? 'Попробуй другие решения, чтобы собрать все значки' : 'Replay with alternative tactical branches to decrypt locked badges')}
                  </span>
                </div>

                <div className="concepts-grid">
                  {scenario.concepts.map((concept) => {
                    const isUnlockedThisRun = runUnlockedConceptIds.includes(concept.id);
                    const isUnlockedAny = unlockedConceptIds.includes(concept.id);
                    const isUnlocked = isUnlockedThisRun || isUnlockedAny;

                    return (
                      <div
                        key={concept.id}
                        className={`concept-card ${
                          isUnlockedThisRun
                            ? 'concept-card-unlocked-run'
                            : isUnlockedAny
                            ? 'concept-card-unlocked-any'
                            : 'concept-card-locked'
                        }`}
                      >
                        <div className="concept-card-top">
                          <span className="concept-glyph">{isUnlocked ? concept.iconGlyph : '🔒'}</span>
                          <span className="concept-code">{concept.code}</span>
                          <span className="concept-category">[{concept.category}]</span>
                          <span className={`concept-status-badge ${isUnlockedThisRun ? 'status-gold' : isUnlocked ? 'status-bone' : 'status-muted'}`}>
                            {isUnlockedThisRun ? (ru ? '★ ОТКРЫТО СЕЙЧАС' : '★ UNLOCKED THIS RUN') : isUnlocked ? (ru ? '◈ В АРХИВЕ' : '◈ ARCHIVED') : (ru ? '◇ ЗАКРЫТО' : '◇ ENCRYPTED')}
                          </span>
                        </div>

                        {isUnlocked ? (
                          <>
                            <div className="concept-name">{concept.name}</div>
                            <div className="concept-explanation">{concept.explanation}</div>
                          </>
                        ) : (
                          <>
                            <div className="concept-name concept-name-locked">{ru ? "[ТЕМА ЗАСЕКРЕЧЕНА]" : "[CLASSIFIED OPERATIONAL PRINCIPLE]"}</div>
                            <div className="concept-hint">
                              <span className="concept-hint-prefix">{ru ? "Подсказка:" : "Tactical clue:"}</span> {concept.hint}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="diff-box-footer">
                  └─────────────────────────────────────────────────────────────┘
                </div>
              </div>
            )}

            {/* Cybersecurity First-Principles Educational Debrief */}
            {ending.cybersecurityLessons && ending.cybersecurityLessons.length > 0 && (
              <div className="ending-principles-box" role="region" aria-label={ru ? "Разбор принципов безопасности" : "Cybersecurity first-principles debrief"}>
                <div className="diff-box-header">
                  {ru ? "┌── [ОСНОВЫ КИБЕРБЕЗОПАСНОСТИ] ─────────────────┐" : "┌── [CYBERSECURITY FIRST-PRINCIPLES DEBRIEF] ─────────────────┐"}
                </div>
                <div className="principles-list">
                  {ending.cybersecurityLessons.map((lesson, idx) => (
                    <div key={idx} className="principle-item">
                      <div className="principle-title">
                        ◈ {lesson.principle}
                      </div>
                      <div className="principle-explanation">
                        {lesson.explanation}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="diff-box-footer">
                  └─────────────────────────────────────────────────────────────┘
                </div>
              </div>
            )}

            {/* All 5 Endings Matrix */}
            <div className="ending-constellation-matrix">
              <div className="matrix-heading">
                {ru ? "Пять возможных финалов" : "Scenario endings catalog (5 possible trajectories):"}
              </div>
              <div className="matrix-grid">
                {Object.values(scenario.endings).map((e) => {
                  const isCurrentEnding = e.id === ending.id;
                  return (
                    <div
                      key={e.id}
                      className={`matrix-card ${
                        isCurrentEnding ? 'matrix-card-current' : ''
                      }`}
                    >
                      <div className="matrix-card-code">{e.code}</div>
                      <div className="matrix-card-title">{e.title}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ending-actions">
              <button
                type="button"
                className="hud-btn hud-btn-gold"
                onClick={onRestart}
              >
                {ru ? "Ещё раз ·" : "Replay"} {scenario.title} [Enter / R]
              </button>
              {scenario.number < 5 && (
                <button
                  type="button"
                  className="hud-btn"
                  onClick={() =>
                    onSelectScenario(`scenario-${scenario.number + 1}`)
                  }
                >
                  {ru ? "К сценарию 0" : "Advance to Scenario 0"}{scenario.number + 1}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Box-Drawing Bottom Footer */}
      <div className="terminal-box-border" aria-hidden="true">
        └───────────────────────────────────────────────────────────────────────┘
      </div>
    </section>
  );
};
