# Browser and accessibility release report

The [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) target still needs human evaluation. All tests use synthetic content and local production builds.

| Environment | Status | Scope |
|---|---|---|
| Chrome 158, Windows | PASS | [Engine results](../../outputs/phase7/chrome.json). Menu, keyboard, navigation, service images, energy controls, gallery focus, range input, planner, advisor and consultation prefill. Separate Chrome tests cover PDF, form posts, both 3D viewers and fallbacks. |
| Playwright WebKit 26.6 | PASS | [Engine results](../../outputs/phase7/webkit.json). Same three-width smoke flow through consultation prefill. Thinner text than Chrome in the emulated phone capture needs a physical contrast and font check. No assertion of Safari, PDF download or WebGL support on iOS. |
| Microsoft Edge | BLOCKED | Installed browser exited during Playwright launch, including a new temporary profile. Crashpad pipe error. No page result. |
| Playwright Firefox | BLOCKED | The installed headless engine started but timed out before browser attachment. Retried with a dedicated temporary directory. No page result. |
| Safari, iPhone, Android, assistive technologies | NOT TESTED | No physical devices or controlled screen-reader session. |

The cross-engine smoke matrix used 390 px at DPR 3, 768 at DPR 2 and 1440 at DPR 1. Chrome checked nine widths from 320 through 2560 and 11 representative routes at each for 99 observations. [Layout report](../../outputs/phase7/release-visual.json). [Control checks](../../outputs/phase7/controls.json) include 320, 360, 390, 430, 768, 1024, 1440, 1920 and 2560. The separate SEO and HTML checks visited all 25 public routes. These are independent suites with overlapping coverage.

## Accessibility results

- The first tagged scan identified five low-contrast items on About, undersized project gallery arrows and an unfocusable comparison table region. The first iframe Escape assertion also failed. Changed the paper text colour, shared the gallery toolbar CSS, named and focused the table region, installed Escape handling before loading WebGL and restored focus to the panel trigger. [Initial scan](../../outputs/phase7/initial-axe22.json).
- The [repeat scan](../../outputs/phase7/axe22.json) found no reported violations across 25 pages at 390 px with WCAG A and AA tags through 2.2. The report preserves incomplete rule names for human review. The [product and homepage checks](../../outputs/phase7/final-access.json) covered 390 and 1440. One main and H1 on every public route, no heading level jumps or missing image alt attributes in the HTML inspection. The one raw unlabelled input is the hidden anti-spam field excluded from keyboard and accessibility navigation.
- Browser keyboard checks covered visible menu outline, Tab into the menu, Escape restoration, panel close from its child, first invalid field focus, gallery arrows and restore, service selection and reduced motion. Form errors have status regions and input focus. Actual announcements remain untested. Visual review included hero, sections, menu, service changes, calculator, 3D, planner, advisor, archive, contact and knowledge hub. No redesign, new floating widget or measured page overflow. A screenshot alone cannot prove contrast across all imagery.
- Node, Python and browser failures and retries are recorded in the dashboard. A Chromium-style launch failure is a test environment limitation and does not establish a browser defect.

## Required physical and manual pass

1. Use an authenticated, isolated staging origin. Record device, OS, browser version, DPR, connection and date. Use at least one mid-range Android Chrome phone, an iPhone Safari device and a tablet. Repeat on Windows Edge and Firefox and desktop Safari. No production data or real messaging.
2. Begin with a cold cache on mobile data and repeat on Wi-Fi. Test portrait, landscape, address-bar collapse, notch insets, enlarged system fonts, 200% text and 400% browser zoom at desktop width. Check reflow at 320 CSS px, body overflow, sticky focus obstruction, visual reading order, typography, daylight contrast and keyboard occlusion. Check pointer targets against 24 CSS px minimum or applicable spacing exceptions and aim for 44 px touch controls.
3. With keyboard alone, use Tab, Shift+Tab, Enter, Space, arrows and Escape. Verify visible focus from header through footer. Enter and exit each dialog, gallery and 3D iframe in both directions. Check restored focus and no traps. Inspect tables with keyboard scrolling and verify focus on the first invalid form input.
4. With VoiceOver/Safari, TalkBack/Chrome and NVDA/Firefox or Edge, navigate landmarks, headings and links. Check image descriptions, pressed state, live savings and units, error and receipt announcements, menu and dialog names, field instructions, consent and status changes. Confirm controls have equivalent text when 3D is unavailable. Check reading order, text selection and accessibility of the downloaded PDF independently.
5. Activate reduced motion, high contrast, low power and limited graphics. Orbit and zoom by touch, select hotspots, switch night/day, pause flow, separate and reset the panel. Background and reopen twice. Confirm idle battery behaviour and no stuck loading state. Verify gallery originals and captions.
6. Test invalid, zero and capped estimates, Hindi/Hinglish/English answers, roof clearance, rotate while editing, download/open the PDF and compare its reference with the consultation. Edit WhatsApp text and verify both destinations without sending. Check phone dialler numbers and cancel. Test back, retry and lost connectivity against synthetic storage. Record defects and attach redacted evidence before sign-off.
