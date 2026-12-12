# Project memory

## Product intent & audience

- Health-First Food Safety & Traceable Food Delivery web app (Vite + React); answers: "How do we make safe food choices effortless and trustworthy every day?"
- Mobile-first, production-quality; audience = households with health-sensitive members (Infant <1yr, Pregnancy, Diabetes, High BP, Low BP, Kidney, Allergies, General).
- Progressive disclosure UX: lead with safety verdict + 1-line reason; expandable accordions for ingredients, nutrition, verification proof.
- Core features: smart scan (barcode/label/plastic-code → Safe/Caution/Avoid), safe reorder carousel with strict-AND health filter chips, verified vs. claimed organic separation (Eat & Buy), pre-checkout allergen blocker, Kitchen tools (expiry countdowns, formula/milk timer, plastic # check, Myth vs Fact), 4-stage live order tracker with report-issue drawer, 3-axis ratings (Taste, Organic Trust, Packaging).
- Pregnancy Mode: non-dismissible OB-GYN banner, pinned Doctor Note drawer, trimester/craving chips (Gentle/Nausea, Iron & Folate, Calcium & Protein), hard blocks on risky items.
- Sample data seeded so every state (verdicts, filters, warnings, modals) works out of the box; scan flow uses a realistic sample catalog (juice, brie, PET, polycarbonate → all three verdict types).

## Brand personality & voice

- Calm, trustworthy, editorial, protective — safety-first without alarmism.
- Status never conveyed by color alone: always icon + text label with badges.

## Visual design & UX direction

- Palette: soft cream bg `#FBF1EA`; terracotta `#C4553F` (primary actions, active states, critical warnings); warm amber `#F2B36B` (caution/expiry/verification highlights); deep espresso `#3A2018` (primary text/borders).
- Card-and-chip editorial layout; 4-tab bottom nav (Scan & Order, Kitchen, Eat & Buy, Health & Family).
- Motion: Apple-style spring easing everywhere (no sluggish/jarring bounce). Scroll-linked reveals and subtle parallax/scale on hero cards and traceability timelines; sticky/collapsible top context bar that condenses on scroll; press-scale feedback on buttons/cards; animated chip selection; smooth progress fills for expiry countdowns and ratings; shared-element/spring transitions on tab switches, accordions, sheets, modals, profile switches.
- Animated allergen alert banner locks Proceed to Pay; 1-tap Remove Item unlocks checkout smoothly.

## Decisions, constraints & rationale

- Supabase used for persistence (profiles, cart, orders, saved scans, kitchen items, ratings, doctor notes) and seeded sample data via migration.
- State lives in a central app-state provider wired to Supabase; theme/types/motion presets organized under `src/`.
- Allergen filtering uses strict AND logic across stacked chips.
- Health-context verdicts are contextual, not global: each health chip (e.g. Kidney) derives its own verdict badge + reason from condition-specific safety logic (e.g. renal → potassium/phosphorus concerns), rather than reusing another mode's warning. Pregnancy Mode warnings stay isolated to Pregnancy Mode; detail views show the same context-specific verdict. Fixed bug where Kidney filter displayed a pregnancy-derived generic caution.
- Verified Organic shows farm/FPO name, location, harvest age, certificate preview modal; separate from "Claimed Organic (Unverified)". Hygiene ratings carry expiry dates; Flag Concern modal available.
- Order tracking: Ordered → Prepping → Sealed → On the Way, with Hot/Cold Separation Verified, sealed-bag photo viewer, 3-step report drawer (Missing Item, Spill/Cold Food, Wrong Item) with instant refund/credit confirmation.
- Typecheck and production build verified passing.

## Open questions & assumptions

- Scan flow is simulated against a sample catalog, not a real barcode API — real scanner integration is a possible future step.
- Assumed profiles/cart/orders etc. are user-local seeded data; multi-user auth strategy not yet specified.
- No explicit accessibility audit done beyond icon+label badges; contrast on cream background unverified.
- Refund/credit issuance is simulated instantly; real payment/refund provider not wired.