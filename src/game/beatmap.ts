import {
  TargetType,
  FRUIT_TYPES,
  GOOD_WINDOW,
} from '../types/game';

import { SAFE_POSITIONS } from './positions';
import { FlashPayload, SectionPayload } from './gameEvents';

export type SpecialTargetKind =
  | 'rotten'
  | 'bonus';

export interface SpecialTargetEvent {
  id: string;
  kind: SpecialTargetKind;
  timeMs: number;
  durationMs: number;
  startXPercent: number;
  startYPercent: number;
  endXPercent: number;
  endYPercent: number;
  fruitType?: TargetType;
}

export interface BeatTarget {
  id: string;
  timeMs: number;
  xPercent: number;
  yPercent: number;
  type: TargetType;
  approachTimeMs: number;
}

export interface TimedSectionTransition
  extends SectionPayload {
  timeMs: number;
}

export interface TimedFlashMessage
  extends FlashPayload {
  timeMs: number;
}

const SECTION_TRANSITION_DURATION_MS = 2800;
const RHYTHM_BPM = 100.45;
const RHYTHM_BEAT_MS = 60000 / RHYTHM_BPM;
const RHYTHM_ANCHOR_MS = 43;
const RHYTHM_GRID_DIVISION = 0.5;

function snapToRhythm(
  timeMs: number,
  division: number = RHYTHM_GRID_DIVISION
): number {
  const stepMs = RHYTHM_BEAT_MS * division;
  const snapped = Math.round((timeMs - RHYTHM_ANCHOR_MS) / stepMs) * stepMs + RHYTHM_ANCHOR_MS;
  return Math.max(0, Math.round(snapped));
}

export const SECTION_TRANSITIONS: TimedSectionTransition[] = [
  {
    id: 'jungle-awakens',
    timeMs: snapToRhythm(30000),
    durationMs: SECTION_TRANSITION_DURATION_MS,
    title: 'ÉTAPE 2',
    subtitle: 'LA JUNGLE S’ÉVEILLE • Évite le matériel contaminé',
    emoji: '🐒🍌',
    animation: 'monkey',
  },
  {
    id: 'speed-up',
    timeMs: snapToRhythm(60000),
    durationMs: SECTION_TRANSITION_DURATION_MS,
    title: 'ÉTAPE 3',
    subtitle: 'UNE RELIQUE A ÉTÉ REPÉRÉE • Attrape-la vite',
    emoji: '🦜🌿',
    animation: 'parrot',
  },
  {
    id: 'wild-mode',
    timeMs: snapToRhythm(90000),
    durationMs: SECTION_TRANSITION_DURATION_MS,
    title: 'ÉTAPE 4',
    subtitle: 'TERRITOIRE SAUVAGE • Garde ta série intacte',
    emoji: '🐍',
    animation: 'snake',
  },
  {
    id: 'temple-near',
    timeMs: snapToRhythm(118000),
    durationMs: SECTION_TRANSITION_DURATION_MS,
    title: 'ÉTAPE 5',
    subtitle: 'LE TEMPLE EST PROCHE • Le terrain devient dangereux',
    emoji: '🗿✨',
    animation: 'totem',
  },
  {
    id: 'final-push',
    timeMs: snapToRhythm(150000),
    durationMs: SECTION_TRANSITION_DURATION_MS,
    title: 'DERNIÈRE ÉTAPE',
    subtitle: 'TOUT DONNER • Le temple est juste devant toi',
    emoji: '🍌🥥🍍🥭',
    animation: 'burst',
  },
];

