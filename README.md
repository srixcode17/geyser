# Vent-Steam Catoptric

A 2D steampunk resource-management puzzle game set in geothermal geyser basins, built with vanilla JavaScript, HTML5 Canvas, and CSS.

## Running Locally

```powershell
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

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
