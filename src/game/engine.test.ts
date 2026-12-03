import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CENTER_MONITOR_INDEX,
  ILLUMINATED_TARGETS_COUNT,
  MAX_WATER_ERRORS,
  MONITOR_COUNT,
  appendKeypadDigit,
  applyStepMove,
  clearKeypadDigits,
  confirmKeypadEntry,
  createInitialMissionState,
  createRoundState,
  formatWalkPrompt,
  generateCenterNumber,
  generateStepChallenges,
  getWaterFillPercent,
  hideAllDimmedMonitors,
  pickCinematicEnding,
  revealAllDimmedMonitors,
  revealDimmedMonitor,
  selectIlluminatedMonitor,
} from './engine';

function makeSeededRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('all 13 monitors always stay within 0..99 and monitor #7 is the center anchor', () => {
  const rng = makeSeededRng(42);
  for (let i = 0; i < 100; i++) {
    const center = generateCenterNumber(rng);
    assert.ok(center >= 6 && center <= 93, `center ${center} out of safe range`);
    const round = createRoundState(rng);
    assert.equal(round.monitors.length, MONITOR_COUNT);
    assert.equal(round.monitors[CENTER_MONITOR_INDEX].status, 'center');
    assert.equal(round.schwozIndex, CENTER_MONITOR_INDEX);
    for (const m of round.monitors) {
      assert.ok(m.value >= 0 && m.value <= 99, `monitor ${m.index} value ${m.value} out of 0..99`);
      if (m.index !== CENTER_MONITOR_INDEX) {
        assert.equal(m.status, 'dimmed');
      }
    }
  }
});

test('step challenge generator supports 1, 2, or 3 steps with 2 targets for 3-step rounds and 3 targets otherwise', () => {
  const rng = makeSeededRng(101);
  const seenSteps = new Set<number>();
  const seenDirs = new Set<number>();

  for (let i = 0; i < 200; i++) {
    const challenges = generateStepChallenges(rng);
    const firstDir = challenges[0].direction;
    const firstSteps = challenges[0].steps;
    seenSteps.add(firstSteps);
    seenDirs.add(firstDir);

    const expectedCount = firstSteps === 3 ? 2 : ILLUMINATED_TARGETS_COUNT;
    assert.equal(challenges.length, expectedCount);

    const targets = new Set<number>();
    let pos = CENTER_MONITOR_INDEX;
    for (const c of challenges) {
      assert.equal(c.direction, firstDir);
      assert.equal(c.steps, firstSteps);
      assert.ok(c.steps === 1 || c.steps === 2 || c.steps === 3);
      assert.ok(c.direction === 1 || c.direction === -1);
      pos += c.direction * c.steps;
      assert.equal(pos, c.targetIndex);
      assert.ok(pos >= 0 && pos < MONITOR_COUNT);
      assert.notEqual(pos, CENTER_MONITOR_INDEX);
      assert.ok(!targets.has(pos), 'duplicate target monitor');
      targets.add(pos);
    }
  }

  assert.deepEqual([...seenSteps].sort(), [1, 2, 3]);
  assert.deepEqual([...seenDirs].sort(), [-1, 1]);
});

test('walking steps move Schwoz, format signed overlays, and illuminate all target monitors', () => {
  const rng = makeSeededRng(777);
  let round = createRoundState(rng);
  const totalChallenges = round.challenges.length;

  let illuminatedCount = 0;
  for (let cIdx = 0; cIdx < totalChallenges; cIdx++) {
    const challenge = round.challenges[cIdx];
    // Opposite direction must be rejected
    const wrongDir = (challenge.direction * -1) as 1 | -1;
    assert.equal(applyStepMove(round, wrongDir), null);

    for (let step = 1; step <= challenge.steps; step++) {
      const result = applyStepMove(round, challenge.direction);
      assert.ok(result !== null);
      const expectedLabel = challenge.direction === 1 ? `+${step}` : `-${step}`;
      assert.equal(result.stepLabel, expectedLabel);
      assert.equal(
        result.spokenWord,
        step === 1 ? 'uno' : step === 2 ? 'dos' : 'tres'
      );
      round = result.round;
      if (step === challenge.steps) {
        assert.equal(result.completedChallenge, true);
        illuminatedCount++;
        assert.equal(round.monitors[challenge.targetIndex].status, 'illuminated');
      } else {
        assert.equal(result.completedChallenge, false);
      }
      if (cIdx === totalChallenges - 1 && step === challenge.steps) {
        assert.equal(result.allThreeIlluminated, true);
      }
    }
  }

  assert.equal(illuminatedCount, totalChallenges);
  assert.equal(
    round.monitors.filter((m) => m.status === 'illuminated').length,
    totalChallenges
  );
});

test('dimmed monitors can be revealed while staying dimmed, and keypad enforces max 2 digits + full clear', () => {
  const rng = makeSeededRng(99);
  let round = createRoundState(rng);

  // Walk through all 3 challenges
  for (const ch of round.challenges) {
    for (let s = 0; s < ch.steps; s++) {
      const res = applyStepMove(round, ch.direction);
      assert.ok(res);
      round = res.round;
    }
  }

  // Reveal a dimmed monitor
  const dimmedMonitor = round.monitors.find((m) => m.status === 'dimmed');
  assert.ok(dimmedMonitor);
  round = revealDimmedMonitor(round, dimmedMonitor.index);
  assert.equal(round.monitors[dimmedMonitor.index].revealedDimmed, true);
  assert.equal(round.monitors[dimmedMonitor.index].status, 'dimmed');

  // Select an illuminated monitor
  const target = round.monitors.find((m) => m.status === 'illuminated');
  assert.ok(target);
  round = selectIlluminatedMonitor(round, target.index);
  assert.equal(round.selectedMonitorIndex, target.index);

  // Enter up to 2 digits (3rd digit ignored)
  round = appendKeypadDigit(round, '5');
  round = appendKeypadDigit(round, '8');
  round = appendKeypadDigit(round, '9');
  assert.equal(round.monitors[target.index].enteredDigits, '58');

  // Clear erases ALL digits
  round = clearKeypadDigits(round);
  assert.equal(round.monitors[target.index].enteredDigits, '');
});

