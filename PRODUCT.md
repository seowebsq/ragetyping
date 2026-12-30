# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Gen Z (confirmed): someone annoyed right now, on a phone or a laptop, who wants to get it out without sending it to anyone. Both devices matter equally. Secondary: a friend who opens a shared receipt link and then tries it.

## Product Purpose

A page to vent into. You type, you stop, the text burns, and one brutally honest AI sentence comes back. Success (confirmed): receipts get shared, screenshotted or dropped in a group chat.

## Positioning

The rant destroys itself when you pause. What survives is one sentence about you plus how hard you typed, never what you typed.

## Operating Context

One screen, one session, seconds long. Typing speed drives a six-level rage meter (calm to MELTDOWN). Receipts travel as links with a generated preview image (`/api/og`).

## Capabilities and Constraints

- Burns 2.6 s after the last keystroke, or on demand. The receipt self-destructs after 9 s.
- Four free personas: Sarcastic mirror, Empathetic therapist, Disappointed parent, Corporate HR.
- Rage levels: calm, annoyed, heated, furious, unhinged, MELTDOWN.
- Rage Pass (optional, paid): higher burn limit and permanently framed burns. Hidden when not configured.
- Rate limited. Tip link and meltdown counter only show when configured or non-zero.
- Next.js on Cloudflare Workers, no UI dependencies.

## Brand Commitments

- Name: Rage Typing. Credit: Made by Cyberdine Systems.
- Interface copy and daily prompts may be rewritten for Gen Z. Personas and their AI voice stay (confirmed).
- No em dashes in shipped copy.

## Evidence on Hand

No testimonials, press or usage numbers. The only live number is today's meltdown count. Do not invent others.

## Product Principles

1. The receipt is the product people pass on: it must stand alone in a screenshot.
2. Typing gets an answer on every key.
3. The privacy promise is always visible and literally true.
4. Joke at the situation, never at a person being hurt.

## Accessibility & Inclusion

Keep keyboard use, screen reader announcements, readable contrast and reduced motion working. No flashing at high rage.
