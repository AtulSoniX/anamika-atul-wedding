import {defineConfig,loadEnv} from 'vite'

export default defineConfig(({mode})=>{
  const settings = {...loadEnv(mode,process.cwd(),''),...process.env}
  const path = settings.VITE_PAGES_BASE?.replace(/^\/+|\/+$/g,'')
  const base = path ? '/' + path + '/' : '/'
  const site = settings.PAGES_SITE_URL
  return {
    base,
    plugins: [{
      name: 'wedding-preview-url',
      transformIndexHtml() {
        const page = site ? new URL(site.replace(/\/+$/,'') + '/') : null
        const content = page ? new URL('art/wedding-preview.jpg',page).href : base + 'art/wedding-preview.jpg'
        const tags = [{tag:'meta',attrs:{property:'og:image',content},injectTo:'head-prepend'}]
        if (page) tags.push({tag:'meta',attrs:{property:'og:url',content:page.href},injectTo:'head'})
        return tags
      },
    }],
    server: {
      fs: {deny:['**/.env*','**/.local/**','**/*.pem','**/*.key','**/.git/**']},
    },
  }
})
