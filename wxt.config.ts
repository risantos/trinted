import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'Trinted',
    description: 'Power tools for Vinted: ignore items, track prices, filter presets, anti-filters.',
    version: '0.1.3',
    permissions: ['storage', 'tabs', 'activeTab'],
    host_permissions: ['https://*.vinted.pt/*'],
    action: {
      default_popup: 'popup/index.html',
      default_title: 'Trinted',
      default_icon: {
        16: 'icon/16.png',
        32: 'icon/32.png',
        48: 'icon/48.png',
        128: 'icon/128.png'
      }
    },
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png'
    }
    // },
    // webExt: {
    //   binaries: {
    //     chrome: '/Applications/Google Chrome.app'
    //   }
  }
});
