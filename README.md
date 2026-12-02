# Socratic Spectrum Frontend

## How philosopher affinity works

### Start with the idea

Imagine matching your answers against two thinkers. You agree with the first thinker on the only two statements we can compare. You also mostly agree with the second thinker across eight statements. The second comparison has more evidence behind it, so it can rank higher even though the first comparison has perfect agreement.

The result shows **affinity**, which determines the ranking, and **agreement**, which describes how closely you answered the statements we could compare. Match cards also show the number of answers used and how many areas they span. The three broad areas are worldview, ethics, and public life.

### Which answers count

Choose from 1 (strongly disagree) through 5 (strongly agree), or choose **Unsure / skip**. An unanswered question counts as skipped. A neutral answer expresses a midpoint, so it contributes no directional evidence. A thinker is scored only where their profile has a curated position on the question. When fewer than two answers can be compared with a thinker, that thinker receives no rank. If nobody has two usable comparisons, the website invites you to review your answers.

### From one answer to the overall result

A comparison earns 100 points for an exact match and loses 25 points for each step between the two answers. For example, if you choose 5 and the profile says 4, that answer earns 75 points. Opposite endpoints (1 and 5) earn 0.

| Steps apart | Points |
| --- | --- |
| 0 | 100 |
| 1 | 75 |
| 2 | 50 |
| 3 | 25 |
| 4 | 0 |

Let `n` be the number of usable comparisons and `total` be the sum of their points.

```text
agreement = total / n
affinity  = (total + 4 × 50) / (n + 4)
```

Think of the adjustment as starting at 50 with the weight of four comparisons. Real answers then pull affinity toward the observed agreement. With more usable answers, the observed agreement gets more weight. The midpoint and the weight of four are starting settings for the quiz. They have yet to be calibrated against real response data.

| Example | Agreement | Affinity |
| --- | ---: | ---: |
| Two exact matches | 100% | (200 + 200) / 6 = 66.7% |
| Eight comparisons totaling 725 points | 90.625% | (725 + 200) / 12 = 77.1% |
| Eight opposite-endpoint comparisons | 0% | (0 + 200) / 12 = 16.7% |

The scorer ranks by the unrounded affinity and rounds for display. Ties share a rank, including at the cutoff for the match cards. The cards require affinity above 50. A tie such as Marcus Aurelius and Epictetus reflects their currently identical scored positions. Topic coverage is displayed as context. Each compared question contributes equally to the calculation. Affinity is a reading and reflection aid based on interpretations of the thinkers' work. It represents no probability or scientific measurement.

### Where scoring happens

- `backend/affinity.js` computes affinity, raw agreement, rank, and the per-question evidence.
- `backend/assessment.js` holds the canonical question text, order, and topics. The API checks it before scoring positional profiles. The browser also sends the ordered statements it displayed, so the API can catch stale or reordered quizzes of the same length.
- The separately deployed frontend uses the API result. It carries the same scorer for the built-in assessment when the API is unavailable. With both repositories checked out side by side, the backend suite checks that the scorer and assessment match.

### Check extreme and mixed answers

Run `npm test` in `backend/`. The suite uses the actual curated seed transformation and exercises all-strongly-agree, all-strongly-disagree, alternating extremes in both directions, mixed answers, and each matchable thinker's own curated answers. It also checks ties, sparse evidence, neutral and skipped submissions, and the API's handling of reordered questions. The route tests use stubbed storage.

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
