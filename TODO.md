
Items to be completed for v1.0.0:

## Experience
- [x] Ensure date and location displays on one line for minimum size of 320px (still not quite right)
- [x] Adjust max length of job highlights to ensure it is not covering highlights in mobile view
- [x] Adjust title and company line heights to be more consistent
- [x] Update Aesop logo to remove white background
- [x] Shrink line height of job-description
- [x] Remove fade out effect on Work experience underline
- [x] Make work experince font size match other section headers

## Skills
- [x] Make skills duration appear on one line when duration is double-digit years
- [x] Move skillItem into skills sub component folder
- [x] Remove outline from skill-cateogry click
 
## Education
- [x] Update Eduction to include logo
- [x] Update Falmouth logo to work in both light and dark mode
- [x] Allow section to be expandable and inlcude course synopsis
- [x] Fix synopsis chevron to animate correctly (not point in the right direction)

## Global Clients
- [x] Update HBO, Dior and WPP to be off black so they work better with light and dark mode, gel better with the other freay logos

## Header
- [x] Make light/dark mode toggle to appear only when flag present
- [x] Remove background colour on mobile menu
- [x] Make mobile header button animated
- [x] Move up visual-wrapper and make hero-content longer for mobile stop bubbles from covering text
- [x] Remove menu button outline on click/focus

## Career Highlights
- [x] Create simple career highlights section for around a dozen highlights
- [x] Make each highlight not appear in a card, or be ordered, but instead appear as more of a list.

## Case Studies
- [x] Add `case-studies` content collection (`src/content/case-studies/data.yaml`) with `active` and `featured` flags
- [x] Add Case Studies homepage section with featured cards linking to each study
- [x] Add `/case-studies` page listing every active study, with the targeted study highlighted
- [x] Add `Cases` header nav bubble, shown once a study is active
- [x] Make header links work from subpages
- [ ] Replace the placeholder case study copy with real copy (supplied by user). Home SSO and Financial tracker: architecture only. The lululemon study stays `active: false` until the employer approves publication in writing
- [ ] Regenerate the case study VRT baselines (Linux via Docker, macOS native) once the real copy lands
- [x] Test and review case studies work (unit, e2e, VRT, a11y)

## SASS
- [x] Create mixins to cover all uses of text. This will standardise font sizes and line heights across the site
- [x] Create mixins to cover animations and transitions
- [x] Create mixin for above 1440px media query

## General
- [x] Add favicon
- [x] Complete Implementation plan steps (BDD Testing & Linting)
- [x] Pull and store all data from the current nicholasheadlong.com site
- [x] Unit tests!
- [x] Create an active flag for each experience, skill, client, project, education etc. This will allow us to easily hide/show items without having to delete them
- [ ] For myself: Check site against the actual CV for consistency and accuracy
- [x] Future: Capture projects/side-projects copy from current site and place in content folder
- [x] Update namecheap records to point towards nich-mctishe.github.io/portfolio
- [x] Hide dark/light mode button in production
- [ ] Add a "Download CV" link to the hero or header (user to place the PDF in `public/`, probably `Nicholas-Headlong-CV.pdf`)
- [ ] Complete task-breakdown phases 8 and 10


## Future (Not in v1)

- [ ] Blog section (new content collection, routing, index page)
- [ ] CI agent suite (changelog, test coverage, VRT, a11y, perf, SEO)
- [ ] Analytics integration
- [ ] Tear down old site on digital ocean
