# First-party campaign measurement (review branch)
 
Use the traffic objective and link-click optimization. Do not install Meta Pixel, CAPI, automatic advanced matching, or remarketing based on clinical website activity. The created dataset remains uninstalled. Meta's Business Tools terms prohibit sharing sensitive health data and data from/about children under 13.

Campaign URL: https://swasthalearning.com/?utm_source=instagram&utm_medium=paid_social&utm_campaign=swastha_assessment_trial#appointment

For Facebook, replace utm_source with facebook. The site accepts only the fixed source/medium/campaign values and forwards only a coarse meta_trial label through the existing first-party origin-checked assessment message. The portal updates the existing screening source after a successful intake. Attribution failure is nonfatal, so counts may underreport. Replay requests cannot create additional records. No raw query values, click identifiers, answers, identities or contacts are sent to an ad platform. The source marker is not proof of an ad click.

GET /api/admin/campaign-measurement returns exact aggregate counts for the last 30 days to authenticated owner/admin/clinic_admin users only. It returns no child records. Meta clicks, reach, and spend should be kept separate and used for aggregate comparisons only.

Deployment order: validate portal build and regression tests, confirm source column and server update grants against the production schema (without reading clinical records), deploy portal before main-site script, verify main-site cache reference, then use synthetic test data in a staging environment. Do not submit fictitious clinical records to the production portal. No new database migration is required by this draft. The main website requires verified Hostinger deployment. This is not a completed production rollout. Review privacy wording and applicable consent requirements before enabling.

Campaign is not published. Payment and Facebook Page pairing are deferred. Budget must be explicitly confirmed.
