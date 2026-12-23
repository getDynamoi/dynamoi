// @generated from shared public contracts. Do not edit.
import {
	YouTubeChannelDataSchema as CanonicalYouTubeChannelDataSchema,
	YOUTUBE_CHANNEL_DATA_CONTRACT,
} from "../insights/youtube-channel-data.js";
/** @public Shared with the standalone SDK projection. */
export const DynamoiGetYouTubeChannelDataInputSchema =
	YOUTUBE_CHANNEL_DATA_CONTRACT.mcp.definition.schema;
/** @public Shared with the standalone SDK projection. */
export const YouTubeChannelDatasetSchema =
	DynamoiGetYouTubeChannelDataInputSchema.fields.dataset;
/** @public Shared with the standalone SDK projection. */
export const YOUTUBE_CHANNEL_DATASETS = YouTubeChannelDatasetSchema.literals;
/** @public Shared with the standalone SDK projection. */
export type YouTubeChannelDataset =
	(typeof YouTubeChannelDatasetSchema)["Type"];
/** @public Shared with the standalone SDK projection. */
export const YOUTUBE_CHANNEL_DATA_DEFAULT_LIMIT =
	YOUTUBE_CHANNEL_DATA_CONTRACT.defaultLimit;
/** @public Shared with the standalone SDK projection. */
export type DynamoiGetYouTubeChannelDataInput =
	(typeof DynamoiGetYouTubeChannelDataInputSchema)["Type"];
export const YouTubeChannelDataSchema = CanonicalYouTubeChannelDataSchema;
/** @public Shared with the standalone SDK projection. */
export type GetYouTubeChannelDataData =
	(typeof YouTubeChannelDataSchema)["Type"];
