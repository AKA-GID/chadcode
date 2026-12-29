import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SCENARIO_LIST } from '../src/data/fallbackScenarios.ts';
import { russianScenario, translateView } from '../src/data/localize.ts';

for (const original of SCENARIO_LIST) {
  test(original.id, () => {
    const file = new URL('../public/scenarios/' + original.id + '.json', import.meta.url);
    const downloaded = JSON.parse(readFileSync(file, 'utf8'));
    const ru = russianScenario(original);
    assert.deepEqual(JSON.parse(JSON.stringify(ru)), JSON.parse(JSON.stringify(russianScenario(downloaded))));
    assert.equal(ru.turns.length, 10);
    assert.equal(ru.concepts.length, 5);
    assert.equal(Object.keys(ru.endings).length, 5);
    for (const turn of ru.turns) {
      const source = original.turns[turn.turnNumber - 1];
      assert.equal(turn.timerSec, source.timerSec);
      assert.equal(turn.choices.length, 4);
      assert.equal(turn.terminalLogs.length, source.terminalLogs.length);
      assert.deepEqual(turn.gitDiff, source.gitDiff);
      assert.equal(turn.command, source.command);
      assert.equal(turn.timeoutOutcome.logOutput.length, source.timeoutOutcome.logOutput.length);
      for (const text of [turn.title, turn.thinking, turn.humanPrompt, turn.prompt, ...turn.terminalLogs]) {
        assert.match(text, /[а-яё]/i);
      }
      for (const [j, choice] of turn.choices.entries()) {
        const before = source.choices[j];
        for (const key of ['severity', 'metricsDelta', 'endingId', 'nextTurn', 'conceptUnlock']) {
          assert.deepEqual(choice.outcome[key], before.outcome[key]);
        }
        assert.equal(choice.outcome.logOutput.length, before.outcome.logOutput.length);
        assert.equal(choice.commandPreview, before.commandPreview);
        for (const text of [choice.label, choice.tacticalTag, choice.outcome.summary, ...choice.outcome.logOutput]) {
          assert.match(text, /[а-яё]/i);
        }
        const metrics = { ...original.initialMetrics, ...before.outcome.metricsDelta };
        const view = translateView({
          scenarios: SCENARIO_LIST, currentTurn: source, turnIndex: turn.turnNumber - 1,
          metrics, history: [], commitChoice: c => assert.equal(c, before),
        }, ru);
        assert.match(view.metrics.persona, /[а-яё]/i);
        view.commitChoice(choice);
      }
    }
    for (const ending of Object.values(ru.endings)) {
      assert.equal(ending.isVictory, original.endings[ending.id].isVictory);
      const source = original.endings[ending.id];
      assert.equal(ending.terminalTraceback.length, source.terminalTraceback.length);
      assert.equal(ending.cybersecurityLessons.length, source.cybersecurityLessons.length);
      assert.match(ending.epilogue, /[а-яё]/i);
    }
  });
}
