<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/getDynamoi/dynamoi/main/.github/assets/hero-dark.png">
    <img alt="Dynamoi: music promotion and distribution, built for AI agents" src="https://raw.githubusercontent.com/getDynamoi/dynamoi/main/.github/assets/hero-light.png" width="100%">
  </picture>
</p>

# Dynamoi MCP Server

**Music promotion and distribution, built for AI agents.**

[![npm version](https://img.shields.io/npm/v/@dynamoi/mcp?label=npm)](https://www.npmjs.com/package/@dynamoi/mcp)
[![license](https://img.shields.io/npm/l/@dynamoi/mcp)](./LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-io.github.getDynamoi%2Fdynamoi-blue)](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.getDynamoi/dynamoi)

Dynamoi's MCP server lets your AI assistant promote a song on Spotify or
promote a video on YouTube for independent artists, labels and managers. Ask it
how a campaign is doing, make a free smart link for music or a free link in bio
for musicians, and, when the artist requests it, launch real Spotify and
YouTube ad campaigns. It works with whatever distributor the artist already uses.

```txt
https://dynamoi.com/mcp
```

The server is hosted, so there is nothing to install. Add the URL to any MCP
client that supports remote Streamable HTTP and OAuth, then sign in with your
Dynamoi account.

## Connect

Each client opens the Dynamoi sign-in page the first time you use it.

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add --transport http dynamoi https://dynamoi.com/mcp
```

Run `/mcp` in Claude Code to sign in. For the plugin with Dynamoi skills,
see [agent plugins](https://github.com/getDynamoi/agent-plugins).

</details>

<details>
<summary><b>Claude (web and desktop)</b></summary>

Open **Settings → Connectors**, choose **Add custom connector**, and enter
`https://dynamoi.com/mcp`.

</details>

<details>
<summary><b>ChatGPT</b></summary>

Open the [Dynamoi app in the ChatGPT directory](https://chatgpt.com/plugins/plugin_asdk_app_69ceb0e849788191aa3fd4d416204a9d).
In developer mode you can instead add a custom app with the URL
`https://dynamoi.com/mcp` and OAuth sign-in.

</details>

<details>
<summary><b>Codex CLI</b></summary>

```bash
codex mcp add dynamoi --url https://dynamoi.com/mcp
codex mcp login dynamoi
```

</details>

<details>
<summary><b>Cursor</b></summary>

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/install-mcp?name=dynamoi&config=eyJ1cmwiOiJodHRwczovL2R5bmFtb2kuY29tL21jcCJ9)

Or add this to `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "dynamoi": { "url": "https://dynamoi.com/mcp" } } }
```

</details>

<details>
<summary><b>VS Code</b></summary>

[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Server-0098FF?logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=dynamoi&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fdynamoi.com%2Fmcp%22%7D)

Or add this to `.vscode/mcp.json`:

```json
{ "servers": { "dynamoi": { "type": "http", "url": "https://dynamoi.com/mcp" } } }
```

</details>

<details>
<summary><b>Gemini CLI</b></summary>

```bash
gemini extensions install https://github.com/getDynamoi/agent-plugins --auto-update
```

Then run `/mcp auth dynamoi`.

</details>

<details>
<summary><b>OpenClaw</b></summary>

```bash
openclaw mcp add dynamoi --url https://dynamoi.com/mcp --transport streamable-http --auth oauth \
  --oauth-client-metadata-url https://dynamoi.com/api/oauth/clients/openclaw \
  --oauth-scope "offline_access dynamoi:read dynamoi:mcp.full dynamoi:billing.read dynamoi:campaign.launch dynamoi:campaign.write dynamoi:distribution.apply dynamoi:distribution.read dynamoi:platform.read dynamoi:platform.write dynamoi:smart_links.write"
openclaw mcp login dynamoi
openclaw skills install @getdynamoi/dynamoi
```

The last line adds the [`dynamoi` skill](./skills/dynamoi/SKILL.md), which teaches
the agent Dynamoi's workflows and safety rules.

</details>

<details>
<summary><b>Terminal</b></summary>

The [`dynamoi` CLI](./cli/README.md) runs every tool as a shell command:

```bash
npx dynamoi login
```

</details>

<details>
<summary><b>Any other MCP client</b></summary>

Add `https://dynamoi.com/mcp` as a remote Streamable HTTP server. The client
must handle the OAuth `401` challenge. Stdio-only clients need a
remote-to-stdio bridge. Per-client notes and OAuth scopes are in
[Connect your AI agent](https://dynamoi.com/docs/mcp-server/connect-your-agent).

</details>

## What you can ask

> How did the Smart Campaign for my new single do last week? Which countries brought the most Spotify listeners?

> Make a Smart Link for this Spotify album and give me the link to share.

> Import my Spotify catalog as Smart Links and show me the artist hub.

> Run a growth audit on my artist profile. What are the three things to fix first?

> Launch a $15/day Smart Campaign for my single in the US and Canada.

> My YouTube channel wants subscribers. Which campaign strategy fits, and what would $150 get me started with?

> Am I eligible for Dynamoi distribution yet?

## What Dynamoi does

[Dynamoi](https://dynamoi.com) is a music promotion platform for independent
artists, labels, managers and YouTube creators, on any distributor.

- **Smart Campaigns.** The Dynamoi team runs Instagram and Facebook ads for
  each release, optimized for listeners who go on to Spotify, not for likes.
- **YouTube campaigns.** Google video ads optimized for the goal the channel
  picks: subscribers, organic views or measured AdSense return.
- **Free tools.** Smart Links (release pages and a link-in-bio artist hub), analytics and growth audits, with no plan needed.
- **Distribution, if you want it.** Eligible artists can release to 100+
  stores and keep their masters and 90% of net receipts. Artists who prefer
  their current distributor keep it and use everything else.

Campaigns run on official Meta and Google ad networks, never bots, fake
streams or playlist pitching. Results are measured and shown as they are,
including what did not work.

## Money and permissions

- **Smart Links are free.** Starter and Plus include monthly campaign credit.
  In USD, Starter is $25 per artist per month and daily budgets start at $10.
  Use the artist's currency and limits. See [pricing](https://dynamoi.com/pricing).
- **Review funding before confirmation.** Smart Campaigns finish in the artist’s
  workspace. A fixed budget is funded in full at submission. Daily campaigns
  fund one day at launch and renew every 24 hours until paused or ended.
  Check the resume quote for time already funded. Eligible credits and then
  confirmed deposits cover the budget first. An authorized card covers any
  shortfall within the artist’s limit. Any excess from the currency’s minimum
  or rounding increment stays in the wallet.
- **Manage plans in [Billing](https://dynamoi.com/dashboard).** Cancellation
  blocks new submissions immediately, even with money in the wallet. Pause
  running campaigns separately to stop spending. Check campaign readiness
  before submitting again.
- **Payment details stay masked.** The full profile can prepare an unpaid
  Stripe Checkout link for **Add funds** or a separate Shop purchase. The
  user pays on Stripe. A voluntary deposit earns 10% in campaign credit
  once it clears and the plan is active. Check settlement and holds separately.
- https://dynamoi.com/mcp connects with read-only baseline scopes and steps up incrementally (SEP-2350): a call that needs a missing scope (for example `dynamoi:platform.write` for contact support and send feedback, `dynamoi:campaign.launch` for launches, `dynamoi:mcp.full` for audience export and unpaid checkouts) gets `insufficient_scope` and the client asks for the cumulative scope set. Only a legacy ChatGPT grant made before the directory endpoint keeps the smaller directory set. https://dynamoi.com/mcp/directory always gives the smaller directory set with one catalog-wide grant.
  All 76 tools; 54 review-safe advertised tools.
- **Sign-in is OAuth 2.1**, and every call still checks its scopes and the
  user's role for that artist. See
  [client permissions](https://dynamoi.com/docs/mcp-server/client-permissions).

## Tools

"Reads" tools are read-only; "Changes data" tools write to Dynamoi or start a provider action. Full descriptions and input schemas come from `tools/list`.

| Tool | What it does | Access | Catalog |
| --- | --- | --- | --- |
| `dynamoi_about` | What Dynamoi is and how to start. Works before sign-in. | Reads | Both |
| `dynamoi_check_spotify_popularity` | Spotify artist popularity and audience evidence from a Spotify URL. Works before sign-in. | Reads | Full |
| `dynamoi_audit_youtube_channel` | Public YouTube channel audit with its ad-eligible videos. Works before sign-in. | Reads | Full |
| `dynamoi_open_workspace` | Open a read-only workspace for the authorized artist roster; supported hosts can browse campaigns and Smart Links | Reads | Both |
| `dynamoi_get_account_overview` | Signed-in account, access counts and suggested next steps | Reads | Both |
| `dynamoi_list_artists` | Artist roster, or one artist's profile and readiness | Reads | Both |
| `dynamoi_search` | Find artists, campaigns, and Smart Links by name | Reads | Both |
| `search` / `fetch` | ChatGPT deep research search and fetch | Reads | Both |
| `dynamoi_list_campaigns` | An artist's campaigns, with type and status filters | Reads | Both |
| `dynamoi_get_campaign_management` | Bounded campaign lifecycle, targeting and optimization state | Reads | Both |
| `dynamoi_get_meta_campaign_groups` | Customer-visible Meta analytics for bounded groups of campaigns | Reads | Both |
| `dynamoi_read_campaign_draft_media` | Reopen an owned draft or read the editor media chooser; preserves private-upload moderation masking | Reads | Full |
| `dynamoi_list_campaign_drafts` | In-progress campaign drafts and campaignIds to resume setup | Reads | Both |
| `dynamoi_get_campaign` | One campaign, with optional analytics, delivery status, and countries | Reads | Both |
| `dynamoi_get_artist_analytics` | Artist campaign analytics; full profile also includes qualified artist-wide Smart Link totals and up to ten top links | Reads | Both |
| `dynamoi_get_dynamoi_score` | Dynamoi Score, stage and component points, or the reason it is pending | Reads | Full |
| `dynamoi_get_growth_audit` | Spotify growth score, recommendations, listener trends, and playlist reach with status and coverage evidence | Reads | Both |
| `dynamoi_get_playlist_analytics` | Tracked playlist placements, reach, and movement with freshness and snapshot dates | Reads | Both |
| `dynamoi_get_audience_analytics` | Streaming audience by date range, country, service, and paid/free tier | Reads | Both |
| `dynamoi_export_audience_rows` | Export current authorized audience rows as a protected CSV, with range, filters and sort | Reads | Full |
| `dynamoi_get_youtube_channel_data` | Observed YouTube channel data by dataset, with coverage and campaign dates | Reads | Both |
| `dynamoi_onboard_artist` | Search or preview Spotify artists; intake Spotify or YouTube artists with workspace caps and claim checks | Changes data | Both |
| `dynamoi_get_platform_status` | Spotify, Meta, and YouTube connection status and setup blockers | Reads | Both |
| `dynamoi_get_distribution_status` | Application, agreement, scoped catalog and latest release status; artist attestation and store delivery stay in web/app | Reads | Both |
| `dynamoi_prepare_distribution_release` | Private 30-minute metadata, track and split proposal handoff; the artist reviews and submits on web | Changes data | Both |
| `dynamoi_get_distribution_application` | The returned distribution requirements and application status | Reads | Both |
| `dynamoi_apply_for_distribution` | Submit a distribution application for manual review | Changes data | Both |
| `dynamoi_preview_smart_link_themes` | Visual preview of the Smart Link themes | Reads | Both |
| `dynamoi_create_smart_link_from_spotify` | Create a free Smart Link from a Spotify album or track | Changes data | Both |
| `dynamoi_create_smart_links_from_spotify_artist` | Import an artist's catalog as free Smart Links and return the artist hub | Changes data | Both |
| `dynamoi_list_smart_links` | An artist's Smart Links and URLs; public availability requires artist-wide and per-release controls | Reads | Both |
| `dynamoi_get_smart_link` | One Smart Link, with optional analytics and artist settings | Reads | Both |
| `dynamoi_update_smart_link_description` | Update one Smart Link's public description | Changes data | Directory |
| `dynamoi_update_smart_link_artist_settings` | Update an artist's Smart Link theme or validated pixel settings | Changes data | Directory |
| `dynamoi_update_smart_link` | Prior multi-action schema for description or artist settings | Changes data | Both |
| `dynamoi_smart_link_controls` | Native catalog sync, availability, tracking and promote analytics | Changes data | Both |
| `dynamoi_update_smart_link_release_settings` | Update one Smart Link's release video or destination visibility | Changes data | Both |
| `dynamoi_update_smart_link_artist_hub_settings` | Update an artist's hub introduction, official profile links or service order | Changes data | Both |
| `dynamoi_get_action_center` | Artist Action Center revision, task states and distinct actions | Reads | Both |
| `dynamoi_get_earnings` | Authenticated payee own-USD earnings, month axis, filtered detail pages, rankings, geographic views and statement export data; no payout/tax authority | Reads | Both |
| `dynamoi_get_team` | Organization members and pending invitations; organization authority required. | Reads | Both |
| `dynamoi_get_artist_billing_country` | Read current billing country; not tax residency. | Reads | Both |
| `dynamoi_manage_team` | Invite an editor with action=invite_editor: targetId is the artist ID; email and clientRequestId are required. Preview first, obtain user confirmation, then send phase=confirm with expectedSnapshot. Confirmation sends a transactional email, limited to 10 confirmed invitations per inviter/workspace/hour. Other actions change an organization member's role, remove a member or revoke a pending organization invitation using the same authority and transactional protections as web. targetId is the membership or pending invitation row ID from dynamoi_get_team; scope defaults to organization and may explicitly select artist. Admin and verified last-admin protections apply; removal can revoke access and pending invitations. | Changes data | Both |
| `dynamoi_get_audit_log` | Read the same sanitized, paginated artist, organization or own-account activity with scope=artist, organization or account (artist access required). Organization scope requires organization settings authority, beyond artist access. Pass nextCursor unchanged within the same scope; cursors are bounded and scope-checked. | Reads | Both |
| `dynamoi_claim_referral_code` | Claim or change your own referral code. | Changes data | Both |
| `dynamoi_get_referrals` | Your referral snapshot; no attribution or commission writes. Pending and available amounts are not approved or paid payouts. | Reads | Both |
| `dynamoi_get_billing` | Billing status, credit balance, promo limits and masked payment-method display | Reads | Both |
| `dynamoi_add_campaign_funds` | Create an unpaid Stripe Checkout link for Add funds, after the user approves the amount and currency | Changes data | Full |
| `dynamoi_get_resume_funding` | Campaign resume-funding breakdown and refusal | Reads | Full |
| `dynamoi_list_available_countries` | Countries a Smart Campaign or YouTube campaign can target | Reads | Both |
| `dynamoi_get_campaign_readiness` | Check launch inputs before creating anything | Reads | Both |
| `dynamoi_read_media_moderation` | Complete moderation receipts with provider, scan time, risk and errors | Reads | Full |
| `dynamoi_list_media_assets` | Uploaded images and videos that a launch can reuse | Reads | Both |
| `dynamoi_launch_campaign` | Launch a Smart Campaign or YouTube campaign | Changes data | Full |
| `dynamoi_update_campaign` | Pause, resume, or change a campaign's budget or end date | Changes data | Full |
| `dynamoi_smart_campaign_ad_copy` | Read/save Smart Campaign creation-draft copy with shared validation and revision checks; never submits or launches | Changes data | Both |
| `dynamoi_manage_smart_campaign_creative` | All 9 native draft creative operations: read generation/source audio, start/retry/clear asynchronous generation (poll with read), select creatives, and start/status/complete/abort direct MP3 multipart upload or import_source_audio from a public Dropbox share link on a draft; Google Drive unsupported (Google API key required); no approval or submission | Changes data | Both |
| `dynamoi_manage_youtube_draft` | Inspect an interrupted YouTube launch draft, or discard it when the user asks | Changes data | Both |
| `dynamoi_start_meta_connection` | Start the Facebook Page and Instagram connection in the browser | Changes data | Both |
| `dynamoi_start_youtube_channel_link` | Start the YouTube channel connection in the browser | Changes data | Both |
| `dynamoi_contact_support` | Send a support request or feedback to Dynamoi | Changes data | Both |
| `dynamoi_send_feedback` | Send brief product feedback when a Dynamoi tool failed, was confusing, or lacked a capability; stored with the user's account | Changes data | Both |
| `dynamoi_delete_account` | Preview eligibility, then confirm irreversible deletion with DELETE MY ACCOUNT and the fresh expectedSnapshot; cleanup is asynchronous and required records may be retained | Changes data | Full |
| `dynamoi_update_account_profile` | Preview or explicitly confirm a display name or preferred language change | Changes data | Both |
| `dynamoi_set_artist_billing_country` | Preview or explicitly confirm an artist checkout-currency suggestion country; existing currency stays fixed | Changes data | Full |
| `dynamoi_pause_shop_promotion` | Preview and confirm an owned Shop promotion pause; existing safeguards remain authoritative | Changes data | Full |
| `dynamoi_resume_shop_promotion` | Preview and confirm an owned Shop promotion resume; existing safeguards remain authoritative | Changes data | Full |
| `dynamoi_restart_shop_promotion` | Preview and confirm an owned Shop promotion restart; existing safeguards remain authoritative | Changes data | Full |
| `dynamoi_attach_shop_order_video` | Preview and confirm the first video on an owned paid order. | Changes data | Full |
| `dynamoi_replace_shop_promotion_video` | Preview and confirm an eligible policy replacement. | Changes data | Full |
| `dynamoi_quote_shop_rebuy_custom` | Read an authorized returning-buyer custom quote. | Reads | Full |
| `dynamoi_estimate_shop_rebuy_packages` | Read up to ten returning-buyer package estimates. | Reads | Full |
| `dynamoi_prepare_shop_rebuy_checkout` | Preview and confirm an unpaid checkout bound to the verified buyer and artist. | Changes data | Full |
| `dynamoi_get_shop_purchase_history` | Read the same localized buyer-safe purchase-history rows and cursor as the web | Reads | Full |
| `dynamoi_shop_list_orders` | Read your authorized artist’s newest Shop order status and fulfillment timestamps | Reads | Full |
| `dynamoi_shop_get_quote` | Estimate a one-off YouTube promotion | Reads | Full |
| `dynamoi_shop_create_checkout` | Create an unpaid Stripe Checkout link for that promotion | Changes data | Full |

Directory clients can call `dynamoi_update_smart_link` directly, alongside the
single-purpose Smart Link settings tools. No hidden compatibility names remain.

## FAQ

<details>
<summary><b>Do I have to switch distributors?</b></summary>

No. Campaigns, Smart Links and analytics work with music released through any
distributor. Distribution through Dynamoi is optional and application-based:
it opens at 1,000 Spotify followers and 10,000 monthly listeners, and the
artist decides whether to apply.

</details>

<details>
<summary><b>Can the assistant spend money on its own?</b></summary>

Campaign writes require the artist’s instruction and authenticated access. Keep your client's approval prompt on for tools that change
data, and no tool starts a subscription.

</details>

<details>
<summary><b>Which MCP versions does it support?</b></summary>

MCP 2026-07-28 (stateless, with `server/discover`) and 2025-11-25 and earlier
`initialize`-based revisions, over Streamable HTTP POST. The server keeps no
sessions, so `GET` and `DELETE` return `405`. Details:
[MCP server docs](https://dynamoi.com/docs/mcp-server).

</details>

<details>
<summary><b>Can I use this package as a library?</b></summary>

Yes, if you are building against the Dynamoi MCP contract. Most people should
connect to the hosted server instead.

```bash
npm install @dynamoi/mcp
```

The package is ESM-only and built on MCP TypeScript SDK v2.

| Entry point | Main exports |
| --- | --- |
| `@dynamoi/mcp` | `createDynamoiMcpServer`, `handleMcpHttpRequest`, `getDynamoiToolDefinitions`, `DynamoiMcpToolProfile`, `Phase3Adapter`, tool schemas, About exports, result types, `DYNAMOI_MCP_VERSION` |
| `@dynamoi/mcp/auth` | `DYNAMOI_BETTER_AUTH_MCP_SCOPES`, `DYNAMOI_MCP_TOOL_SCOPES`, `buildWwwAuthenticateHeader` |
| `@dynamoi/mcp/consent` | Frozen funding-history compatibility values and automatic-renewal predicates |

A host supplies a `Phase3Adapter` that connects each tool to its services, and
authenticates the request and checks scopes before calling
`handleMcpHttpRequest({ request, parsedBody, createServer })`. This package
does not verify tokens. Every request builds a new server.

</details>

<details>
<summary><b>Where do I get help?</b></summary>

[dynamoi.com/support](https://dynamoi.com/support).
We reply within 24 hours. Agents can also send a request with
`dynamoi_contact_support`.

</details>

## Links

- [MCP server docs](https://dynamoi.com/docs/mcp-server) and [agent overview (`llms.txt`)](https://dynamoi.com/llms.txt)
- [MCP Registry entry](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.getDynamoi/dynamoi) and [npm](https://www.npmjs.com/package/@dynamoi/mcp)
- [Changelog](./CHANGELOG.md) and [issues](https://github.com/getDynamoi/dynamoi/issues)

MIT licensed. See [LICENSE](./LICENSE).

---

**Part of Dynamoi** · [MCP server](https://github.com/getDynamoi/dynamoi) · [CLI](https://github.com/getDynamoi/dynamoi/tree/main/cli) · [Agent plugins](https://github.com/getDynamoi/agent-plugins) · [Homebrew tap](https://github.com/getDynamoi/homebrew-tap) · [Chrome extension](https://github.com/getDynamoi/browser-extension) · [dynamoi.com](https://dynamoi.com) · [Docs](https://dynamoi.com/docs) · [Support](https://dynamoi.com/support)
