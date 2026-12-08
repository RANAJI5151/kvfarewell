import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        site: 'public/site.js',
        scan: 'public/scan.js',
        styles: 'public/styles.css'
      },
      output: { entryFileNames: '[name].js', assetFileNames: 'styles[extname]' }
    }
  }
});
