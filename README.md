# ICS 574 Exam Lab

Study app for the ICS 574 exam. Live at https://khaledsoq.github.io/ics574-exam-lab/

- **CityLoop** is the doctor's paper. **MedChain** is the mock. **FreshCart** and **CareLab** are new practice papers with full model answers.
- Every Question 4 has Options A to L, one per model in lectures 15 and 17: logistic regression, K-means, neural network, least squares, decision tree, SVM, PCA, AdaBoost, gradient boosting, ridge regression, 2D K-means and activation functions.
- Question 4 answers are computed from each table by `src/lib/q4.ts` and were cross-checked in Python (finite-difference gradients, polyfit, eigh, sklearn Ridge). Settings for each paper are in `src/data/q4.ts`.
- Pipeline stages are only Capture, Ingest, Store, Compute, and Use. You type the tools.
- The drawing opens full page. Drag boxes on the pipeline and the ERD. X returns to the question.
- Table 1 stays available. Notes stay in the browser.

```bash
npm install
npm run dev
```

Pushing to `main` runs `.github/workflows/pages.yml`, which builds the site and publishes it to the `gh-pages` branch.
