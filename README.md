# rubrique.co

Static website for Rubrique Advisory Co., hosted on GitHub Pages at https://www.rubrique.co.

Plain HTML, CSS, and JavaScript. No build step, no frameworks, no dependencies.

## Structure

```
index.html              Home
services/index.html     Services
high-impact-practices/index.html  What are HIPs?
team/index.html         Redirect to About (Team was merged into About)
about/index.html        About
contact/index.html      Redirect to Home, which opens the contact pop-up
404.html                Not-found page
assets/css/site.css     All styles (palette variables at the top)
assets/js/site.js       Mobile menu, phase carousel arrows, contact pop-up (its text and fields live here), report form
assets/fonts/           Self-hosted Inter (OFL); Apple devices use the system font
assets/img/             Images (populate with scripts/fetch-images.sh)
scripts/fetch-images.sh One-time image download from the old Squarespace site
robots.txt, sitemap.xml SEO basics
.nojekyll               Tells GitHub Pages to serve files as-is
```

## Deploy

See **DEPLOY.md** for the full, step-by-step guide (GitHub Pages, Squarespace DNS, Google Workspace email, HTTPS).

## Edit

Edit any file on GitHub (pencil icon) and commit; the live site updates in about a minute. The header and footer are repeated in every page, so navigation changes need to be made in all eight HTML files.
