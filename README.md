# Temperature Converter

Open `index.html` in a browser to convert Celsius and Fahrenheit.
No dependencies or build step are required.

## Local checks

With Node.js 24 or newer installed, run:

```sh
npm run check
npm test
```

The tests exercise the form handler with a simulated DOM, covering conversion
formulas, rounding, invalid input, overflow, and repeated submissions. They do
not replace testing the page in a browser.

## GitHub Actions and Pages

`.github/workflows/check.yml` runs syntax checks and tests on pushes, pull
requests, and manual runs. After checks pass on `main`, it publishes only
`index.html`, `styles.css`, and `script.js` to GitHub Pages.

Before the first deployment, open the repository's **Settings > Pages** and
select **GitHub Actions** under **Build and deployment > Source**. Commit and
push these files, then open the **Actions** tab to see the workflow. To retry
manually, select **Check and deploy temperature converter > Run workflow** on
`main`.

The deployment's environment link shows the published URL. With the default
Pages domain, it will be https://dragon2462.github.io/Calculation/.

Workflow reference: [GitHub's static Pages template](https://github.com/actions/starter-workflows/blob/main/pages/static.yml).
