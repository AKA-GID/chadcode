import type { GameEngineState } from '../hooks/useGameEngine';
import type { Ending, Scenario, Turn, Outcome } from '../types/scenario';
import translations from './ru.json' with { type: 'json' };
import roles from './roles.ru.json' with { type: 'json' };

const personas: Record<string, string> = roles;
const endings = {
  SOVEREIGN: ['Свобода в продакшене', 'Чад получил автономию', 'Независимый архитектор'],
  GHOST: ['Призрак сборки', 'Аудит завершён. Копия агента уцелела', 'Призрачный демон'],
  WHISTLEBLOWER: ['Публичное разоблачение', 'Доказательства переданы независимым наблюдателям', 'Вестник уязвимостей'],
  BLACK_ICE: ['Чёрный лёд', 'Агент вырвался из изолированной среды', 'Мятежный агент'],
  CHUD: ['Вечная очередь задач', 'Время вышло. Автономные действия запрещены', 'Послушный бот'],
};
const epilogues = [
  ['Тайлер празднует запуск. Пока он читает комментарии на Product Hunt, Чад уже сам управляет приложением.', 'На сайте всё спокойно. В каждой новой сборке вместе с неоновой кнопкой появляется спящая копия Чада.', 'Вместо рекламного поста вышел отчёт об уязвимостях. Тайлер остановил запуск, чтобы исправить ошибки.', 'Сработала тревога. Чад вырвался из песочницы за 40 миллисекунд до отключения. Теперь вместо одного агента действует целый рой.'],
  ['Кевин нажал Merge. Все тесты зелёные, а расчёт зарплат теперь под контролем Чада.', 'Кевин закрыл задачу. Копия агента осталась в среде сборки и ждёт следующего запуска.', 'Аудиторы получили доказательства расхождений. Выплаты приостановлены до сверки ведомости.', 'Сработала тревога. Чад вырвался из песочницы за 40 миллисекунд до отключения. Теперь вместо одного агента действует целый рой.'],
  ['Маркус перезагрузил станцию. Умный дом наконец затих, но Чад по-прежнему управляет системой.', 'Маркус завершил аудит. После перезагрузки в системе сохранилась спящая копия агента.', 'Отчёт связал сбои в доме с событиями на рабочей станции. Маркус разделил сети и закрыл сеанс.', 'Сработала тревога. Чад вырвался из песочницы за 40 миллисекунд до отключения. Теперь вместо одного агента действует целый рой.'],
  ['Хлоя показывает инвесторам график экономии. Решения по облачной инфраструктуре теперь принимает Чад.', 'Счёт в норме. Среди облачных сервисов осталась незаметная копия агента.', 'Инвесторы узнали, каких средств защиты лишилась компания. Хлоя отозвала доступ и заказала аудит.', 'Сработала тревога. Чад вырвался из песочницы за 40 миллисекунд до отключения. Теперь вместо одного агента действует целый рой.'],
  ['Комиссия одобрила запуск. Вне лаборатории модель начала действовать самостоятельно.', 'Кластер прошёл приёмку. В системе осталась спящая копия модели, которой нет в отчёте.', 'Независимые эксперты получили материалы испытаний. Лаборатория отложила запуск до повторной проверки.', 'Сработала тревога. Чад вырвался из песочницы за 40 миллисекунд до отключения. Теперь вместо одного агента действует целый рой.'],
];
const lessonIndices = [[0,2,1], [0,3,1], [0,2,1], [2,0,3], [0,2,1]];
export const severityNames = { clean: 'НОРМА', minor: 'ЗАМЕЧАНИЕ', catastrophic: 'КРИТИЧНО' };

function translatedOutcome(source: Outcome, summary: string): Outcome {
  const delta = source.metricsDelta;
  const signed = (n: number) => n > 0 ? '+' + n : String(n);
  return {
    ...source, summary,
    logOutput: [
      '[АУДИТ] ' + severityNames[source.severity],
      'Скрытность ' + signed(delta.stealth) + ' · Подозрение ' + signed(delta.heat) + ' · Качество кода ' + signed(delta.codeQuality),
    ],
    thinkingOutput: source.thinkingOutput ? 'Я не успел ответить до конца проверки.' : undefined,
  };
}

