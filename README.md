# Vent-Steam Catoptric

A 2D steampunk resource-management puzzle game set in geothermal geyser basins, built with vanilla JavaScript, HTML5 Canvas, and CSS. Players tilt parabolic reflectors to concentrate sunlight onto solar receivers while managing rising geothermal steam pressure and avoiding geyser eruption hazards.

## Features

- **2D Catoptric Reflection Physics**: Real-time ray reflection off tilted parabolic reflectors with receiver hit detection and geyser plume occlusion.
- **Steam Pressure Management**: Dynamic geothermal pressure buildup with periodic geyser surges, configurable critical redline, and cooldown-based steam vents.
- **Two Playable Levels**:
  - **Level 1: Calm Basin** — Guided 4-step tutorial introducing reflector tilting, beam alignment, steam venting, and receiver charging.
  - **Level 2: Twin Geyser Crisis** — Split-lane basin with dual reflectors, dual solar receivers, faster geyser cycles, and a 75-second countdown.
- **Steampunk HUD & Visual Effects**: Animated pressure gauge with green/amber/red zones, receiver charge bars, sunlight glow, charging sparks, eruption shockwaves, and screen shake.
- **Synthesized Web Audio**: Procedural geothermal ambience and sound effects with mute control (`M` or HUD button) and autoplay-safe unlocking.
- **Responsive World Scaling**: Fixed `1280x720` world coordinates scaled uniformly to fit desktop and laptop viewports.

## Controls

| Action | Keyboard | Mouse / Pointer |
| --- | --- | --- |
| Tilt Active Reflector | `A` / `D` or `ArrowLeft` / `ArrowRight` | Click & Drag |
| Switch Reflector (Level 2) | `Tab` | Click near reflector |
| Activate Steam Vent | `1`, `2`, `3`, or `Space` | Click on vent |
| Pause / Resume | `Escape` or `P` | Pause menu buttons |
| Instant Restart | `R` | **Play Again** / **Restart** |
| Toggle Audio | `M` | **Sound: ON / OFF** |
| Toggle Debug Overlay | `F3` or `` ` `` | — |

## Mechanics

1. **Solar Reflection**: Sunlight strikes the parabolic reflector and reflects based on its current angle. Aim the glowing amber beam onto the solar receiver core to charge it.
2. **Receiver Charging**: Sustained beam hits charge the receiver toward 100%. Missing or being blocked by an erupting geyser causes the receiver to cool gradually.
3. **Steam Pressure**: Geothermal pressure rises continuously (faster during geyser surges). Activate steam vents to release pressure before it hits the critical redline (`100`).
4. **Geyser Eruptions**: Geysers cycle through `IDLE`, `WARNING`, `ERUPTING`, and `COOLING`. Erupting plumes temporarily block solar beams.

## Running Locally

Because the project uses ES modules (`type="module"`), serve it over a local HTTP server:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Automated Tests

```powershell
node --test tests/physics.test.js
```

## Gameplay Testing Checklist

- [x] **Main menu**: Title screen displays game name and **Start Game** button.
- [x] **Level 1 tutorial**: 4-step guided tutorial advances through tilting, beam alignment, venting, and charging.
- [x] **Level 1 receiver completion**: Charging the receiver to 100% transitions to the Level 1 victory screen.
- [x] **Pressure redline failure**: Letting pressure reach `100` triggers **Pressure Overload**.
- [x] **Steam vent cooldown**: Activating a vent reduces pressure and enters cooldown before reuse.
- [x] **Geyser eruption warnings**: Geysers display `ERUPTION!` warning before erupting and blocking beams.
- [x] **Level 2 dual receiver objectives**: Both receivers must reach 100% to win **Twin Geyser Stabilized**.
- [x] **Level 2 pressure difficulty**: Faster pressure buildup and 75s timer expiration (**Time Expired**).
- [x] **Level transition**: **Next Level** button advances from Level 1 victory to Level 2.
- [x] **Victory and defeat screens**: Distinct overlays for Level 1/2 wins, pressure overload, and timer expiration.
- [x] **Instant restart**: `R` key or **Play Again** / **Restart** resets all entities, timers, and pressure cleanly.
- [x] **Pause and resume**: `Escape` or `P` freezes simulation, timers, and pressure; **Resume** continues.
- [x] **Keyboard controls**: `A`/`D` or `ArrowLeft`/`ArrowRight` tilt; `Tab` switches reflectors; `1`–`3`/`Space` vents.
- [x] **Mouse controls**: Click/drag aims reflector; clicking a reflector selects it; clicking a vent activates it.
- [x] **Canvas resizing**: `1280x720` world scales uniformly without distorting geometry or clipping HUD.

## Git Repository Workflow

- Each milestone is committed atomically using Conventional Commits (`feat:`, `refactor:`, `polish:`, `fix:`, `test:`, `docs:`).
- Run `node --test tests/physics.test.js` and `git status` before committing changes.
