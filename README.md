# Top Tech website

Static site for https://www.toptech.studio, Arabic at `/` and English at `/en`. Vercel serves `public/` as it is.

- `build.py`: all copy, the project list and the page builder. Run `python3 build.py` after editing it or `templates/`, then commit `public/`.
- `templates/`: page templates. The HTML files in `public/` are generated, don't edit them by hand.
- `serve.py`: local preview, `python3 serve.py`, then open http://localhost:4321.

The marketing agency site that was live before is kept on the branch `old-marketing-site`.