// Messages flash manuels synchronises au rythme.
// Parametrage: timeMs (moment), durationMs, position (x/y en %), rotationDeg.
export const FLASH_MESSAGES: TimedFlashMessage[] = [
  {
    id: 'flash-heinz-fest-01',
    timeMs: snapToRhythm(51800),
    text: 'HEINZ FEST !',
    durationMs: 2000,
    xPercent: 34,
    yPercent: 16,
    rotationDeg: -7,
  },
  {
    id: 'flash-heinz-fest-02',
    timeMs: snapToRhythm(54150),
    text: 'HEINZ FEST !',
    durationMs: 2000,
    xPercent: 72,
    yPercent: 78,
    rotationDeg: 6,
  },
  {
    id: 'flash-tous-ensemble',
    timeMs: snapToRhythm(56700),
    text: 'TOUS ENSEMBLE !',
    durationMs: 2500,
    xPercent: 48,
    yPercent: 14,
    rotationDeg: -4,
  },
  {
    id: 'flash-nous-01',
    timeMs: snapToRhythm(81880),
    text: 'NOUS !',
    durationMs: 2000,
    xPercent: 28,
    yPercent: 82,
    rotationDeg: 8,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(84350),
    text: 'NOUS !',
    durationMs: 2000,
    xPercent: 76,
    yPercent: 18,
    rotationDeg: 5,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(103050),
    text: 'REVEIL LA JUNGLE !',
    durationMs: 2500,
    xPercent: 52,
    yPercent: 76,
    rotationDeg: -6,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(112650),
    text: 'HEINZ FEST !',
    durationMs: 2000,
    xPercent: 32,
    yPercent: 20,
    rotationDeg: 7,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(122250),
    text: 'FAIS RUGIR LA JUNGLE !',
    durationMs: 2500,
    xPercent: 64,
    yPercent: 80,
    rotationDeg: -5,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(146500),
    text: 'REVEIL LA JUNGLE !',
    durationMs: 2500,
    xPercent: 42,
    yPercent: 15,
    rotationDeg: 6,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(156200),
    text: 'HEINZ FEST !',
    durationMs: 2000,
    xPercent: 78,
    yPercent: 77,
    rotationDeg: -8,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(159200),
    text: 'HEINZ FEST !',
    durationMs: 2000,
    xPercent: 40,
    yPercent: 17,
    rotationDeg: -5,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(161150),
    text: 'HEINZ !',
    durationMs: 2000,
    xPercent: 58,
    yPercent: 83,
    rotationDeg: 7,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(166150),
    text: 'A LA CONQUETE !',
    durationMs: 2500,
    xPercent: 68,
    yPercent: 16,
    rotationDeg: 4,
  },
  {
    id: 'flash-nous-02',
    timeMs: snapToRhythm(170700),
    text: 'DE LA JUNGLE !',
    durationMs: 2500,
    xPercent: 36,
    yPercent: 79,
    rotationDeg: -7,
  },
];

const FRUIT_CYCLE: TargetType[] = [
  ...FRUIT_TYPES,
  ...FRUIT_TYPES,
];

const ROTTEN_POSITION_CYCLE: string[] = [
  'topLeft',
  'midRight',
  'bottomLeft',
  'topRight',
  'midLeft',
  'bottomRight',
  'center',
];

const BONUS_TRAJECTORIES: Array<{
  startXPercent: number;
  startYPercent: number;
  endXPercent: number;
  endYPercent: number;
}> = [
  {
    startXPercent: 8,
    startYPercent: 30,
    endXPercent: 92,
    endYPercent: 30,
  },
  {
    startXPercent: 92,
    startYPercent: 52,
    endXPercent: 8,
    endYPercent: 52,
  },
  {
    startXPercent: 8,
    startYPercent: 76,
    endXPercent: 92,
    endYPercent: 28,
  },
  {
    startXPercent: 92,
    startYPercent: 24,
    endXPercent: 8,
    endYPercent: 72,
  },
  {
    startXPercent: 8,
    startYPercent: 70,
    endXPercent: 92,
    endYPercent: 18,
  },
];

interface SpecialStageConfig {
  startMs: number;
  endMs: number;
  rottenIntervalsMs: number[];
  rottenDurationMs: number;
  bonusIntervalsMs?: number[];
  bonusDurationMs?: number;
}

function pick(index: number): TargetType {
  return FRUIT_CYCLE[
    index % FRUIT_CYCLE.length
  ];
}

function pos(key: string) {
  return SAFE_POSITIONS[key];
}

