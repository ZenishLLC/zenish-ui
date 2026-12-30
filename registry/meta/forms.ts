import type { Category } from "./types.ts";

export const forms: Category = {
  slug: "forms",
  title: "Forms",
  description: "Fields and controls for entering and choosing values.",
  items: [
    { name: "field", title: "Field", description: "A label, help text and error message wired to one control.", use: "every labeled input, select or textarea in a form.", keywords: ["form field", "label", "validation"] },
    { name: "input", title: "Input", description: "A text input in three sizes, with a group for icons and trailing controls.", use: "single-line text, email, search and URL entry.", keywords: ["text field", "input group"] },
    { name: "select", title: "Select", description: "A menu for picking one option, with icons and descriptions.", use: "choosing one of about 4 to 15 known options.", avoid: "long lists that need search.", keywords: ["dropdown", "picker"] },
    { name: "checkbox", title: "Checkbox", description: "A checkbox whose mark draws itself, with label, description and mixed state.", use: "turning independent options on or off inside a form.", avoid: "settings that apply immediately; use switch.", keywords: ["check", "indeterminate"] },
    { name: "switch", title: "Switch", description: "A toggle whose thumb stretches while pressed.", use: "a setting that takes effect right away.", avoid: "options saved with a form; use checkbox.", keywords: ["toggle"] },
    { name: "textarea", title: "Textarea", description: "A text box that grows with its content up to a limit.", use: "notes, comments and descriptions.", avoid: "a chat box; use prompt-input.", keywords: ["multiline", "autosize"] },
    { name: "radio-group", title: "Radio group", description: "One choice from a few, as a list or as selectable cards.", use: "two to six options that deserve to be seen together.", avoid: "long lists; use select.", keywords: ["radio", "radio cards", "plan picker"] },
    { name: "segmented-control", title: "Segmented control", description: "A compact choice whose highlight glides between options.", use: "two to five short modes, such as Day, Week and Month.", avoid: "switching whole panels; use tabs.", keywords: ["toggle", "button group"] },
    { name: "slider", title: "Slider", description: "A slider for one value or a range, with live values and marks.", use: "picking an approximate amount.", avoid: "exact amounts; use number-field.", keywords: ["range", "range slider"] },
    { name: "number-field", title: "Number field", description: "A number input with steppers, keyboard steps and currency or unit formats.", use: "exact quantities, prices and percentages.", keywords: ["stepper", "quantity", "currency input"] },
    { name: "otp-input", title: "OTP input", description: "Separate boxes for a one-time code, with paste and autofill.", use: "two-factor and email verification codes.", keywords: ["verification code", "pin", "2fa"] },
    { name: "password-field", title: "Password field", description: "A password input with a show button and an optional strength meter.", use: "sign-in, sign-up and password changes.", keywords: ["password strength", "reveal"] },
    { name: "combobox", title: "Combobox", description: "A searchable picker for one option, or several shown as chips.", use: "choosing from more than about 10 options.", avoid: "short fixed lists; use select.", keywords: ["autocomplete", "multi-select", "search select"] },
    { name: "tag-input", title: "Tag input", description: "Free text that turns into removable tags, with validation.", use: "labels, email lists and keywords people make up.", avoid: "picking from known options; use combobox.", keywords: ["chips", "token input"] },
    { name: "calendar", title: "Calendar", description: "A month grid for one day or a range, with full keyboard control and limits.", use: "picking dates inside a page or panel.", avoid: "a compact field; use date-picker.", keywords: ["month", "date grid", "range"] },
    { name: "date-picker", title: "Date picker", description: "Fields that open a calendar for a date or a range, with presets.", use: "dates in forms and report filters.", keywords: ["date range picker", "datepicker", "presets"] },
    { name: "time-field", title: "Time field", description: "A time you type or nudge with arrow keys, in 12 or 24 hours.", use: "start times, reminders and opening hours.", keywords: ["time picker", "clock"] },
    { name: "file-upload", title: "File upload", description: "A drop area with type and size checks, progress, retry and remove.", use: "attaching documents and images.", keywords: ["dropzone", "upload", "drag and drop"] },
    { name: "rating", title: "Rating", description: "Stars to give a score, or to show an average with partial stars.", use: "reviews and satisfaction scores.", keywords: ["stars", "review", "score"] },
    { name: "inline-edit", title: "Inline edit", description: "Text that becomes a field where it stands.", use: "renaming titles and editing single values in place.", avoid: "several fields at once; use a form in a dialog.", keywords: ["editable", "rename"] },
  ],
};
