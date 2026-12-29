import type { Category } from "./types.ts";
import { actions } from "./actions.ts";
import { data } from "./data.ts";
import { feedback } from "./feedback.ts";
import { forms } from "./forms.ts";
import { navigation } from "./navigation.ts";
import { overlays } from "./overlays.ts";

/** Order here is the order in the gallery and in llms.txt. */
export const categories: Category[] = [actions, forms, navigation, overlays, feedback, data];
