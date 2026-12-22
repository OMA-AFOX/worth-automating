# Worth Automating?

See what a repetitive task costs each year, and how soon automating it would pay for itself.

**Try it:** https://oma-afox.github.io/arthur-fox-consulting/experiments/worth-automating/

## How it works

Fill in how long the task takes, how often it happens and what automating it would cost. The receipt shows the verdict, and it says no when the answer is no. The numbers are kept in the page address, so a copied link carries them. Nothing is sent anywhere.

## Files

Plain HTML, CSS and JavaScript. There is nothing to install or build.

- `sums.js`: the arithmetic and the verdicts, with tests in `sums.test.mjs`.
- `main.js`: the form, receipt and chart.

## Run it

```bash
npx serve .
node --test
```

## Publishing

This repo has no website of its own. [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/worth-automating/` when it is deployed, so changes here go live the next time that site is published. Keep links relative.

## Next

This is a first version. Ideas for making it better:

- Compare several tasks and rank them
- Ready-made examples for sales, ops and finance
- Allow for the time it takes to check the output
