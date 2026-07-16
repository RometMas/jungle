import Phaser from 'phaser';
import { BeatTarget, FLASH_MESSAGES, SECTION_TRANSITIONS, SpecialTargetEvent, generateSpecialTargetEvents } from './beatmap';
import {
  Judgment,
  GameAnalyticsSummary,
  getJudgment,
  getMultiplier,
  JUDGMENT_SCORES,
  JUDGMENT_COLORS,
  TARGET_EMOJI,
  TargetType,
  GOOD_WINDOW,
  ROTTEN_FRUIT_PENALTY,
  BONUS_TARGET_POINTS,
} from '../types/game';
import { getGameplayTimeMs, getGameplayDurationMs } from '../services/audioService';
import {
  emit,
  EVT_JUDGMENT,
  EVT_SCORE,
  EVT_GAME_OVER,
  EVT_PROGRESS,
  EVT_SECTION,
  EVT_FLASH,
  FlashPayload,
  JudgmentPayload,
  ScorePayload,
  SectionPayload,
} from './gameEvents';
import { SAFE_POSITIONS } from './positions';

interface ActiveTarget {
  beatTarget: BeatTarget;
  container: Phaser.GameObjects.Container;
  emojiText: Phaser.GameObjects.Text;
  approachCircle: Phaser.GameObjects.Arc;
  bgCircle: Phaser.GameObjects.Arc;
  processed: boolean;
  spawnTimeMs: number;
  x: number;
  y: number;
  visualRadius: number;
  approachRadius: number;
}

interface FloatingText {
  text: Phaser.GameObjects.Text;
  startTime: number;
}

interface ActiveSpecialTarget {
  event: SpecialTargetEvent;
  container: Phaser.GameObjects.Container;
  mainText: Phaser.GameObjects.Text;
  decorationText?: Phaser.GameObjects.Text;
  background: Phaser.GameObjects.Arc;
  approachCircle?: Phaser.GameObjects.Arc;
  baseRadius: number;
  hitRadius: number;
  processed: boolean;
  bonusMotion?: BonusMotion;
}

interface BonusMotion {
  controlXPercent: number;
  controlYPercent: number;
  wobbleAmplitudePercent: number;
  wobbleFrequency: number;
  phaseOffset: number;
  speedJitter: number;
}

function createCollectedCounters(): Record<TargetType, number> {
  return {
    banana: 0,
    coconut: 0,
    pineapple: 0,
    mango: 0,
  };
}

export class RhythmScene extends Phaser.Scene {
  private activeTargets: ActiveTarget[] = [];
  private floatingTexts: FloatingText[] = [];
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private perfectCount = 0;
  private superCount = 0;
  private goodCount = 0;
  private missCount = 0;
  private collectedByType: Record<TargetType, number> = createCollectedCounters();
  private relicCount = 0;
  private beatmap: BeatTarget[] = [];
  private beatmapIndex = 0;
  private gameActive = false;
  private progressWidth = 0;
  private progressBg!: Phaser.GameObjects.Rectangle;
  private progressFill!: Phaser.GameObjects.Rectangle;
  private totalTargets = 0;
  private sectionTransitionIndex = 0;
  private flashMessageIndex = 0;
  private inputLockedUntilMs = 0;
  private specialEvents: SpecialTargetEvent[] = [];
  private specialEventIndex = 0;
  private activeSpecialTargets: ActiveSpecialTarget[] = [];
  private gameplayClicks = 0;
  private emptyClicks = 0;
  private trapsDisplayed = 0;
  private trapsClicked = 0;
  private bonusesDisplayed = 0;
  private bonusesCaught = 0;
  private lastSectionReached = 1;

  private bg!: Phaser.GameObjects.Rectangle;
  private bgCircles: Phaser.GameObjects.Arc[] = [];

  constructor() {
    super('RhythmScene');
  }

