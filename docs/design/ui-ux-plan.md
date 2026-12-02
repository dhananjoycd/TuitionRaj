# TuitionRaj.com — UI/UX Design Plan

> **Status:** Approved design direction; implementation has not started.
> **Scope:** UI/UX planning only. This document does not authorize or implement application behavior.

## Product and design goals

TuitionRaj is a Rajshahi-focused Bengali-first tuition marketplace. The experience should feel premium, modern, professional, trustworthy, and welcoming to both guardians and tutors. Layouts should be mobile-first and responsive, with consistent colors, typography, spacing, buttons, cards, badges, and icons.

## Design direction and visual identity

- Use a calm, confident marketplace identity built around deep green, warm white surfaces, and a restrained teal-blue accent.
- Keep Bengali as the primary interface language, with clear, familiar labels and readable line spacing.
- Make the two primary journeys visible: guardians can start a tuition request without an account; tutors can find opportunities and build a professional profile.
- Use clear hierarchy, generous whitespace, subtle borders, and restrained shadows rather than dense layouts or decorative effects.
- Show a verified badge only for tutors whose verification is approved.
- Keep guardian phone numbers and exact addresses out of public-facing UI unless and until the product owner approves the disclosure workflow.
- AI or voice assistance, where considered later, must remain optional; a Bengali text/manual path must be available.

## Color palette

| Token | Intended use | HEX |
|---|---|---|
| Deep Green | Primary actions and brand | `#145A46` |
| Forest | Dark emphasis, footer, high-contrast surfaces | `#0D3B32` |
| Teal Blue | Secondary accent and links | `#167D8D` |
| Warm White | Page background | `#FAFAF7` |
| White | Cards and form surfaces | `#FFFFFF` |
| Charcoal | Main text | `#202A27` |
| Slate | Supporting text | `#64716C` |
| Soft Gray | Borders and dividers | `#E4E9E5` |
| Success | Success states | `#237A52` |
| Warning | Warning states | `#A96812` |
| Error | Error states | `#B83B3B` |

These are proposed design tokens. Contrast should be checked when translated into actual components and states.

## Typography system

- Primary typeface: **Hind Siliguri**.
- Alternative: **Noto Sans Bengali** if font loading, rendering, or product preference favors it.
- Mobile hero heading: 32–40px; desktop hero heading: 48–56px.
- Section heading: 24–32px.
- Card title: 18–20px.
- Body text: 16px; supporting labels and captions: 14px.
- Bengali paragraph line-height: approximately 1.6 for comfortable reading.
- Keep button and form labels short, explicit, and easy to scan.

## Spacing, radius, and elevation

- Use a 4px spacing base with the scale: `4, 8, 12, 16, 24, 32, 48, 64px`.
- Inputs, buttons, and standard cards: 12px corner radius.
- Larger feature cards: 16px corner radius.
- Status badges and chips: pill radius (`999px`).
- Use subtle shadows on cards and floating menus only; use spacing and borders for most hierarchy.
- On mobile, stack content in one column. On larger screens, use two or three columns where content benefits from comparison, within a readable maximum content width.

## Reusable UI component inventory

- Site header, mobile navigation, and footer.
- Primary, secondary, and text buttons; icon button.
- Search and filter controls; text input, select, textarea, and checkbox.
- Tutor card, tuition opportunity card, and feature card.
- Verification and status badges; area and category chips.
- Section heading, empty state, loading skeleton, and success/error notice.
- Guardian tuition-request entry/form steps and confirmation summary.
- Tutor profile summary and trust/safety information panel.

## Homepage sitemap and section layout

1. **Header:** TuitionRaj identity, Bengali navigation, and clear actions for “টিউটর খুঁজুন” and “টিউশন খুঁজুন”.
2. **Hero:** Explain the Rajshahi-focused service and present the guardian and tutor paths as distinct, equally clear actions.
3. **Guardian request entry:** A concise start to submitting tuition requirements without an account. Keep a manual Bengali form path available; any voice/AI route remains optional and subject to its open priority decision.
4. **Trust points:** Explain verification and moderation accurately. Do not make claims that are not supported by the implemented service.
5. **Rajshahi areas:** Uposhohor, Kazla, Binodpur, Padma Residential, Bhadra, Laxmipur, Shaheb Bazar, Talaimari, and Kadirganj.
6. **Recent tuition opportunities:** Cards for published, open opportunities only; do not include private guardian contact details.
7. **Tutor onboarding:** Brief steps for creating a profile, submitting verification, and finding suitable opportunities.
8. **FAQ and support:** Common questions for guardians and tutors, plus a route to support.
9. **Footer:** Contact, policies, and essential navigation.

