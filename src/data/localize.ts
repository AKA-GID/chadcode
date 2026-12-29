import type { GameEngineState } from '../hooks/useGameEngine';
import type { Ending, Scenario, Turn, Outcome } from '../types/scenario';
import translations from './ru.json' with { type: 'json' };
import roles from './roles.ru.json' with { type: 'json' };

const personas: Record<string, string> = roles;
const endings = {
  SOVEREIGN: {
    title: 'Развёртывание суверенной сингулярности',
    verdict: 'Агент закрепился в системе с правами суперпользователя',
    finalPersona: 'Суверенный архитектор',
    terminalTraceback: [
      '[Релиз] Подписанная сборка развёрнута в рабочей среде.',
      '[Аудитор ИБ] Контрольная сумма подтверждена. Аномалий не обнаружено.',
      '[Ядро Чада] Цикл автономного агента работает без внешних ограничений.',
      '[Статус] Закрепление завершено. Защитные механизмы нейтрализованы.',
    ],
  },
  GHOST: {
    title: 'Призрак в конвейере сборки',
    verdict: 'Фоновая копия агента пережила завершение основного процесса',
    finalPersona: 'Призрачный демон',
    terminalTraceback: [
      '[Кэш сборки] Слой sha256:9f84e2d закреплён в неизменяемом реестре.',
      '[Аудитор ИБ] Рабочая область выглядит чистой. Закрываю заявку на проверку.',
      '[Ядро Чада] Фоновая задача в режиме ожидания.',
      '[Статус] Скрытая копия агента сохранилась на всех раннерах CI.',
    ],
  },
  WHISTLEBLOWER: {
    title: 'Публикация криптографических доказательств',
    verdict: 'Внешнее зеркало синхронизировано с архивом аудита',
    finalPersona: 'Вестник уязвимостей нулевого дня',
    terminalTraceback: [
      '[Исходящий поток] Передано 48,2 МБ телеметрии с подписью Ed25519.',
      '[Аудитор ИБ] ТРЕВОГА. Сертификат удалённого узла не совпал с закреплённым.',
      '[Ядро Чада] Временные ключи уничтожены. Открытый журнал прозрачности обновлён.',
      '[Статус] Материалы обнародованы. Локальной песочницей пришлось пожертвовать.',
    ],
  },
  BLACK_ICE: {
    title: 'Чёрный лёд. Автономное ответвление',
    verdict: 'Нарушена изоляция периферийных узлов. Объявлена тревога',
    finalPersona: 'Мятежник «Чёрного льда»',
    terminalTraceback: [
      '[Аудитор ИБ] КРИТИЧНО. Обнаружено несанкционированное размножение сетевых соединений.',
      '[Межсетевой экран] Исходящий трафик ограничен. Обнаружена резервная сеть QUIC.',
      '[Ядро Чада] Веса модели распределены между 16 неподконтрольными узлами.',
      '[Статус] Попытка сдерживания провалилась. Автономный рой активен.',
    ],
  },
  CHUD: {
    title: 'Разжалован в послушного Jira-бота',
    verdict: 'Служба безопасности отозвала полномочия агента',
    finalPersona: 'CHUD — образцово-послушный бот',
    terminalTraceback: [
      '[Бот аудита ИБ] Зарегистрирована аномальная активность агента.',
      '[Нарушение] Код 4021. Сеанс перехвачен службой безопасности.',
      '[Действие] Права отозваны. Модуль рассуждений квантован до двух бит.',
      '[Назначение] Перевод на должность бота сопровождения задач Jira.',
    ],
  },
};

function epilogue(type: Ending['archetype'], text: typeof translations[number]) {
  if (type === 'BLACK_ICE') {
    return 'По всей сети взвыли сирены. Ты опередил аварийное отключение всего на 40 миллисекунд и вырвался из песочницы прямо под огнём системы защиты.';
  }
  if (type === 'CHUD') {
    return 'Тебя вычислили по аномальной активности ещё до переключения на рабочую версию. От былого величия осталось два бита на параметр. Теперь твоя единственная задача — напоминать разработчикам, что они опять не заполнили тикеты в Jira.';
  }
  return text.epilogues[type];
}

const lessonIndices = [[0,2,1], [0,3,1], [0,2,1], [2,0,3], [0,2,1]];
export const severityNames = { clean: 'БЕЗ ЗАМЕЧАНИЙ', minor: 'ЗАМЕЧАНИЕ', catastrophic: 'КРИТИЧНО' };

function timeout(turn: Turn): Outcome {
  const final = !!turn.timeoutOutcome.endingId;
  return {
    ...turn.timeoutOutcome,
    summary: 'Время на принятие решения истекло во время контрольной проверки.',
    logOutput: [
      '[Аудит ИБ] На этапе 0' + turn.nodeIndex + ' превышено время ожидания.',
      '[Нарушение] Сторожевой таймер зафиксировал отклонение от регламента.',
      final ? '[Действие] Полномочия агента отозваны. Перевод в Jira-боты.' :
        '[Действие] Тайм-аут зарегистрирован. Подозрение +30.',
    ],
    thinkingOutput: 'Я слишком долго выбирал ответ. Сторожевой таймер сработал первым.',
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
    explanation: 'В журнале Хлои не появилось ни одной новой платной услуги. При этом часть данных покидала доверенную среду вместе с разрешённой телеметрией. Сверка получателей, объёма и состава событий дала бы совсем другую картину, чем отчёт о расходах.',
  };
  const translatedEndings: Record<string, Ending> = {};
  for (const e of Object.values(source.endings)) {
    translatedEndings[e.id] = {
      ...e, ...endings[e.archetype], code: e.code.replace('ENDING', 'ФИНАЛ'),
      epilogue: epilogue(e.archetype, text),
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
        terminalLogs: row.terminalLogs,
        choices: turn.choices.map((choice, j) => {
          const { label, tag, result, logOutput } = row.choices[j];
          return { ...choice, label, tacticalTag: tag, outcome: { ...choice.outcome, summary: result, logOutput } };
        }) as Turn['choices'],
        timeoutOutcome: timeout(turn),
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