  init(data: { beatmap: BeatTarget[] }) {
    this.beatmap = data.beatmap || [];
    this.beatmapIndex = 0;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.superCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.collectedByType = createCollectedCounters();
    this.relicCount = 0;
    this.activeTargets = [];
    this.floatingTexts = [];
    this.gameActive = true;
    this.totalTargets = this.beatmap.length;
    this.sectionTransitionIndex = 0;
    this.flashMessageIndex = 0;
    this.inputLockedUntilMs = 0;
    this.specialEvents = generateSpecialTargetEvents(getGameplayDurationMs());
    this.specialEventIndex = 0;
    this.activeSpecialTargets = [];
    this.gameplayClicks = 0;
    this.emptyClicks = 0;
    this.trapsDisplayed = 0;
    this.trapsClicked = 0;
    this.bonusesDisplayed = 0;
    this.bonusesCaught = 0;
    this.lastSectionReached = 1;
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bg = this.add.rectangle(w / 2, h / 2, w, h, 0x3a2418);
    this.bg.setDepth(-10);

    this.bgCircles = [];
    for (let i = 0; i < 12; i++) {
      const dx = Math.sin(i * 1.3) * w * 0.4 + w / 2;
      const dy = Math.cos(i * 1.7) * h * 0.35 + h / 2;
      const c = this.add.circle(dx, dy, 30 + (i % 3) * 20, 0x8f7448, 0.2);
      c.setDepth(-5);
      this.bgCircles.push(c);
    }

    this.progressWidth = Math.max(100, w - 40);
    this.progressBg = this.add.rectangle(20, 2, this.progressWidth, 6, 0x1b120d);
    this.progressBg.setOrigin(0, 0);
    this.progressBg.setDepth(100);
    this.progressFill = this.add.rectangle(20, 2, 0, 6, 0xd0aa67);
    this.progressFill.setOrigin(0, 0);
    this.progressFill.setDepth(101);

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.gameActive) return;
      const cam = this.cameras.main;
      const pos = pointer.positionToCamera(cam) as Phaser.Math.Vector2;
      this.handleTap(pos.x, pos.y);
    });

    this.scale.on('resize', this.handleResize, this);
  }

  private getTargetLayout(bt: BeatTarget) {
    const width = Math.max(1, this.scale.width);
    const height = Math.max(1, this.scale.height);
    const minDimension = Math.min(width, height);

    const visualRadius = Phaser.Math.Clamp(
      Math.round(minDimension * 0.07),
      28,
      60
    );

    const approachRadius = Math.round(visualRadius * 1.8);

    const fruitFontSize = Phaser.Math.Clamp(
      Math.round(minDimension * 0.12),
      42,
      86
    );

    const horizontalMargin = approachRadius + 12;
    const topHudHeight = 70;
    const topMargin = topHudHeight + approachRadius + 12;
    const bottomMargin = approachRadius + 12;

    const rawX = (bt.xPercent / 100) * width;
    const rawY = (bt.yPercent / 100) * height;

    const x = Phaser.Math.Clamp(
      rawX,
      horizontalMargin,
      width - horizontalMargin
    );

    const y = Phaser.Math.Clamp(
      rawY,
      topMargin,
      height - bottomMargin
    );

    return {
      width,
      height,
      x,
      y,
      visualRadius,
      approachRadius,
      fruitFontSize,
    };
  }

  private handleResize = (): void => {
    const width = Math.max(1, this.scale.width);
    const height = Math.max(1, this.scale.height);

    this.bg.setPosition(width / 2, height / 2);
    this.bg.setSize(width, height);

    for (let i = 0; i < this.bgCircles.length; i++) {
      const dx = Math.sin(i * 1.3) * width * 0.4 + width / 2;
      const dy = Math.cos(i * 1.7) * height * 0.35 + height / 2;
      this.bgCircles[i].setPosition(dx, dy);
    }

    this.progressWidth = Math.max(100, width - 40);
    this.progressBg.setPosition(20, 2);
    this.progressBg.setSize(this.progressWidth, 6);
    this.progressFill.setPosition(20, 2);

    const durationMs = getGameplayDurationMs();
    const currentTimeMs = getGameplayTimeMs();
    const progress =
      durationMs > 0
        ? Phaser.Math.Clamp(currentTimeMs / durationMs, 0, 1)
        : 0;
    this.progressFill.width = this.progressWidth * progress;

    for (const activeTarget of this.activeTargets) {
      const layout = this.getTargetLayout(activeTarget.beatTarget);

      activeTarget.x = layout.x;
      activeTarget.y = layout.y;
      activeTarget.visualRadius = layout.visualRadius;
      activeTarget.approachRadius = layout.approachRadius;

      activeTarget.container.setPosition(layout.x, layout.y);
      activeTarget.container.setSize(layout.approachRadius * 2, layout.approachRadius * 2);
      activeTarget.bgCircle.setRadius(layout.visualRadius);

      const elapsed = currentTimeMs - activeTarget.spawnTimeMs;
      const approachProgress = Phaser.Math.Clamp(
        elapsed / activeTarget.beatTarget.approachTimeMs,
        0,
        1
      );
      const currentApproachRadius =
        layout.approachRadius +
        (layout.visualRadius - layout.approachRadius) * approachProgress;
      activeTarget.approachCircle.setRadius(currentApproachRadius);
      activeTarget.emojiText.setFontSize(layout.fruitFontSize);
    }

    for (const specialTarget of this.activeSpecialTargets) {
      if (specialTarget.processed) continue;
      const position = this.getSpecialTargetPosition(
        specialTarget.event,
        currentTimeMs,
        specialTarget.bonusMotion
      );
      specialTarget.container.setPosition(position.x, position.y);
      if (specialTarget.event.kind === 'bonus') {
        specialTarget.mainText.setFontSize(position.fontSize);
        specialTarget.decorationText?.setFontSize(Math.max(12, Math.round(position.fontSize * 0.6)));
      } else {
        specialTarget.mainText.setFontSize(position.fontSize);
        specialTarget.decorationText?.setFontSize(Math.max(14, Math.round(position.fontSize * 0.45)));
      }
    }
  };

  update() {
    if (!this.gameActive) return;

    const currentTimeMs = getGameplayTimeMs();
    const durationMs = getGameplayDurationMs();

    if (durationMs > 0) {
      const pct = Math.min(currentTimeMs / durationMs, 1);
      this.progressFill.width = this.progressWidth * pct;
    }

    emit(EVT_PROGRESS, durationMs > 0 ? currentTimeMs / durationMs : 0);

    while (this.sectionTransitionIndex < SECTION_TRANSITIONS.length) {
      const transition = SECTION_TRANSITIONS[this.sectionTransitionIndex];
      if (currentTimeMs < transition.timeMs) {
        break;
      }

      this.inputLockedUntilMs = Math.max(
        this.inputLockedUntilMs,
        transition.timeMs + transition.durationMs
      );

      this.clearActiveSpecialTargets();

      emit(EVT_SECTION, {
        id: transition.id,
        title: transition.title,
        subtitle: transition.subtitle,
        emoji: transition.emoji,
        animation: transition.animation,
        durationMs: transition.durationMs,
      } as SectionPayload);

      this.lastSectionReached = Math.max(
        this.lastSectionReached,
        Math.min(SECTION_TRANSITIONS.length + 1, this.sectionTransitionIndex + 2)
      );

      this.sectionTransitionIndex++;
    }

    while (this.flashMessageIndex < FLASH_MESSAGES.length) {
      const flash = FLASH_MESSAGES[this.flashMessageIndex];
      if (currentTimeMs < flash.timeMs) {
        break;
      }

      emit(EVT_FLASH, {
        id: flash.id,
        text: flash.text,
        durationMs: flash.durationMs,
        xPercent: flash.xPercent,
        yPercent: flash.yPercent,
        rotationDeg: flash.rotationDeg,
      } as FlashPayload);

      this.flashMessageIndex++;
    }

    while (
      this.specialEventIndex < this.specialEvents.length
    ) {
      const event = this.specialEvents[this.specialEventIndex];
      if (currentTimeMs < event.timeMs) {
        break;
      }

      if (event.timeMs < this.inputLockedUntilMs || currentTimeMs < this.inputLockedUntilMs) {
        this.specialEventIndex++;
        continue;
      }

      const sameTypeActive = this.activeSpecialTargets.some(
        (target) => !target.processed && target.event.kind === event.kind
      );

      if (sameTypeActive) {
        this.specialEventIndex++;
        continue;
      }

      this.spawnSpecialTarget(event);
      this.specialEventIndex++;
    }

    while (this.beatmapIndex < this.beatmap.length) {
      const bt = this.beatmap[this.beatmapIndex];
      if (currentTimeMs >= bt.timeMs - bt.approachTimeMs) {
        this.spawnTarget(bt, currentTimeMs);
        this.beatmapIndex++;
      } else {
        break;
      }
    }

    const toRemove: ActiveTarget[] = [];
    for (const at of this.activeTargets) {
      if (at.processed) continue;

      const elapsed = currentTimeMs - at.spawnTimeMs;
      const progress = Math.min(elapsed / at.beatTarget.approachTimeMs, 1);

      const currentRadius = at.approachRadius + (at.visualRadius - at.approachRadius) * progress;
      at.approachCircle.radius = currentRadius;

      if (progress < 0.5) {
        at.approachCircle.setStrokeStyle(3, 0xeee4cb, 0.7);
      } else if (progress < 0.8) {
        at.approachCircle.setStrokeStyle(3, 0xb78a43, 0.9);
      } else {
        at.approachCircle.setStrokeStyle(4, 0xd0aa67, 1);
      }

      const expirationTimeMs = at.beatTarget.timeMs + GOOD_WINDOW + 80;
      if (currentTimeMs > expirationTimeMs) {
        toRemove.push(at);
      }
    }

    for (const at of toRemove) {
      if (!at.processed) {
        at.processed = true;
        this.missCount++;
        this.combo = 0;
        this.showFloatingText(at.x, at.y, 'RATE', JUDGMENT_COLORS.RATE);
        emit(EVT_SCORE, {
          score: this.score,
          combo: this.combo,
          multiplier: getMultiplier(this.combo),
          judgment: 'RATE',
          progress: 0,
          source: 'rhythm',
          scoreDelta: 0,
        } as ScorePayload);
      }
      at.container.destroy();
    }
    this.activeTargets = this.activeTargets.filter(t => !toRemove.includes(t));

    const expiredSpecialTargets: ActiveSpecialTarget[] = [];
    for (const specialTarget of this.activeSpecialTargets) {
      if (specialTarget.processed) continue;

      if (specialTarget.event.kind === 'rotten' && specialTarget.approachCircle) {
        const elapsed = Math.max(0, currentTimeMs - specialTarget.event.timeMs);
        const progress = Phaser.Math.Clamp(elapsed / specialTarget.event.durationMs, 0, 1);
        const currentRadius = Phaser.Math.Linear(specialTarget.baseRadius * 2, specialTarget.baseRadius, progress);
        specialTarget.approachCircle.setRadius(currentRadius);
      }

      if (specialTarget.event.kind === 'bonus') {
        const movingPosition = this.getSpecialTargetPosition(
          specialTarget.event,
          currentTimeMs,
          specialTarget.bonusMotion
        );
        specialTarget.container.setPosition(movingPosition.x, movingPosition.y);
      }

      if (currentTimeMs > specialTarget.event.timeMs + specialTarget.event.durationMs) {
        specialTarget.processed = true;
        expiredSpecialTargets.push(specialTarget);
      }
    }

    for (const specialTarget of expiredSpecialTargets) {
      specialTarget.container.destroy();
    }
    this.activeSpecialTargets = this.activeSpecialTargets.filter((target) => !expiredSpecialTargets.includes(target));

    const now = this.time.now;
    const ftToRemove: FloatingText[] = [];
    for (const ft of this.floatingTexts) {
      const age = now - ft.startTime;
      if (age > 800) {
        ftToRemove.push(ft);
      } else {
        const alpha = 1 - age / 800;
        ft.text.setAlpha(alpha);
        ft.text.y -= 0.5;
      }
    }
    for (const ft of ftToRemove) {
      ft.text.destroy();
    }
    this.floatingTexts = this.floatingTexts.filter(t => !ftToRemove.includes(t));

    if (currentTimeMs >= durationMs - 200 && this.beatmapIndex >= this.beatmap.length && this.activeTargets.length === 0) {
      this.endGame();
    }
  }

  private spawnTarget(bt: BeatTarget, currentTimeMs: number): void {
    const {
      x,
      y,
      visualRadius,
      approachRadius,
      fruitFontSize,
    } = this.getTargetLayout(bt);

    const bgCircle = this.add.circle(0, 0, visualRadius, 0xd7c59b, 0.22);
    bgCircle.setStrokeStyle(3, 0xb78a43, 0.95);

    const approachCircle = this.add.circle(0, 0, approachRadius);
    approachCircle.setStrokeStyle(3, 0xeee4cb, 0.9);
    approachCircle.setFillStyle(0x000000, 0);

    const emoji = TARGET_EMOJI[bt.type as TargetType];
    const emojiText = this.add.text(0, 0, emoji, { fontSize: `${fruitFontSize}px` });
    emojiText.setOrigin(0.5);

    const cardinalMarks = [
      this.add.text(0, -visualRadius * 0.62, 'N', { fontSize: '12px', color: '#4a3024' }),
      this.add.text(0, visualRadius * 0.62, 'S', { fontSize: '12px', color: '#4a3024' }),
      this.add.text(-visualRadius * 0.62, 0, 'W', { fontSize: '12px', color: '#4a3024' }),
      this.add.text(visualRadius * 0.62, 0, 'E', { fontSize: '12px', color: '#4a3024' }),
    ];
    cardinalMarks.forEach((mark) => mark.setOrigin(0.5));

    const container = this.add.container(x, y, [bgCircle, approachCircle, ...cardinalMarks, emojiText]);
    container.setDepth(10);
    container.setSize(approachRadius * 2, approachRadius * 2);

    this.activeTargets.push({
      beatTarget: bt,
      container,
      emojiText,
      approachCircle,
      bgCircle,
      processed: false,
      spawnTimeMs: currentTimeMs,
      x,
      y,
      visualRadius,
      approachRadius,
    });
  }

  private handleTap(
    pointerX: number,
    pointerY: number
  ): void {
    const currentTimeMs = getGameplayTimeMs();

    if (currentTimeMs < this.inputLockedUntilMs) {
      return;
    }

    this.gameplayClicks++;

    const normalTarget = this.findNormalTargetAt(pointerX, pointerY, currentTimeMs);
    if (normalTarget) {
      this.processTarget(normalTarget);
      return;
    }

    const specialTarget = this.findSpecialTargetAt(pointerX, pointerY);
    if (specialTarget) {
      if (specialTarget.event.kind === 'rotten') {
        this.processRottenTarget(specialTarget);
      } else {
        this.processBonusTarget(specialTarget);
      }
      return;
    }

    if (this.combo > 0) {
      this.combo = 0;

      emit(EVT_SCORE, {
        score: this.score,
        combo: 0,
        multiplier: getMultiplier(0),
        judgment: 'RATE',
        progress: 0,
        source: 'rhythm',
        scoreDelta: 0,
      } as ScorePayload);
    }

    this.emptyClicks++;
  }

  private findNormalTargetAt(
    pointerX: number,
    pointerY: number,
    currentTimeMs: number
  ): ActiveTarget | null {
    let closestTarget: ActiveTarget | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;
    let closestTimeDelta = Number.POSITIVE_INFINITY;

    const minDimension = Math.min(
      this.scale.width,
      this.scale.height
    );

    const touchPadding = Phaser.Math.Clamp(
      Math.round(minDimension * 0.055),
      20,
      38
    );

    for (const activeTarget of this.activeTargets) {
      if (activeTarget.processed) {
        continue;
      }

      const distance = Phaser.Math.Distance.Between(
        pointerX,
        pointerY,
        activeTarget.x,
        activeTarget.y
      );

      const hitRadius = Math.max(
        activeTarget.visualRadius + touchPadding,
        activeTarget.approachCircle.radius
      );

      if (distance > hitRadius) {
        continue;
      }

      const timeDelta = Math.abs(
        currentTimeMs - activeTarget.beatTarget.timeMs
      );

      const isBetterCandidate =
        timeDelta < closestTimeDelta || (
          timeDelta === closestTimeDelta && distance < closestDistance
        );

      if (isBetterCandidate) {
        closestTarget = activeTarget;
        closestDistance = distance;
        closestTimeDelta = timeDelta;
      }
    }

    return closestTarget;
  }

  private findSpecialTargetAt(
    pointerX: number,
    pointerY: number
  ): ActiveSpecialTarget | null {
    let closestTarget: ActiveSpecialTarget | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const specialTarget of this.activeSpecialTargets) {
      if (specialTarget.processed) continue;

      const distance = Phaser.Math.Distance.Between(
        pointerX,
        pointerY,
        specialTarget.container.x,
        specialTarget.container.y
      );

      if (distance > specialTarget.hitRadius) {
        continue;
      }

      if (distance < closestDistance) {
        closestTarget = specialTarget;
        closestDistance = distance;
      }
    }

    return closestTarget;
  }

  private processTarget(at: ActiveTarget) {
    if (at.processed) return;
    at.processed = true;

    const currentTimeMs = getGameplayTimeMs();
    const delta = Math.abs(currentTimeMs - at.beatTarget.timeMs);
    const judgment = getJudgment(delta);
    const basePoints = JUDGMENT_SCORES[judgment];
    const multiplier = getMultiplier(this.combo);
    const points = basePoints * multiplier;

    this.score += points;

    if (judgment === 'RATE') {
      this.missCount++;
      this.combo = 0;
    } else {
      this.collectedByType[at.beatTarget.type]++;
      if (judgment === 'PARFAIT') this.perfectCount++;
      else if (judgment === 'SUPER') this.superCount++;
      else if (judgment === 'BIEN') this.goodCount++;
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    }

    const newMultiplier = getMultiplier(this.combo);

    this.showJudgmentEffect(at, judgment);

    const color = JUDGMENT_COLORS[judgment];
    this.showFloatingText(at.x, at.y, judgment, color);

    emit(EVT_JUDGMENT, { judgment, x: at.x, y: at.y } as JudgmentPayload);
    emit(EVT_SCORE, {
      score: this.score,
      combo: this.combo,
      multiplier: newMultiplier,
      judgment,
      progress: 0,
      source: 'rhythm',
      scoreDelta: points,
    } as ScorePayload);

    at.container.destroy();
    this.activeTargets = this.activeTargets.filter(t => t !== at);
  }

  private spawnSpecialTarget(event: SpecialTargetEvent): void {
    const currentTimeMs = getGameplayTimeMs();
    const bonusMotion = event.kind === 'bonus'
      ? this.createBonusMotion(event)
      : undefined;
    const position = this.getSpecialTargetPosition(event, currentTimeMs, bonusMotion);

    if (event.kind === 'rotten') {
      const radius = Phaser.Math.Clamp(Math.round(Math.min(this.scale.width, this.scale.height) * 0.062), 28, 56);
      const spawnPosition = this.findValidRottenSpawnPosition(position.x, position.y, radius + 16);

      // Si aucune place n'est libre, on annule ce contaminé pour éviter les superpositions.
      if (!spawnPosition) {
        return;
      }

      const background = this.add.circle(0, 0, radius, 0x4a3024, 0.95);
      background.setStrokeStyle(3, 0x712e2a, 1);

      const approachCircle = this.add.circle(0, 0, radius * 2);
      approachCircle.setStrokeStyle(3, 0xd0aa67, 0.9);
      approachCircle.setFillStyle(0x000000, 0);

      const mainText = this.add.text(0, 0, TARGET_EMOJI[event.fruitType as TargetType], {
        fontSize: `${Phaser.Math.Clamp(Math.round(Math.min(this.scale.width, this.scale.height) * 0.10), 38, 72)}px`,
      });
      mainText.setOrigin(0.5);

      const decorationText = this.add.text(-18, -16, '⚠️', {
        fontSize: '18px',
      });
      decorationText.setOrigin(0.5);

      const innerContainer = this.add.container(0, 0, [background, decorationText, mainText]);

      const container = this.add.container(
        spawnPosition.x,
        spawnPosition.y,
        [approachCircle, innerContainer]
      );
      container.setDepth(12);
      container.setSize(radius * 2, radius * 2);

      this.tweens.add({
        targets: innerContainer,
        scaleX: 1.06,
        scaleY: 1.06,
        yoyo: true,
        repeat: -1,
        duration: 320,
      });

      this.activeSpecialTargets.push({
        event,
        container,
        mainText,
        decorationText,
        background,
        approachCircle,
        baseRadius: radius,
        hitRadius: radius + 16,
        processed: false,
      });
      this.trapsDisplayed++;
      return;
    }

    const bonusRadius = Phaser.Math.Clamp(Math.round(Math.min(this.scale.width, this.scale.height) * 0.045), 22, 38);
    const background = this.add.circle(0, 0, bonusRadius, 0x2f2119, 0.2);
    background.setStrokeStyle(3, 0xb78a43, 0.95);

    const mainText = this.add.text(0, 0, '🗿', {
      fontSize: `${Phaser.Math.Clamp(Math.round(Math.min(this.scale.width, this.scale.height) * 0.06), 24, 40)}px`,
    });
    mainText.setOrigin(0.5);

    const decorationText = this.add.text(0, -14, '✦', {
      fontSize: '16px',
    });
    decorationText.setOrigin(0.5);

    const container = this.add.container(position.x, position.y, [background, decorationText, mainText]);
    container.setDepth(12);
    container.setSize(bonusRadius * 2, bonusRadius * 2);

    this.tweens.add({
      targets: container,
      angle: 14,
      yoyo: true,
      repeat: -1,
      duration: 480,
    });

    this.activeSpecialTargets.push({
      event,
      container,
      mainText,
      decorationText,
      background,
      baseRadius: bonusRadius,
      hitRadius: bonusRadius + 14,
      processed: false,
      bonusMotion,
    });
    this.bonusesDisplayed++;
  }

  private findValidRottenSpawnPosition(
    preferredX: number,
    preferredY: number,
    minDistance: number
  ): { x: number; y: number } | null {
    const width = Math.max(1, this.scale.width);
    const height = Math.max(1, this.scale.height);

    const candidates: Array<{ x: number; y: number }> = [
      { x: preferredX, y: preferredY },
      ...Object.values(SAFE_POSITIONS).map((position) => ({
        x: (position.xPercent / 100) * width,
        y: (position.yPercent / 100) * height,
      })),
    ];

    for (const candidate of candidates) {
      if (this.isRottenPositionClear(candidate.x, candidate.y, minDistance)) {
        return candidate;
      }
    }

    return null;
  }

  private isRottenPositionClear(
    x: number,
    y: number,
    minDistance: number
  ): boolean {
    for (const target of this.activeTargets) {
      if (target.processed) continue;

      const distance = Phaser.Math.Distance.Between(x, y, target.x, target.y);
      const requiredDistance = Math.max(minDistance, target.visualRadius + 22);
      if (distance < requiredDistance) {
        return false;
      }
    }

    for (const specialTarget of this.activeSpecialTargets) {
      if (specialTarget.processed) continue;
      if (specialTarget.event.kind === 'rotten') continue;

      const distance = Phaser.Math.Distance.Between(
        x,
        y,
        specialTarget.container.x,
        specialTarget.container.y
      );

      const requiredDistance = Math.max(minDistance, specialTarget.hitRadius + 18);
      if (distance < requiredDistance) {
        return false;
      }
    }

    return true;
  }

  private createBonusMotion(event: SpecialTargetEvent): BonusMotion {
    const midX = (event.startXPercent + event.endXPercent) / 2;
    const midY = (event.startYPercent + event.endYPercent) / 2;

    return {
      controlXPercent: Phaser.Math.Clamp(midX + Phaser.Math.Between(-20, 20), 8, 92),
      controlYPercent: Phaser.Math.Clamp(midY + Phaser.Math.Between(-26, 26), 12, 88),
      wobbleAmplitudePercent: Phaser.Math.FloatBetween(0.8, 2.8),
      wobbleFrequency: Phaser.Math.FloatBetween(2.2, 4.4),
      phaseOffset: Phaser.Math.FloatBetween(0, Math.PI * 2),
      speedJitter: Phaser.Math.FloatBetween(0.92, 1.08),
    };
  }

  private getSpecialTargetPosition(
    event: SpecialTargetEvent,
    currentTimeMs: number,
    bonusMotion?: BonusMotion
  ) {
    const width = Math.max(1, this.scale.width);
    const height = Math.max(1, this.scale.height);
    const minDimension = Math.min(width, height);

    if (event.kind === 'bonus') {
      const elapsed = Math.max(0, currentTimeMs - event.timeMs);
      const effectiveDuration = bonusMotion
        ? Math.max(250, event.durationMs * bonusMotion.speedJitter)
        : event.durationMs;
      const progress = Phaser.Math.Clamp(elapsed / effectiveDuration, 0, 1);

      const controlX = bonusMotion
        ? bonusMotion.controlXPercent
        : (event.startXPercent + event.endXPercent) / 2;
      const controlY = bonusMotion
        ? bonusMotion.controlYPercent
        : (event.startYPercent + event.endYPercent) / 2;

      const inv = 1 - progress;
      const baseX = inv * inv * event.startXPercent
        + 2 * inv * progress * controlX
        + progress * progress * event.endXPercent;
      const baseY = inv * inv * event.startYPercent
        + 2 * inv * progress * controlY
        + progress * progress * event.endYPercent;

      const tangentX = 2 * inv * (controlX - event.startXPercent)
        + 2 * progress * (event.endXPercent - controlX);
      const tangentY = 2 * inv * (controlY - event.startYPercent)
        + 2 * progress * (event.endYPercent - controlY);
      const tangentLength = Math.max(0.0001, Math.sqrt(tangentX * tangentX + tangentY * tangentY));

      const normalX = -tangentY / tangentLength;
      const normalY = tangentX / tangentLength;

      const wobbleAmplitude = bonusMotion ? bonusMotion.wobbleAmplitudePercent : 1.2;
      const wobbleFrequency = bonusMotion ? bonusMotion.wobbleFrequency : 3;
      const wobblePhase = bonusMotion ? bonusMotion.phaseOffset : 0;
      const wobble = Math.sin(progress * Math.PI * 2 * wobbleFrequency + wobblePhase)
        * wobbleAmplitude
        * (1 - progress * 0.2);

      const x = baseX + normalX * wobble;
      const y = baseY + normalY * wobble;

      const clampedX = Phaser.Math.Clamp(x, 10, 90);
      const clampedY = Phaser.Math.Clamp(y, 16, 84);

      return {
        x: (clampedX / 100) * width,
        y: (clampedY / 100) * height,
        fontSize: Phaser.Math.Clamp(Math.round(minDimension * 0.06), 24, 40),
      };
    }

    const clampedX = Phaser.Math.Clamp(event.startXPercent, 8, 92);
    const clampedY = Phaser.Math.Clamp(event.startYPercent, 20, 82);

    return {
      x: (clampedX / 100) * width,
      y: (clampedY / 100) * height,
      fontSize: Phaser.Math.Clamp(Math.round(minDimension * 0.10), 38, 72),
    };
  }

  private processRottenTarget(target: ActiveSpecialTarget): void {
    if (target.processed) return;
    target.processed = true;

    this.score = Math.max(0, this.score - ROTTEN_FRUIT_PENALTY);
    this.combo = 0;
    this.trapsClicked++;

    this.showFloatingText(target.container.x, target.container.y, 'PIÈGE ! -300', '#eee4cb');

    const flash = this.add.circle(target.container.x, target.container.y, 46, 0x68713d, 0.5);
    flash.setDepth(15);
    this.tweens.add({
      targets: flash,
      scaleX: 2.2,
      scaleY: 2.2,
      alpha: 0,
      duration: 420,
      onComplete: () => flash.destroy(),
    });

    emit(EVT_SCORE, {
      score: this.score,
      combo: this.combo,
      multiplier: getMultiplier(this.combo),
      progress: 0,
      source: 'rotten',
      scoreDelta: -ROTTEN_FRUIT_PENALTY,
    } as ScorePayload);

    this.removeSpecialTarget(target);
  }

  private processBonusTarget(target: ActiveSpecialTarget): void {
    if (target.processed) return;
    target.processed = true;

    this.score += BONUS_TARGET_POINTS;
    this.relicCount++;
    this.bonusesCaught++;

    this.showFloatingText(target.container.x, target.container.y, 'RELIQUE TROUVÉE +500', '#d0aa67');

    const flash = this.add.circle(target.container.x, target.container.y, 38, 0xd0aa67, 0.45);
    flash.setDepth(15);
    this.tweens.add({
      targets: flash,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 360,
      onComplete: () => flash.destroy(),
    });

    emit(EVT_SCORE, {
      score: this.score,
      combo: this.combo,
      multiplier: getMultiplier(this.combo),
      progress: 0,
      source: 'bonus',
      scoreDelta: BONUS_TARGET_POINTS,
    } as ScorePayload);

    this.removeSpecialTarget(target);
  }

  private removeSpecialTarget(target: ActiveSpecialTarget): void {
    target.processed = true;
    if (target.container.active) {
      target.container.destroy();
    }
    this.activeSpecialTargets = this.activeSpecialTargets.filter((item) => item !== target);
  }

  private showJudgmentEffect(at: ActiveTarget, judgment: Judgment) {
    const x = at.x;
    const y = at.y;
    const color = JUDGMENT_COLORS[judgment];

    if (judgment === 'PARFAIT') {
      const flash = this.add.circle(x, y, at.visualRadius * 2, Phaser.Display.Color.HexStringToColor(color).color, 0.6);
      flash.setDepth(15);
      this.tweens.add({
        targets: flash,
        scaleX: 2.5,
        scaleY: 2.5,
        alpha: 0,
        duration: 400,
        onComplete: () => flash.destroy(),
      });
    } else if (judgment === 'SUPER') {
      const flash = this.add.circle(x, y, at.visualRadius * 1.6, Phaser.Display.Color.HexStringToColor(color).color, 0.4);
      flash.setDepth(15);
      this.tweens.add({
        targets: flash,
        scaleX: 2,
        scaleY: 2,
        alpha: 0,
        duration: 350,
        onComplete: () => flash.destroy(),
      });
    } else if (judgment === 'BIEN') {
      const flash = this.add.circle(x, y, at.visualRadius * 1.3, Phaser.Display.Color.HexStringToColor(color).color, 0.3);
      flash.setDepth(15);
      this.tweens.add({
        targets: flash,
        scaleX: 1.8,
        scaleY: 1.8,
        alpha: 0,
        duration: 300,
        onComplete: () => flash.destroy(),
      });
    }
  }

  private showFloatingText(x: number, y: number, label: string, color: string) {
    const minDim = Math.min(this.scale.width, this.scale.height);
    const fontSize = Phaser.Math.Clamp(Math.round(minDim * 0.06), 20, 40);

    const text = this.add.text(x, y - 50, label, {
      fontSize: `${fontSize}px`,
      fontFamily: 'Arial, sans-serif',
      color: color,
      stroke: '#000000',
      strokeThickness: 4,
    });
    text.setOrigin(0.5);
    text.setDepth(200);
    this.floatingTexts.push({ text, startTime: this.time.now });
  }

  private endGame() {
    if (!this.gameActive) return;
    this.gameActive = false;

    for (const at of this.activeTargets) {
      at.container.destroy();
    }
    this.activeTargets = [];

    this.clearActiveSpecialTargets();

    const total = this.perfectCount + this.superCount + this.goodCount + this.missCount;
    const accuracy = total > 0
      ? Math.round(((this.perfectCount * 1 + this.superCount * 0.75 + this.goodCount * 0.5) / total) * 10000) / 100
      : 0;

    const analyticsSummary: GameAnalyticsSummary = {
      perfectCount: this.perfectCount,
      superCount: this.superCount,
      goodCount: this.goodCount,
      missCount: this.missCount,
      gameplayClicks: this.gameplayClicks,
      emptyClicks: this.emptyClicks,
      trapsDisplayed: this.trapsDisplayed,
      trapsClicked: this.trapsClicked,
      bonusesDisplayed: this.bonusesDisplayed,
      bonusesCaught: this.bonusesCaught,
      lastSectionReached: this.lastSectionReached,
      durationMs: Math.max(0, Math.round(getGameplayTimeMs())),
    };

    const results = {
      score: this.score,
      perfectCount: this.perfectCount,
      superCount: this.superCount,
      goodCount: this.goodCount,
      missCount: this.missCount,
      currentCombo: this.combo,
      maxCombo: this.maxCombo,
      totalTargets: total,
      accuracy,
      collectedByType: this.collectedByType,
      relicCount: this.relicCount,
      analyticsSummary,
    };

    emit(EVT_GAME_OVER, results);
  }

  shutdown() {
    this.scale.off('resize', this.handleResize, this);

    for (const at of this.activeTargets) {
      at.container.destroy();
    }
    this.activeTargets = [];

    for (const ft of this.floatingTexts) {
      ft.text.destroy();
    }
    this.floatingTexts = [];
    this.activeSpecialTargets = [];
  }

  private clearActiveSpecialTargets(): void {
    for (const target of this.activeSpecialTargets) {
      if (target.container.active) {
        target.container.destroy();
      }
    }
    this.activeSpecialTargets = [];
  }
}