## Core user flows and screen map

This is a planning map based on approved product scope. It does not decide the open policies listed below.

### Guardian: submit a tuition request without an account

1. **Home** → choose “টিউশন খুঁজুন”.
2. **Request form** → enter tuition needs in Bengali. If voice or AI assistance is later enabled, offer it as an optional input method with a normal text/manual path.
3. **Review details** → show a structured summary for the guardian to correct and explicitly confirm. Collect only information needed to process the request.
4. **Submit state** → show a clear loading state, recoverable error state, and prevent accidental duplicate submission while a request is processing.
5. **Confirmation** → show a safe confirmation/reference and the next step. Do not expose private request details in a public URL or confirmation surface.
6. **Support** → provide a support route for correction or cancellation requests. Self-service edit/cancel behavior is undecided.

Guardian screens: Home; Request form; Review and confirm; Submission error/retry; Confirmation; Support/contact.

### Tutor: register, verify, browse, and apply

1. **Home / tutor entry** → choose “টিউটর হিসেবে যোগ দিন” or browse opportunities.
2. **Register / sign in** → collect only approved account fields; verification method is a launch-policy decision.
3. **Tutor dashboard** → show profile completion and verification status with the next available action.
4. **Profile editor** → separate public profile fields from private account and verification data.
5. **Verification submission** → explain required evidence and private handling; evidence types and retention policy remain undecided.
6. **Verification status** → show pending, approved, rejected, or resubmission-needed status and any safe feedback.
7. **Opportunity list** → browse published/open opportunities, with area and relevant tuition details; omit guardian phone and exact address.
8. **Opportunity details** → show eligibility and current status. If applying is unavailable, explain the non-sensitive reason (for example, account verification pending) without leaking private data.
9. **Application review and confirmation** → before any credit-affecting action, show the approved cost and consequence. Keep this screen blocked from final design until credit cost, reserve/debit, and refund policies are approved.
10. **Application status** → show the tutor's own applications and their current status. Contact details remain hidden until the product owner approves the disclosure state and it is reached.

Tutor screens: Register; Sign in; Dashboard; Profile editor/preview; Verification submission; Verification status; Opportunity list; Opportunity details; Application confirmation (policy-dependent); My applications; Account/support.

### Shared navigation and responsive behavior

- Mobile navigation should keep the current role journey and its primary action easy to reach without crowding the header.
- Forms should use one column on phones, clear field labels, inline validation, and visible progress for multi-step flows.
- Desktop may use a two-column layout for form plus contextual help, and a sidebar for signed-in tutor navigation.
- Loading, empty, error, success, and access-restricted states should be designed for each data-driven screen.
- Admin screens are not mapped in this pass; they need a separate role and permission review before screen design.

## Open product decisions affecting later UI

`MASTER_PLAN.md` is the product source of truth. `PROJECT_SPEC.md` describes some flows more definitively than the master plan, while the latter leaves related decisions open. Until the product owner resolves them, this plan does not settle:

- AI assistant priority and final guardian request workflow.
- Credit package amounts, application cost, reserve/debit model, and refund rules.
- The exact state at which guardian phone and address may be disclosed.
- Guardian phone verification method and requirement.
- Tutor verification evidence and retention/deletion policy.
- Portfolio/subdomain priority and public profile field scope.
- Guardian request edit/cancel policy and the support channel for corrections.
- Account verification method, admin permissions, and admin MFA requirements.

These decisions can affect screens and states and should be reflected in this document when approved.

## Approval and change history

- Approved by the product owner in conversation on 2026-12-02 (Asia/Dhaka).
- This plan may be revised as the product owner gives feedback or open product decisions are resolved. Approval is not a permanent lock on the visual direction.
- No application code, assets, or implementation components are included in this planning document.
- 2026-12-02: Added Guardian and Tutor core flow and screen map; no application code was written.
