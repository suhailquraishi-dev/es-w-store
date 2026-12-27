# Handoff: Essentially W store

Last updated: 27 December 2026. Setup, deploy settings and where to change things are in [README.md](README.md).

## Where things stand

The store has been redesigned and matches the Figma homepage. The work is on the branch `store-redesign`, which is
pushed to GitHub. It has not been merged into `main` or put live. `main` (the old version) exists only on the PC, not on
GitHub.

To see it: `npm run dev:preview`, then open http://localhost:3000. No keys needed.

## Do these before going live

1. **Send one real newsletter signup and check it arrives.** The form posts to the same address as the
   [join page](https://www.essentiallysports.com/join/wnba/), through a rewrite in `next.config.js`. It has only been
   tested with fake responses, so we don't know yet that the main site accepts signups from the store.
   Submitting the form on localhost sends a real signup.
2. **Test a real checkout with live Fourthwall data.** Everything so far ran on the saved catalog. Browsing and adding to
   the cart work there; checkout can't be tested that way.
3. **Fill in the deploy settings** listed in the README.
4. **Replace the hero photo if a larger one exists.** `public/w-shop/hero-crewneck.webp` is 960px wide and may look soft
   on sharp screens.

## What was done

- **Homepage:** new hero, Starting Lineup, Shop by category, newsletter card, grey footer. The product carousel, orange USA
  Collection band and "Shop by design" panels were removed.
- **Navbar:** copied from the [golf shop](https://golf-shop.essentiallysports.com/). On desktop it floats, see-through at the
  top and frosted white after scrolling. On phones and tablets it is a white bar with a menu button.
- **Buttons:** main buttons are black on every page. Secondary ones are white with an outline.
- **Colours:** light grey `#f8f8f8` replaced cream behind products; black is `#111111`.
- **Cart:** a drawer slides in from the right when something is added (`components/w-shop/CartDrawer.tsx`).
- **Newsletter card:** email signup and a team picker that changes the "Picked for you" line
  (`components/w-shop/Newsletter.tsx`).

## Choices worth remembering

- The Figma design is desktop only. The phone and tablet layouts were worked out in code.
- Search opens inside the navbar from 1440px. Between 1024 and 1439px it opens as a second bar below, because six menu links
  leave no room.
- The current page and hovered menu links are orange. The golf shop uses grey.
- "94,044 W Fans" is fixed text (`FANS` in `Newsletter.tsx`), so it needs updating by hand.
- Starting Lineup leaves out USA Collection products, which have their own page.

## Loose ends

- Figma has not been updated with the new navbar, the black buttons on other pages, or the phone version of the newsletter card.
- These images in `public/w-shop/` are no longer used and can be deleted: `hero-baller-tee`, `hero-cap`, `hero-crown-tee`,
  `hero-hoodie`, `hero-tote`, `texture` (all `.webp`).

## Checks

On 27 December 2026 the type check and production build passed. The home, shop all, product, cart, search and contact
pages were checked on desktop, and the home and product pages at phone size. There are no automated tests.

## Links

- [Homepage design in Figma](https://www.figma.com/design/ZtArAy8Oa52pOF92FPl7Zo/ES-Design-Team-Files?node-id=3506-7552)
