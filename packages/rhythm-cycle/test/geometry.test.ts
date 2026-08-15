import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createCircleViewModel,
  createClockViewModel,
  createRhythmCycleModel,
  getHandRotation,
  getNodePosition,
  getPlayingStep,
  positionToTransform,
} from '../src/index.ts';

describe('rhythm-cycle geometry', () => {
  it('places step 0 at the top and quarter-cycle at the right', () => {
    const pos0 = getNodePosition({ cx: 100, cy: 100, radius: 50, stepIndex: 0, subdivisions: 8 });
    const pos2 = getNodePosition({ cx: 100, cy: 100, radius: 50, stepIndex: 2, subdivisions: 8 });

    assert.equal(Math.round(pos0.x), 100);
    assert.equal(Math.round(pos0.y), 50);
    assert.equal(Math.round(pos2.x), 150);
    assert.equal(Math.round(pos2.y), 100);
  });

  it('converts positions to SVG transforms', () => {
    assert.equal(positionToTransform({ x: 120, y: 130 }), 'translate(120,130)');
  });

  it('finds the playing step and hand rotation', () => {
    assert.equal(getPlayingStep(0, 8), 0);
    assert.equal(getPlayingStep(Math.PI / 2 + 0.001, 8), 2);
    assert.equal(getHandRotation(Math.PI), 360);
  });

  it('creates circle and clock view models', () => {
    const model = createRhythmCycleModel();
    const circle = createCircleViewModel(model, 2);
    const clock = createClockViewModel(model, 0);

    assert.equal(circle.radius, 110);
    assert.equal(circle.nodes.length, 16);
    assert.equal(clock.viewBox, '-140 -140 280 280');
    assert.equal(clock.circles.length, 3);
  });
});
