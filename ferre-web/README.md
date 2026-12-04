# Ferre Web

Next.js application built with TypeScript, Redux Toolkit and Tailwind CSS.

## Running the app

### Install dependencies

```bash
pnpm install
```

### Running dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

# Documentation

## Tech Stack

- React over [Nextjs](https://nextjs.org/)
- State Management: [Redux](https://redux.js.org/), [Redux Toolkit](https://redux-toolkit.js.org/), [Redux Toolkit Query](https://redux-toolkit.js.org/rtk-query/overview)
- Styles: [Tailwind CSS](https://tailwindcss.com/)
- Unit testing: [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), [Jest](https://jestjs.io/)
- Code Quality: [Prettier](https://prettier.io/), [husky](https://www.npmjs.com/package/husky), [lint-staged](https://github.com/okonet/lint-staged), [eslint](https://eslint.org/)
- Other:
  - [Next Auth](https://next-auth.js.org/)
  - [pnpm](https://pnpm.io/)

---

## Store and Services

For store management we are using [Redux Toolkit](https://redux-toolkit.js.org/) with [RTK Query](https://redux-toolkit.js.org/rtk-query/overview) for handling api requests and caching. In this context a file inside the **services** folders should be a slice that interacts with the api using RTQ; and a file inside **slices** folder should be a more general slice that doesn't use RTQ. Both services and slices should be correctly imported to the store.ts file.

## Routes

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

## Code quality tools

- prettier
- eslint
- git hooks

#### Git pre-commit hook

Before every commit we run prettier to ensure correct code style and eslint to check for syntax errors or improvements. If there's an error the commit will not go through. If for any reason you need to cheat and force the commit without doing this checks, you can always pass the flag "--no-verify" to the git commit command. (This will void your warranty!)

#### Git pre-push hook

Before every push we run the tests and the build to ensure nothing would break. This way we avoid losing time on CI pipelines when we know the build is going to fail.

## Nextjs Documentation

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.

## Git workflow

### Branches

- `develop` branch contains the latest stable version. Consider it as the next release branch.
- `main` branch latest release version. It's the version deployed on [production](https://app.example.com/) at the moment.
- `qa` branch contains all code for testing. It's the version deployed on [qa](https://qa.example.com/) at the moment.

### Working on feature

1.  Checkout to `develop` branch:

        git checkout develop

2.  Pull the most recent changes:

        git pull --rebase

3.  Start a new feature branch. Use issue id in the branch name.

        git checkout -b feature/1_example_feature

4.  Make changes you need for the feature.

5.  Commit and push:

        git add .
        git commit -m 'feat: my example changes #1'
        git push origin HEAD

    > Do not forget task id in the commit description

6.  Create new PR to `develop`.

7.  Merge your feature to `qa` branch and move the issue to QA column on board.

        git checkout qa
        git pull --rebase
        git merge --no-ff feature/example_feature_30
        git push origin HEAD

8.  Once the feature is ready let the team know in the Slack channel.
