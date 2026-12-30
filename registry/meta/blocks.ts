import type { Category } from "./types.ts";

export const blocks: Category = {
  slug: "blocks",
  title: "App screens",
  description: "Complete product screens and panels, ready to fill with your data.",
  items: [
    {"name": "sign-in", "title": "Sign in", "description": "Sign in to Fold with inline validation and a confirmation.", "use": "open your print workspace."},
    {"name": "sign-in-split", "title": "Sign in split", "description": "A sign-in form alongside a full-height illustrated panel.", "use": "a branded workspace entrance."},
    {"name": "sign-up", "title": "Sign up", "description": "Create your account with inline validation and a confirmation.", "use": "keep proofs and press notes in one place."},
    {"name": "forgot-password", "title": "Forgot password", "description": "Reset your password with inline validation and a confirmation.", "use": "request a reset link for your Fold account."},
    {"name": "verify-email", "title": "Verify email", "description": "Verify your email with inline validation and a confirmation.", "use": "enter the six digits from the message sent to lea@example.com."},
    {"name": "two-factor-setup", "title": "Two factor setup", "description": "Set up two-factor sign-in with inline validation and a confirmation.", "use": "add this setup key to your authenticator app, then enter its current code."},
    {"name": "workspace-switcher", "title": "Workspace switcher", "description": "A searchable list with an active workspace indicator.", "use": "switching between team accounts."},
    {"name": "onboarding-checklist", "title": "Onboarding checklist", "description": "A setup checklist with live completion progress.", "use": "tracking the first tasks in a new workspace."}
  ],
};
