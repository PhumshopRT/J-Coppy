# RTPISC System

Radiological Technology Program Information & Services Center web application built with Vite, React, and TypeScript.

## Publishing to GitHub & GitHub Pages

This project uses relative asset paths (`base: './'`) and browser storage (`localStorage` / `sessionStorage`) with no backend server or secret keys required, so it can be uploaded directly to a GitHub repository and hosted on GitHub Pages.

1. Initialize and push the `app` folder to your GitHub repository (`main` branch).
2. In your GitHub repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. The included workflow builds and deploys the site automatically on every push.

## Local Development

```bash
npm install
npm run build
```
