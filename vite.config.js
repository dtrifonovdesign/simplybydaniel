import { defineConfig } from 'vite';
import path from 'node:path';
import fs from 'node:fs';

// Dev only: the static pages in public/ (audit, faq, privacy) answer at /name/ like they do on the live site,
// instead of falling back to the home page.
const publicFolders = {
  name: 'public-folder-index',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const url = (req.url || '').split('?')[0];
      if (/^\/[\w-]+(\/[\w-]+)*\/?$/.test(url)) {
        const dir = url.replace(/\/$/, '');
        if (fs.existsSync(path.join(server.config.root, 'public' + dir + '/index.html'))) req.url = dir + '/index.html';
      }
      next();
    });
  },
};


// Dev only: the review tools (numbers on every element, Mobile/Tablet/Laptop pill) are added to every page the dev server
// sends. They are read from the review-tools skill, never copied into the project, so they cannot reach a build.
const reviewTools = {
  name: 'review-tools',
  apply: 'serve',
  configureServer(server) {
    const dir = path.join(process.env.USERPROFILE || process.env.HOME || '', '.claude/skills/review-tools/assets');
    const tags = '<script src="/__review/review-numbers.js"></script><script src="/__review/viewport-switch.js"></script>';
    server.middlewares.use((req, res, next) => {
      const url = (req.url || '').split('?')[0];
      const m = url.match(/^\/__review\/([\w-]+\.js)$/);
      if (m) {
        res.setHeader('Content-Type', 'text/javascript');
        return res.end(fs.readFileSync(path.join(dir, m[1])));
      }
      const end = res.end;
      res.end = function (chunk, ...rest) {
        const type = String(res.getHeader('Content-Type') || '');
        if (chunk && type.includes('text/html') && /<\/body>/i.test(String(chunk))) {
          chunk = String(chunk).replace(/<\/body>/i, tags + '</body>');
          res.removeHeader('Content-Length');
        }
        return end.call(this, chunk, ...rest);
      };
      next();
    });
  },
};

// Built pages: the home page, the portfolio and each case study (case-studies/<name>/index.html).
export default defineConfig({
  base: './',
  plugins: [publicFolders, reviewTools],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve('index.html'),
        briks: path.resolve('case-studies/briks/index.html'),
        portfolio: path.resolve('portfolio/index.html'),
      },
    },
  },
});
