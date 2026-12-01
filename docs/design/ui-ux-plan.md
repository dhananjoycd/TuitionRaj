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

## Open product decisions affecting later UI

`MASTER_PLAN.md` is the product source of truth. `PROJECT_SPEC.md` describes some flows more definitively than the master plan, while the latter leaves related decisions open. Until the product owner resolves them, this plan does not settle:

- AI assistant priority and final guardian request workflow.
- Credit package amounts, application cost, reserve/debit model, and refund rules.
- The exact state at which guardian phone and address may be disclosed.
- Guardian phone verification method and requirement.
- Tutor verification evidence and retention/deletion policy.
- Portfolio/subdomain priority and public profile field scope.

These decisions can affect screens and states and should be reflected in this document when approved.

## Approval and change history

- Approved by the product owner in conversation on 2026-12-02 (Asia/Dhaka).
- This plan may be revised as the product owner gives feedback or open product decisions are resolved. Approval is not a permanent lock on the visual direction.
- No application code, assets, or implementation components are included in this planning document.
