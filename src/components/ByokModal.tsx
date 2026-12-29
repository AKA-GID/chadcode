// RU / EN localization
import { useRussian } from "../language";
import React from 'react';

interface ByokModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ByokModal: React.FC<ByokModalProps> = ({ isOpen, onClose }) => {
  const ru = useRussian();
  React.useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="byok-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="byok-modal-title"
      onClick={onClose}
    >
      <div
        className="byok-modal-prism"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="byok-modal-header">
          <span className="byok-status-pill">{ru ? "Модуль недоступен" : "Locked module · Coming soon"}</span>
          <button
            type="button"
            className="hud-btn"
            onClick={onClose}
            aria-label={ru ? "Закрыть окно" : "Close modal"}
          >
            {ru ? "Закрыть [Esc]" : "Close [Esc]"}
          </button>
        </div>

        <h2 id="byok-modal-title" className="byok-modal-title">
          {ru ? "Генератор сценариев со своим ключом" : "Custom Scenario Generator (BYOK)"}
        </h2>

        <p className="byok-modal-copy">
          {ru ? "Все пять сценариев работают в браузере.\n          Подключение к серверу игры не требуется." : "Day-0 deployments operate strictly in 100% client-side zero-server\n          mode with deterministic static scenarios (Scenarios 01–05)."}
        </p>

        <div className="byok-terminal-preview-container">
          <div className="byok-terminal-preview">
            <div>{ru ? "┌── [ГЕНЕРАТОР СЦЕНАРИЕВ — ЗАКРЫТО] ─────────────────────┐" : "┌── [BYOK SYNTHESIS PIPELINE — LOCKED] ─────────────────────┐"}</div>
            <div>{ru ? "│ Статус    Офлайн, без внешних запросов к API │" : "│ status: OFFLINE (Zero external API calls on Day-0 build) │"}</div>
            <div>{ru ? "│ Структура 10 ходов и 5 вариантов финала    │" : "│ schema: 10-Turn Branching CYOA + 5 Ending Trajectories    │"}</div>
            <div>{ru ? "│ Ключ API Gemini в браузере появится позже │" : "│ mode:   Client-side Gemini API Key vault (Coming Soon...) │"}</div>
            <div>└───────────────────────────────────────────────────────────┘</div>
          </div>
        </div>

        <div className="byok-locked-input-row">
          <input
            type="password"
            disabled
            value=""
            placeholder={ru ? "AIzaSy........................ (Пока недоступно)" : "AIzaSy........................ (Locked — Coming Soon)"}
            className="byok-disabled-input"
            aria-label={ru ? "Поле ключа API заблокировано" : "Locked API key input"}
          />
          <button type="button" disabled className="hud-btn byok-locked-btn">
            {ru ? "Создать сценарий (скоро)" : "Synthesize scenario (Coming soon)"}
          </button>
        </div>
      </div>
    </div>
  );
};
