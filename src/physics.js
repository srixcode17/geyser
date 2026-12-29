export function normalize(v) {
  const len = Math.hypot(v.x, v.y);
  if (len === 0) {
    return { x: 0, y: 0 };
  }
  return { x: v.x / len, y: v.y / len };
}

export function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

export function reflectRay(direction, normal) {
  const d = normalize(direction);
  const n = normalize(normal);
  const proj = 2 * dot(d, n);
  return normalize({
    x: d.x - proj * n.x,
    y: d.y - proj * n.y,
  });
}

export function getReflectorNormal(angle) {
  // At angle = 0, dish faces upward (0, -1). Rotating by `angle` tilts the normal.
  return normalize({
    x: Math.sin(angle),
    y: -Math.cos(angle),
  });
}

export function intersectRayCircle(origin, dir, center, radius) {
  const ocX = origin.x - center.x;
  const ocY = origin.y - center.y;
  const b = ocX * dir.x + ocY * dir.y;
  const c = ocX * ocX + ocY * ocY - radius * radius;
  const discriminant = b * b - c;

  if (discriminant < 0) {
    return null;
  }

  const sqrtD = Math.sqrt(discriminant);
  const t1 = -b - sqrtD;
  const t2 = -b + sqrtD;

  if (t1 >= 0) {
    return t1;
  }
  if (t2 >= 0) {
    return t2;
  }
  return null;
}

export function closestDistancePointToRay(origin, dir, point) {
  const toPointX = point.x - origin.x;
  const toPointY = point.y - origin.y;
  const t = Math.max(0, toPointX * dir.x + toPointY * dir.y);
  const closestX = origin.x + dir.x * t;
  const closestY = origin.y + dir.y * t;
  return {
    distance: Math.hypot(point.x - closestX, point.y - closestY),
    t,
  };
}

export function computeSolarBeam({
  sunPos,
  reflectorPos,
  reflectorAngle,
  receiverPos,
  receiverRadius = 22,
  proximityRadius = 90,
  maxBeamLength = 1600,
}) {
  const incomingDir = normalize({
    x: reflectorPos.x - sunPos.x,
    y: reflectorPos.y - sunPos.y,
  });

  const normal = getReflectorNormal(reflectorAngle);
  const reflectedDir = reflectRay(incomingDir, normal);

  const hitDistance = intersectRayCircle(
    reflectorPos,
    reflectedDir,
    receiverPos,
    receiverRadius
  );

  const isHit = hitDistance !== null;
  const beamLength = isHit ? hitDistance : maxBeamLength;
  const endPos = {
    x: reflectorPos.x + reflectedDir.x * beamLength,
    y: reflectorPos.y + reflectedDir.y * beamLength,
  };

  const { distance } = closestDistancePointToRay(
    reflectorPos,
    reflectedDir,
    receiverPos
  );
  const alignment = isHit
    ? 1
    : Math.max(0, 1 - distance / proximityRadius);

  return {
    sunPos,
    reflectorPos,
    incomingDir,
    reflectedDir,
    endPos,
    isHit,
    alignment,
    distanceToReceiver: distance,
  };
}
