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

export function intersectRayRect(origin, dir, rect) {
  const invX = dir.x !== 0 ? 1 / dir.x : Infinity;
  const invY = dir.y !== 0 ? 1 / dir.y : Infinity;

  const t1 = (rect.x - origin.x) * invX;
  const t2 = (rect.x + rect.width - origin.x) * invX;
  const t3 = (rect.y - origin.y) * invY;
  const t4 = (rect.y + rect.height - origin.y) * invY;

  const tMin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
  const tMax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

  if (tMax < 0 || tMin > tMax) {
    return null;
  }
  return tMin >= 0 ? tMin : tMax;
}

export function computeSolarBeam({
  sunPos,
  reflectorPos,
  reflectorAngle,
  receiverPos,
  receiverRadius = 22,
  proximityRadius = 90,
  maxBeamLength = 1600,
  hazards = [],
}) {
  const incomingDir = normalize({
    x: reflectorPos.x - sunPos.x,
    y: reflectorPos.y - sunPos.y,
  });

  const normal = getReflectorNormal(reflectorAngle);
  const reflectedDir = reflectRay(incomingDir, normal);

  let hazardDistance = null;
  for (const rect of hazards) {
    if (!rect) continue;
    const d = intersectRayRect(reflectorPos, reflectedDir, rect);
    if (d !== null && (hazardDistance === null || d < hazardDistance)) {
      hazardDistance = d;
    }
  }

  const receiverDistance = intersectRayCircle(
    reflectorPos,
    reflectedDir,
    receiverPos,
    receiverRadius
  );

  const isBlocked =
    hazardDistance !== null &&
    (receiverDistance === null || hazardDistance < receiverDistance);

  const isHit = !isBlocked && receiverDistance !== null;
  const beamLength = isBlocked
    ? hazardDistance
    : isHit
      ? receiverDistance
      : maxBeamLength;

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
    : isBlocked
      ? 0
      : Math.max(0, 1 - distance / proximityRadius);

  return {
    sunPos,
    reflectorPos,
    incomingDir,
    reflectedDir,
    endPos,
    isHit,
    isBlocked,
    alignment,
    distanceToReceiver: distance,
  };
}
