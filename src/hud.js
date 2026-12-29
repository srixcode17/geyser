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
    this.#drawPressureGauge(ctx, width, hudData);
    this.#drawSolarObjective(ctx, width, hudData);
  }

  #drawPressureGauge(ctx, width, { criticalPressure, isGeyserSurge }) {
    const ratio = Math.max(0, Math.min(1, this.displayedPressure / criticalPressure));
    const gaugeW = Math.min(340, Math.max(200, width * 0.36));
    const gaugeH = 16;
    const x = (width - gaugeW) / 2;
    const y = 20;

    ctx.save();
    ctx.fillStyle = HUD_PALETTE.panelBg;
    ctx.fillRect(x - 10, y - 8, gaugeW + 20, gaugeH + 32);
    ctx.strokeStyle = HUD_PALETTE.bronze;
    ctx.lineWidth = 2;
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

  #drawSolarObjective(ctx, width, { receiverProgress, reflectorAngle }) {
    const panelW = Math.min(220, Math.max(170, width * 0.22));
    const panelH = 62;
    const x = width - panelW - 16;
    const y = 16;
    const pct = Math.round(receiverProgress * 100);
    const deg = Math.round((reflectorAngle * 180) / Math.PI);

    ctx.save();
    ctx.fillStyle = HUD_PALETTE.panelBg;
    ctx.fillRect(x, y, panelW, panelH);
    ctx.strokeStyle = HUD_PALETTE.bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, panelW, panelH);

    ctx.fillStyle = HUD_PALETTE.steamWhite;
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SOLAR CHARGE: ${pct}%`, x + 12, y + 20);

    // Progress bar
    const barW = panelW - 24;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x + 12, y + 27, barW, 8);
    ctx.fillStyle = pct >= 100 ? '#f6d27a' : HUD_PALETTE.amber;
    ctx.fillRect(x + 12, y + 27, barW * Math.min(1, receiverProgress), 8);

    ctx.fillStyle = HUD_PALETTE.mutedAsh;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`Reflector Angle: ${deg}°`, x + 12, y + 51);
    ctx.restore();
  }
}