function generateRepeatedPattern(
  startMs: number,
  endMs: number,
  positionPattern: string[],
  intervalPattern: number[],
  baseIdx: number,
  approachTimeMs: number
): BeatTarget[] {
  const targets: BeatTarget[] = [];

  if (
    endMs <= startMs
    || positionPattern.length === 0
    || intervalPattern.length === 0
  ) {
    return targets;
  }

  let currentTime = startMs;
  let patternIndex = 0;
  let targetCounter = 0;

  while (currentTime < endMs) {
    const positionKey =
      positionPattern[
        patternIndex % positionPattern.length
      ];

    const intervalMs =
      intervalPattern[
        patternIndex % intervalPattern.length
      ];

    const position = pos(positionKey);

    targets.push({
      id: `t${baseIdx + targetCounter}`,
      timeMs: snapToRhythm(currentTime),
      xPercent: position.xPercent,
      yPercent: position.yPercent,
      type: pick(baseIdx + targetCounter),
      approachTimeMs,
    });

    targetCounter++;
    patternIndex++;
    currentTime += intervalMs;
  }

  return targets;
}

function overlapsBeatmapTargetTransition(
  target: BeatTarget
): boolean {
  const targetStart =
    target.timeMs - target.approachTimeMs;

  const targetEnd =
    target.timeMs + GOOD_WINDOW + 80;

  return SECTION_TRANSITIONS.some(
    (transition) => {
      const transitionStart =
        transition.timeMs;

      const transitionEnd =
        transition.timeMs
        + transition.durationMs;

      return (
        targetStart < transitionEnd
        && targetEnd > transitionStart
      );
    }
  );
}

function createSpecialTargetEventsForStage(
  config: SpecialStageConfig,
  indexOffset: number
): SpecialTargetEvent[] {
  const events: SpecialTargetEvent[] = [];

  const rottenStart = Math.max(config.startMs + 1800, 2000 + 1200);
  let rottenTime = rottenStart;
  let rottenIndex = 0;

  while (rottenTime < config.endMs - 1200) {
    const visibleEnd = rottenTime + config.rottenDurationMs;
    if (!overlapsSectionTransition(rottenTime, visibleEnd)) {
      events.push({
        id: `special-rotten-${indexOffset}-${events.length}`,
        kind: 'rotten',
        timeMs: snapToRhythm(rottenTime),
        durationMs: config.rottenDurationMs,
        startXPercent: pos(ROTTEN_POSITION_CYCLE[rottenIndex % ROTTEN_POSITION_CYCLE.length]).xPercent,
        startYPercent: pos(ROTTEN_POSITION_CYCLE[rottenIndex % ROTTEN_POSITION_CYCLE.length]).yPercent,
        endXPercent: pos(ROTTEN_POSITION_CYCLE[rottenIndex % ROTTEN_POSITION_CYCLE.length]).xPercent,
        endYPercent: pos(ROTTEN_POSITION_CYCLE[rottenIndex % ROTTEN_POSITION_CYCLE.length]).yPercent,
        fruitType: FRUIT_TYPES[rottenIndex % FRUIT_TYPES.length],
      });
    }

    const interval = config.rottenIntervalsMs[rottenIndex % config.rottenIntervalsMs.length];
    rottenTime += interval;
    rottenIndex++;
  }

  if (config.bonusIntervalsMs && config.bonusDurationMs) {
    let bonusTime = config.startMs + 2200;
    let bonusIndex = 0;

    while (bonusTime < config.endMs - 1200) {
      const visibleEnd = bonusTime + config.bonusDurationMs;
      if (!overlapsSectionTransition(bonusTime, visibleEnd)) {
        const trajectory = BONUS_TRAJECTORIES[bonusIndex % BONUS_TRAJECTORIES.length];
        events.push({
          id: `special-bonus-${indexOffset}-${events.length}`,
          kind: 'bonus',
          timeMs: snapToRhythm(bonusTime),
          durationMs: config.bonusDurationMs,
          startXPercent: trajectory.startXPercent,
          startYPercent: trajectory.startYPercent,
          endXPercent: trajectory.endXPercent,
          endYPercent: trajectory.endYPercent,
        });
      }

      const interval = config.bonusIntervalsMs[bonusIndex % config.bonusIntervalsMs.length];
      bonusTime += interval;
      bonusIndex++;
    }
  }

  return events.sort((firstEvent, secondEvent) => firstEvent.timeMs - secondEvent.timeMs);
}

