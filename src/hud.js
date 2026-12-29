const HUD_PALETTE = Object.freeze({
  panelBg: 'rgba(20, 17, 15, 0.88)',
  bronze: '#a67932',
  bronzeBright: '#d9a44a',
  amber: '#e69d38',
  steamWhite: '#e8e2d5',
  mutedAsh: '#9e9487',
  green: '#5bb86b',
  red: '#d94f3b',
});

export class HUD {
  constructor() {
    this.displayedPressure = 20;
  }

  update(dt, targetPressure) {
    const diff = targetPressure - this.displayedPressure;
    if (Math.abs(diff) < 0.05) {
      this.displayedPressure = targetPressure;
      return;
    }
    const blend = 1 - Math.exp(-10 * dt);
    this.displayedPressure += diff * blend;
  }

  render(ctx, width, height, hudData) {
    this.#drawLevelPanel(ctx, width, hudData);
    this.#drawPressureGauge(ctx, width, hudData);
    this.#drawSolarObjective(ctx, width, hudData);
    this.#drawTutorialBanner(ctx, width, hudData);
    this.#drawVentCooldowns(ctx, width, height, hudData);
    this.#drawControlsHint(ctx, width, height);
    if (hudData.debugMode) {
      this.#drawDebugOverlay(ctx, hudData);
    }
  }

  #drawDebugOverlay(ctx, { pressure, pressureRate, isGeyserSurge, receivers = [], vents = [], geysers = [], reflectorAngle }) {
    const lines = [
      `DEBUG [F3 / ~]`,
      `Pressure: ${pressure.toFixed(1)} (+${pressureRate.toFixed(1)}/s) Surge:${isGeyserSurge}`,
      `Reflector: ${(reflectorAngle * 180 / Math.PI).toFixed(1)}deg`,
      ...receivers.map((r, i) => `R${i + 1}: ${r.energy.toFixed(1)}/${r.maxEnergy} (${r.isCharging ? 'CHG' : 'COOL'})`),
      ...vents.map((v, i) => `V${i + 1}: ${v.isReady ? 'READY' : v.cooldownRemaining.toFixed(1) + 's'}`),
      ...geysers.map((g, i) => `G${i + 1}: ${g.state} (${g.stateTimer.toFixed(1)}s)`),
    ];

