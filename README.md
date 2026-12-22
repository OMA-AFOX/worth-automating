# Worth Automating?

List your team’s repetitive tasks and see which are worth automating first.

**Try it:** https://oma-afox.github.io/arthur-fox-consulting/experiments/worth-automating/

## How it works

Each task gets a yearly cost, a verdict and a place in the ranking, and the verdict is no when the answer is no. It counts the time people spend checking the output, and shows what happens if you only save half as much as you hoped. The tasks are kept in the page address, so a copied link carries them. Nothing is sent anywhere. The example tasks use made-up numbers.

## Files

HTML, CSS and JavaScript. There is nothing to install or build.

- `sums.js`: the arithmetic, the verdicts and the link format, with tests in `sums.test.mjs`.
- `main.js`: the list, form, receipt, chart and working-year squares.

## Run it

```bash
npx serve .
node --test
```

## Publishing

This repo has no website of its own. [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/worth-automating/` when it is deployed, so changes here go live the next time that site is published. Keep links relative.

## Next

Ideas for making it better:

- Download the list as a spreadsheet
- A version for presenting to a client