test('wrong passwords raise water level and drown friend at 3 errors', () => {
  const rng = makeSeededRng(2025);
  let round = createRoundState(rng);

  for (const ch of round.challenges) {
    for (let s = 0; s < ch.steps; s++) {
      const res = applyStepMove(round, ch.direction);
      assert.ok(res);
      round = res.round;
    }
  }

  const target = round.monitors.find((m) => m.status === 'illuminated')!;
  const wrongVal = target.value === 99 ? '98' : String(target.value + 1);

  round = selectIlluminatedMonitor(round, target.index);

  for (let err = 1; err <= MAX_WATER_ERRORS; err++) {
    for (const ch of wrongVal) {
      round = appendKeypadDigit(round, ch);
    }
    const res = confirmKeypadEntry(round);
    round = res.round;
    assert.equal(round.waterErrors, err);
    if (err < MAX_WATER_ERRORS) {
      assert.equal(res.outcome, 'wrong');
      assert.ok(getWaterFillPercent(err) < 100);
    } else {
      assert.equal(res.outcome, 'drowned');
      assert.equal(getWaterFillPercent(err), 100);
    }
  }
});

test('solving all illuminated monitors rescues the friend (both 3-target and 2-target 3-step rounds)', () => {
  const rng = makeSeededRng(314);
  let tested3Step = false;
  let testedOtherStep = false;

  for (let attempt = 0; attempt < 40 && (!tested3Step || !testedOtherStep); attempt++) {
    let round = createRoundState(rng);
    const steps = round.challenges[0].steps;
    const expectedCount = steps === 3 ? 2 : 3;
    assert.equal(round.challenges.length, expectedCount);

    for (const ch of round.challenges) {
      for (let s = 0; s < ch.steps; s++) {
        const res = applyStepMove(round, ch.direction);
        assert.ok(res);
        round = res.round;
      }
    }

    const illuminated = round.monitors.filter((m) => m.status === 'illuminated');
    assert.equal(illuminated.length, expectedCount);

    illuminated.forEach((mon, idx) => {
      round = selectIlluminatedMonitor(round, mon.index);
      for (const digit of String(mon.value)) {
        round = appendKeypadDigit(round, digit);
      }
      const res = confirmKeypadEntry(round);
      round = res.round;
      if (idx < expectedCount - 1) {
        assert.equal(res.outcome, 'correct');
      } else {
        assert.equal(res.outcome, 'friend_saved');
      }
    });

    if (steps === 3) tested3Step = true;
    else testedOtherStep = true;
  }

  assert.equal(tested3Step, true);
  assert.equal(testedOtherStep, true);
});

test('mission shuffles all 4 unique friends and rotates all 3 cinematic endings', () => {
  const rng = makeSeededRng(55);
  const mission = createInitialMissionState([], rng);
  assert.equal(mission.friendOrder.length, 4);
  assert.equal(new Set(mission.friendOrder).size, 4);

  let seen: ('A' | 'B' | 'C')[] = [];
  const picked = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const res = pickCinematicEnding(seen, rng);
    picked.add(res.sequence);
    seen = res.nextSeen;
  }
  assert.equal(picked.size, 3);
});

test('walk prompt formats exact Spanish jump phrases for round start and remaining monitors', () => {
  assert.equal(
    formatWalkPrompt({ direction: 1, steps: 1 }, true),
    'Salta hacia delante una vez'
  );
  assert.equal(
    formatWalkPrompt({ direction: 1, steps: 2 }, true),
    'Salta hacia delante dos veces'
  );
  assert.equal(
    formatWalkPrompt({ direction: 1, steps: 3 }, true),
    'Salta hacia delante tres veces'
  );
  assert.equal(
    formatWalkPrompt({ direction: -1, steps: 1 }, true),
    'Salta hacia atrás una vez'
  );
  assert.equal(
    formatWalkPrompt({ direction: -1, steps: 2 }, true),
    'Salta hacia atrás dos veces'
  );
  assert.equal(
    formatWalkPrompt({ direction: -1, steps: 3 }, true),
    'Salta hacia atrás tres veces'
  );

  assert.equal(formatWalkPrompt({ direction: 1, steps: 1 }, false), 'Salta una vez');
  assert.equal(formatWalkPrompt({ direction: -1, steps: 2 }, false), 'Salta dos veces');
  assert.equal(formatWalkPrompt({ direction: 1, steps: 3 }, false), 'Salta tres veces');
});

test('revealAllDimmedMonitors and hideAllDimmedMonitors toggle all dimmed hints without altering center or illuminated monitors', () => {
  const rng = makeSeededRng(808);
  let round = createRoundState(rng);

  for (const ch of round.challenges) {
    for (let s = 0; s < ch.steps; s++) {
      const res = applyStepMove(round, ch.direction);
      assert.ok(res);
      round = res.round;
    }
  }

  const revealed = revealAllDimmedMonitors(round);
  for (const m of revealed.monitors) {
    if (m.status === 'dimmed') {
      assert.equal(m.revealedDimmed, true);
    } else {
      assert.equal(m.revealedDimmed, false);
    }
  }

  const hidden = hideAllDimmedMonitors(revealed);
  for (const m of hidden.monitors) {
    assert.equal(m.revealedDimmed, false);
  }
});
