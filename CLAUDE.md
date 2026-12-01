# Ember & Hue — instructions for Claude

Ember & Hue builds websites for neighborhood businesses. Everything we ship must look
designed by a skilled human studio, in the class of Apple, Stripe and Linear, and **never like a
generic AI-generated site**.

## Before any design or front-end work: read the guide

**Always read `docs/WEBSITE_DESIGN_GUIDE.md` in full before creating or changing any page,
section, component, style or website copy**, whether for this site or a client's.
Run its **Part 6 pre-ship checklist** before saying the work is done, and tell the user which
items you checked.

## Hard rules (apply even before reading the guide)

**Never use:**
- Purple/blue default gradients, glowing blur orbs, gradient text, glassmorphism, neon glows
- Inter, Geist, Poppins or Space Grotesk as the only typeface
- Everything centered; a hero with two equal buttons; a row of 3 identical icon cards
- The template order: badge → headline → 2 buttons → logos → 3 cards → 3-tier pricing → FAQ → CTA
- Emoji as icons or decoration (🚀 ✨ ⚡ 💡)
- Buzzwords: elevate, seamless, unlock, empower, leverage, transform, revolutionize, cutting-edge,
  game-changer, supercharge, effortless, robust, "in today's fast-paced world", "not just X, it's Y"
- Em dashes as dramatic pauses in website copy
- Fake stats ("10,000+ customers"), placeholder people ("Jane Doe"), fake logos, stock or AI-generated people
- Fade-up-on-scroll on every element; parallax everywhere; endlessly pulsing elements
- One `border-radius` and one heavy shadow on everything

**Always:**
- Build from a system: a spacing scale (4/8/12/16/24/32/48/64/96/128), a type scale and color tokens on `:root`
- Draw the palette from the business itself: one accent plus tinted neutrals
- Pair at most two distinctive typefaces, with body text at 17–20px
- Give each section one idea and each page one obvious primary action
- Write specific, plain copy in the owner's voice. If a line could sit on a competitor's site, rewrite it.
- Use real photos, real reviews and real details. If they're missing, leave a clearly marked gap and tell the user; never invent them.
- Meet WCAG 2.2 AA: 4.5:1 contrast, visible focus, 44px touch targets, semantic HTML, alt text, `prefers-reduced-motion`
- Hit Core Web Vitals: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. Size and lazy-load images; keep JS minimal.
- For local businesses: findable phone, address, hours and map; `tel:` links; LocalBusiness JSON-LD
- Check layouts at 375, 768, 1280 and 1920px with no horizontal scroll

## Working preferences
- Ask questions as click-through options (AskUserQuestion), not typed lists.
- Don't use Composio; do the work directly.
