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
  render(
    ctx,
    viewportWidth,
    viewportHeight,
    worldWidth,
    worldHeight,
    transform,
    state,
    elapsedTime,
    reflectors = [],
    activeReflectorIndex = 0,
    beamStates = [],
    receivers = [],
    vents = null,
    geysers = null
  ) {
    ctx.fillStyle = '#12100e';
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);

    const eruptingGeyser = geysers ? geysers.find((g) => g.isErupting) : null;
    ctx.save();
    ctx.translate(transform.offsetX, transform.offsetY);
    ctx.scale(transform.scale, transform.scale);

    if (eruptingGeyser && state === 'PLAYING') {
      const decay = Math.max(0.25, 1 - eruptingGeyser.stateTimer / eruptingGeyser.eruptDuration);
      const shakeX = Math.sin(elapsedTime * 52) * 4.0 * decay;
      const shakeY = Math.cos(elapsedTime * 61) * 3.0 * decay;
      ctx.translate(shakeX, shakeY);
    }

    this.drawBackground(ctx, worldWidth, worldHeight, elapsedTime);
    this.drawEnvironmentObjects(
      ctx,
      worldWidth,
      worldHeight,
      elapsedTime,
      reflectors,
      activeReflectorIndex,
      beamStates,
      receivers,
      vents,
      geysers
    );
    ctx.restore();
  }

  drawEnvironmentObjects(
    ctx,
    width,
    height,
    elapsedTime,
    reflectors = [],
    activeReflectorIndex = 0,
    beamStates = [],
    receivers = [],
    vents = null,
    geysers = null
  ) {
    this.drawGroundPlatforms(ctx, width, height);
    this.drawSteamVents(ctx, width, height, elapsedTime, vents);
    if (geysers) {
      this.drawGeysers(ctx, elapsedTime, geysers);
    }
    for (const beam of beamStates) {
      this.drawSolarBeams(ctx, beam);
    }
    const refList = reflectors.length ? reflectors : [null];
    for (let i = 0; i < refList.length; i++) {
      this.drawParabolicReflector(ctx, width, height, refList[i], i === activeReflectorIndex);
    }
    const recList = receivers.length ? receivers : [null];
    for (let i = 0; i < recList.length; i++) {
      const rc = recList[i];
      const beam = beamStates.find(
        (b) => rc && b.isHit && Math.hypot(b.endPos.x - rc.x, b.endPos.y - rc.y) <= rc.radius + 4
      ) || null;
      this.drawSolarReceiver(ctx, width, height, elapsedTime, beam, rc);
    }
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

  drawGroundPlatforms(ctx, width, height) {
    const floorY = height * 0.82;

    // Main geothermal basin floor
    ctx.fillStyle = PALETTE.charcoal;
    ctx.fillRect(0, floorY, width, height - floorY);

    ctx.fillStyle = PALETTE.rockBase;
    ctx.fillRect(0, floorY, width, 12);

    // Stepped rocky & bronze-trimmed platforms
    const platforms = [
      { x: width * 0.1, y: floorY - 22, w: width * 0.22, h: 22 },
      { x: width * 0.4, y: floorY - 14, w: width * 0.2, h: 14 },
      { x: width * 0.68, y: floorY - 34, w: width * 0.22, h: 34 },
    ];

    for (const p of platforms) {
      ctx.fillStyle = PALETTE.rockBase;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      ctx.fillStyle = PALETTE.rockHighlight;
      ctx.fillRect(p.x, p.y, p.w, 5);

      ctx.strokeStyle = PALETTE.bronzeDark;
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }
  }

  drawSteamVents(ctx, width, height, elapsedTime, vents = null) {
    const floorY = height * 0.82;
    const ventList = vents || [
      { x: width * 0.34, y: floorY, width: 34, isReady: true, cooldownProgress: 0, burstTimer: 0 },
      { x: width * 0.5, y: floorY - 14, width: 40, isReady: true, cooldownProgress: 0, burstTimer: 0 },
      { x: width * 0.63, y: floorY, width: 32, isReady: true, cooldownProgress: 0, burstTimer: 0 },
    ];

    for (let i = 0; i < ventList.length; i++) {
      const v = ventList[i];
      const w = v.width || 34;

      // Vent rim
      ctx.fillStyle = PALETTE.bronzeDark;
      ctx.fillRect(v.x - w / 2, v.y - 6, w, 8);
      ctx.fillStyle = v.isReady ? PALETTE.amber : '#5c4b3b';
      ctx.fillRect(v.x - w / 2 + 4, v.y - 4, w - 8, 3);

      // Keybind badge
      ctx.fillStyle = v.isReady ? PALETTE.steamWhite : '#7a7064';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`[${i + 1}]`, v.x, v.y + 16);

      // Steam wisps (stronger during active vent burst)
      const wispCount = v.burstTimer > 0 ? 6 : 3;
      for (let s = 0; s < wispCount; s++) {
        const cycle = (elapsedTime * (v.burstTimer > 0 ? 1.4 : 0.6) + i * 0.37 + s * (1 / wispCount)) % 1;
        const wispY = v.y - 10 - cycle * (v.burstTimer > 0 ? 95 : 55);
        const wispX = v.x + Math.sin(elapsedTime * 2 + s + i) * 6;
        const alpha = (1 - cycle) * (v.burstTimer > 0 ? 0.48 : 0.22);

        ctx.fillStyle = `rgba(232, 226, 213, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(wispX, wispY, 6 + cycle * 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawParabolicReflector(ctx, width, height, reflector = null, isActive = true) {
    const pivotX = reflector ? reflector.x : width * 0.21;
    const pivotY = reflector ? reflector.y : height * 0.82 - 50;
    const baseX = pivotX;
    const baseY = pivotY + 28;
    const angle = reflector ? reflector.angle : -0.45;
    const minAngle = reflector ? reflector.minAngle : -1.25;
    const maxAngle = reflector ? reflector.maxAngle : 0.35;

    ctx.save();

    // Pedestal
    ctx.fillStyle = PALETTE.charcoal;
    ctx.fillRect(baseX - 16, baseY - 24, 32, 24);
    ctx.strokeStyle = PALETTE.bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(baseX - 16, baseY - 24, 32, 24);

    // Visual angle indicator arc around pivot
    const isMoving = reflector
      ? Math.abs(reflector.targetAngle - reflector.angle) > 0.01
      : false;
    ctx.strokeStyle = isMoving
      ? 'rgba(246, 210, 122, 0.78)'
      : isActive
        ? 'rgba(230, 157, 56, 0.48)'
        : 'rgba(230, 157, 56, 0.16)';
    ctx.lineWidth = isMoving ? 3 : isActive ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 50, minAngle - Math.PI / 2, maxAngle - Math.PI / 2);
    ctx.stroke();

    // Pivot & tilted parabolic dish
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);

    ctx.strokeStyle = PALETTE.bronzeBright;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 38, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.steamWhite;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 35, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();

    // Focal strut
    ctx.strokeStyle = PALETTE.bronzeDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 36);
    ctx.lineTo(0, 10);
    ctx.stroke();

    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(0, 10, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Angle readout & active reflector badge
    const degrees = Math.round((angle * 180) / Math.PI);
    ctx.save();
    ctx.fillStyle = isActive ? PALETTE.brassBright : PALETTE.steamWhite;
    ctx.font = isActive ? '700 12px Georgia, serif' : '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(isActive ? `▶ ${degrees}°` : `${degrees}°`, pivotX, baseY + 16);
    ctx.restore();
  }

  drawSolarBeams(ctx, beamState) {
    const { sunPos, reflectorPos, endPos, isHit } = beamState;

    ctx.save();

    // Incoming sunbeam with subtle glow
    ctx.strokeStyle = 'rgba(246, 210, 122, 0.14)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(sunPos.x, sunPos.y);
    ctx.lineTo(reflectorPos.x, reflectorPos.y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246, 210, 122, 0.32)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sunPos.x, sunPos.y);
    ctx.lineTo(reflectorPos.x, reflectorPos.y);
    ctx.stroke();

    // Reflected beam outer amber glow
    ctx.shadowColor = '#e69d38';
    ctx.shadowBlur = isHit ? 18 : 12;
    ctx.strokeStyle = isHit ? 'rgba(246, 210, 122, 0.85)' : 'rgba(230, 157, 56, 0.65)';
    ctx.lineWidth = isHit ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(reflectorPos.x, reflectorPos.y);
    ctx.lineTo(endPos.x, endPos.y);
    ctx.stroke();

    // Reflected beam inner bright core
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(reflectorPos.x, reflectorPos.y);
    ctx.lineTo(endPos.x, endPos.y);
    ctx.stroke();

    ctx.restore();
  }

  drawPressureGauge(ctx, width, pressureState) {
    const { pressure, criticalPressure, isGeyserSurge } = pressureState;
    const ratio = Math.max(0, Math.min(1, pressure / criticalPressure));
    const gaugeW = Math.min(340, width * 0.45);
    const gaugeH = 18;
    const x = (width - gaugeW) / 2;
    const y = 24;

    ctx.save();

    // Frame
    ctx.fillStyle = 'rgba(23, 20, 18, 0.88)';
    ctx.fillRect(x - 8, y - 8, gaugeW + 16, gaugeH + 34);
    ctx.strokeStyle = PALETTE.bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 8, y - 8, gaugeW + 16, gaugeH + 34);

    // Green, Amber, Red pressure zones
    const greenW = gaugeW * 0.5;
    const amberW = gaugeW * 0.3;
    const redW = gaugeW * 0.2;

    ctx.fillStyle = 'rgba(72, 148, 86, 0.35)';
    ctx.fillRect(x, y, greenW, gaugeH);
    ctx.fillStyle = 'rgba(230, 157, 56, 0.35)';
    ctx.fillRect(x + greenW, y, amberW, gaugeH);
    ctx.fillStyle = 'rgba(201, 75, 59, 0.42)';
    ctx.fillRect(x + greenW + amberW, y, redW, gaugeH);

    // Active pressure fill
    ctx.fillStyle = ratio < 0.5 ? '#5bb86b' : ratio < 0.8 ? PALETTE.amber : '#d94f3b';
    ctx.fillRect(x, y, gaugeW * ratio, gaugeH);

    // Critical redline marker
    ctx.strokeStyle = '#ff6b57';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + gaugeW, y - 3);
    ctx.lineTo(x + gaugeW, y + gaugeH + 3);
    ctx.stroke();

    // Label
    ctx.fillStyle = PALETTE.steamWhite;
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    const surgeTag = isGeyserSurge ? ' — GEYSER SURGE' : '';
    ctx.fillText(
      `STEAM PRESSURE: ${Math.round(pressure)} / ${criticalPressure}${surgeTag}`,
      width / 2,
      y + gaugeH + 18
    );

    ctx.restore();
  }

  drawGeysers(ctx, elapsedTime, geysers) {
    for (const g of geysers) {
      ctx.save();

      // Fissure base
      ctx.fillStyle = PALETTE.charcoal;
      ctx.fillRect(g.x - g.width / 2, g.y - 6, g.width, 8);
      ctx.strokeStyle = g.isWarning ? '#ff6b57' : PALETTE.bronzeDark;
      ctx.lineWidth = 2;
      ctx.strokeRect(g.x - g.width / 2, g.y - 6, g.width, 8);

      if (g.isWarning) {
        const pulse = 0.4 + Math.abs(Math.sin(elapsedTime * 8)) * 0.5;
        ctx.fillStyle = `rgba(217, 79, 59, ${pulse.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(g.x, g.y - 10, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff9d7a';
        ctx.font = '700 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('ERUPTION!', g.x, g.y - 28);
      } else if (g.isErupting) {
        // Ground-level eruption shockwave ring
        const burstProgress = Math.min(1, g.stateTimer / 0.6);
        if (burstProgress < 1) {
          ctx.strokeStyle = `rgba(232, 226, 213, ${((1 - burstProgress) * 0.65).toFixed(3)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(
            g.x,
            g.y - 4,
            g.width * 0.5 + burstProgress * 36,
            6 + burstProgress * 8,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        // Tall steam plume blocking beam corridor
        const grad = ctx.createLinearGradient(0, g.y, 0, g.y - g.plumeHeight);
        grad.addColorStop(0, 'rgba(232, 226, 213, 0.78)');
        grad.addColorStop(0.7, 'rgba(232, 226, 213, 0.45)');
        grad.addColorStop(1, 'rgba(232, 226, 213, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(g.x - g.width * 0.42, g.y - g.plumeHeight, g.width * 0.84, g.plumeHeight);

        // Rising steam particles
        for (let i = 0; i < 10; i++) {
          const cycle = (elapsedTime * 1.8 + i * 0.1) % 1;
          const py = g.y - cycle * g.plumeHeight;
          const px = g.x + Math.sin(elapsedTime * 9 + i * 1.7) * (g.width * 0.32);
          const alpha = (1 - cycle) * 0.65;
          ctx.fillStyle = `rgba(232, 226, 213, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 8 + cycle * 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  drawSolarReceiver(ctx, width, height, elapsedTime, beamState = null, receiver = null) {
    const coreX = receiver ? receiver.x : width * 0.79;
    const coreYPos = receiver ? receiver.y : height * 0.82 - 34 - 110;
    const baseX = coreX;
    const baseY = coreYPos + 110;
    const towerH = 92;

    ctx.save();
    ctx.translate(baseX, baseY);

    // Support tower
    ctx.fillStyle = PALETTE.charcoal;
    ctx.fillRect(-14, -towerH, 28, towerH);
    ctx.strokeStyle = PALETTE.bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, -towerH, 28, towerH);

    // Collector housing
    const coreY = -towerH - 18;
    ctx.fillStyle = PALETTE.bronzeDark;
    ctx.fillRect(-24, coreY - 16, 48, 32);
    ctx.strokeStyle = PALETTE.bronzeBright;
    ctx.lineWidth = 2;
    ctx.strokeRect(-24, coreY - 16, 48, 32);

    // Glowing amber receiver core & charging feedback
    const alignment = beamState ? beamState.alignment : 0;
    const isHit = beamState ? beamState.isHit : false;
    const progress = receiver ? receiver.progress : 0;
    const isCharging = receiver ? receiver.isCharging : false;
    const isCompleted = receiver ? receiver.isCompleted : false;
    const chargePulse = isCharging ? Math.sin(elapsedTime * 8) * 0.18 : 0;
    const glowAlpha = 0.45 + progress * 0.45 + chargePulse;

    if (alignment > 0.05 || isCompleted) {
      ctx.strokeStyle = isCompleted
        ? '#f6d27a'
        : isHit
          ? 'rgba(246, 210, 122, 0.9)'
          : `rgba(230, 157, 56, ${(alignment * 0.75).toFixed(3)})`;
      ctx.lineWidth = isCompleted || isHit ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, coreY, 22 + alignment * 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Energy charge progress arc
    if (progress > 0) {
      ctx.strokeStyle = isCompleted ? '#fff3cf' : PALETTE.amber;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(
        0,
        coreY,
        29,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * progress
      );
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(230, 157, 56, ${Math.min(1, Math.max(0.2, glowAlpha)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, coreY, 10 + progress * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isCompleted ? '#fff3cf' : PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(0, coreY, 5 + progress * 2, 0, Math.PI * 2);
    ctx.fill();

    if (isCompleted) {
      const ringCycle = (elapsedTime * 0.9) % 1;
      ctx.strokeStyle = `rgba(246, 210, 122, ${((1 - ringCycle) * 0.7).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, coreY, 24 + ringCycle * 18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#f6d27a';
      ctx.font = '700 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('CHARGED', 0, coreY - 38);
    } else if (isCharging) {
      // Limited-count charging sparks (6 sparks)
      for (let i = 0; i < 6; i++) {
        const angle = elapsedTime * 4.5 + (i * Math.PI * 2) / 6;
        const dist = 16 + ((elapsedTime * 22 + i * 7) % 12);
        const sx = Math.cos(angle) * dist;
        const sy = coreY + Math.sin(angle) * dist;
        ctx.fillStyle = '#fff3cf';
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  drawSolarBeams(ctx, beamState) {
    const { sunPos, reflectorPos, endPos, isHit } = beamState;

    ctx.save();

    // Incoming sunbeam with subtle glow
    ctx.strokeStyle = 'rgba(246, 210, 122, 0.14)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(sunPos.x, sunPos.y);
    ctx.lineTo(reflectorPos.x, reflectorPos.y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246, 210, 122, 0.32)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sunPos.x, sunPos.y);
    ctx.lineTo(reflectorPos.x, reflectorPos.y);
    ctx.stroke();

    // Reflected beam outer amber glow
    ctx.shadowColor = '#e69d38';
    ctx.shadowBlur = isHit ? 18 : 12;
    ctx.strokeStyle = isHit ? 'rgba(246, 210, 122, 0.85)' : 'rgba(230, 157, 56, 0.65)';
    ctx.lineWidth = isHit ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(reflectorPos.x, reflectorPos.y);
    ctx.lineTo(endPos.x, endPos.y);
    ctx.stroke();

    // Reflected beam inner bright core
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(reflectorPos.x, reflectorPos.y);
    ctx.lineTo(endPos.x, endPos.y);
    ctx.stroke();

    ctx.restore();
  }

  drawPressureGauge(ctx, width, pressureState) {
    const { pressure, criticalPressure, isGeyserSurge } = pressureState;
    const ratio = Math.max(0, Math.min(1, pressure / criticalPressure));
    const gaugeW = Math.min(340, width * 0.45);
    const gaugeH = 18;
    const x = (width - gaugeW) / 2;
    const y = 24;

    ctx.save();

    // Frame
    ctx.fillStyle = 'rgba(23, 20, 18, 0.88)';
    ctx.fillRect(x - 8, y - 8, gaugeW + 16, gaugeH + 34);
    ctx.strokeStyle = PALETTE.bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 8, y - 8, gaugeW + 16, gaugeH + 34);

    // Green, Amber, Red pressure zones
    const greenW = gaugeW * 0.5;
    const amberW = gaugeW * 0.3;
    const redW = gaugeW * 0.2;

    ctx.fillStyle = 'rgba(72, 148, 86, 0.35)';
    ctx.fillRect(x, y, greenW, gaugeH);
    ctx.fillStyle = 'rgba(230, 157, 56, 0.35)';
    ctx.fillRect(x + greenW, y, amberW, gaugeH);
    ctx.fillStyle = 'rgba(201, 75, 59, 0.42)';
    ctx.fillRect(x + greenW + amberW, y, redW, gaugeH);

    // Active pressure fill
    ctx.fillStyle = ratio < 0.5 ? '#5bb86b' : ratio < 0.8 ? PALETTE.amber : '#d94f3b';
    ctx.fillRect(x, y, gaugeW * ratio, gaugeH);

    // Critical redline marker
    ctx.strokeStyle = '#ff6b57';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + gaugeW, y - 3);
    ctx.lineTo(x + gaugeW, y + gaugeH + 3);
    ctx.stroke();

    // Label
    ctx.fillStyle = PALETTE.steamWhite;
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    const surgeTag = isGeyserSurge ? ' — GEYSER SURGE' : '';
    ctx.fillText(
      `STEAM PRESSURE: ${Math.round(pressure)} / ${criticalPressure}${surgeTag}`,
      width / 2,
      y + gaugeH + 18
    );

    ctx.restore();
  }

  drawGeysers(ctx, elapsedTime, geysers) {
    for (const g of geysers) {
      ctx.save();

      // Fissure base
      ctx.fillStyle = PALETTE.charcoal;
      ctx.fillRect(g.x - g.width / 2, g.y - 6, g.width, 8);
      ctx.strokeStyle = g.isWarning ? '#ff6b57' : PALETTE.bronzeDark;
      ctx.lineWidth = 2;
      ctx.strokeRect(g.x - g.width / 2, g.y - 6, g.width, 8);

      if (g.isWarning) {
        const pulse = 0.4 + Math.abs(Math.sin(elapsedTime * 8)) * 0.5;
        ctx.fillStyle = `rgba(217, 79, 59, ${pulse.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(g.x, g.y - 10, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff9d7a';
        ctx.font = '700 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('ERUPTION!', g.x, g.y - 28);
      } else if (g.isErupting) {
        // Ground-level eruption shockwave ring
        const burstProgress = Math.min(1, g.stateTimer / 0.6);
        if (burstProgress < 1) {
          ctx.strokeStyle = `rgba(232, 226, 213, ${((1 - burstProgress) * 0.65).toFixed(3)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(
            g.x,
            g.y - 4,
            g.width * 0.5 + burstProgress * 36,
            6 + burstProgress * 8,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        // Tall steam plume blocking beam corridor
        const grad = ctx.createLinearGradient(0, g.y, 0, g.y - g.plumeHeight);
        grad.addColorStop(0, 'rgba(232, 226, 213, 0.78)');
        grad.addColorStop(0.7, 'rgba(232, 226, 213, 0.45)');
        grad.addColorStop(1, 'rgba(232, 226, 213, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(g.x - g.width * 0.42, g.y - g.plumeHeight, g.width * 0.84, g.plumeHeight);

        // Rising steam particles
        for (let i = 0; i < 10; i++) {
          const cycle = (elapsedTime * 1.8 + i * 0.1) % 1;
          const py = g.y - cycle * g.plumeHeight;
          const px = g.x + Math.sin(elapsedTime * 9 + i * 1.7) * (g.width * 0.32);
          const alpha = (1 - cycle) * 0.65;
          ctx.fillStyle = `rgba(232, 226, 213, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 8 + cycle * 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }
}
