// @generated from shared public contracts. Do not edit.
import { SHOP_AGENT_TOOL_DEFINITIONS } from "./shop-agent-wire.js";

export const SHOP_ORDERS_CONTRACT = {
	mcp: {
		definition: SHOP_AGENT_TOOL_DEFINITIONS[0],
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason:
			"Existing Shop full-only order read; directory stays excluded.",
	},
} as const;

export const SHOP_QUOTE_CONTRACT = {
	mcp: {
		definition: SHOP_AGENT_TOOL_DEFINITIONS[1],
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason:
			"Existing Shop full-only promotion quote; no directory expansion.",
	},
} as const;

export const SHOP_CHECKOUT_CONTRACT = {
	mcp: {
		definition: SHOP_AGENT_TOOL_DEFINITIONS[2],
		scopes: ["dynamoi:read", "dynamoi:mcp.full"],
		directoryReason:
			"Existing full-only unpaid Checkout Session; human payment remains required.",
	},
} as const;
