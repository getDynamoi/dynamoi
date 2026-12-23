// @generated from shared public contracts. Do not edit.
import {
	MobileDailyBudgetReviewSchema,
	McpTotalRaiseResultSchema,
} from "../campaign/budget-review.js";
import { CampaignFundingPreviewWireSchema } from "../campaign/funding-preview.js";
import { outputSchemaFromWire } from "./json-schema.js";

export const DailyBudgetReviewOutputSchema = outputSchemaFromWire(
	MobileDailyBudgetReviewSchema,
);
export const TotalBudgetRaiseOutputSchema = outputSchemaFromWire(
	McpTotalRaiseResultSchema,
);
export const CampaignFundingPreviewOutputSchema = outputSchemaFromWire(
	CampaignFundingPreviewWireSchema,
);
