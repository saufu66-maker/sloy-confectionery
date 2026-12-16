import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Статический экспорт в out/ — сайт собирается в набор статических файлов
  // и публикуется на GitHub Pages (workflow .github/workflows/deploy.yml).
  output: "export",
  // Проектный сайт на GitHub Pages живёт в подпапке /<repo>/. Её путь
  // передаёт actions/configure-pages через переменную PAGES_BASE_PATH.
  basePath: process.env.PAGES_BASE_PATH || undefined,
  // Каждая страница становится папкой с index.html — так надёжнее для статического хостинга.
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
