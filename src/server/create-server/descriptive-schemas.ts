import { fromLegacyWire } from "../../wire-schema.js";
import { wireProjection } from "../../wire-schema/json-schema.js";
import * as Schema from "effect/Schema";
import {
	CAMPAIGN_MANAGEMENT_READ_CONTRACT,
	createOutputEnvelopeSchema,
	DescriptiveEntitySchema,
	DynamoiAccountOverviewDescriptiveDataSchema,
	DynamoiArtistListDescriptiveDataSchema,
	enumWire,
	extendWire,
	META_CAMPAIGN_GROUPS_CONTRACT,
	nullableWire,
	optionalWire,
	passthroughWire,
	ResultErrorRecoverySchema,
	unwrapWire,
	type WireSchema,
	YouTubeChannelDataSchema,
} from "../../schemas.js";

function smartLinkUpdateDescription() {
	return passthroughWire(
		extendWire(Schema.Struct(DescriptiveEntitySchema.fields), {
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			defaultTheme: optionalWire(Schema.String),
			renderQueuedCount: optionalWire(Schema.Finite),
			renderWarning: optionalWire(nullableWire(Schema.String)),
		}),
	);
}

const DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS = {
	dynamoi_get_meta_campaign_groups:
		META_CAMPAIGN_GROUPS_CONTRACT.mobile.responseSchema,
	dynamoi_get_campaign_management:
		CAMPAIGN_MANAGEMENT_READ_CONTRACT.mobile.responseSchema,
	dynamoi_get_account_overview: DynamoiAccountOverviewDescriptiveDataSchema,
	dynamoi_get_artist_analytics: passthroughWire(
		Schema.Struct({
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			dateRange: optionalWire(
				Schema.Struct({ end: Schema.String, start: Schema.String }),
			),
			summary: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_campaign: passthroughWire(
		extendWire(Schema.Struct(DescriptiveEntitySchema.fields), {
			artistId: optionalWire(Schema.String),
			contentTitle: optionalWire(Schema.String),
			nextActions: optionalWire(Schema.mutable(Schema.Array(Schema.String))),
			status: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_platform_status: passthroughWire(
		Schema.Struct({
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			platforms: optionalWire(passthroughWire(Schema.Struct({}))),
			summary: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_smart_link: passthroughWire(
		extendWire(Schema.Struct(DescriptiveEntitySchema.fields), {
			artistId: optionalWire(Schema.String),
			artistName: optionalWire(Schema.String),
			nextActions: optionalWire(Schema.mutable(Schema.Array(Schema.String))),
			publishState: optionalWire(Schema.String),
			releaseTitle: optionalWire(Schema.String),
			theme: optionalWire(Schema.String),
		}),
	),
	dynamoi_get_youtube_channel_data: passthroughWire(
		Schema.Struct({
			artistId: optionalWire(Schema.String),
			channelName: optionalWire(nullableWire(Schema.String)),
			dataset: optionalWire(Schema.String),
			nextCursor: optionalWire(Schema.String),
			rowCount: optionalWire(Schema.Finite),
			summary: optionalWire(Schema.String),
		}),
	),
	dynamoi_list_artists: DynamoiArtistListDescriptiveDataSchema,
	dynamoi_list_campaigns: passthroughWire(
		Schema.Struct({
			campaigns: optionalWire(
				Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
			),
			nextCursor: optionalWire(Schema.String),
			summary: optionalWire(Schema.String),
			totalCount: optionalWire(Schema.Finite),
		}),
	),
	dynamoi_preview_smart_link_themes: passthroughWire(
		Schema.Struct({
			artistName: Schema.String,
			releaseTitle: Schema.String,
			themes: Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
		}),
	),
	dynamoi_search: passthroughWire(
		Schema.Struct({
			nextCursor: optionalWire(Schema.String),
			results: optionalWire(
				Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
			),
			summary: optionalWire(Schema.String),
			totalCount: optionalWire(Schema.Finite),
		}),
	),
	dynamoi_update_smart_link_artist_settings: smartLinkUpdateDescription(),
	dynamoi_update_smart_link_description: smartLinkUpdateDescription(),
	fetch: DescriptiveEntitySchema,
	search: passthroughWire(
		Schema.Struct({
			results: optionalWire(
				Schema.mutable(Schema.Array(DescriptiveEntitySchema)),
			),
		}),
	),
} as const;

const advertisedToolOutputSchemaByKey = new Map<string, WireSchema>();

/** Discovery only. Dispatch always uses the operation codec. */
export function buildAdvertisedToolOutputSchema(options: {
	canonical: WireSchema;
	toolName: string;
	toolProfile: "full" | "directory";
}): WireSchema {
	const cacheKey = `${options.toolProfile}:${options.toolName}`;
	const cached = advertisedToolOutputSchemaByKey.get(cacheKey);
	if (cached) return cached;
	let schema: WireSchema;
	if (options.toolProfile !== "directory") {
		if (options.toolName !== "dynamoi_get_youtube_channel_data") {
			return options.canonical;
		}
		schema = createOutputEnvelopeSchema(
			extendWire(YouTubeChannelDataSchema, {
				strategyGuideResource: unwrapWire(
					YouTubeChannelDataSchema.fields.strategyGuideResource,
				),
			}),
		);
	} else {
		const dataSchema =
			DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS[
				options.toolName as keyof typeof DIRECTORY_DESCRIPTIVE_DATA_SCHEMAS
			];
		if (!dataSchema) {
			return options.canonical;
		}
		schema = passthroughWire(
			Schema.Struct({
				data: optionalWire(dataSchema),
				kind: optionalWire(Schema.String),
				message: optionalWire(Schema.String),
				...ResultErrorRecoverySchema.fields,
				status: enumWire(["success", "partial_success", "error"]),
			}),
		);
	}
	// Effect decodes through the operation. Only its JSON Schema projection
	// uses the separate published description, including directory aliases.
	const operation = Schema.isSchema(options.canonical)
		? options.canonical
		: fromLegacyWire(options.canonical);
	schema = operation.pipe(
		Schema.decodeTo(
			Schema.Record(Schema.String, Schema.Unknown).annotate({
				"x-dynamoi-external-schema": wireProjection(schema),
			}),
		),
	);
	advertisedToolOutputSchemaByKey.set(cacheKey, schema);
	return schema;
}