function overlapsSectionTransition(
  startMs: number,
  endMs: number
): boolean {
  return SECTION_TRANSITIONS.some((transition) => {
    const transitionStart = transition.timeMs;
    const transitionEnd = transition.timeMs + transition.durationMs;
    return startMs < transitionEnd && endMs > transitionStart;
  });
}

export function generateSpecialTargetEvents(
  durationMs: number
): SpecialTargetEvent[] {
  const stageConfigs: SpecialStageConfig[] = [
    {
      startMs: 33000,
      endMs: 59000,
      rottenIntervalsMs: [9000, 9200, 8600, 9000],
      rottenDurationMs: 1800,
    },
    {
      startMs: 63000,
      endMs: 89000,
      rottenIntervalsMs: [7200, 7000, 6800, 7100],
      rottenDurationMs: 1600,
      bonusIntervalsMs: [10800, 11000, 10400, 11200],
      bonusDurationMs: 1400,
    },
    {
      startMs: 93000,
      endMs: 117000,
      rottenIntervalsMs: [6200, 6000, 5800, 6100],
      rottenDurationMs: 1400,
      bonusIntervalsMs: [9000, 9100, 8500, 9000],
      bonusDurationMs: 1150,
    },
    {
      startMs: 121000,
      endMs: 149000,
      rottenIntervalsMs: [5200, 5000, 4800, 5000],
      rottenDurationMs: 1200,
      bonusIntervalsMs: [7200, 7000, 6800, 7000],
      bonusDurationMs: 1000,
    },
    {
      startMs: 153000,
      endMs: Math.max(153000, durationMs - 500),
      rottenIntervalsMs: [4200, 4000, 3900, 4200],
      rottenDurationMs: 1000,
      bonusIntervalsMs: [6000, 5800, 5600, 6000],
      bonusDurationMs: 850,
    },
  ];

  return stageConfigs.flatMap((config, index) =>
    createSpecialTargetEventsForStage(config, index)
  );
}

function section1(
  startMs: number,
  baseIdx: number
): BeatTarget[] {
  return generateRepeatedPattern(
    startMs,
    29000,
    [
      'center',
      'topCenter',
      'bottomCenter',
      'center',
      'midLeft',
      'center',
      'midRight',
      'center',
    ],
    [
      1600,
      1800,
      1700,
      1600,
      1650,
      1800,
      1700,
      1600,
    ],
    baseIdx,
    1000
  );
}

function section2(
  startMs: number,
  baseIdx: number
): BeatTarget[] {
  return generateRepeatedPattern(
    startMs,
    59000,
    [
      'midLeft',
      'midRight',
      'topLeft',
      'topRight',
      'bottomLeft',
      'bottomRight',
      'center',
      'topCenter',
      'bottomCenter',
    ],
    [
      1200,
      1200,
      1150,
      1150,
      1200,
      1200,
      1300,
      1200,
      1200,
    ],
    baseIdx,
    950
  );
}

function section3(
  startMs: number,
  baseIdx: number
): BeatTarget[] {
  return generateRepeatedPattern(
    startMs,
    89000,
    [
      'topLeft',
      'midRight',
      'topRight',
      'midLeft',
      'bottomLeft',
      'bottomRight',
      'topCenter',
      'bottomCenter',
      'center',
    ],
    [
      950,
      900,
      950,
      900,
      950,
      900,
      880,
      880,
      1500,
    ],
    baseIdx,
    900
  );
}

