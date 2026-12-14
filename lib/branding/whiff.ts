import { DEFAULT_BRANDING, type Branding } from "./defaults";

/** Fixed Whiff identity. The site has no admin, so branding lives in code. */
export const WHIFF_BRANDING: Branding = {
  ...DEFAULT_BRANDING,
  name: "Whiff",
  tagline:
    "Turn your favorite photos, logos, or moods into fresh air. Custom air fresheners that smell as good as they look.",
};
