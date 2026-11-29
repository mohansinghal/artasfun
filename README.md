# ArtAsFun

ArtAsFun is a React website built with Vite.

## Run locally

1. Install [Node.js](https://nodejs.org/) (which includes npm). Git is also
   needed when deploying.
2. Open PowerShell or a terminal in the project folder.
3. Install the project dependencies:

   ```powershell
   npm.cmd ci
   ```

4. Start the development server:

   ```powershell
   npm.cmd run dev
   ```

5. Open the local URL printed by Vite, usually `http://localhost:5173/`.

The development server supports hot reloading. Stop it with `Ctrl+C`.

To check the production build locally, run:

```powershell
npm.cmd run build
npm.cmd run preview
```

Open the preview URL printed by Vite (usually `http://localhost:4173/`). The
build output is written to `dist`.

## Initial debugging steps

1. **Check the terminal first.** Read the first Vite, TypeScript, or npm error
   and fix that before investigating later errors.
2. **Check the browser console.** Open developer tools with `F12`, select
   **Console**, and look for JavaScript errors or failed asset requests.
3. **Check the browser Network panel.** Reload the page and inspect requests
   with a failing status, especially images and other files under `public`.
   Files in `public` are served from the site root; for example,
   `public/images/example.jpg` is requested as `/images/example.jpg`.
4. **Check routes and assets after building.** Run `npm.cmd run build`, then
   `npm.cmd run preview`. Testing the production preview can reveal issues
   that do not appear in the development server.
5. **Run the project checks.** `npm.cmd run build` includes the TypeScript
   build check. Run `npm.cmd run lint` to check lint rules.

If dependencies appear out of sync with the lockfile, run `npm.cmd ci` and
then restart the development server. In PowerShell, use `npm.cmd` if your
execution policy prevents the `npm.ps1` command from running.

## Deploy to GitHub Pages

The repository is configured to publish the built site to the `gh-pages`
branch. The deployment script requires the current branch to be `main`, builds
the site, stages all non-ignored working-tree changes, commits them with the
message `Deploy website updates` when there are changes, and pushes `main` to
`origin`. It then publishes the built `dist` output to `origin/gh-pages`.

Before deploying, make sure:

- Dependencies are installed with `npm ci`.
- Git is installed and the `origin` remote points to the intended GitHub
  repository.
- You are authenticated to GitHub and have permission to push to the
  repository.
- GitHub Pages is configured to deploy from the `gh-pages` branch at the root.

To build and publish from PowerShell:

```powershell
npm.cmd run deploy
```

Alternatively, run `deploy.bat` from File Explorer or a Command Prompt to
build, commit and push source changes to `main`, and publish the site to
`gh-pages`. Unlike `npm.cmd run deploy`, the batch file also pushes source
changes to `main`.

The batch file commits all non-ignored changes in the working tree, so review
the files shown by `git status` before running it. It does not include ignored
files such as `node_modules` or `dist`. Once the GitHub Pages deployment
finishes, open the configured Pages URL to verify the site.

## Optimize gallery images

Install the image optimization dependency and run the script from the project
root:

```powershell
py -m pip install -r requirements-image-optimization.txt
py optimize_images.py
```

The script resizes originals in `public/images` that exceed 2560 pixels on
either side, replacing those files in place. It then creates gallery copies in
the matching `public/images-small` subfolders, resized to fit within 800 × 800
pixels. It uses JPEG quality 88 for resized originals and 76 for gallery
copies; PNG files retain their format. Up-to-date gallery copies are reused.

Use `py optimize_images.py --help` to see options for custom source/output
folders, maximum dimensions, and JPEG quality settings.
