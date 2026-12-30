import * as Schema from "effect/Schema";
import { AgentAboutDataSchema } from "../../agent-discovery/about.js";
import {
	MobileSmartCampaignAdCopyResponseSchema,
	MobileSmartCampaignAdCopyDraftSchema,
} from "../../campaign/smart-campaign-ad-copy-wire.js";
import { superRefineWire } from "../../wire-schema.js";
import type { CatalogToolName } from "./tool-catalog.js";

// The published open envelopes support multiple views and client extensions.
// Check the fields identifying each result without projecting away other keys
// or changing the JSON Schema clients use for discovery.
const text = Schema.NonEmptyString;
const object = Schema.Record(Schema.String, Schema.Unknown);
const list = Schema.Array(object);
const summary = Schema.Struct({ summary: text });
const count = Schema.Struct({ summary: text, totalCount: Schema.Finite });
const artist = Schema.Struct({ id: text, name: text });
// Query matches return membership identities, while roster pages use id/name.
const artistMatch = Schema.Struct({ artistId: text, artistName: text });
const artistSettings = Schema.Struct({
	artistId: text,
	defaultTheme: text,
	isEnabled: Schema.Boolean,
	renderQueuedCount: Schema.Finite,
});
const release = Schema.Struct({
	id: text,
	artistId: text,
	summary: text,
	renderWarning: Schema.NullOr(Schema.String),
});
const money = { amountMinor: Schema.Int, currency: text, formatted: text };
const data: Partial<Record<CatalogToolName, Schema.Top>> = {
	dynamoi_about: AgentAboutDataSchema,
	dynamoi_onboard_artist: Schema.Union([
		Schema.Struct({ artists: list }),
		Schema.Struct({ preview: object }),
		Schema.Struct({ artistId: text }),
		Schema.Struct({ artist: object }),
		Schema.Struct({ outcome: text }),
	]),
	dynamoi_get_artist_billing_country: Schema.Struct({
		countryCode: Schema.NullOr(Schema.String),
	}),
	dynamoi_update_account_profile: Schema.Struct({ consequence: text }),
	dynamoi_set_artist_billing_country: Schema.Struct({ consequence: text }),
	dynamoi_update_artist_avatar: Schema.Struct({ artistId: text }),
	dynamoi_preview_smart_link: Schema.Struct({
		matches: list,
		spotifyUrl: text,
	}),
	dynamoi_check_spotify_popularity: Schema.Struct({
		audit: object,
		fetchedAtIso: text,
	}),
	dynamoi_get_account_overview: Schema.Struct({
		artistCount: Schema.Finite,
		organizationCount: Schema.Finite,
	}),
	dynamoi_list_artists: Schema.Union([
		Schema.Struct({
			artists: Schema.Array(Schema.Union([artist, artistMatch])),
		}),
		artist,
		summary,
	]),
	dynamoi_search: Schema.Union([Schema.Struct({ results: list }), count]),
	search: Schema.Struct({
		results: Schema.Array(Schema.Struct({ id: text, title: Schema.String })),
	}),
	fetch: Schema.Struct({
		id: text,
		title: Schema.String,
		text: Schema.String,
		url: Schema.String,
	}),
	dynamoi_list_campaigns: Schema.Union([
		Schema.Struct({ campaigns: list }),
		count,
	]),
	dynamoi_get_artist_analytics: Schema.Union([
		Schema.Struct({ artistId: text }),
		summary,
	]),
	dynamoi_get_growth_audit: Schema.Struct({ audit: Schema.NullOr(object) }),
	dynamoi_get_playlist_analytics: Schema.Struct({
		freshnessLabel: text,
		kpis: object,
	}),
	dynamoi_list_campaign_drafts: Schema.Struct({ drafts: list }),
	dynamoi_get_audience_analytics: Schema.Struct({
		byCountry: list,
		byService: list,
	}),
	dynamoi_export_audience_rows: Schema.Struct({
		content: Schema.String,
		filename: text,
		rowCount: Schema.Finite,
	}),
	dynamoi_get_billing: Schema.Union([
		summary,
		Schema.Struct({ billingStatus: text }),
		Schema.Struct({ contractVersion: Schema.Finite, currency: text }),
	]),
	dynamoi_get_action_center: Schema.Struct({
		tasks: list,
		actionRequiredCount: Schema.Finite,
	}),
	dynamoi_get_earnings: Schema.Struct({ currency: text, rows: list }),
	dynamoi_get_team: Schema.Struct({ members: list, invitations: list }),
	dynamoi_manage_team: Schema.Union([
		Schema.Struct({ type: Schema.Literal("success") }),
		Schema.Struct({ outcome: text }),
	]),
	dynamoi_get_audit_log: Schema.Union([list, Schema.Struct({ events: list })]),
	dynamoi_claim_referral_code: Schema.Struct({ code: text, link: text }),
	dynamoi_get_referrals: Schema.Struct({ stats: object, code: object }),
	dynamoi_get_platform_status: Schema.Union([
		summary,
		Schema.Struct({ platforms: object }),
	]),
	dynamoi_start_meta_connection: Schema.Struct({
		artistId: text,
		status: text,
	}),
	dynamoi_smart_campaign_ad_copy: Schema.Union([
		MobileSmartCampaignAdCopyResponseSchema,
		Schema.Struct({
			activeStep: Schema.Literal("budget"),
			adCopy: MobileSmartCampaignAdCopyDraftSchema,
			campaignId: MobileSmartCampaignAdCopyResponseSchema.fields.campaignId,
			completedSteps: Schema.Array(text),
			updatedAt: MobileSmartCampaignAdCopyResponseSchema.fields.updatedAt,
		}),
	]),
	dynamoi_add_campaign_funds: Schema.Union([
		Schema.Struct({
			...money,
			kind: Schema.Literal("add_funds_confirmation_required"),
			next: text,
		}),
		Schema.Struct({
			...money,
			kind: Schema.Literal("add_funds_checkout"),
			checkoutUrl: text,
			status: Schema.Literal("checkout_required"),
		}),
	]),
	dynamoi_prepare_distribution_release: Schema.Struct({
		url: text,
		expiresAt: text,
	}),
	dynamoi_get_distribution_status: Schema.Union([
		Schema.Struct({ canApply: Schema.Boolean }),
		Schema.Struct({ canAcceptAgreement: Schema.Boolean }),
		Schema.Struct({ canSubmitRelease: Schema.Boolean }),
		Schema.Struct({ catalog: Schema.NullOr(object) }),
		Schema.Struct({ readiness: object }),
	]),
	dynamoi_get_distribution_application: Schema.Struct({
		artistId: text,
		requirements: list,
	}),
	dynamoi_apply_for_distribution: Schema.Struct({
		artistId: text,
		submittedAt: text,
		status: text,
	}),
	dynamoi_preview_smart_link_themes: Schema.Struct({
		artistName: Schema.String,
		releaseTitle: Schema.String,
		themes: list,
	}),
	dynamoi_get_smart_link: Schema.Union([
		summary,
		Schema.Struct({
			artistId: text,
			defaultTheme: text,
			isEnabled: Schema.Boolean,
		}),
		Schema.Struct({ id: text, artistId: text }),
	]),
	dynamoi_update_smart_link: Schema.Union([release, artistSettings]),
	dynamoi_update_smart_link_description: release,
	dynamoi_update_smart_link_artist_settings: artistSettings,
	dynamoi_update_smart_link_artist_hub_settings: artistSettings,
	dynamoi_update_smart_link_release_settings: release,
	dynamoi_smart_link_controls: Schema.Union([
		Schema.Struct({ outcome: text, artistId: text }),
		Schema.Struct({ ok: Schema.Literal(true) }),
	]),
};

export function operationOutput(
	name: CatalogToolName,
	envelope: Schema.Codec<unknown, unknown>,
) {
	const schema = data[name];
	if (!schema) return envelope;
	const valid = Schema.is(schema);
	return superRefineWire(envelope, (result, context) => {
		if (
			typeof result === "object" &&
			result &&
			"status" in result &&
			result.status !== "error" &&
			!("data" in result && valid(result.data))
		)
			context.addIssue({
				path: ["data"],
				message: "Missing or invalid operation result.",
			});
	});
}
