# Publishing

Both packages are released together with the same version.

## One-time setup

1. **npm organisation** — done: [`ngxlume`](https://www.npmjs.com/settings/ngxlume/packages). Sign in with `npm login` as a member of it.
2. **GitHub repository** — done: [rajatbyte/ngx-lume](https://github.com/rajatbyte/ngx-lume); links are already in both `package.json` files.
3. **Push the code**
   ```bash
   git add .
   git commit -m "ngxlume 1.0.0"
   git branch -M main
   git push -u origin main
   ```
4. **Automated releases (optional)** — on npmjs.com create an access token that can publish, and add it to the GitHub repository as the secret `NPM_TOKEN` (Settings → Secrets and variables → Actions).

## Release checklist

1. For releases after 1.0.0, update `version` in **both** `projects/coachmark/package.json` and `projects/spotlight/package.json` (follow semver).
2. Move the "unreleased" notes in `CHANGELOG.md` under the new version and date.
3. Check everything:
   ```bash
   npm run release:check   # tests, builds, and `npm publish --dry-run` for both packages
   ```
   Look over the dry-run file list: each package should contain `README.md`, `LICENSE`, `CHANGELOG.md`, `package.json`, `fesm2022/` and `types/`.
4. Commit: `git commit -am "release: v1.0.0"`.

Then publish **either** automatically **or** by hand.

### Automatically (GitHub Actions)

```bash
git tag v1.0.0
git push origin main --tags
```

The **Release** workflow runs the tests, checks the tag matches both package versions, publishes both packages and creates a GitHub release.

### By hand

```bash
npm run build:libs
cd dist/coachmark && npm publish --access public
cd ../spotlight && npm publish --access public
git tag v1.0.0 && git push origin main --tags
```

## Try a build before publishing

```bash
npm run pack:libs
# creates dist/coachmark/ngxlume-coachmark-<version>.tgz and the spotlight one
cd /path/to/another-app
npm install /path/to/ngxlume/dist/coachmark/ngxlume-coachmark-<version>.tgz
```
