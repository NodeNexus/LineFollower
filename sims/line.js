// LineFollower.ino: steer towards the sensor that sees the line, stop after 400 ms on black.
import { drawCar, moveCar } from '../kit.js';
const CRUISE = 150, TURN = 130, FINISH_MS = 400, WIDTH = 220, HEIGHT = 140, LINE = 3.2;
const PACE = 45 / 255; // cm per second for each step of motor power
const SENSORS = [[-3.4, -9.5], [3.4, -9.5]];

// A closed track through these points, rounded into a smooth curve.
const CORNERS = [[62, 118], [24, 94], [24, 46], [62, 22], [108, 38], [152, 24], [196, 44], [202, 90], [164, 118], [112, 118]];
export const TRACK = smooth(CORNERS, 60);
const FINISH = { x: 100, y: 118, half: 9 };

function smooth(points, pieces) {
  const out = [], n = points.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    for (let k = 0; k < pieces; k++) {
      const t = k / pieces, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  return out;
}

function black(x, y, finish) {
  if (finish && Math.abs(x - FINISH.x) < FINISH.half && Math.abs(y - FINISH.y) < 8) return true;
  return TRACK.some(([tx, ty]) => (tx - x) ** 2 + (ty - y) ** 2 < (LINE / 2) ** 2);
}

function start() {
  const [x, y] = TRACK[20], [nx, ny] = TRACK[24];
  return { x, y, angle: Math.atan2(nx - x, y - ny) };
}

export default {
  speed: 1,
  longestStep: 8,
  moving: true,
  note: 'The black patch is longer than a crossing line, which is how the robot knows it is the finish.',
  controls: [
    { type: 'switch', id: 'finish', label: 'Finish patch on the track', value: false },
    { type: 'buttons', id: 'robot', label: 'The robot', items: [['start', 'Back to the start'], ['nudge', 'Push it off the line']] },
  ],
  create: () => ({ car: start(), seen: [false, false], bothSince: null, left: 0, right: 0, stopped: false }),
  step(s, c, dt, now) {
    s.seen = SENSORS.map(([sx, sy]) => {
      const cos = Math.cos(s.car.angle), sin = Math.sin(s.car.angle);
      return black(s.car.x + sx * cos - sy * sin, s.car.y + sx * sin + sy * cos, c.finish);
    });
    const [left, right] = s.seen;
    s.stopped = false;
    if (left && right) {
      if (s.bothSince === null) s.bothSince = now;
      s.stopped = now - s.bothSince > FINISH_MS;
      s.left = s.right = s.stopped ? 0 : CRUISE;
    } else {
      s.bothSince = null;
      [s.left, s.right] = left ? [-TURN, TURN] : right ? [TURN, -TURN] : [CRUISE, CRUISE];
    }
    moveCar(s.car, s.left * PACE, s.right * PACE, dt);
    if (s.car.x < 6 || s.car.x > WIDTH - 6 || s.car.y < 6 || s.car.y > HEIGHT - 6) { s.car = start(); s.bothSince = null; }
  },
  act: {
    robot(s, c, what) {
      if (what === 'start') s.car = start();
      else s.car.angle += 0.5;
      s.bothSince = null;
    },
  },
  outputs: (s) => [['Left sensor', s.seen[0] ? 'line' : 'floor'], ['Right sensor', s.seen[1] ? 'line' : 'floor'], ['Robot', s.stopped ? 'finished' : 'driving']],
  mount(stage, { floor }, s, c) {
    const view = floor(stage, WIDTH, HEIGHT, 'The robot on its track, seen from above');
    return () => view.draw((g) => {
      g.strokeStyle = g.fillStyle = '#2f3034';
      g.lineWidth = LINE;
      g.beginPath();
      TRACK.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.stroke();
      if (c.finish) g.fillRect(FINISH.x - FINISH.half, FINISH.y - 8, FINISH.half * 2, 16);
      drawCar(g, s.car, { left: s.left, right: s.right, sensors: SENSORS.map(([x, y], i) => [x, y, s.seen[i]]) });
    });
  },
};
