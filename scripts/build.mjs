import { build } from 'esbuild'
import { readFileSync as read, writeFileSync, mkdirSync } from 'node:fs'
import tailwind from 'tailwindcss'
import postcss from 'postcss'
const js = await build({entryPoints:['src/main.tsx'],bundle:true,minify:true,write:false,format:'iife',
  target:['es2020'],jsx:'automatic',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})
const font = read('assets/Geist.woff2').toString('base64')
const css = await postcss([tailwind({content:['./src/**/*.tsx'],corePlugins:{preflight:false}})])
  .process(read('src/styles.css','utf8').replace('GEIST_FONT',font),{from:undefined})
const template = read('src/index.html','utf8')
const notices = read('assets/THIRD-PARTY-NOTICES.txt','utf8').replaceAll('--','—')
const html = template.replace('</html>',()=>'<!--\n'+notices+'\n--></html>').replace('/*css*/',()=>css.css).replace('/*app*/',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
mkdirSync('docs',{recursive:true})
writeFileSync('docs/index.html',html)
console.log('Offline build • '+Math.ceil(Buffer.byteLength(html)/1024)+' KiB')

