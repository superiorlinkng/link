// Build a non-submitting static preview. No production files are modified.
const fs=require('node:fs'), path=require('node:path'), cp=require('node:child_process');
const root=process.cwd(), out=path.join(root,'sln-preview-dist');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const files=cp.execFileSync('git',['ls-files','-z']).toString().split('\0').filter(Boolean);
for(const file of files){
 if(!(/\.html$/i.test(file)||file.startsWith('assets/')||file==='robots.txt'))continue;
 if(file.startsWith('.')||file.includes('..')||/\.(?:js|mjs|cjs)$/i.test(file))continue;
 const dest=path.join(out,file);fs.mkdirSync(path.dirname(dest),{recursive:true});
 if(!file.endsWith('.html')){fs.copyFileSync(file,dest);continue;}
 let html=fs.readFileSync(file,'utf8');
 html=html.replace(/<form\b[^>]*>[\s\S]*?<\/form\s*>/gi,form=>{
  const anchors=[...form.matchAll(/\sid\s*=\s*("[^"]*"|'[^']*')/gi)]
   .map(([,id])=>`<span id=${id}></span>`).join('');
  return `<section class="card" role="note">${anchors}<h2>Preview only</h2><p>Customer inquiry submissions are disabled.</p></section>`;
 });
 html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,'');
 html=html.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*')/gi,'');
 html=html.replace(/<\/head>/i,'<meta name="robots" content="noindex,nofollow"><style>.preview-banner{padding:10px;background:#102538;color:white;text-align:center;font-weight:bold}@media(max-width:1280px){.links{display:flex!important;position:static!important;flex-wrap:wrap;min-width:0!important}.navin{flex-wrap:wrap}.toggle{display:none!important}}</style></head>');
 html=html.replace(/(<body\b[^>]*>)/i,'$1<div class="preview-banner">STAGING PREVIEW — customer submissions disabled</div>');
 fs.writeFileSync(dest,html);
}
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(out,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n  Content-Security-Policy: default-src \'self\'; script-src \'none\'; connect-src \'none\'; form-action \'none\'; style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com; font-src \'self\' https://fonts.gstatic.com; img-src \'self\' data:; object-src \'none\'; base-uri \'none\'\n');
console.log('Preview prepared at '+out);