    const x = 16;
    const y = 80;
    const w = 250;
    const h = 14 + lines.length * 16;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 10, 10, 0.85)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#5bb86b';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = '#a8e6b4';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x + 8, y + 16 + i * 16);
    }
    ctx.restore();
  }

  #drawTutorialBanner(ctx, width, { tutorialPrompt }) {
    if (!tutorialPrompt) {
      return;
    }
    const bannerW = Math.min(540, width - 32);
    const x = (width - bannerW) / 2;
    const y = 78;

    ctx.save();
    ctx.fillStyle = HUD_PALETTE.panelBg;
    ctx.fillRect(x, y, bannerW, 28);
    ctx.strokeStyle = HUD_PALETTE.bronze;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, bannerW, 28);

    ctx.fillStyle = HUD_PALETTE.bronzeBright;
    ctx.font = width < 640 ? '11px Georgia, serif' : '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(tutorialPrompt, width / 2, y + 18);
    ctx.restore();
  }

  #drawLevelPanel(ctx, width, { levelName, elapsedTime, timeLimit }) {
    const panelW = Math.min(240, Math.max(175, width * 0.24));
    const panelH = 54;
    const x = 16;
    const y = 16;

    const displaySec = timeLimit
      ? Math.max(0, Math.ceil(timeLimit - (elapsedTime || 0)))
      : Math.floor(elapsedTime || 0);
    const mins = String(Math.floor(displaySec / 60)).padStart(2, '0');
    const secs = String(displaySec % 60).padStart(2, '0');
    const timeLabel = timeLimit ? `Remaining: ${mins}:${secs}` : `Time: ${mins}:${secs}`;

    ctx.save();
    ctx.fillStyle = HUD_PALETTE.panelBg;
    ctx.fillRect(x, y, panelW, panelH);
    ctx.strokeStyle = HUD_PALETTE.bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, panelW, panelH);

    ctx.fillStyle = HUD_PALETTE.bronzeBright;
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(levelName || 'Basin I', x + 12, y + 21);

    ctx.fillStyle = timeLimit && displaySec <= 15 ? HUD_PALETTE.red : HUD_PALETTE.steamWhite;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(timeLabel, x + 12, y + 42);
    ctx.restore();
  }

  #drawPressureGauge(ctx, width, { criticalPressure, isGeyserSurge }) {
    const ratio = Math.max(0, Math.min(1, this.displayedPressure / criticalPressure));
    const gaugeW = Math.min(340, Math.max(200, width * 0.36));
    const gaugeH = 16;
    const x = (width - gaugeW) / 2;
    const y = 20;

    const isDanger = ratio >= 0.75;
    const pulse = isDanger ? 0.5 + Math.abs(Math.sin(performance.now() * 0.008)) * 0.5 : 0;

    ctx.save();
    ctx.fillStyle = HUD_PALETTE.panelBg;
    ctx.fillRect(x - 10, y - 8, gaugeW + 20, gaugeH + 32);
    ctx.strokeStyle = isDanger
      ? `rgba(217, 79, 59, ${(0.55 + pulse * 0.45).toFixed(3)})`
      : HUD_PALETTE.bronze;
    ctx.lineWidth = isDanger ? 2.5 : 2;
    ctx.strokeRect(x - 10, y - 8, gaugeW + 20, gaugeH + 32);

    const greenW = gaugeW * 0.5;
    const amberW = gaugeW * 0.3;
    const redW = gaugeW * 0.2;

    ctx.fillStyle = 'rgba(72, 148, 86, 0.35)';
    ctx.fillRect(x, y, greenW, gaugeH);
    ctx.fillStyle = 'rgba(230, 157, 56, 0.35)';
    ctx.fillRect(x + greenW, y, amberW, gaugeH);
    ctx.fillStyle = 'rgba(201, 75, 59, 0.42)';
    ctx.fillRect(x + greenW + amberW, y, redW, gaugeH);

    ctx.fillStyle =
      ratio < 0.5 ? HUD_PALETTE.green : ratio < 0.8 ? HUD_PALETTE.amber : HUD_PALETTE.red;
    ctx.fillRect(x, y, gaugeW * ratio, gaugeH);

    ctx.strokeStyle = '#ff6b57';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + gaugeW, y - 3);
    ctx.lineTo(x + gaugeW, y + gaugeH + 3);
    ctx.stroke();

    ctx.fillStyle = HUD_PALETTE.steamWhite;
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    const surgeTag = isGeyserSurge ? ' — GEYSER SURGE' : '';
    ctx.fillText(
      `STEAM PRESSURE: ${Math.round(this.displayedPressure)} / ${criticalPressure}${surgeTag}`,
      width / 2,
      y + gaugeH + 17
    );
    ctx.restore();
  }

  #drawSolarObjective(ctx, width, { receivers = [], reflectorAngle }) {
    const list = receivers.length ? receivers : [{ progress: 0 }];
    const panelW = Math.min(230, Math.max(175, width * 0.23));
    const panelH = 42 + list.length * 22;
    const x = width - panelW - 16;
    const y = 16;
    const deg = Math.round((reflectorAngle * 180) / Math.PI);

    ctx.save();
    ctx.fillStyle = HUD_PALETTE.panelBg;
    ctx.fillRect(x, y, panelW, panelH);
    ctx.strokeStyle = HUD_PALETTE.bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, panelW, panelH);

    const barW = panelW - 24;
    for (let i = 0; i < list.length; i++) {
      const progress = list[i].progress || 0;
      const pct = Math.round(progress * 100);
      const rowY = y + 18 + i * 22;

      ctx.fillStyle = HUD_PALETTE.steamWhite;
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'left';
      const label = list.length > 1 ? `RECEIVER ${i + 1}: ${pct}%` : `SOLAR CHARGE: ${pct}%`;
      ctx.fillText(label, x + 12, rowY);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(x + 12, rowY + 4, barW, 6);
      ctx.fillStyle = pct >= 100 ? '#f6d27a' : HUD_PALETTE.amber;
      ctx.fillRect(x + 12, rowY + 4, barW * Math.min(1, progress), 6);
    }

    ctx.fillStyle = HUD_PALETTE.mutedAsh;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`Reflector Angle: ${deg}°`, x + 12, y + panelH - 10);
    ctx.restore();
  }

  #drawVentCooldowns(ctx, width, height, { vents }) {
    if (!vents || vents.length === 0) {
      return;
    }
    const pillW = 64;
    const pillH = 26;
    const gap = 10;
    const totalW = vents.length * pillW + (vents.length - 1) * gap;
    const startX = (width - totalW) / 2;
    const y = height - 64;

    ctx.save();
    for (let i = 0; i < vents.length; i++) {
      const v = vents[i];
      const x = startX + i * (pillW + gap);

      ctx.fillStyle = HUD_PALETTE.panelBg;
      ctx.fillRect(x, y, pillW, pillH);
      ctx.strokeStyle = v.isReady ? HUD_PALETTE.amber : '#5c4b3b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, pillW, pillH);

      if (!v.isReady) {
        ctx.fillStyle = 'rgba(230, 157, 56, 0.25)';
        ctx.fillRect(x, y + pillH - 4, pillW * (1 - v.cooldownProgress), 4);
      }

      ctx.fillStyle = v.isReady ? HUD_PALETTE.steamWhite : HUD_PALETTE.mutedAsh;
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      const label = v.isReady ? `V${i + 1} RDY` : `V${i + 1} ${v.cooldownRemaining.toFixed(1)}s`;
      ctx.fillText(label, x + pillW / 2, y + 17);
    }
    ctx.restore();
  }

  #drawControlsHint(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = HUD_PALETTE.mutedAsh;
    ctx.font = width < 640 ? '11px Georgia, serif' : '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'A/D or Drag: Tilt   |   Tab: Switch Reflector   |   1-3 / Space / Click Vent: Release Steam',
      width / 2,
      height - 16
    );
    ctx.restore();
  }
}
