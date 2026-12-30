---
name: Rage Typing
description: A giant squishy toy that takes your rant, gets madder with you, then pops.
colors:
  ink: "#2b0616"
  paper: "#ffffff"
  ground-calm: "#8fd0ff"
  ground-annoyed: "#a5e8c4"
  ground-heated: "#e4ee6c"
  ground-furious: "#ffd84a"
  ground-unhinged: "#ffb93a"
  ground-meltdown: "#ff9d2e"
  gel-calm: "#ff9ccb"
  gel-annoyed: "#ff8bbb"
  gel-heated: "#ff7aa6"
  gel-furious: "#ff6a80"
  gel-unhinged: "#ff5262"
  gel-meltdown: "#ff3650"
typography:
  display:
    fontFamily: "Bagel Fat One"
    fontSize: "clamp(44px, 4.4vw, 66px)"
    fontWeight: 400
    lineHeight: 0.82
    letterSpacing: "-0.02em"
  mood:
    fontFamily: "Bagel Fat One"
    fontSize: "clamp(38px, 3.8vw, 58px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
  rant:
    fontFamily: "Bagel Fat One"
    fontSize: "clamp(30px, 5.4cqw, 58px)"
    fontWeight: 400
    lineHeight: 1.08
  action:
    fontFamily: "Bagel Fat One"
    fontSize: "34px"
    fontWeight: 400
    lineHeight: 1
  tag-line:
    fontFamily: "Bagel Fat One"
    fontSize: "clamp(25px, 7vw, 32px)"
    fontWeight: 400
    lineHeight: 1.14
  body:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.4
  small:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  pill: "22px"
  btn: "24px"
  tag-foot: "26px"
  tag-band: "34px"
  pop: "36px"
  tag-shoulder: "64px"
spacing:
  edge: "clamp(18px, 3vw, 44px)"
  tight: "8px"
  stack: "14px"
  gap: "20px"
components:
  button-pop:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground-calm}"
    typography: "{typography.action}"
    rounded: "{rounded.pop}"
    padding: "0 46px 4px"
    height: "72px"
  button-main:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.btn}"
    padding: "0 20px"
    height: "48px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.btn}"
    padding: "0 20px"
    height: "48px"
  pill:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  pill-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground-calm}"
  notice:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.btn}"
    padding: "12px 20px"
  tag:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "64px 28px 26px"
    width: "460px"
  tag-band:
    backgroundColor: "{colors.gel-calm}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tag-band}"
    padding: "14px 20px"
---

# Design System: Rage Typing

## Overview

**Creative North Star: "The Squishy That Gets Mad With You"**

One giant glossy gel toy owns the screen. You type on its belly, it squishes on every key, its face hardens, and the whole page heats from sky blue to orange. When you stop it pops into droplets, and only its white swing tag is left.

The world is molded, wet and loud: drenched flat grounds, gel with real highlights, plum ink, fat rounded lettering. The toy carries all the volume. Everything around it is plain type hugging the edges. It refuses the black page with a neon text box.

**Key Characteristics:**
- One object per screen: the toy, then the tag.
- Page and gel change colour together, one pair per rage level.
- One ink for type, controls and facial features.
- Fat lettering for the toy's voice, Gabarito for everything practical.
- Motion behaves like rubber: squish, hold, pop, swing.

## Colors

Saturated candy grounds under hot pink gel, held together by a single dark plum. The arrays in `app/toy.tsx` are the source; CSS reads the current pair as `--ground` and `--gel`.

