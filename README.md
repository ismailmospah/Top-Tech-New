# Top Tech website

Static site for https://www.toptech.studio, Arabic at `/` and English at `/en`. Vercel serves `public/` as it is.

- `build.py`: all copy, the project list and the page builder. Run `python3 build.py` after editing it or `templates/`, then commit `public/`.
- `templates/`: page templates. The HTML files in `public/` are generated, don't edit them by hand.
- `serve.py`: local preview, `python3 serve.py`, then open http://localhost:4321.

The marketing agency site that was live before is kept on the branch `old-marketing-site`.

## Sound

Clips on the page are muted videos in `public/assets/preview`. The voice of each one is a small file with the same name in `public/assets/sound`, and `common.js` plays the one in front of the visitor. When you cut a clip again, cut both from the same second and raise `MEDIA` in `build.py`.
