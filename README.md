# Playwright end-to-end tests

This TypeScript project uses Playwright Test to run browser tests against the live [SauceDemo site](https://www.saucedemo.com/) and [LambdaTest Ecommerce Playground](https://ecommerce-playground.lambdatest.io/). Run the commands below from the project root.

## Setup

Use Node.js 24, as specified by `.nvmrc`. If you use nvm, run `nvm install` and `nvm use` first.

```bash
npm ci
npx playwright install
```

On Linux, if browser system dependencies are missing, run `npx playwright install --with-deps`. The suites need network access to their respective demo sites. The site's public demo credentials are set in `tests/saucedemo/pages/login.page.ts`.

The default [Playwright configuration](playwright.config.ts) discovers specs recursively under `tests/` and runs them in Chromium, Firefox, WebKit, Mobile Chrome, and Mobile Safari. The mobile projects emulate a Samsung Galaxy S24 in Chromium and an iPhone 16 in WebKit. [The browser-channel configuration](playwright.channels.config.ts) defines Google Chrome and Microsoft Edge separately. To use those commands, install the corresponding browser or run `npx playwright install chrome` or `npx playwright install msedge`.

## Restful Booker API tests

After `npm ci`, run `npm run test:restful-booker` to execute the nine [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) tests. GitHub Actions runs this command in a separate Node.js job and uploads its own HTML report. The API job needs no Docker or browser installation. Each test that needs a booking creates its own. An `afterEach` hook removes the booking unless the DELETE test already removed it.

## Run locally with Docker

Use npm and Docker Compose on Linux, macOS, or WSL with access to a running Docker daemon. Docker installs the project dependencies and provides the browsers, so you can skip the host installation steps above.

```bash
npm run test:docker
npm run test:docker -- tests/saucedemo/ --project=chromium
```

The first command runs both sites across all five default projects. The second runs only SauceDemo in Chromium. Each run builds the image using Docker’s cache and removes the container when it finishes. Reports and artifacts stay in `test-results/` on the host.

Keep the Playwright image tag in `Dockerfile` aligned with the `@playwright/test` version in `package-lock.json`.

## Run the tests

| Command | What it runs |
| --- | --- |
| `npm test` | All sites in all five default projects in headless mode |
| `npm run test:headed` | All sites in the default browsers with visible windows |
| `npm run test:chromium` | All sites in Chromium |
| `npm run test:firefox` | All sites in Firefox |
| `npm run test:webkit` | All sites in WebKit |
| `npm run test:mobile-chrome` | All sites in Mobile Chrome (Samsung Galaxy S24) |
| `npm run test:mobile-safari` | All sites in Mobile Safari (iPhone 16) |
| `npm run test:chrome` | All sites in Google Chrome |
| `npm run test:edge` | All sites in Microsoft Edge |
| `npm run test:saucedemo` | Only SauceDemo in the default browsers |
| `npm run test:lambdatest` | Only the five LambdaTest Ecommerce Playground tests in the default browsers |

Use `npm run` for package scripts. Pass extra Playwright flags after `--`. Headed mode requires a graphical session.

```bash
# SauceDemo in headed Firefox
npm run test:saucedemo -- --project=firefox --headed

# SauceDemo in Google Chrome
npm run test:chrome -- tests/saucedemo/

# Only the checkout spec in Chromium
npm run test:chromium -- tests/saucedemo/checkout.spec.ts

# List the discovered SauceDemo tests
npm run test:saucedemo -- --list

# Open a specific HTML report using the folder printed after the run
npx playwright show-report test-results/reporter/2026-12-11T08-30-00.123Z-12345

# Check TypeScript
npx tsc --noEmit
```

Each run saves its HTML report in a separate folder under `test-results/reporter/`. The folder and HTML filename include the UTC run timestamp to the millisecond and the process ID. Open the run folder with `show-report` so report assets load correctly.

GitHub Actions runs LambdaTest first, then SauceDemo, then the Restful Booker API tests. The browser jobs use Docker and the API job uses Node.js directly. Each job uses two Playwright workers and uploads its own HTML report, for three reports per workflow run. A test failure in one suite allows the remaining suites to run. The browser jobs use Google Chrome, Mobile Chrome, and Mobile Safari via the [CI configuration](playwright.ci.config.ts).

The [environment reporter](reporters/environment.ts) defaults to off locally, including Docker runs, and on in CI. Set `REPORT_MACHINE_INFO=true` to include machine and run details in the terminal and the HTML report’s **Metadata** section, for example `REPORT_MACHINE_INFO=true npm run test:chromium`. Set `REPORT_MACHINE_INFO=false` to disable these details even in CI. HTML reports are generated either way.

The console and HTML report show whether tests ran in Docker. Docker runs also include the Playwright base image, Engine and Compose versions, container hostname, UID/GID, memory limit, and shared memory size. `npm run test:docker` passes the host Git branch and commit into the container without mounting the repository or Docker socket.

On unexpected SauceDemo failures in CI, Playwright captures a screenshot of the current page. The PNG filename includes the test name and the UTC capture time to the millisecond. Screenshots appear in the HTML report and in the `playwright-failure-screenshots-saucedemo` workflow artifact when captures are available.

## Project structure

```text
├── reporters/
│   └── environment.ts             # CLI and HTML report system information
└── tests/
    ├── site-urls.ts               # Demo site URLs shared with the reporter
    ├── lambdatest/
    │   ├── category-browsing.spec.ts
    │   ├── search.spec.ts
    │   ├── product-details.spec.ts
    │   ├── cart.spec.ts
    │   ├── checkout.spec.ts
    │   ├── fixtures.ts
    │   └── pages/
    │       ├── storefront.page.ts
    │       ├── catalog.page.ts
    │       ├── cart.page.ts
    │       └── checkout.page.ts
    └── saucedemo/
        ├── authentication.spec.ts # Sign-in, locked-out user, and sign-out
        ├── catalog.spec.ts        # Sorting and product details
        ├── cart.spec.ts           # Adding, removing, and retaining items
        ├── checkout.spec.ts       # Form validation and order completion
        ├── fixtures.ts            # Supplies page objects to each test
        └── pages/
            ├── login.page.ts
            ├── catalog.page.ts
            ├── product-details.page.ts
            ├── cart.page.ts
            ├── checkout.page.ts   # Information, overview, and confirmation
            ├── header.ts          # Shared menu and cart controls
            └── products.ts        # Product data and shared card locator
```

Page objects own selectors and reusable actions. The SauceDemo fixture configures `data-test` for `getByTestId()` and provides page objects through the `sauce` fixture. Prefer test IDs and scope repeated IDs to the relevant product or section. Use an exact accessible role and name when a control lacks a test ID. Check each action with a web-first assertion. For navigation, check the page title and a screen-specific element because SauceDemo shares the `Swag Labs` title across screens.

For another site, create a sibling directory such as `tests/example-site/` with its own specs and page objects. Run that site with `npm test -- tests/example-site/`, or add a matching alias in `package.json` using `test:saucedemo` as the pattern.

## LambdaTest Ecommerce Playground

```bash
npm run test:lambdatest -- --project=chromium
```

| Spec | Coverage |
| --- | --- |
| `tests/lambdatest/category-browsing.spec.ts` | Open Cameras from the home page and find a category product |
| `tests/lambdatest/search.spec.ts` | Find iPhone products through the header search |
| `tests/lambdatest/product-details.spec.ts` | View the iPhone's availability and purchase control |
| `tests/lambdatest/cart.spec.ts` | Add one iPhone and remove it from the cart |
| `tests/lambdatest/checkout.spec.ts` | Open checkout and verify the cart item |

The `store` fixture supplies LambdaTest page objects. Each test opens the
storefront and shows its own steps, including adding the iPhone in the cart
and checkout tests. The checkout test ends on the checkout screen.

For LambdaTest locators, use `getByTestId()` where the storefront exposes a
test ID. The covered controls use existing HTML IDs, scoped exact accessible
names, or route identifiers such as product IDs and slugs. The iPhone search
assertion uses its product URL because several results share the same title.