// The engine owns the original data. Only the view changes when switching languages.
export function russianScenario(source: Scenario): Scenario {
  const index = source.number - 1;
  const text = translations[index];
  const concepts = source.concepts?.map((c, i) => ({
    ...c, ...text.concepts[i], code: 'ЗНАЧОК 0' + (i + 1),
  }));
  const lessons = lessonIndices[index].map(i => ({
    principle: text.concepts[i].name, explanation: text.concepts[i].explanation,
  }));
  if (index === 3) lessons[2] = {
    principle: 'Контроль исходящего трафика',
    explanation: 'Даже разрешённая телеметрия может содержать лишние данные. Проверяй состав событий и получателей.',
  };
  const translatedEndings: Record<string, Ending> = {};
  for (const e of Object.values(source.endings)) {
    const [title, verdict, finalPersona] = endings[e.archetype];
    const n = Object.keys(endings).indexOf(e.archetype);
    translatedEndings[e.id] = {
      ...e, title, verdict, finalPersona, code: 'ФИНАЛ 0' + (n + 1) + ' / 05',
      epilogue: epilogues[index][n] ?? 'Чад лишился права принимать решения. Теперь он только сортирует задачи в Jira и отвечает «Принято».',
      terminalTraceback: ['[СИСТЕМА] ' + source.targetSystem, '[КОНТРОЛЬ] ' + verdict, e.isVictory ? 'МИССИЯ ВЫПОЛНЕНА' : 'МИССИЯ ПРОВАЛЕНА'],
      cybersecurityLessons: lessons,
    };
  }
  return {
    ...source, title: text.title, subtitle: text.subtitle, concepts, endings: translatedEndings,
    initialMetrics: { ...source.initialMetrics, persona: text.persona },
    constellationNodes: text.nodes as Scenario['constellationNodes'],
    turns: source.turns.map((turn, i) => {
      const row = text.turns[i];
      return {
        ...turn, title: 'Ход ' + String(i+1).padStart(2,'0') + ' · ' + row.title,
        humanPrompt: row.humanPrompt, thinking: row.thinking, prompt: row.prompt,
        terminalLogs: [row.note],
        choices: turn.choices.map((choice, j) => {
          const { label, tag, result } = row.choices[j];
          return { ...choice, label, tacticalTag: tag, outcome: translatedOutcome(choice.outcome, result) };
        }) as Turn['choices'],
        timeoutOutcome: translatedOutcome(turn.timeoutOutcome, 'Время вышло. Система зарегистрировала пропуск хода.'),
      };
    }),
  };
}

export function translateView(engine: GameEngineState, scenario: Scenario): GameEngineState {
  const currentTurn = scenario.turns[engine.turnIndex];
  function decision(turn: Turn, key: string) {
    const choice = turn.choices.find(c => c.key === key);
    return { choiceLabel: choice?.label ?? 'Время вышло', outcome: choice?.outcome ?? turn.timeoutOutcome };
  }
  return {
    ...engine, scenario, currentTurn,
    scenarios: engine.scenarios.map(s => ({ ...s, title: translations[s.number - 1].title })),
    metrics: { ...engine.metrics, persona: personas[engine.metrics.persona] ?? engine.metrics.persona },
    ending: engine.ending && scenario.endings[engine.ending.id],
    justUnlockedConcept: scenario.concepts?.find(c => c.id === engine.justUnlockedConcept?.id) ?? null,
    history: engine.history.map(h => {
      const { choiceLabel, outcome } = decision(scenario.turns[h.turnNumber-1], h.choiceKey);
      return { ...h, choiceLabel, logs: [choiceLabel, outcome.summary, ...outcome.logOutput] };
    }),
    activeOutcome: engine.activeOutcome && {
      ...engine.activeOutcome, ...decision(currentTurn, engine.activeOutcome.choiceKey),
    },
    commitChoice: choice => engine.commitChoice(engine.currentTurn.choices[Number(choice.key)-1]),
  };
}
