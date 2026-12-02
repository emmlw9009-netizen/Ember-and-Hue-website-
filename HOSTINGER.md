# Deploying to Hostinger

The site is plain HTML, CSS and JavaScript, so it runs on any Hostinger web hosting plan.

## Build the upload file

```bash
./tools/package-hostinger.sh
```

This makes `ember-and-hue-hostinger.zip` with only the public files:
`.htaccess`, the six pages, `favicon.svg`, `apple-touch-icon.png`, `assets/` and the
outreach previews in `p/`. The Python scripts, notes and Vercel settings are left out.

## Upload

1. In hPanel, open **Websites → Manage → File Manager** and go into `public_html`.
2. Delete the placeholder `default.php` (or `index.php`) Hostinger puts there.
3. Upload `ember-and-hue-hostinger.zip`, right-click it, choose **Extract**, and extract
   into `public_html` itself (not a subfolder).
4. Delete the zip. `.htaccess` must sit directly in `public_html`
   (turn on **Show hidden files** in File Manager settings to see it).
5. In hPanel, turn on the free SSL certificate for the domain (**Security → SSL**).

## What .htaccess does

- Clean addresses: `/pricing`, `/work`, `/process`, `/privacy` (old `.html` links redirect)
- Your 404 page for any unknown address
- Forces HTTPS
- Compression and caching (pages always fresh, images and video cached for 30 days)
- Correct type for the template videos
- Blocks notes and scripts if they are ever uploaded by mistake

## After it is live

- Send yourself one free demo request from the live site, then click the FormSubmit
  activation email that arrives at emberandhue22@gmail.com. Requests are delivered after that.
- Keep the Vercel project: emails already sent link to `emberandhueapp.vercel.app/p/...`.
  The same previews also work on the new domain at `/p/<business>/`.
- To update the site later: rebuild the zip and repeat the upload, replacing the old files.
