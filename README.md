# Shiftline

- [Shock index](shock-index/index.html)
- [qSOFA](qsofa/index.html)
- [ROX index](rox-index/index.html)
- [Albumin-adjusted anion gap](albumin-adjusted-anion-gap/index.html)
- [Modified shock index](modified-shock-index/index.html)
- [Plasma osmolality](plasma-osmolality/index.html)

# Emergency Medicine

[Open the calculator site](https://joshdrobert.github.io/ed/). All calculations use the inputs on this page. No account, remote model or server-side computation is required.

## Reproduce the examples

Open index.html, select a measure and choose Try example. Use Start blank before entering new values.

### [Shock index](https://joshdrobert.github.io/ed/#shock-index)

Compare heart rate with systolic pressure from the same set of vital signs.

Heart rate ÷ systolic pressure

Heart rate (beats/min) = 105.0 · Systolic pressure (mmHg) = 120.0 → 0.875 index

Rate-limiting drugs can blunt tachycardia. A single value cannot exclude shock.

[The shock index as a predictor of vasopressor use in emergency department patients with severe sepsis.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3952891/) · Introduction, shock index definition in an emergency department sepsis cohort

### [qSOFA](https://joshdrobert.github.io/ed/#qsofa)

Count bedside markers of poor outcomes in adults with suspected infection outside the ICU.

One point each for respiratory rate ≥ 22/min, systolic pressure ≤ 100 mmHg and altered mentation

Respiratory rate ≥ 22/min (yes/no) = 1.0 · Systolic pressure ≤ 100 mmHg (yes/no) = 1.0 · Altered mentation (yes/no) = 0.0 → 2.0 points

Use with clinical assessment. The score alone cannot diagnose or exclude sepsis.

[The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3).](https://pmc.ncbi.nlm.nih.gov/articles/PMC4968574/) · Sepsis-3 consensus, Box 4 and the qSOFA discussion

### [ROX index](https://joshdrobert.github.io/ed/#rox-index)

Track oxygenation relative to respiratory rate during high-flow nasal oxygen therapy.

(SpO₂ as a percentage ÷ FiO₂ as a fraction) ÷ respiratory rate

SpO₂ (%) = 94.0 · FiO₂ (fraction) = 0.5 · Respiratory rate (breaths/min) = 25.0 → 7.52 index

Interpret serial values in the context of time on high-flow therapy. A single reading cannot determine the need for intubation.

[An Index Combining Respiratory Rate and Oxygenation to Predict Outcome of Nasal High-Flow Therapy.](https://pubmed.ncbi.nlm.nih.gov/30576221/) · Roca et al., abstract objectives and validation cohort with pneumonia

### [Albumin-adjusted anion gap](https://joshdrobert.github.io/ed/#albumin-adjusted-anion-gap)

Adjust a reported anion gap for the difference between measured and reference albumin.

Reported gap + 2.5 × (reference albumin − measured albumin)

Reported anion gap (mEq/L) = 12.0 · Measured albumin (g/dL) = 2.4 · Reference albumin (g/dL) = 4.0 → 16.0 mEq/L

Use the local albumin reference and an unadjusted gap. Applying this correction twice distorts the result.

[Anion gap and hypoalbuminemia.](https://pubmed.ncbi.nlm.nih.gov/9824071/) · Figge et al., abstract conclusions for albumin in g/dL

## Scope of verification

Example arithmetic and browser behavior are software checks. Clinical performance, usability with practicing physicians and effects on patient outcomes have not been established for this implementation.
