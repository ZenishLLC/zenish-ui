import type { Category } from "./types.ts";
import { actions } from "./actions.ts";
import { agents } from "./agents.ts";
import { blocks } from "./blocks.ts";
import { charts } from "./charts.ts";
import { dashboards } from "./dashboards.ts";
import { data } from "./data.ts";
import { feedback } from "./feedback.ts";
import { forms } from "./forms.ts";
import { marketing } from "./marketing.ts";
import { motion } from "./motion.ts";
import { navigation } from "./navigation.ts";
import { overlays } from "./overlays.ts";

/** Order here is the order in the gallery and in llms.txt. */
export const categories: Category[] = [actions, forms, navigation, overlays, feedback, data, agents, charts, motion, dashboards, blocks, marketing];
