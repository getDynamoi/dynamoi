import { ARTIST_INTAKE_TOOL_DEFINITION as definition } from "../onboarding/artist-intake-wire.js";
import { AnyOutputEnvelopeSchema } from "./output-schemas.js";

export { ArtistIntakeInputSchema } from "../onboarding/artist-intake-wire.js";
export const ARTIST_INTAKE_TOOL_DEFINITION = {
	...definition,
	outputSchema: AnyOutputEnvelopeSchema,
};
