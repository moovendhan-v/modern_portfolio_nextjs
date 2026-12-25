# Moovendhan V — portfolio

Next.js site with an admin page that saves changes straight to this repository.

## Run it

```sh
npm ci
npm run dev
```

`npm run build && npm test` checks the admin sign-in and save flow against a fake GitHub.

## Edit the site

Open `/admin`, sign in with GitHub, change what you want and press **Save changes**. The site makes one commit with
`content/site.json` and any new images (in `public/uploads/`), and your host rebuilds. Only the account named in
`ADMIN_GITHUB_LOGIN` can sign in. You can also edit `content/site.json` by hand.

Images are resized to at most 1920 px in the browser. Removing an entry does not delete its image file from the repository.

## Set up sign-in (once)

1. Create an OAuth app at <https://github.com/settings/developers>. Set **Authorization callback URL** to
   `https://<your domain>/api/auth/callback`.
2. Add `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `SESSION_SECRET` to your host's environment variables.
3. Redeploy and open `https://<your domain>/admin`.

The sign-in asks for GitHub's `public_repo` permission, which covers all your public repositories. The token is kept
only in an encrypted, HTTP-only cookie for eight hours. The admin writes to the `main` branch, so that branch must
not be protected against direct pushes.

See `.env.example` for every setting.
