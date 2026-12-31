# Changelog

All notable changes to `@dynamoi/mcp` will be documented in this file.

This project follows the principles of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [4.1.0] - 2026-12-31

### Changed

- The US minimum for YouTube campaigns is now $50 over five days at $10 per day. Check the profile’s currency and minimum before quoting a budget.
- Use `viewsThroughAd` for campaign views. A video ad can record a view without a click. Channel campaigns in the YouTube feed count clicks to watch.

### Added

- Server integrations can now validate tool results and read saved campaign updates. Tool names and permissions stay the same.

## [4.0.0] - 2026-12-30

### Removed

- Retired the full-profile tools and SDK exports for one-time YouTube orders, quotes, checkout, repeat purchases and order changes. Remove calls to these tools and refresh your tool list. Sign in to the Dynamoi dashboard to view previous campaign results and receipts. Directory clients retain their existing tools and permissions.

## [3.0.0] - 2026-12-24

### Removed
- Removed both provider conversion action identifiers from the package root and `@dynamoi/mcp/youtube-metrics`. Use the existing `direct_organic_views` and `direct_subscribers` metric keys with `getYouTubeMetric`. The counts and their reporting windows are unchanged.

### Added
- Smart Campaign drafts can report whether files are being checked or the artist needs to confirm again. Editing a submitted draft cancels its automatic start.
- Media catalog entries can show whether a file may be selected while checks finish.

### Changed
- YouTube campaign guidance and metric descriptions focus on what artists can measure and how to interpret each result.

## [2.0.0] - 2026-12-23

### Removed
- The directory and full server no longer expose `dynamoi_start_youtube_channel_link`, `dynamoi_get_youtube_channel_data` or `dynamoi_manage_youtube_draft`. Use the Dynamoi dashboard for channel connections, reports and campaign setup.
- The full server also removes `dynamoi_audit_youtube_channel`, `dynamoi_attach_shop_order_video`, `dynamoi_replace_shop_promotion_video`, `dynamoi_restart_shop_promotion` and `dynamoi_prepare_shop_rebuy_checkout`. Refresh cached tool lists and direct artists to Dynamoi for these tasks.

### Changed
- Guide artists back to their requested task after sign-in and explain how to recover from artist access and Smart Link editing errors.
- Support 180-day, 365-day, all available and custom UTC windows for audience reports on compatible hosts.
- Point clients to the root of the public repository.
- Direct signed-out support requests to the web form.
- Describe Maximize Views, Organic Views (default) and Subscribers for campaigns configured in the dashboard.
- Share dispatch and report recovery steps from typed errors.
- Author shared wire primitives, campaign and Shop limits, and account schemas in the public package.
- Run MCP dispatch, workspace reads, and HTTP transport on Effect 4 with stateless request cleanup.

## [1.3.9] - 2026-12-09

### Changed
- Preserve wire validation errors with a typed error constructor.
- Enforce strict Effect checks for the package and registry command in the monorepo release gate.
- Use native HTTP and bounded Effect retry for release metadata checks.

## [1.3.8] - 2026-12-04

### Changed

- Run the read-only Artist Workspace on native Effect and serve static MCP references synchronously.

## [1.3.7] - 2026-12-03

### Changed

- Run the standalone CLI on native Effect 4, including transport, sign-in, credentials, and local preview targeting.

## [1.3.6] - 2026-12-03

### Changed

- Refresh generated contract metadata with explicit web, MCP, CLI, WebMCP, iOS, and Android dispositions. Tool schemas and profiles are unchanged.

## [1.3.5] - 2026-12-03

### Changed

- Point generated mobile contract source metadata to its canonical application contract owner; public tool schemas and wire behavior remain unchanged.

## [1.3.4] - 2026-12-03

### Changed

- Use Effect's canonical mutable JSON type in generated contract support without changing runtime decoding or public tool payloads.

## [1.3.3] - 2026-12-03

### Changed

- Remove stale generated parity metadata for the retired dashboard while preserving the published tool schemas and native wire contracts.

## [1.3.2] - 2026-12-02

### Changed

- Validate MCP inputs and outputs with Effect 4.2 and Standard Schema while preserving the published tool, prompt, resource, and skill contracts.
- Remove the standalone package's unused direct Zod dependency; upstream MCP SDK dependencies may still use Zod internally.
- Avoid loading the full schema bundle for strategy-guide readers and compress the embedded workspace script at build time.

## [1.3.1] - 2026-12-02

### Changed

- Align the standalone server's Effect dependency with the workspace's Effect 4.2.0 runtime.

## [1.3.0] - 2026-11-26

### Added

