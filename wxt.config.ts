import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  srcDir: 'src',
  manifest: {
    name: 'Vocab Lens',
    host_permissions: ['https://api.dictionaryapi.dev/*'],
  },
});
