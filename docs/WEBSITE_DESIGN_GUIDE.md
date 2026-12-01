# Website Design Guide — What Great Sites Do, and What AI Sites Do Wrong

The reference for every page Ember & Hue builds, both our own site and client sites.
Research compiled December 2026. Sources are listed at the bottom. Where a number comes
from opinion rather than an official spec, it's marked *(rule of thumb)*.

---

## Part 1 — What the best websites have in common

### Apple (apple.com)
- **One idea per section.** Each scroll "moment" sells one thing: one product, one headline, one image. Nothing competes with it.
- **The product is the hero.** Huge, flawless photography of the actual product. No abstract illustration, no stock people.
- **Type is the design.** One family (San Francisco), big tight display headlines (~56–80px on desktop, slightly negative letter-spacing), short body copy. Hierarchy comes from size and weight, not color.
- **Short, confident headlines.** Often 2–5 words ("Titanium. So strong. So light. So Pro."). Copy is concrete, with product names, numbers that mean something, and real benefits.
- **Alternating light and dark sections** create rhythm without decoration.
- **One accent color** (a single blue for links and buttons). Everything else is black, white and gray.
- **Generous whitespace.** Sections breathe; whitespace is used to give the content weight.
- **Motion is tied to the product** (scroll-scrubbed product rotations, video), never decorative wiggles.

### Google (Material Design)
- **A strict spacing system.** Everything sits on an 8px grid, with 4px for small details like icons and type. No random values like 13px or 37px.
- **A defined type scale** of roughly 13–15 named styles (display, headline, title, body, label), each with set size, weight and line height. You pick from the scale; you never invent sizes.
- **Color as roles, not decoration.** Primary, secondary, surface, error, each with "on-" colors that are guaranteed readable.
- **Motion has meaning.** It shows where something came from or went. Short durations, standard easing curves.
- **Accessibility is built in:** contrast minimums, 48px touch targets, visible focus states.

### Stripe
- **Clarity beats cleverness.** Precise, specific copy about what the product does.
- **Custom typography** (Söhne). A distinctive typeface makes it look like a brand rather than a template.
- **Its gradient is a brand asset, not a default.** Stripe's gradient is custom, animated and unique. Hundreds of copies kept "gradient + big type" and missed the point.
- **Real product UI** shown in the page: actual dashboards and code, beautifully cropped.
- **Dense but organized.** Lots of information, held together by an obvious grid.

### Linear and Vercel
- **Show the product, don't describe it.** The hero is real UI, not "feature cards".
- **A restrained palette**: near-black or near-white with tinted grays and one accent.
- **Custom or carefully chosen type** (Geist for Vercel). Tight letter-spacing on headings, comfortable body sizes.
- **Hairline borders and subtle surfaces** instead of heavy shadows.
- **Speed is part of the design.** These pages load instantly, and a fast site feels premium.
- Linear's site reportedly took ~4 months. Polish is time spent on details, not effects.