### Primary
- **Gel** (calm #ff9ccb, annoyed #ff8bbb, heated #ff7aa6, furious #ff6a80, unhinged #ff5262, meltdown #ff3650): the toy, its droplets, the tag band and the fuse bar. The toy shades it with a radial gradient, from 68% gel in white to 86% gel in #c4003c.

### Secondary
- **Ground** (calm #8fd0ff, annoyed #a5e8c4, heated #e4ee6c, furious #ffd84a, unhinged #ffb93a, meltdown #ff9d2e): the full page, the punched hole in the tag, and lettering on the Pop it button and active pill.

### Neutral
- **Plum Ink** (#2b0616): all text, filled controls, outlines, brows, pupils, cord and focus rings. Mixed with transparency for hovers (10 to 12%) and shadows.
- **Paper** (#ffffff): the tag, status bubbles, eyes, teeth and gloss marks.

### Named Rules
**The Matched Pair Rule.** Ground and gel always come from the same rage level. Set `data-rage` and let both move; never pick one alone.

**The One Ink Rule.** Plum Ink is the only text colour on ground, gel and paper. Lettering flips to ground or paper only when it sits on ink.

## Typography

**Display Font:** Bagel Fat One (`--fat`)
**Body Font:** Gabarito (`--text`, with system-ui)

Bagel Fat One looks molded from the same rubber as the toy. Gabarito stays round but gets out of the way.

### Hierarchy
- **Display** (400, clamp(44px, 4.4vw, 66px), 0.82): the stacked lowercase logo; 40px on one line on narrow screens.
- **Mood** (400, clamp(38px, 3.8vw, 58px), 1): the current rage word.
- **Rant** (400, clamp(30px, 5.4cqw, 58px), 1.08): text on the belly. Past 60 characters it drops to clamp(24px, 3.7cqw, 38px); past 180 it becomes Gabarito 700 at clamp(19px, 2.4cqw, 25px).
- **Action** (400, 34px, 1): Pop it; 28px on narrow screens.
- **Tag line** (400, clamp(25px, 7vw, 32px), 1.14): the surviving sentence, balanced.
- **Body** (500, 17px, 1.4): instructions. **Label** (700, 17px): pills and buttons. **Small** (500, 15px): stats, fuse and footer.

### Named Rules
**The Lowercase Until Meltdown Rule.** The logo and rage words are lowercase. MELTDOWN is the only word that shouts.

## Layout

The stage fills the viewport (100dvh) with a fluid edge of clamp(18px, 3vw, 44px). On wide screens the toy is centered at min(1040px, 100vw - 400px) wide, with a block in each corner: name, who answers, rage word, promise. Side text is capped at 230px.

At 900px and below the stage becomes one column: name, toy (up to 620px), then controls. When the tag arrives it takes the toy's place and the other controls step aside. Shared tag pages center one tag (460px maximum) over the splat.

## Elevation & Depth

Depth belongs to objects, not interface. The toy gets gloss, a rim light and a contact shadow; the tag hangs above the page. Controls are flat.

### Shadow Vocabulary
- **Contact** (ellipse of 26% ink, `blur(18px)`): grounds the toy.
- **Tag lift** (`0 22px 44px -14px` at 45% ink): the hanging tag.
- **Punched hole** (`inset 0 3px 4px` at 40% ink): the hole in the tag.

## Shapes

Nothing has a sharp corner. The toy is one wide, slightly lopsided blob path (`BODY`). Droplets are squashed ovals (54% 46% 48% 52% / 58% 52% 48% 42%, height 78% of width) with one hard white glint. Controls are full capsules at half their height. The tag has broad shoulders (64px) and a tighter foot (26px), and tilts -2deg (-1deg on narrow screens). Drawn strokes have round caps.

## Components

### Toy (signature)
Wet, heavy and expressive.
- **Face:** six drawn expressions. Brows tilt from 0 to 32 degrees, pupils shrink from 27 to 10, and the mouth goes from flat line to frown, gritted teeth and open yell.
- **Response:** each key kicks one spring (`--sq`); length and heat swell the body (`--swell`). Heat never drops during a rant.
- **Live:** levels 4 and 5 tremble by about 3px while keys are fast.
- **Armed, popped:** it holds its breath for 1700ms, then bursts in 90ms and flings 14 droplets over 620ms.
- **Field:** no visible box. The body outline takes a 5px ink stroke on focus.

### Buttons
Capsules that squash when pressed.
- **Pop it:** ink with ground lettering, 72px tall, overlapping the toy's base. Hover scales to 1.05, press to 1.04 by 0.92, disabled hides it. 60px tall on narrow screens.
- **Main:** ink with paper lettering, 48px tall. One per tag.
- **Outline:** 2px ink border. Hover adds 10% ink, press scales to 1.02 by 0.94, disabled is 60% opacity.
- **Focus:** 3px ink outline, 3px offset.

### Pills
Quiet text until chosen. 44px tall; hover adds 12% ink; active is ink with ground lettering. On narrow screens idle pills carry a 9% ink fill.

### Swing Tag (signature)
The thing people send, so it must read alone in a screenshot. Cord and punched hole, gel band with face and rage word, the sentence, who said it, a dashed divider, stats, actions. It swings in over 1100ms. The fuse bar is the real 9s timer and pauses on tap, hover or focus.

### Status Bubbles
White capsules in ink for waiting, notices and errors. Errors use words, not a separate red.

### Share Images
`/api/og` reuses the face, body, colours and Bagel Fat One. Site card and tag link are 1200 by 630; the saved picture is 1080 by 1920 with cord and hole. Tag pictures use the ground and gel of the rant's level.

## Do's and Don'ts

### Do:
- **Do** import `GROUND`, `GEL`, `INK`, `BODY` and `Face` from `app/toy.tsx` for any new surface, including images.
- **Do** keep controls at least 44px tall and fully capsule shaped.
- **Do** use `cubic-bezier(0.16, 1, 0.3, 1)` for presses, flings and swings, and 600ms ease-out for colour shifts.
- **Do** show the rage level as a word and a face as well as a colour.
- **Do** drop squish, tremble, fling and swing under reduced motion, while keeping the fuse timer running.

### Don't:
- **Don't** put the experience on a black page or in a neon text box.
- **Don't** flash the page at high rage; tremble moves the toy only.
- **Don't** give controls gloss or shadows; those belong to the toy, droplets and tag.
- **Don't** set text in gel or ground colours on paper.
- **Don't** use em dashes in shipped copy.
