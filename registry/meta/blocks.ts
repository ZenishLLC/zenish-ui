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
    {"name": "onboarding-checklist", "title": "Onboarding checklist", "description": "A setup checklist with live completion progress.", "use": "tracking the first tasks in a new workspace."},
    {"name": "onboarding-flow", "title": "Onboarding flow", "description": "A three-step workspace setup with a review screen.", "use": "reviewing a new workspace before confirming."},
    {"name": "import-wizard", "title": "Import wizard", "description": "CSV selection with duplicate handling and a final review.", "use": "reviewing a contact file before confirming."},
    {"name": "settings-page", "title": "Settings page", "description": "Tabbed profile, notification and theme preferences.", "use": "editing personal settings."},
    {"name": "notification-preferences", "title": "Notification preferences", "description": "Individual email preferences with a delivery schedule.", "use": "choosing which updates reach an inbox."},
    {"name": "roles-permissions", "title": "Roles permissions", "description": "A role selector and editable permission list.", "use": "configuring workspace capabilities."},
    {"name": "team-members", "title": "Team members", "description": "Member roles and pending invitations with duplicate checks.", "use": "managing a small team."},
    {"name": "security-sessions", "title": "Security sessions", "description": "A device list with individual session revocation.", "use": "reviewing recent sign-ins."},
    {"name": "danger-zone", "title": "Danger zone", "description": "A name-confirmed destructive action.", "use": "requesting workspace removal."},
    {"name": "api-keys", "title": "API keys", "description": "A key manager with one-time display and revocation.", "use": "managing named API credentials."},
    {"name": "webhooks", "title": "Webhooks", "description": "HTTPS endpoint registration with pause and remove controls.", "use": "managing outbound event destinations."},
    {"name": "domain-setup", "title": "Domain setup", "description": "DNS record instructions with copy and verification states.", "use": "connecting a custom hostname."},
    {"name": "billing-overview", "title": "Billing overview", "description": "Current subscription, seat usage and linked invoices.", "use": "reviewing workspace costs."},
    {"name": "project-list", "title": "Project list", "description": "A sortable project directory with search and status.", "use": "finding a project by client or title."},
    {"name": "task-detail", "title": "Task detail", "description": "Editable task title, owner and completion state.", "use": "tracking a production assignment."},
    {"name": "activity-feed", "title": "Activity feed", "description": "A dated timeline with a person filter.", "use": "reviewing recent workspace changes."},
    {"name": "kanban-board", "title": "Kanban board", "description": "A board with drag and drop and keyboard-accessible move menus.", "use": "organizing tasks by production stage."}
  ],
};
