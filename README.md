# Calculators

Open [public/index.html](public/index.html) directly in a browser. The site has no build step or runtime dependencies.

## Find your way around

| Location | Contents |
| --- | --- |
| [public/](public/) | All calculator pages. The filenames here are their published URLs. |
| [public/assets/css/](public/assets/css/) | Shared styles for desktop and mobile. |
| [public/assets/js/navigation.js](public/assets/js/navigation.js) | Sidebar, calculator links filtering, and search aliases. |
| [public/assets/js/calculators/](public/assets/js/calculators/) | Basic calculator form handlers. Open a page and follow its script reference to find its implementation. |
| [public/assets/js/advanced/](public/assets/js/advanced/) | Advanced calculation models and the forms that call them. |
| [tests/](tests/) | Node unit tests and the mobile browser integration check. |
| [scripts/](scripts/) | Repository maintenance scripts, including the JavaScript syntax check. |
| [docs/](docs/) | The advanced calculator roadmap and acceptance examples. |

## Run checks

Run `npm run check` and `npm test` from the repository root. For the mobile integration check, run `python tests/browser.py` with Chrome, Chromium, or Windows Edge installed. It serves the contents of public/ under /Calculation/ to exercise the same paths used on GitHub Pages.

## Deploy

Select **Settings > Pages > Source > GitHub Actions** in the repository. The [workflow](.github/workflows/check.yml) tests changes and publishes public/ after successful checks on main. The default site address is https://dragon2462.github.io/Calculation/.
