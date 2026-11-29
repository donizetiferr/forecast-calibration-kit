import assert from 'node:assert/strict';
import console from 'node:console';
import {
  brierScore,
  calibrationCurve,
  expectedCalibrationError,
  logLoss,
} from 'forecast-calibration-kit';

// Synthetic resolved events. In practice, fix the baseline using earlier data
// before scoring both forecasts against the same held-out events.
const events = [
  { p: 0.2, outcome: 0 },
  { p: 0.2, outcome: 0 },
  { p: 0.2, outcome: 0 },
  { p: 0.2, outcome: 1 },
  { p: 0.8, outcome: 1 },
  { p: 0.8, outcome: 1 },
  { p: 0.8, outcome: 1 },
  { p: 0.8, outcome: 0 },
];
const baseline = events.map(({ outcome }) => ({ p: 0.5, outcome }));
const options = { bins: 5 };
const round = (value) => Number(value.toFixed(4));
const summarize = (samples) => ({
  brier: round(brierScore(samples)),
  logLoss: round(logLoss(samples)),
  ece: round(expectedCalibrationError(samples, options)),
});

const modelScores = summarize(events);
const baselineScores = summarize(baseline);
assert.deepEqual(modelScores, { brier: 0.19, logLoss: 0.5697, ece: 0.05 });
assert.deepEqual(baselineScores, { brier: 0.25, logLoss: 0.6931, ece: 0 });

console.table({ model: modelScores, baseline: baselineScores });
console.table(calibrationCurve(events, options));
console.log('A lower Brier score and log loss can coexist with a higher calibration error.');