- On the full profile, hosts that speak MCP `2026-07-28` and declare URL-mode elicitation get Meta and YouTube connection links and campaign-funds and Shop checkout links as a native browser prompt (`inputRequired.elicitUrl`). Only `https` Dynamoi, Stripe Checkout, Google and Facebook hosts are prompted. The tool runs once; the answer returns the original result with a status note. Hosts without URL elicitation, 2025-era hosts and the directory profile still receive the plain URL, unchanged.

## [1.2.0] - 2026-11-26

### Added

- The full profile adds `dynamoi_check_spotify_popularity` and `dynamoi_audit_youtube_channel`: read-only, no-sign-in "try before signup" tools that reuse Dynamoi's public Spotify popularity checker and YouTube channel audit. The directory profile is unchanged.

## [1.1.0] - 2026-11-26

### Added

- The server advertises the MCP Skills extension (`io.modelcontextprotocol/skills`, SEP-2640) on both profiles. `skills/list`, `skills/get` and `resources/read` for `skill://<name>/SKILL.md` serve Dynamoi's seven workflow skills, generated from the canonical `skills/` source, and are readable before sign-in. The directory profile serves the directory-safe wording. No tool, schema or permission changes.
- `dynamoi_send_feedback` lets an agent tell Dynamoi, in a short redacted note, when a tool failed, was confusing, or lacked a capability. The note is stored with the user's account, deleted with it, rate limited per user, and available in both the directory and full profiles.

## [1.0.12] - 2026-11-12

### Changed

- The registry and standard descriptions, server instructions, About text, README and Dynamoi skill now say Dynamoi is how artists promote a song on Spotify or promote a video on YouTube, and that Smart Links are free with no plan needed. The Shop mention is removed from the instructions summary and the skill overview. No tool, schema or permission changes.

## [1.0.11] - 2026-11-10

### Changed

- Server instructions and the Dynamoi skill state that Dynamoi promotes AI-generated music but does not distribute music made with generative AI. No tool, schema or permission changes.
- Consolidate the generated consent constants used by the public SDK without changing consent values or exports.

## [1.0.10] - 2026-11-03

### Changed

- Include the independent full, partial or no-refund remedy outcome in full-profile Shop order reads. Unknown legacy outcomes remain null; directory tools and permissions are unchanged.

## [1.0.9] - 2026-11-02

### Changed

- Export the unchanged Shop quote and targeting limits from `@dynamoi/mcp/shop-limits` and campaign creative limits from `@dynamoi/mcp/campaign-limits` so standalone MCP and first-party validators share one policy. Tool inputs, scopes and consent requirements remain unchanged.

## [1.0.8] - 2026-10-31

### Security

- Pin the standalone package to Zod 4.6.7, including the constrained-collection memory-exhaustion fix. Tool schemas, permissions and consent requirements are unchanged.

## [1.0.7] - 2026-10-22

### Changed

- **The README is a shorter landing page.** It covers connecting each client, example prompts, money and permissions, the tool table and an FAQ, and links to dynamoi.com/docs for depth. The `dynamoi` CLI README (0.2.3) adds Homebrew install and a commands table. The tool contract is unchanged.

## [1.0.6] - 2026-10-21

### Changed

- **The agent-facing tagline and descriptions pair music promotion with distribution.** The tagline, registry description and standard description name promotion and distribution together, promotion first. Distribution stays application-based and optional. The tool contract is unchanged.

## [1.0.5] - 2026-10-21

### Changed

- **The package, registry, README, About and server-instruction copy lead with music promotion.** Dynamoi is described as music promotion that works with any distributor, and distribution is marked optional. The tool contract is unchanged.

## [1.0.4] - 2026-10-21

### Added

- **The `dynamoi` CLI** (npm package `dynamoi`, in `cli/` of this repository, released by the same workflow). It signs in with OAuth 2.1 and PKCE over a loopback redirect, stores tokens in the OS keychain or a `0600` file, and generates one command per tool from the live `tools/list` schemas. It never sets `confirm*`, `authorize*` or `accepted*` consent fields itself: a terminal prompt or an explicit flag grants them.

### Changed

- The public repository is now `getDynamoi/dynamoi` (renamed from `getDynamoi/mcp`); `package.json` and `server.json` point there. The MCP tool contract is unchanged.

## [1.0.3] - 2026-10-21

### Changed

- The README, About text and skill copy describe the two-tier model and the approved pricing.

### Removed

- Retired the `monetizationQualificationMode` option and readback from `dynamoi_update_campaign`. YouTube goal toggles remain manually editable; existing campaigns retain their current goals.

### Added

