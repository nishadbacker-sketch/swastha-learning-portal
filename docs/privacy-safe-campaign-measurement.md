# First-party campaign measurement

The traffic objective and link-click optimization require no Meta Pixel. Do not install Meta Pixel, CAPI, automatic advanced matching or remarketing on clinical website or assessment pages. The created dataset remains uninstalled.

Campaign URL: https://swasthalearning.com/?utm_source=instagram&utm_medium=paid_social&utm_campaign=swastha_assessment_trial#appointment

Use facebook as utm_source for Facebook. Only the exact source/medium/campaign allowlist is recognized. Guardians may optionally opt in to internal reporting using a separate, initially unchecked checkbox; refusing does not change access to the assessment. Only a coarse meta_trial label is sent to the first-party portal using the existing origin-checked handoff. The existing service-only security-invoker screening RPC inserts the allowlisted label in the same transaction as the screening, preserving the original default for all other requests. No new update grants, no raw URL or click ID, no tracking cookies or third-party requests for this measurement. Replays do not create additional screenings.

The owner, super admin and clinic admin dashboards show rolling 30-day aggregate counts through GET /api/admin/campaign-measurement. The endpoint verifies the session with Supabase Auth, checks the database role and returns counts only. No records or results are exported to Meta. Unattributed includes families who decline measurement. A campaign label is not proof of an ad click; report cost per opted-in completed assessment separately from Meta's clicks and spend.

Production database migration 20261205183957_privacy_safe_campaign_source_atomic was applied and checked: the RPC retains service-role-only execution and security invoker, RLS remains enabled, and existing grants are unchanged. The migration is backwards compatible with the previous caller. Staging is missing child_screening_submissions and needs schema parity before a synthetic end-to-end test. Never create fictitious clinical records in production. Validate build and test results before release. Deploy portal first, confirm its new route is accessible (unauthenticated requests must return 401), then deploy main site and check its script version. GitHub merging alone does not guarantee live Hostinger deployment.

No campaign or payment changes are part of this release.