function section4(
  startMs: number,
  baseIdx: number
): BeatTarget[] {
  return generateRepeatedPattern(
    startMs,
    117000,
    [
      'center',
      'topLeft',
      'topRight',
      'bottomLeft',
      'bottomRight',
      'midLeft',
      'midRight',
      'topCenter',
      'bottomCenter',
    ],
    [
      800,
      750,
      750,
      750,
      750,
      750,
      750,
      700,
      700,
    ],
    baseIdx,
    850
  );
}

function section5(
  startMs: number,
  baseIdx: number
): BeatTarget[] {
  return generateRepeatedPattern(
    startMs,
    149000,
    [
      'topLeft',
      'topRight',
      'bottomLeft',
      'bottomRight',
      'midLeft',
      'midRight',
      'topCenter',
      'bottomCenter',
      'center',
    ],
    [
      650,
      600,
      650,
      600,
      550,
      550,
      550,
      550,
      600,
    ],
    baseIdx,
    780
  );
}

function sectionFinal(
  startMs: number,
  endMs: number,
  baseIdx: number
): BeatTarget[] {
  return generateRepeatedPattern(
    startMs,
    endMs,
    [
      'topLeft',
      'bottomRight',
      'topRight',
      'bottomLeft',
      'midLeft',
      'midRight',
      'topCenter',
      'bottomCenter',
      'center',
    ],
    [
      520,
      480,
      520,
      480,
      450,
      500,
      480,
      500,
      550,
    ],
    baseIdx,
    680
  );
}

export function generateBeatmap(
  durationMs: number
): BeatTarget[] {
  const all: BeatTarget[] = [];
  let nextTargetIndex = 0;

  const section1Targets = section1(
    2000,
    nextTargetIndex
  );

  all.push(...section1Targets);
  nextTargetIndex += section1Targets.length;

  /*
   * Transition 1 :
   * 30 000 → 32 800 ms
   *
   * Reprise à 33 000 ms.
   */
  const section2Targets = section2(
    33000,
    nextTargetIndex
  );

  all.push(...section2Targets);
  nextTargetIndex += section2Targets.length;

  /*
   * Transition 2 :
   * 60 000 → 62 800 ms
   *
   * Reprise à 63 000 ms.
   */
  const section3Targets = section3(
    63000,
    nextTargetIndex
  );

  all.push(...section3Targets);
  nextTargetIndex += section3Targets.length;

  /*
   * Transition 3 :
   * 90 000 → 92 800 ms
   *
   * Reprise à 93 000 ms.
   */
  const section4Targets = section4(
    93000,
    nextTargetIndex
  );

  all.push(...section4Targets);
  nextTargetIndex += section4Targets.length;

  /*
   * Transition 4 :
   * 118 000 → 120 800 ms
   *
   * Reprise à 121 000 ms.
   */
  const section5Targets = section5(
    121000,
    nextTargetIndex
  );

  all.push(...section5Targets);
  nextTargetIndex += section5Targets.length;

  /*
   * Transition finale :
   * 150 000 → 152 800 ms
   *
   * Reprise à 153 000 ms.
   */
  const finalStartMs = 153000;

  const finalEndMs = Math.max(
    finalStartMs,
    durationMs - 800
  );

  const finalTargets = sectionFinal(
    finalStartMs,
    finalEndMs,
    nextTargetIndex
  );

  all.push(...finalTargets);
  nextTargetIndex += finalTargets.length;

  /*
   * Cible centrale de fin.
   */
  if (durationMs > 1200) {
    all.push({
      id: `t${nextTargetIndex}`,
      timeMs: snapToRhythm(
        durationMs - 1200
      ),
      xPercent:
        SAFE_POSITIONS.center.xPercent,
      yPercent:
        SAFE_POSITIONS.center.yPercent,
      type: pick(nextTargetIndex),
      approachTimeMs: 700,
    });
  }

  return all
    .filter(
      (target) =>
        target.timeMs < durationMs - 500
    )
    .filter(
      (target) =>
        !overlapsBeatmapTargetTransition(target)
    )
    .sort(
      (firstTarget, secondTarget) =>
        firstTarget.timeMs
        - secondTarget.timeMs
    );
}