### Refactoring UI (Wathan & Schoger), the practical rules behind all of the above
- Design in **grayscale first**. Hierarchy should come from size, weight, spacing and contrast before color is added.
- **Start with too much whitespace, then remove it.**
- Use a **fixed spacing scale** (e.g. 4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- Use a **fixed type scale**. Don't pick font sizes ad hoc.
- Each color needs **5–10 shades**. Grays should be **slightly tinted** (warm or cool), never pure `#808080`, and you rarely need true black.
- **De-emphasize to emphasize.** Make secondary text lighter or smaller rather than making the main thing louder.
- Labels are a last resort. Let the data speak ("12 left in stock" beats "Stock: 12").
- Fewer borders. Separate things with spacing, background shade or shadow instead.

### What great small-business and local sites need (our clients)
- **Real photos** of the actual place, people, food and work. One genuine photo beats ten stock ones.
- **Phone number, address, hours and a map** that are findable within 3 seconds, especially on a phone.
- **Real reviews with real names**, ideally linked to Google. Plain styling; fancy widgets look fake.
- **One obvious action** per page: call, book, order or get directions.
- **Plain customer language** ("We fix leaky faucets the same day"), not industry jargon.
- **Mobile first.** Most local searches happen on phones.

---

## Part 2 — The shared principles (what makes them "tick")

1. **Restraint.** Fewer colors, fewer fonts, fewer effects. Every element earns its place.
2. **A system, not a pile of choices.** Spacing scale, type scale, color roles and radius rules are defined once and used everywhere.
3. **Specificity.** Real product, real photos, real numbers, real names, real words. Specific content is the strongest sign a human made it.
4. **Hierarchy you can read in one second.** Each screen has one most important thing.
5. **Typography carries the brand.** Distinctive, well-paired type with tight display headings, a comfortable body size (17–20px) and a 45–75 character line length.
6. **Rhythm and variation.** Section sizes, layouts and backgrounds vary on purpose. Not every section is "heading + 3 cards".
7. **Motion only when it means something**, kept short (150–300ms), with proper easing, and respecting `prefers-reduced-motion`.
8. **Performance and accessibility are part of the design**, not an afterthought.
9. **Craft in the details:** hover, focus, active and disabled states; optical alignment; consistent icons; good empty and error states; a 404 page.

---

## Part 3 — Telltale signs of an AI-generated website (avoid all of these)

Any one of these can be a deliberate choice. **Four or more together reads as "made by AI with no art direction."** The goal is zero by default, each exception justified.

### Visual
- The **purple-to-blue gradient** (`#667eea → #764ba2`, or anything at 135°). It is the unofficial uniform of AI design.
- **Blurred glowing orbs or blobs** behind the hero; gradient halos; "aurora" backgrounds.
- **Gradient text** on headlines, especially rainbow or purple-pink.
- **Glassmorphism on everything** (`backdrop-filter: blur()` cards).
- **Glow shadows** on cards and buttons (`box-shadow: 0 0 80px rgba(purple…)`), or heavy `0 20px 60px rgba(0,0,0,.3)` shadows on flat cards.
- **The same `border-radius: 12px` (or `rounded-2xl`) on everything.**
- **Dark navy or black with neon accents** for a business that has nothing to do with tech.
- **Floating decorative shapes**, sparkles ✨, grid-dot backgrounds and noise textures used as filler.
- **Default Tailwind/shadcn look** with no customization: slate grays, indigo-500, the stock card.
- **Pastel mint or teal accent on white** that fails contrast.

### Typography
- **Inter (or Geist, Space Grotesk, Poppins) as the only font** for headings and body.
- **Centered everything.** Centered headline, centered subhead, centered buttons, centered cards.
- **Title Case On Every Heading And Button.**
- Uniform font weights, or a giant 6-line hero headline.
- Wide letter-spacing on body text; all-caps paragraphs.

### Layout
- **The template page:** pill badge ("✨ New: AI-powered…") → centered huge headline → subhead → two buttons → logo strip → **three equal feature cards with icons** → testimonials → **3-tier pricing with the middle one "Most Popular"** → FAQ accordion → big CTA banner → 4-column footer.
- **Three identical cards in a row**, the same height, an icon on top, a title and two lines of text.
- **Uniform section padding** (every section the same `py-20`/80px).
- **Two hero buttons of equal weight** ("Get Started" + "Learn More").
- **Bento grids** used because they're trendy, not because the content fits.
- `h-screen` heroes on mobile that push all content below the fold.

### Content and copy
- **Buzzwords:** elevate, seamless, unlock, empower, leverage, transform, revolutionize, cutting-edge, next-level, game-changer, robust, effortless, supercharge, streamline, "in today's fast-paced world", delve, tapestry, journey, "we're passionate about…"
- **Vague slogans** that fit any company: "Reimagine the future", "Your success, our mission", "Where quality meets innovation".
- **The rule of three everywhere:** "Fast. Simple. Powerful." / "Design, build, grow."
- **The "It's not just X, it's Y" construction.**
- **Em dashes in every paragraph**, used as dramatic pauses.
- **Emoji as icons or heading decoration** (🚀 ⚡ ✨ 💡 🎯).
- **Fake specifics:** "10,000+ happy customers", "99.9% satisfaction", "5-star rated", round numbers with nothing behind them.
- **Placeholder people and brands:** "Jane Doe, CEO", "Sarah M.", "Acme Inc.", "TechCorp" logos, testimonials like "This changed our business!"
- **Throat-clearing intros:** "Welcome to our website", "We are excited to…", "In today's digital landscape…"
- **Stock photos** (smiling team at a laptop, handshake, coffee-shop worker) or AI images with plastic skin, warped hands and garbled text.
- Lorem ipsum, or "Feature One / Feature Two" left in.

### Interaction and motion
- **Every element fades up on scroll.**
- Parallax on every section; endlessly pulsing or spinning elements; animated gradient borders.
- 600ms+ animations on routine hovers; `linear` easing.
- **Missing states:** no visible focus ring, no hover/active state, no disabled state.
- Hover-only interactions that break on phones.
- Links that go nowhere (`href="#"`), forms that do nothing, social icons pointing to homepages.

### Code-level tells
- Copy-pasted Tailwind class soup with no design tokens.
- A missing `<title>`, meta description, favicon, `alt` text or Open Graph image.
- No `prefers-reduced-motion` handling; layout shift from fonts loaded without `font-display: swap`.

---

## Part 4 — How to do it right instead

| Instead of… | Do this |
|---|---|
| Purple gradient / glow blobs | A palette drawn from the brand itself (its logo, storefront, product, location). One accent plus tinted neutrals. Flat color or a real photo. |
| Inter for everything | A distinctive display face paired with a readable text face (e.g. a characterful serif or condensed grotesk for headings with a humanist sans for body). At most 2 families. |
| Centered hero + 2 buttons | Left-aligned or asymmetric hero (e.g. 60/40 text-to-image) with **one** primary action; any secondary action is a quiet text link. |
| 3 equal icon cards | Vary it: a numbered process, a list with real photos, one big feature plus two small, a single strong paragraph, a table. Let the content decide the layout. |
| Buzzword copy | Say exactly what they do, for whom, where, and what it costs. Use the owner's voice. Real numbers or none. |
| Stock photos / AI images | Real photos from the business. If none exist yet, use solid color blocks or typography, and flag that photos are needed. Never fake people. |
| Fake testimonials | Real reviews with names (pulled from Google with permission), or leave the section out until they exist. |
| Fade-up everything | Little or no scroll animation. Use motion for feedback (hover, press, open/close) at 150–250ms with ease-out. |
| Same radius / shadow everywhere | Radius by role (inputs 4–6px, cards 8–16px, pills 999px). Prefer borders or background shifts over shadows. |
| Same section padding | Vary rhythm: a big hero (~120px+), tighter supporting sections, occasional full-bleed bands. |
| Template page order | Order sections around the customer's questions: *What is it? Is it for me? Can I trust it? How much? How do I get it?* |

---

## Part 5 — Technical quality bar (non-negotiable)

**Performance** (Core Web Vitals, "good" at the 75th percentile, unchanged for 2026)
- **LCP ≤ 2.5s**: the largest image or text appears fast. Size images correctly, use modern formats (AVIF/WebP), set `loading="lazy"` below the fold, `fetchpriority="high"` on the hero image.
- **INP ≤ 200ms**: the page responds to taps quickly. Keep JavaScript minimal.
- **CLS ≤ 0.1**: nothing jumps. Set `width`/`height` on images, use `font-display: swap`, reserve space for embeds.
- Self-contained pages where possible. No heavy frameworks for a brochure site.

**Accessibility** (WCAG 2.2 AA)
- Text contrast **4.5:1** (3:1 for large text and UI elements). Check every color pair.
- Visible `:focus-visible` style on everything interactive.
- Touch targets **at least 44×44px**.
- Semantic HTML: one `<h1>`, ordered headings, `<nav>`, `<main>`, `<footer>`, real `<button>`s and `<a>`s, labeled form fields.
- `alt` text that describes the image; `alt=""` for decorative ones.
- Respect `prefers-reduced-motion`.
- Works at 320px wide with no horizontal scroll, and at 200% zoom.

**SEO and basics for local businesses**
- A unique `<title>` and meta description per page; Open Graph tags and image; favicon.
- `LocalBusiness` JSON-LD schema with name, address, phone, hours and geo.
- Name, address and phone (NAP) identical to the Google Business Profile.
- Click-to-call `tel:` links, a directions link, and an embedded or linked map.

---

## Part 6 — Pre-ship checklist

Run through this before calling any page done.

**Taste (the AI-tell audit)**
- [ ] No purple/blue default gradient, glow orbs, gradient text or glassmorphism
- [ ] Not Inter/Geist/Poppins-only; a deliberate type pairing
- [ ] Not everything centered; the hero has one primary action
- [ ] No row of 3 identical icon cards; layouts vary between sections
- [ ] No banned buzzwords; no "not just X, it's Y"; em dashes used sparingly
- [ ] No emoji used as icons or decoration
- [ ] No fake stats, placeholder names, fake logos, or stock or AI people
- [ ] No fade-up-on-scroll on every element
- [ ] Copy is specific to this business. Would it still make sense on a competitor's site? If yes, rewrite it.

**Craft**
- [ ] Spacing comes from the scale; the type comes from the scale
- [ ] Hover, focus, active and disabled states on every control
- [ ] Icons from one consistent set (inline SVG), same stroke and size
- [ ] Every link and button goes somewhere real; forms actually submit

**Technical**
- [ ] Contrast checked; keyboard-navigable; semantic HTML; alt text
- [ ] Tested at 375px, 768px, 1280px and 1920px widths; no horizontal scroll
- [ ] Images sized and lazy-loaded; no layout shift; Lighthouse 90+ on all four categories
- [ ] Title, meta description, OG tags, favicon, LocalBusiness schema

**The squint test:** blur your eyes at the page. Can you tell what the one most important thing is? Does it look like *this* business, or like any website?

---

## Sources

- [Breaking Down Apple's Design Language in 5 Visual Principles](https://gulshanrahman.substack.com/p/breaking-down-apples-design-language)
- [The autopsy of an Apple webpage (UX Collective)](https://uxdesign.cc/autopsy-of-an-apple-webpage-cbfebed98b6c)
- [The Evolution of Apple.com (Design Shack)](https://designshack.net/articles/layouts/the-evolution-of-apple-com)
- [Material Design: Understanding layout](https://m2.material.io/design/layout) · [Spacing methods](https://material.io/design/layout/spacing-methods.html)
- [Why Stripe, Linear and Vercel feel premium (Mantlr)](https://mantlr.com/blog/stripe-linear-vercel-premium-ui)
- [A critique of the Linear website (Anthony Hobday)](https://anthonyhobday.com/blog/20230119.html)
- [Refactoring UI notes](https://rjseymour66.github.io/webdev/refactoring-ui/)
- [Anti AI-slop ban list (ux-skill wiki)](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list)
- [20 Signs a Website Was Made by AI (SCALR)](https://scalr.sg/blog/20-signs-a-website-was-made-by-ai/)
- [AI slop design: 10 signs your website was made by AI (Noqode)](https://www.noqode.fr/en/blog/design-ia-generique)
- [How to make your website look less AI-generated (Gabriel Hidalgo)](https://www.gabrielhidalgo.design/blog/make-website-look-less-ai-generated)
- [Avoid vibe-coded landing pages (MindStudio)](https://www.mindstudio.ai/blog/avoid-vibecoded-landing-pages)
- [Design homogenization in web vibe coding (arXiv, 2026)](https://arxiv.org/html/2603.13036v1)
- [Remove AI writing patterns from content (Dynatrace style guide)](https://styleguide.dynatrace.com/docs/best-practices/remove-ai-writing-patterns-from-content)
- [AI writing tics engagement study (Search Engine Land)](https://searchengineland.com/ai-writing-tics-engagement-study-470051)
- [Core Web Vitals explained (corewebvitals.io)](https://corewebvitals.io/core-web-vitals)
- [8 Trust Signals for Your Local Business Website (SEO Plus)](https://seoplus.com/web/8-trust-signals-for-your-local-business-website/)
- [6 must-have elements for a local business website (Whitespark)](https://whitespark.ca/blog/6-must-have-elements-for-a-high-converting-local-business-website/)
