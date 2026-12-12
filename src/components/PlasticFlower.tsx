import PlasticSculpture, { SculptureSpec } from './PlasticSculpture';

const SCULPTURES: SculptureSpec[] = [
  {
    shape: 'sparkle',
    corner: 'top-left',
    sizeVar: '--home-top-l',
    widthMult: 1.54,
    heightMult: 1.54,
    frame: [-0.42, 1.12, -1.12, 0.42],
    tilt: [18.5, -16.5],
    turnSeconds: -74,
    scrollDirection: -1,
    face: '#26a0ff',
    deep: '#0352f2',
    pale: '#b4dcff',
    depth: 0.34,
    bevel: [0.036, 0.012],
    handleOffset: {
      left: 'calc(var(--home-top-l) * -0.52)',
      top: 'calc(var(--home-top-l) * -0.52)',
      size: 'calc(var(--home-top-l) * 1.88)',
    },
  },
  {
    shape: 'rosette',
    corner: 'top-right',
    sizeVar: '--home-top-r',
    widthMult: 1.6,
    heightMult: 1.48,
    frame: [-1.12, 0.48, -1.12, 0.36],
    tilt: [16.2, 18.8],
    turnSeconds: 82,
    scrollDirection: 1,
    face: '#3b92ff',
    deep: '#0745eb',
    pale: '#c2d8ff',
    depth: 0.35,
    bevel: [0.038, 0.012],
    handleOffset: {
      left: 'calc(var(--home-top-r) * 0.19)',
      top: 'calc(var(--home-top-r) * -0.57)',
      size: 'calc(var(--home-top-r) * 1.86)',
    },
  },
  {
    shape: 'flower',
    corner: 'bottom-right',
    sizeVar: '--home-flower-r',
    widthMult: 1.7,
    heightMult: 1.1,
    frame: [-1.1, 0.6, 0, 1.1],
    tilt: [-18.79, 16.39],
    turnSeconds: 90,
    scrollDirection: 1,
    face: '#1590ff',
    deep: '#0258fe',
    pale: '#9fc3ff',
    depth: 0.356,
    bevel: [0.035, 0.011],
    handleOffset: {
      left: 'calc(var(--home-flower-r) * 0.13)',
      top: 'calc(var(--home-flower-r) * 0.13)',
      size: 'calc(var(--home-flower-r) * 1.94)',
    },
  },
];

/**
 * Interactive 3D WebGL sculptural frame: a glossy 4-point sparkle (top-left),
 * a 6-petal rosette (top-right), and the signature large 12-petal plastic flower (bottom-right).
 * All three stay visible throughout scrolling on both desktop and phone, accelerate on
 * wheel and touch scroll, can be grabbed and spun directly, and burst into iridescent
 * chrome + RGB glitch slices when spun quickly.
 */
export default function PlasticFlower() {
  return (
    <div aria-hidden="true" className="portfolio-flower-clip">
      {SCULPTURES.map((spec) => (
        <PlasticSculpture key={spec.corner} spec={spec} />
      ))}
    </div>
  );
}
