import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

import { playwright } from '@vitest/browser-playwright';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(dirname, "src"),
      "@app": path.resolve(dirname, "src/app"),
      "@components": path.resolve(dirname, "src/components"),
      "@features": path.resolve(dirname, "src/features"),
      "@admin": path.resolve(dirname, "src/features/admin"),
      "@cart": path.resolve(dirname, "src/features/cart"),
      "@catalog": path.resolve(dirname, "src/features/catalog"),
      "@lib": path.resolve(dirname, "src/lib"),
      "@database": path.resolve(dirname, "src/lib/database"),
      "@demo": path.resolve(dirname, "src/lib/demo"),
      "@store": path.resolve(dirname, "src/lib/store"),
      "@prisma-lib": path.resolve(dirname, "src/lib/prisma"),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.{ts,tsx}"],
          environment: "node",
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