- **`dynamoi_contact_support`** (full profile). After the user approves the message, an agent can send a support request or feedback (category, subject, message, and optionally the failed tool and error) into the Dynamoi support inbox. Dynamoi attaches the signed-in account and the agent's OAuth client, support replies to the account email, and each account can send five requests a day. It needs only `dynamoi:read`, so read-only clients can report problems, changes no account data, and is omitted from the directory profile. The full profile now has 38 tools.
- **AdSense in `dynamoi_get_youtube_channel_data`.** The first page additively carries one `adsense` block (with `windowFromDay`, `windowThroughDay`, `windowDays` for the days it covers, and an `adsenseNote`), the figures the Dynamoi dashboard and app show: long-form versus Shorts AdSense revenue and RPM, each campaign's incremental AdSense and earned back versus billed, and country AdSense per ad playback against similar channels. It is estimated, not a payout; building or unavailable states mean unknown, not zero. It is null outside the YouTube Partner Program, on later pages, or when temporarily unavailable.

## [1.0.2] - 2026-10-15

### Added

- **YouTube metric dictionary.** `@dynamoi/mcp/youtube-metrics` is the single owner of what each YouTube number is, its source field, freshness clock and the claims agents must not make. `dynamoi_get_campaign` `analytics` for YouTube campaigns additively returns `viewsThroughAd` (Google Ads clicks) and `subscribersDirectlyAttributed` (credited by the ad account). `totals.clicks` is unchanged.
- **Full-profile Smart Link Studio tools.** `dynamoi_update_smart_link_release_settings` sparsely updates one link's release video, destination visibility and description, and `dynamoi_update_smart_link_artist_hub_settings` updates an artist's hub introduction, official profile links and service order. Both reuse the native Studio mutation owners, keep the Smart Link write scope and are omitted from the directory profile; the approved `dynamoi_update_smart_link` schema is unchanged. Full-profile `dynamoi_get_smart_link` additively returns `artistHub` (with `includeArtistSettings=true`) and `releaseSettings` so partial or ambiguous Studio saves can be read back, and the two mutation results carry the same readback; the directory profile is unchanged. The full profile now has 37 tools.
- **Single-purpose Smart Link update tools.** The directory catalog now advertises separate tools for a link's public description and artist-level theme or pixel settings. The prior `dynamoi_update_smart_link` schema remains in the full catalog and as an exact-name, scope-checked compatibility call for previously approved directory clients; it is omitted from new directory listings.
- **Views per ad click.** `dynamoi_get_campaign` `channelResults.viewsPerAdClick` is the playlist waterfall signal: channel views divided by ad clicks from campaign analytics, over only the days in the window that have both. It is null when ad clicks are unavailable or no day qualifies.
- **`dynamoi_get_youtube_channel_data`.** A read-only tool for the artist's observed YouTube channel data, one dataset per call: channel, video, country, traffic source (views YouTube tags `ADVERTISING` versus every other source, which is not organic proof), search term, subscribed status, device, operating system, playback location, content type and the video catalog. Each response lists coverage (days YouTube has not delivered are unknown, never zero), the data lag, and the artist's YouTube campaigns with strategy and dates. It pages with `nextCursor` and refuses a channel that needs reconnecting. It is in the directory profile. The full profile now has 30 tools and the directory profile 19.
- **Continued views type.** `GetCampaignAnalyticsJsonData` now declares `adNetworkReportedContinuedViews`, matching the runtime output.
- **Continued views.** Campaign analytics for YouTube campaigns (`dynamoi_get_campaign` `analytics`) add `adNetworkReportedContinuedViews`: organic views directly attributed, meaning the follow-on views the ad account credits to the campaign by click date. The credit stays provisional for two days. Whether it includes the first watch after the click is unconfirmed, and it is not YouTube's channel view count.
- **`dynamoi_manage_youtube_draft`** (full profile). Inspect an artist's open
  YouTube draft after an interrupted launch, or discard it when the user
  explicitly asks. Discard requires `expectedUpdatedAt` from inspect and
  cannot be undone.
- **`.mcp.json`** at the repository root, so clients and directories that
  read it can connect to `https://dynamoi.com/mcp`.

### Changed

