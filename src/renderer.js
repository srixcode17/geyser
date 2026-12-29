const PALETTE = Object.freeze({
  skyTop: '#14110f',
  skyMid: '#241d17',
  skyHorizon: '#3b2b1d',
  sunCore: '#f6d27a',
  sunGlow: 'rgba(230, 162, 60, 0.28)',
  mountainFar: '#1e1915',
  mountainMid: '#29211b',
  mountainNear: '#332820',
  rockBase: '#2c241e',
  rockHighlight: '#4a3b2e',
  bronzeDark: '#5c4322',
  bronze: '#a67932',
  bronzeBright: '#d9a44a',
  charcoal: '#171412',
  amber: '#e69d38',
  steamWhite: '#e8e2d5',
});

export class Renderer {
  render(ctx, width, height, state, elapsedTime) {
    this.drawBackground(ctx, width, height, elapsedTime);
  }

  drawBackground(ctx, width, height, elapsedTime) {
    this.#drawSky(ctx, width, height);
    this.#drawDistantSun(ctx, width, height, elapsedTime);
    this.#drawMountainLayer(ctx, width, height, 0.52, 0.14, PALETTE.mountainFar, 0.0);
    this.#drawMountainLayer(ctx, width, height, 0.62, 0.11, PALETTE.mountainMid, 1.7);
    this.#drawMountainLayer(ctx, width, height, 0.72, 0.08, PALETTE.mountainNear, 3.1);
    this.#drawAtmosphericHaze(ctx, width, height);
  }

  #drawSky(ctx, width, height) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(0.55, PALETTE.skyMid);
    grad.addColorStop(1, PALETTE.skyHorizon);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  #drawDistantSun(ctx, width, height, elapsedTime) {
    const sunX = width * 0.74;
    const sunY = height * 0.24;
    const pulse = Math.sin(elapsedTime * 0.8) * 3;
    const outerRadius = Math.min(width, height) * 0.16 + pulse;
    const innerRadius = Math.min(width, height) * 0.055;

    const glow = ctx.createRadialGradient(sunX, sunY, innerRadius * 0.3, sunX, sunY, outerRadius);
    glow.addColorStop(0, 'rgba(246, 210, 122, 0.65)');
    glow.addColorStop(0.45, PALETTE.sunGlow);
    glow.addColorStop(1, 'rgba(230, 162, 60, 0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, outerRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(sunX, sunY, innerRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  #drawMountainLayer(ctx, width, height, baseRatio, ampRatio, color, phase) {
    const baseY = height * baseRatio;
    const amp = height * ampRatio;
    const step = Math.max(32, Math.floor(width / 18));

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, baseY);

    for (let x = 0; x <= width + step; x += step) {
      const t = (x / width) * Math.PI * 2.5 + phase;
      const ridge =
        Math.sin(t) * amp * 0.55 +
        Math.cos(t * 2.1 + phase) * amp * 0.3 +
        Math.sin(t * 4.3) * amp * 0.15;
      ctx.lineTo(x, baseY - Math.abs(ridge));
    }

    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  #drawAtmosphericHaze(ctx, width, height) {
    const haze = ctx.createLinearGradient(0, height * 0.55, 0, height);
    haze.addColorStop(0, 'rgba(232, 226, 213, 0)');
    haze.addColorStop(1, 'rgba(232, 226, 213, 0.06)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);
  }
}
