# Project Jam database

Both migrations in this directory were applied to project `iyaojkfklwogsafvllqu`. Do not replay them on that database. The homepage reads published, public, general-audience jams from the Data API on every request. The five demo jams have fixed dates and use artwork in `public/assets/images/jams`.

## Authoring

A host must have a confirmed email in Supabase Auth. The database derives the host ID from the current session. To start a draft, supply a name and a unique lowercase, hyphenated slug. One host may have concurrent jams. Use status changes for cancellation or archiving. Client roles cannot hard-delete jams.

Before publication, provide a short description (up to 280 characters), full description, cover image path, start and end, and an AI policy. Duration ranges from one hour to one calendar year measured in UTC. Store the organizer's timezone separately for display. Set a voting deadline after the end if voting is enabled.

- Jam types are `casual` and `competitive`. Educational and sponsored are tags.
- AI policies are `allowed`, `prohibited`, `disclosure_required` and `custom`. Custom requires details. Use the policy field as the authoritative rule.
- Voting modes are `none`, `community`, `participants` and `judges`. Prize descriptions are informational. Organizers distribute prizes.
- Select predefined IDs in `jam_tags` and `jam_genres`. Only trusted admin processes can edit the catalogs.
- A null theme reveal time follows the jam start. A host can set an explicit timestamp instead.
- Cover, banner and logo fields store paths. File storage, upload validation and access policies for assets are separate future work. Keep restricted media out of public buckets.

## Reading jams

The database filters all child records through the parent jam. Non-hosts see only published jams. Unfiltered discovery lists public jams plus any accessible host-owned jams, so filter the public feed explicitly by visibility and status.

- Unlisted jams require the exact slug in the `x-jam-slug` request header. Anyone with the slug can look up a general-audience unlisted jam.
- For a private jam, call the `set_jam_invite` RPC as the verified host with `p_jam_id` and a future `p_expires_at`. The return value is the only copy of the raw token. Calling again rotates it. Passing null as the expiry revokes it.
- A verified recipient supplies the token in the `x-jam-invite` request header for each read, including related records. Send it only to Supabase on scoped requests. Avoid logging tokens, sharing cached responses or putting tokens in query strings. This grants read access only. No registration or link UI exists yet.
- Adult-only hosting and viewing require confirmed email and a boolean `adult_verified` in trusted Auth app metadata. No age verification workflow exists yet. Keep the flag unset until an approved verification process exists. The flag is independent of user-editable metadata.
- When adding participation in Phase 2, enforce `jam_private.verified_user_id()` on participant writes and check jam eligibility. Neither a view nor an invite creates a participant.

## Verification

Run `tests/phase_one.sql` as the database owner on an isolated test database with the migrations applied. The test uses temporary Auth fixtures inside a transaction and ends with a rollback. Review any new Auth triggers for external side effects before future runs.