- Publish map-free artifacts with an exact file allowlist (#7717).

- **YouTube strategy names.** The strategies are now labeled Views, Watch Time,
  Subscribers, Channel Growth and Revenue (formerly Maximize Views, Organic
  Views, Subscriber Growth, Organic Views & Subscribers and Revenue
  Optimization) in tool descriptions, the strategy guide and the About text.
  The enum values (`CHEAPEST_VIEWS`, `ORGANIC_VIEWS`, `SUBSCRIBERS`,
  `ORGANIC_VIEWS_AND_SUBSCRIBERS`, `ADSENSE_ROI`) are unchanged.
- **`update_goals` keeps the strategy in step.** `dynamoi_update_campaign`
  `update_goals` now stores the matching goal-based strategy
  (Watch Time, Subscribers or Channel Growth) with the new goals and returns it
  as `strategy` (null when it is unchanged); Revenue and Views campaigns keep
  their strategy. The change is
  recorded in the campaign's strategy history, and archived campaigns are
  refused.
- **Analytics spend in the artist's currency.** `dynamoi_get_campaign_analytics`, `dynamoi_get_artist_analytics` and `dynamoi_get_campaign` `analytics` now show spend, CPC and CPM in the artist's currency. USD artists are unchanged. When an amount cannot be shown in the artist's currency, `spend`, `cpc` and `cpm` are `null` (rendered as an em dash in summaries) with one warning; impressions, clicks and CTR are unaffected. The `spend` fields of `GetArtistAnalyticsJsonData` are now typed `MoneyDisplay | null`, as the campaign type already declared.
- **Honest view labels for YouTube campaigns.** YouTube credits ad clicks that
  land in a playlist mostly to PLAYLIST and SUBSCRIBER, not ADVERTISING, so
  "everything but ADVERTISING is organic" counted ad sessions as organic.
  `dynamoi_get_campaign` `channelResults.trafficSources` now reports
  `advertisingSourceViews` (YouTube-tagged ADVERTISING) and `otherSourceViews`
  instead of `paidViews` and `organicViews`, and the summary says other-source
  views are not organic proof. The strategy guide separates campaign-period
  lift (views above the pre-campaign baseline, mostly ad sessions) from
  organic lift (growth in sources the ads do not touch, or lift that persists
  after spend stops), and says neither YouTube traffic sources nor the ad
  network's continued views are organic proof. Server instructions use the
  same vocabulary. The `trafficClass` row field of `dynamoi_get_youtube_channel_data`
  is unchanged, but its description now says `organic` only groups sources.
- **"The ad network" vocabulary.** Server instructions and the YouTube
  strategy guide now tell agents to say "the ad network" when reporting to
  users (Google may be named once; do not repeat "Google Ads"). Summary text
  shows the Google platform as "Ad network" and the geo target ID column as
  "Geo Target ID". Enum values, field names and JSON keys are unchanged.

### Fixed

- **Bounded observer.** A hung `onToolCall` observer no longer delays a tool
  result. The server waits up to `observerTimeoutMs` (default 3000) and then
  answers, absorbing any late rejection. Observer failures still never change
  the result.
- **Directory catalog count.** The README now states the directory profile's
  19 tools (17 Dynamoi tools plus `search` and `fetch`).
- **YouTube budget minimum.** The server instructions said agents could
  launch a YouTube campaign with a $50 total budget. The enforced minimum is
  $75 total.

### Changed

- **Daily funding consent v6.** The consent constants are now
  `managed-ads-prospective-daily-v6` with one-sentence copy and a new hash:
  "Charge my default payment method daily for this campaign's budget, until
  I pause or end it." The rest of the charging terms are the Terms of Service
  section on automatic daily charges, as for total budgets; the funding terms
  are unchanged. `dynamoi_launch_campaign` and `dynamoi_update_campaign`
  (`resume` and `update_budget`) refuse the v5, v4, v3 and v2 values, so
  clients pinned to them must update. The v5 constants are exported as
  `PROSPECTIVE_BUDGET_FUNDING_CONSENT_V5_*`. Campaigns that accepted v2, v3,
  v4 or v5 keep renewing under the consent they accepted.
- **Daily funding consent v5.** The consent constants are now
  `managed-ads-prospective-daily-v5`. The copy drops the funding time zone;
  the funding terms are unchanged and get a new hash. `dynamoi_launch_campaign` and `dynamoi_update_campaign` (`resume`
  and `update_budget`) refuse the v4, v3 and v2 values, so clients pinned to
  them must update. The v4 constants are exported as
  `PROSPECTIVE_BUDGET_FUNDING_CONSENT_V4_*`. Campaigns that accepted v2, v3
  or v4 keep renewing under the consent they accepted.
- **Daily funding consent v4.** The consent constants are now
  `managed-ads-prospective-daily-v4` with shorter copy and a new hash. The
  copy names the payment method, says credits and campaign funds apply first,
  and says unused funds stay available. The funding terms are unchanged from
  v3. `dynamoi_launch_campaign` and
  `dynamoi_update_campaign` (`resume` and `update_budget`) refuse the v3 and
  v2 values, so clients pinned to them must update. The v3 constants are
  exported as `PROSPECTIVE_BUDGET_FUNDING_CONSENT_V3_*`. Campaigns that
  accepted v2 or v3 keep renewing under the consent they accepted.
  `isCurrentProspectiveBudgetFundingConsent` reports whether a submitted
  version and hash are exactly the current pair.
- **Daily funding consent v3.** The consent constants are now
  `managed-ads-prospective-daily-v3` with new copy and hash. A launch or resume
  of a `DAILY` campaign funds the rest of today and all of tomorrow in
  one charge, then each following day up to one hour before it starts. `dynamoi_launch_campaign` and `dynamoi_update_campaign` (`resume`
  and `update_budget`) refuse the v2 values, so clients pinned to v2 must
  update. Campaigns that accepted v2 keep renewing under v2.
- **Channel results.** `dynamoi_get_campaign` `channelResults` gains a `pending` status for windows YouTube has not delivered yet, reporting the day loaded data runs through instead of zeros.

## [1.0.1] - 2026-09-23

### Changed

- **Descriptions.** npm, the MCP Registry and the public server card now use one description from the new `messaging` module: "Music marketing for AI agents: free Smart Links, promotion campaigns, analytics, and distribution."
- **README.** It is retitled "Dynamoi MCP Server" and adds install buttons for Cursor and VS Code. It also adds setup for Gemini CLI, Codex CLI and the Claude plugin, plus the ChatGPT directory link.

## [1.0.0] - 2026-09-23

First stable release. The hosted server at `https://dynamoi.com/mcp` moves to
the MCP TypeScript SDK v2 and serves both the 2026-07-28 protocol and
2025-era clients. Versions 0.7.2 and 0.8.0 were prepared but never published
to npm, so upgrading from 0.7.1 includes their changes too. They are listed
below for reference.

### Breaking changes

- **MCP SDK v2.** The package now depends on `@modelcontextprotocol/server`
  2.0.0 instead of `@modelcontextprotocol/sdk`.
  `createDynamoiMcpServer` returns an SDK v2 `McpServer`, and the
  `createServer` callback passed to `handleMcpHttpRequest` must return one too.
  Hosts that import SDK v1 types need to migrate.
- **Protocol support.** `handleMcpHttpRequest` serves 2026-07-28 requests
  (stateless, `server/discover`, per-request `_meta`) through the SDK v2
  handler, and 2025-era requests (`initialize`, 2025-11-25 and earlier)
  through a stateless transport. Clients that send `Accept: application/json`
  only get JSON responses instead of a 406.
- **Stateless, POST-only transport.** Each request builds its own server and
  transport. The server issues no session IDs and opens no standalone SSE
  stream. `GET` and `DELETE` return `405` with `Allow: POST`.
- **Removed exports:**
  - `verifyAccessToken` (the `auth/verify-token` module). Verify tokens in
    your authorization server integration.
  - `buildProtectedResourceMetadata`. Serve protected-resource metadata from
    your authorization server integration.
  - The deprecated `DYNAMOI_MCP_SCOPES` alias. Use
    `DYNAMOI_BETTER_AUTH_MCP_SCOPES`.
  - The `McpMutationProposal` and `McpMutationConfirmationData` types, and the
    `confirmation_required` launch and budget outputs from the unpublished
    0.8.0 candidate.
  - The `odesliStatus` field and `SmartLinkOdesliStatus` type on Smart Link
    summaries.
- **Tool profiles.** The `chatgpt-app` profile is renamed `directory`.
- **`Phase3Adapter` changes.** Removed `getCampaignAnalytics`,
  `getCampaignDeploymentStatus`, `getOnboardingStatus`, `getSmartLinkAnalytics`,
  `pauseCampaign`, `resumeCampaign`, `updateBudget` and
  `updateSmartLinkArtistSettings`. These tools had already been folded into
  `dynamoi_get_campaign`, `dynamoi_update_campaign`, `dynamoi_get_smart_link`
  and `dynamoi_update_smart_link`. Added `shopGetQuote` and `shopCreateCheckout`.
- **No confirmation token.** `confirmationToken` is no longer accepted on
  `dynamoi_launch_campaign` or `dynamoi_update_campaign` inputs. Real launches
  and campaign changes run the same shared backend checks as the Dynamoi web
  and mobile apps. The MCP client's own tool-approval settings decide whether
  a person approves each call.
- **YouTube launch inputs.** `YOUTUBE` launches now require `youtubeStrategy`
  (`CHEAPEST_VIEWS`, `ORGANIC_VIEWS`, `SUBSCRIBERS`,
  `ORGANIC_VIEWS_AND_SUBSCRIBERS` or `ADSENSE_ROI`). They also require
  `youtubePlaylistId` unless the strategy is `CHEAPEST_VIEWS`.
- **Smart Link input.** `dynamoi_get_smart_link` no longer accepts the legacy
  `include: ["analytics", "artist_settings"]` array. Use `includeAnalytics` and
  `includeArtistSettings`.
- **OAuth challenge.** `buildWwwAuthenticateHeader` no longer adds
  `error="invalid_token"` by default. Following RFC 6750 §3.1, an initial
  challenge carries only `resource_metadata` and `scope`. Pass `error`
  explicitly for a rejected token or an insufficient scope.
- **Dependencies.** Removed `jose`.
- **MCP Registry entry is remote-only.** `server.json` lists only the hosted
  Streamable HTTP remote (`https://dynamoi.com/mcp`) and no longer has an npm
  `packages` entry. This package is a library, not an installable server, so
  registry consumers should connect to the remote.

### Added

- `dynamoi_about`, a read-only tool that works before sign-in, and the
  `dynamoi://about` resource. Both return the canonical About Dynamoi text.
  The full profile gets the complete overview; the directory profile gets a
  variant without pricing or Shop lines. Exported as `getDynamoiAbout`,
  `DYNAMOI_ABOUT_MARKDOWN`, `DYNAMOI_ABOUT_DIRECTORY_MARKDOWN`,
  `DYNAMOI_ABOUT_RESOURCE` and `DYNAMOI_ABOUT_TOOL_DEFINITION`.
- Dynamoi's authorization server (`https://dynamoi.com/api/auth`) now
  advertises the OAuth device authorization grant for CLI and headless agents,
  alongside Client ID Metadata Documents and dynamic client registration.
- Dynamoi Shop tools for the full profile: `dynamoi_shop_get_quote` (read-only
  estimate) and `dynamoi_shop_create_checkout` (creates an unpaid Stripe
  Checkout Session that the user completes). Both require `dynamoi:mcp.full`.
  Exported with their schemas and `SHOP_TOOL_DEFINITIONS`.
- `createDynamoiMcpServer` accepts `authorizeToolCall`, which lets the host
  answer a call before dispatch (for example with an OAuth step-up challenge).
- Typed error recovery on tool results: `code`, `retryable`,
  `retryAfterSeconds`, `field`, `prerequisite` and `nextAction`, exported as
  `ResultErrorCode` and `ResultNextAction`. Tool results that do not match
  their output schema return `OUTPUT_INVALID` instead of malformed data.
- YouTube launch inputs `youtubeStrategy` and `youtubePlaylistId`, matching
  the web app's YouTube campaign setup.
- `tools/list` also advertises each tool's `securitySchemes` at the top level,
  where OpenAI reads it: `noauth` for `dynamoi_about` and OAuth scopes for
  everything else. List responses carry private 60-second cache hints.

### Changed

- Campaign launch, budget, pause and resume run through the same shared
  backend functions as the Dynamoi web and mobile apps, including promo limits
  and existing permission checks.
- `dynamoi_get_account_overview` defaults `intent` to `account_overview`.
- About copy and server instructions now use the company facts from
  dynamoi.com/about: founded in 2021 by Trevor Loucks, based in Sioux Falls,
  South Dakota, operated by humans and assisted by AI, and support at
  support@dynamoi.com with replies within 24 hours. `getDynamoiAbout` adds a
  `links.support` value. The full-profile About also includes the Starter plan
  line; the directory variant still has no pricing, plan or Shop copy.
- Tool descriptions and instructions use one standard dashboard handoff line
  (`https://dynamoi.com/dashboard`) for actions agents cannot take, such as
  billing, subscription or plan setup.
- Corrected tool annotations: `dynamoi_create_smart_links_from_spotify_artist`
  is no longer marked destructive, and `dynamoi_apply_for_distribution` is
  marked open-world.
- Advertised input and output JSON Schemas omit the `$schema` key, which some
  MCP clients reject, and declare `type: "object"` for object schemas.
- Distribution application country fields are described as ISO 3166-1
  alpha-2 codes. Country, tax, payout and delivery checks remain manual steps
  after intake.

### Fixed

- ChatGPT no longer hits a 400 on its first request. SDK 1.30 rejected
  `MCP-Protocol-Version: 2026-07-28`, and the hosted server now accepts it.
- Tool-call observers (`onToolCall`) receive isolated snapshots, so observer
  failures or mutations can no longer change a tool result.
- The MCP Registry description length check counts Unicode code points.

## [0.8.0] - 2026-09-21 [NOT PUBLISHED]

Prepared as a candidate but never published to npm. Its changes ship in 1.0.0,
except that 1.0.0 removes the confirmation-receipt step described here.

- Authorize full MCP catalogs from verified user scopes, not client UUID allowlists.
- Keep token-registry identity separate from Better Auth 1.7's provider-owned jti.
- Require expiring, actor/client/input-bound previews before real launches or budget mutations.
- Preserve per-tool scopes, RBAC, reviewer restrictions and existing funding authority.

## [0.7.2] - 2026-09-12 [NOT PUBLISHED]

Prepared but never published to npm. Its changes ship in 1.0.0.

### Changed

## [0.7.1] - 2026-08-27

### Fixed

- Shortened the official MCP Registry description to satisfy its 100-character
  metadata limit without changing the published capability surface.

## [0.7.0] - 2026-08-12

### Added

- Added customer-safe tools to check the five music-distribution application
  requirements and submit an eligible application for manual review.
- Added least-privilege Meta and YouTube distribution-identity connection modes
  that remain separate from advertising billing and permissions.
- Added dedicated distribution read/apply OAuth scopes and consent coverage.

### Changed

- Repositioned Dynamoi MCP around music-promotion campaigns, Smart Links,
  analytics, and distribution applications, with explicit routing instructions
  for agents.

## [0.6.5] - 2026-08-12

### Added

- Added `dynamoi_preview_smart_link_themes` with a ChatGPT Apps SDK UI resource
  so reviewers can see the four Smart Link themes without creating or updating
  a Smart Link.

### Changed

- Automated official MCP Registry publication after npm releases with GitHub
  OIDC authentication, pinned tooling, propagation retries, and exact metadata
  readback.
- Pinned public release and validation workflow actions to immutable commits.

### Fixed

- Replaced dynamic HTML construction in the Smart Link theme preview with safe
  DOM and text APIs.
- Rejected control characters in generated OAuth challenge headers and blocked
  redirects during registry metadata verification.

## [0.6.4] - 2026-05-30

### Changed

- Rewrote the public README and package description for musicians, labels, and
  MCP-capable AI agent builders, with clearer release-promotion language,
  richer Markdown structure, badges, emoji section cues, example prompts,
  package usage, and safety model.

## [0.6.3] - 2026-05-30

### Added

- Added regression coverage for profile-specific server behavior and ChatGPT app review schemas.

### Changed

- Tightened Smart Link detail inputs to explicit include booleans and closed schemas for app-review clients.
- Advertised concrete campaign status enum values for campaign listing instead of a free-form status string.

### Fixed

- Fixed legacy Smart Link include normalization under the repo-wide strict TypeScript settings.
- Added a package version fallback so unbundled runtime metadata reports the published package version instead of a placeholder build token.

## [0.6.2] - 2026-05-12

### Added

- Added a public package README so npm users can see the hosted MCP endpoint, assistant capabilities, safety model, and package usage examples directly on npmjs.com.

### Changed

- Included `README.md` in the published package file list so the npm package page renders the public overview with each release.

## [0.6.1] - 2026-05-07

### Added

- Added `dynamoi_create_smart_links_from_spotify_artist` so assistants can start a free Spotify artist catalog Smart Link import, return the artist hub, and keep users in the MCP flow instead of sending them to the dashboard.
- Added `dynamoi_start_youtube_channel_link` and `dynamoi_start_meta_connection` so assistants can start YouTube channel linking and Meta connection from chat.

### Changed

- Smart Link tool metadata, instructions, resources, and docs now distinguish single-release creation from full artist catalog/hub creation.
- Consolidated the public tool surface: campaign analytics/deployment now live behind `dynamoi_get_campaign` include flags, campaign mutations use `dynamoi_update_campaign`, and Smart Link analytics/settings/publish controls are folded into `dynamoi_get_smart_link` and `dynamoi_update_smart_link`.
- `dynamoi_list_artists` now accepts `artistId` for one artist's full profile/readiness details, replacing the separate one-artist read tool in the advertised connector surface.
- Billing guidance now routes managed-advertising payment setup through the Dynamoi dashboard instead of direct ChatGPT checkout.

### Removed

- Removed `dynamoi_start_subscription_checkout` from the public connector surface so the ChatGPT app does not expose direct paid checkout. Assistants should use `dynamoi_get_billing` for status and direct users to complete billing setup in Dynamoi.

## [0.6.0] - 2026-05-02

### Added

- Added read-only campaign planning tools: `dynamoi_list_available_countries`, `dynamoi_get_onboarding_status`, `dynamoi_get_campaign_readiness`, and `dynamoi_get_campaign_deployment_status`.
- Added campaign-type-aware targeting metadata so assistants distinguish Smart Campaign country availability from YouTube/Google Ads country targeting.

## [0.5.3] - 2026-05-01

### Added

- Added MCP prompts and resources that help assistants explain free Smart Links, find Smart Link URLs, and distinguish free Smart Links from paid managed advertising.

### Changed

- Smart Link create/get/list/search summaries now prioritize release title, artist name, public URL, status, and next actions for more natural assistant replies.
- `dynamoi_search` summary rows keep artist and campaign IDs for follow-up tool calls while keeping Smart Link internal IDs out of user-facing summaries.
- Smart Link tool descriptions and runtime instructions now tell assistants to lead with public URLs and avoid internal IDs unless the user asks.

## [0.5.2] - 2026-05-01

### Fixed

- Synced the MCP server card package metadata to the published package version so registry consumers see the current npm release.

## [0.5.1] - 2026-05-01

### Fixed

- Added the `@dynamoi/mcp/auth` sub-entrypoint so public/static discovery code can build OAuth protected-resource metadata without bundling Node-only MCP server transport code.

## [0.5.0] - 2026-04-30

### Added

- New free Smart Link tools: `dynamoi_create_smart_link_from_spotify`, `dynamoi_list_smart_links`, `dynamoi_get_smart_link`, `dynamoi_get_smart_link_analytics`, `dynamoi_get_smart_link_artist_settings`, `dynamoi_update_smart_link`, `dynamoi_update_smart_link_artist_settings`, `dynamoi_publish_smart_link`, and `dynamoi_unpublish_smart_link`.
- Smart Link MCP resources documenting free-plan terms, capabilities, Spotify inputs, themes, pixel policy, and status meanings.
- OAuth protected-resource metadata now advertises the `dynamoi:smart_links.write` scope.

### Changed

- `dynamoi_search` now searches PlayLink-native Smart Links instead of legacy campaign SmartLink records.
- Runtime instructions, package metadata, and public discovery copy now distinguish free Smart Links from paid managed advertising campaigns.

### Fixed

- Smart Link analytics breakdowns now aggregate across the requested date range instead of showing only the last day.
- Creating a Smart Link from Spotify no longer returns a soft-deleted link as a successful existing result.

## [0.4.1] - 2026-02-13

### Added

- New `dynamoi_get_artist_analytics` tool to get artist-level rollup analytics across all campaigns, with optional daily breakdowns by platform.
- Media asset outputs now include dimensions (width/height when available) and a computed aspect ratio to make creative selection easier.

### Changed

- `dynamoi_get_campaign` targeting is smaller by default in JSON mode: country targeting returns `countryCount` unless you pass `includeCountries=true`.
- `dynamoi_list_media_assets` summary mode no longer prints long asset URLs by default (use JSON mode when you need full URLs).

## [0.4.0] - 2026-02-12

### Added

- `dynamoi_list_artists` now includes `organizationName` when available.

### Changed

- `dynamoi_get_current_user` now returns lightweight counts (organizationCount and artistCount) instead of full roster lists.
- Summary-mode outputs are standardized under a `summary` key across tools.
- Read tools may include `warnings` and `actionRequired` for onboarding blockers (when applicable).

### Removed

- Removed wording in public docs that could be misinterpreted as describing internal spend calculations.

## [0.3.0] - 2026-02-12

### Added

- New `dynamoi_get_current_user` tool so assistants can quickly understand who is connected and which artists/organizations they can access.
- New `summary` response format across read tools for cleaner assistant-ready outputs.
- Daily analytics granularity option for campaign analytics, including daily breakdowns across Meta and Google.

### Changed

- Search now supports optional `artistId` scoping so assistants can stay focused on one artist when needed.
- Campaign listing now supports optional `campaignType` filtering (`SMART_CAMPAIGN` or `YOUTUBE`).
- Read tool responses are more consistent across assistants, with improved summary-mode output and pagination behavior.

## [0.2.1] - 2026-02-12

### Fixed

- Improved OAuth reconnect reliability for AI assistants by allowing secure localhost callback origins used during native auth handoffs.
- Cleaned up the consent screen app title so connected assistants display clearer, more user-friendly naming.

## [0.2.0] - 2026-02-11

### Changed

- Hosted endpoint is now `https://dynamoi.com/mcp` for a cleaner one-URL setup across AI assistants.
- Simplified endpoint behavior: `/api/mcp` has been removed, and `/mcp` is now the single MCP endpoint.
- More secure session handling so connected AI assistants cannot accidentally cross over between user sessions.
- Stronger authentication checks before any tool access.
- More reliable OAuth discovery during assistant connection flows.
- Campaign analytics now return consistent spend values.
- Better MCP directory compatibility for broader AI assistant discoverability.

## [0.1.0] - 2026-02-10

### Added

- Initial public release of the Dynamoi MCP server contract.
- Connect to Dynamoi from AI assistants via a hosted remote MCP endpoint (Streamable HTTP).
- Secure sign-in via OAuth 2.1 (Supabase).
- Read tools: `dynamoi_list_artists`, `dynamoi_search`, `dynamoi_get_artist`, `dynamoi_list_campaigns`, `dynamoi_get_campaign`, `dynamoi_get_campaign_analytics`, `dynamoi_get_billing`, `dynamoi_get_platform_status`.
- Write tools: `dynamoi_pause_campaign`, `dynamoi_resume_campaign`, `dynamoi_update_budget`.
- Workflow tools: `dynamoi_list_media_assets`, `dynamoi_launch_campaign`.
