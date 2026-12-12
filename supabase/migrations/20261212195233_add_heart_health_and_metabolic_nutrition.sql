/*
# Add Heart Health profile and nutrition signals

1. New seed data
- Adds a `Heart Health` household profile with kind `heart_health`.
- The profile is inactive by default so existing active profile behavior is unchanged.

2. Modified meal data
- Adds `glycemic_index` and `sugar` values used by Diabetes mode.
- Adds `sodium` and `saturated_fat` values used by Heart Health mode.
- Existing nutrition fields are preserved; these are additive JSON fields only.

3. Security
- No new tables, columns, grants, or policies are introduced.
- Existing single-tenant RLS and anon/authenticated access rules remain unchanged.

4. Important notes
- The values are demonstration nutrition signals for the seeded sample meals.
- Diabetes and Heart Health verdicts remain informational and should not replace clinician guidance.
- The insert and updates are idempotent and safe to apply again.
*/

INSERT INTO health_profiles (id, name, kind, allergies, trimester, craving_mode, is_active)
VALUES (
  '00000000-0000-4000-8000-000000000007',
  'Heart Health',
  'heart_health',
  '{}',
  NULL,
  NULL,
  false
)
ON CONFLICT (id) DO NOTHING;

UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"45","sugar":"3g","sodium":"520mg","saturated_fat":"3g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000001';
UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"35","sugar":"2g","sodium":"430mg","saturated_fat":"2g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000002';
UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"25","sugar":"4g","sodium":"380mg","saturated_fat":"5g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000003';
UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"40","sugar":"5g","sodium":"610mg","saturated_fat":"8g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000004';
UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"50","sugar":"3g","sodium":"290mg","saturated_fat":"3g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000005';
UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"55","sugar":"4g","sodium":"980mg","saturated_fat":"9g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000006';
UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"58","sugar":"12g","sodium":"180mg","saturated_fat":"2g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000007';
UPDATE meals SET nutrition = nutrition || '{"glycemic_index":"45","sugar":"6g","sodium":"740mg","saturated_fat":"6g"}'::jsonb WHERE id = '10000000-0000-4000-8000-000000000008';
