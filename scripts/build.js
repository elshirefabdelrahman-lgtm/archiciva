import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { site } from "../src/config/site.js";
import { categories, categoryGroups, products } from "../src/data/catalog.js";
import { build as bundle } from "esbuild";
import { categories as legacyCategories, categoryGroups as legacyGroups } from '../src/data/categories.js';
import { products as legacyProducts } from '../src/data/products.js';
import { homePage, categoryPage, groupPage, productPage, listingPage, staticPage, cartPage, finderPage, customDesignPage } from "../src/templates/render.js";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const dist=path.join(root,"dist");
const ensure=p=>fs.mkdirSync(p,{recursive:true});
const publishedCategoryPaths=new Set([...categories,...categoryGroups].map(c=>c.slug));
const hiddenCategoryPaths=[...legacyCategories,...legacyGroups].map(c=>c.slug).filter(slug=>!publishedCategoryPaths.has(slug));
const whatsappGreeting=encodeURIComponent("مرحبًا، أود الاستفسار عن منتجات ArchiCiva");
const instagramIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>';
const linkedinIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="4" height="12"/><circle cx="5" cy="5" r="2"/><path d="M11 21V9h4v2c1-1.5 2.5-2.4 4.2-2.1 1.8.3 2.8 1.8 2.8 4.4V21h-4v-6.6c0-1.4-.5-2.4-1.7-2.4-1.4 0-1.9 1.1-1.9 2.7V21Z"/></svg>';
const xIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h4.7l4.1 5.8L17.8 3H21l-6.8 8.2L21 21h-4.7l-4.6-6.4L6.3 21H3l7.2-8.8Z"/></svg>';
const extraSocialLinks=`<a class="social-link" href="https://www.instagram.com/archiciva_26?exln=MThuNHRrc25qMW80MQ==" target="_blank" rel="noopener" aria-label="حساب ArchiCiva على إنستغرام">${instagramIcon}</a><a class="social-link" href="https://sa.linkedin.com/in/archiciv-sa" target="_blank" rel="noopener" aria-label="حساب ArchiCiva على لينكدإن">${linkedinIcon}</a><a class="social-link" href="https://x.com/ArchiCivG" target="_blank" rel="noopener" aria-label="حساب ArchiCiva على منصة X">${xIcon}</a>`;
const customOrderCta='<section class="custom-order-cta"><a href="/custom-design/">التفصيل حسب الطلب</a></section>';
const homeLocationVideo='<section class="home-location-video" aria-labelledby="home-location-title"><div class="home-location-video__intro"><h2 id="home-location-title">موقعنا</h2></div><div class="home-location-video__pair"><article class="home-location-video__panel home-location-video__map-panel"><div class="store-location__map"><iframe title="خريطة موقع ArchiCiva" src="https://maps.google.com/maps?q=24.1821842,47.3678055&amp;z=16&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" tabindex="-1" aria-hidden="true"></iframe><a href="https://www.google.com/maps/search/?api=1&amp;query=24.1821842,47.3678055" target="_blank" rel="noopener" aria-label="فتح موقع ArchiCiva على خرائط Google"><span>افتح الموقع على خرائط Google</span></a></div></article><article class="home-location-video__panel home-location-video__video-panel"><div class="home-location-video__video"><video controls autoplay muted playsinline loop preload="metadata" aria-label="فيديو موقع ArchiCiva"><source src="/assets/video/location-map.mp4" type="video/mp4">المتصفح لا يدعم تشغيل الفيديو.</video></div></article></div></section>';
const policyIcons={
  1:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 7h-7a5 5 0 0 0-5 5v1"/><path d="m17 4 3 3-3 3M4 17h7a5 5 0 0 0 5-5v-1"/><path d="m7 20-3-3 3-3"/></svg>',
  2:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>',
  3:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m4 7 8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10"/><path d="m8 5 8 4"/></svg>',
  4:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3 3.8 18a2 2 0 0 0 1.8 3h12.8a2 2 0 0 0 1.8-3z"/><path d="M12 9v5M12 18h.01"/></svg>',
  5:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  6:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
  7:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 15a3 3 0 0 1-3 3H9l-5 3v-6a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3z"/><path d="M8 9h8M8 13h5"/></svg>'
};
const privacyIcon=paths=>`<span class="privacy-icon"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths}</svg></span>`;
const benefitIcons={
  expertise:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.1 4.25 4.7.68-3.4 3.31.8 4.68-4.2-2.21-4.2 2.21.8-4.68-3.4-3.31 4.7-.68Z"/><path d="M8.5 19.5 12 21l3.5-1.5"/></svg>',
  services:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6zM7 13v4a2 2 0 0 0 2 2h5M10 10h4"/></svg>',
  design:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10zM13.5 8l3 3M4 20l3.5-3.5"/><path d="M14 20h6"/></svg>',
  quality:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.8 2.9 8.3 7 10 4.1-1.7 7-5.2 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>'
};
const finalizeHtml=(html,route)=>{
  const depth=route==="/"?0:route.split("/").filter(Boolean).length;
  const baseHref=depth?"../".repeat(depth):"./";
  const fileNavigation=`<script>if(location.protocol==="file:"){document.addEventListener("click",function(event){const link=event.target.closest("a[href]");if(!link)return;const raw=link.getAttribute("href");if(!raw||raw.startsWith("http")||raw.startsWith("mailto:")||raw.startsWith("tel:")||raw.startsWith("#"))return;event.preventDefault();const clean=raw.replace(/^\\//,"").split("#")[0].split("?")[0];const target=clean===""?"index.html":clean.endsWith("/")?clean+"index.html":clean;location.href=new URL(target,document.baseURI).href;});}</script>`;
  for(const slug of hiddenCategoryPaths){const escaped=slug.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');html=html.replace(new RegExp(`<a\\b[^>]*href="/${escaped}/"[^>]*>[\\s\\S]*?</a>`,'g'),'');}
  let output = html
  .replace("<head>",`<head><base href="${baseHref}">${fileNavigation}`)
  .replace('<a href="/about/">من نحن</a></nav>', '<a href="/about/">من نحن</a><a href="/wholesale/">بيع جملة للتجار وأصحاب المشاريع</a></nav>')
  .replace('<a href="/privacy/">الخصوصية</a></div>', '<a href="/privacy/">الخصوصية</a><a href="/wholesale/">بيع جملة للتجار وأصحاب المشاريع</a></div>')
  .replace(/<p class="demo-note">[^<]*<\/p>/g,"")
  .replace(/الأسعار المعروضة تجريبية وتحتاج إلى اعتماد قبل الطلب النهائي\./g,"السعر ظاهر في بطاقة المنتج وصفحته، ويمكن إرسال المنتجات المختارة عبر واتساب.")
  .replace(/<span>الأسعار الحالية تجريبية وتحتاج إلى اعتماد\.<\/span>/g,`<a class="whatsapp-link" href="https://wa.me/${site.whatsapp}?text=${whatsappGreeting}" target="_blank" rel="noopener">تواصل عبر واتساب</a>`)
  .replace(/>\+966 58 287 3279<\/a>/g,' class="whatsapp-link">ابدأ المحادثة على واتساب</a>')
  .replace(new RegExp(`href="https://wa.me/${site.whatsapp}"`,'g'),`href="https://wa.me/${site.whatsapp}?text=${whatsappGreeting}"`)
  .replace(/<button class="assistant-fab"([^>]*)><span>✦<\/span> مساعدة<\/button>/g,'<button class="assistant-fab"$1><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 2H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h4l4 3 4-3h4a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Zm-3 10H7v-2h10v2Zm0-4H7V6h10v2Zm-4 8H7v-2h6v2Z"/></svg><span class="assistant-fab__label">مساعدة</span></button>')
  .replace(/ ر\.س/g," ريال")
  .replace(/<span class="policy-number">0([1-7])<\/span>/g,(_,number)=>`<span class="policy-icon">${policyIcons[number]}</span>`)
  .replace('<a class="social-link" href="https://www.tiktok.com/',`${extraSocialLinks}<a class="social-link" href="https://www.tiktok.com/`)
  .replace('</main>',route==='/custom-design/'?'</main>':`</main>${customOrderCta}${route==='/'?homeLocationVideo:''}`)
  .replace(/<div class="container hero__content">[\s\S]*?<\/div><\/section><section class="category-strip/, '<div class="container hero__content"><img class="hero__logo" src="/assets/images/brand/archiciva-mark-transparent.webp" width="210" height="154" alt="شعار شركة تشييد العمارة العربية"><div class="hero__copy"><h1>تشييد العمارة العربية</h1><strong class="hero__tagline">نصنع الجمال في كل مساحة</strong></div><div class="hero__services" aria-label="خدمات ومنتجات الشركة"><span>مراكن</span><span>شلالات</span><span>نوافير</span><span>لاند سكيب</span><span>تنسيق حدائق</span></div></div><div class="home-hero-bridge"><a class="button hero__primary" href="products/">اكتشف منتجاتنا</a><a class="button button--glass" href="product-finder/">ساعدني أختار</a></div></section><section class="category-strip')
  .replace(/<div class="section-heading"><div><span class="eyebrow">تجربة واضحة<\/span><h2>اختيار أسهل من أول نظرة<\/h2><\/div><\/div>/,'')
  .replace(/<div class="benefits">[\s\S]*?<\/div><\/div><\/section><section class="whatsapp-cta">/,`<div class="benefits"><article><span class="benefit-icon">${benefitIcons.expertise}</span><h3>خبرة واحترافية</h3><p>تنفيذ منظم يراعي تفاصيل العمل وجودة النتيجة.</p></article><article><span class="benefit-icon">${benefitIcons.services}</span><h3>خدمات متكاملة</h3><p>من التصميم والتجهيز إلى تنسيق عناصر المساحة.</p></article><article><span class="benefit-icon">${benefitIcons.design}</span><h3>تصاميم عصرية</h3><p>حلول متنوعة تناسب طبيعة المساحة واحتياج العميل.</p></article><article><span class="benefit-icon">${benefitIcons.quality}</span><h3>جودة في التنفيذ</h3><p>اهتمام بالخامات والتفاصيل في كل مرحلة.</p></article></div></div></section><section class="whatsapp-cta">`)
  .replace(/<span class="eyebrow">01<\/span><h2>نبذة عن الشركة<\/h2>/g,`<span class="about-card-icon">${benefitIcons.quality}</span><h2>نبذة عن الشركة</h2>`)
  .replace(/<span class="eyebrow">02<\/span><h2>من نحن<\/h2>/g,`<span class="about-card-icon">${benefitIcons.expertise}</span><h2>من نحن</h2>`)
  .replace('<a href="/landscaping/">لاند سكيب وتنسيق حدائق</a><a href="/products/">كل المنتجات</a></div><div><h2>معلومات</h2>', '<a href="/products/">كل المنتجات</a></div><div><h2>معلومات</h2><a href="/landscaping/">لاند سكيب وتنسيق حدائق</a>')
  .replace(/favicon-32\.png/g,"favicon-32.png?v=20261002-7")
  .replace(/apple-touch-icon\.png/g,"apple-touch-icon.png?v=20261002-7")
  .replace(/archiciva-logo\.webp/g,"archiciva-mark-transparent.webp")
  .replace(/href="\/"/g,'href="index.html"')
  .replace(/(href|src)="\/(?!\/)/g,'$1="')
  .replace(/([", ])\/assets\//g,"$1assets/");
  if(route==="/"){
    const featuredStart=output.indexOf('<section class="section container trending-section">');
    if(featuredStart>=0){
      const featuredEnd=output.indexOf('</section>',featuredStart)+10;
      if(featuredEnd>=10){
        const featured=output.slice(featuredStart,featuredEnd);
        output=output.slice(0,featuredStart)+output.slice(featuredEnd);
        const heroStart=output.indexOf('<section class="hero">');
        const heroEnd=output.indexOf('</section>',heroStart)+10;
        if(heroStart>=0&&heroEnd>=10) output=output.slice(0,heroEnd)+featured+output.slice(heroEnd);
      }
    }
  }
  return output;
};
const write=(route,html)=>{const target=path.join(dist,route.replace(/^\//,""));ensure(target);fs.writeFileSync(path.join(target,"index.html"),finalizeHtml(html,route));};
const copy=(source,target)=>{ensure(path.dirname(target));fs.copyFileSync(source,target);};

fs.rmSync(dist,{recursive:true,force:true});ensure(dist);
fs.writeFileSync(path.join(dist,'catalog-hash.txt'),crypto.createHash('sha256').update(JSON.stringify({products,categories,categoryGroups})).digest('hex')+'\n');
copy(path.join(root,"source-assets/video/archiciva-ad.mp4"),path.join(dist,"assets/video/archiciva-ad.mp4"));
copy(path.join(root,"source-assets/video/location-map.mp4"),path.join(dist,"assets/video/location-map.mp4"));
copy(path.join(root,"source-assets/video/site-cover.mp4"),path.join(dist,"assets/video/site-cover.mp4"));
copy(path.join(root,"src/styles/main.css"),path.join(dist,"assets/styles/main.css"));
copy(path.join(root,"src/styles/overrides.css"),path.join(dist,"assets/styles/overrides.css"));
await bundle({entryPoints:[path.join(root,"src/scripts/app.js"),path.join(root,"src/scripts/admin.js")],bundle:true,format:"esm",outdir:path.join(dist,"assets/scripts"),target:"es2022",supported:{"template-literal":false},minify:true});
copy(path.join(root,"src/styles/admin.css"),path.join(dist,"assets/styles/admin.css"));
copy(path.join(root,"src/assets/saudi-riyal-symbol.svg"),path.join(dist,"assets/icons/saudi-riyal-symbol.svg"));
copy(path.join(root,"node_modules/@fontsource-variable/alexandria/files/alexandria-arabic-wght-normal.woff2"),path.join(dist,"assets/fonts/alexandria-arabic.woff2"));
copy(path.join(root,"node_modules/@fontsource-variable/alexandria/files/alexandria-latin-wght-normal.woff2"),path.join(dist,"assets/fonts/alexandria-latin.woff2"));

const jobs=[];
for(const name of ["pots","basins","fountains","waterfalls","ad-poster"]){
  const source=path.join(root,"source-assets","home-categories",`${name}.png`);
  const target=path.join(dist,"assets/images/home-categories",`${name}.webp`);
  ensure(path.dirname(target));
  jobs.push(sharp(source).resize({width:name==="ad-poster"?1280:900,withoutEnlargement:true}).webp({quality:83,effort:5}).toFile(target));
}
// Keep historical image URLs used by existing WhatsApp requests, including hidden products.
const localImageProducts=[...new Map([...legacyProducts,...products].filter(p=>p.image&&fs.existsSync(path.join(root,p.image))).map(p=>[p.imageName,p])).values()];
for(const p of localImageProducts){
  if(!p.image || !fs.existsSync(path.join(root,p.image))) continue;
  const source=path.join(root,p.image);
  for(const width of [480,800]){
    const height=width===480?524:874;
    const target=path.join(dist,"assets/images/products",`${p.imageName}-${width}.webp`);
    ensure(path.dirname(target));
    jobs.push(sharp(source).resize({width,height,fit:"contain",background:"#ffffff"}).webp({quality:82,effort:5}).toFile(target));
  }
}
for(const width of [960,1600]){const target=path.join(dist,"assets/images/hero",`archiciva-hero-villa-${width}.webp`);ensure(path.dirname(target));jobs.push(sharp(path.join(root,"source-assets","brand","cover.png")).resize({width,withoutEnlargement:true}).webp({quality:86,effort:5}).toFile(target));}
for(const width of [960,1600]){const target=path.join(dist,"assets/images/hero",`about-office-${width}.webp`);ensure(path.dirname(target));jobs.push(sharp(path.join(root,"source-assets","brand","about-office-reception.jpg")).resize({width,withoutEnlargement:true}).webp({quality:84,effort:5}).toFile(target));}
for(const width of [960,1600]){const target=path.join(dist,"assets/images/about",`about-contact-banner-${width}.webp`);ensure(path.dirname(target));jobs.push(sharp(path.join(root,"source-assets","brand","about-contact-banner.png")).resize({width,withoutEnlargement:true}).webp({quality:87,effort:5}).toFile(target));}
ensure(path.join(dist,"assets/images/about"));
jobs.push(sharp(path.join(root,"source-assets","brand","about-fitout-reception.png")).resize({width:900,withoutEnlargement:true}).webp({quality:86,effort:5}).toFile(path.join(dist,"assets/images/about/about-fitout-reception-900.webp")));
for(const width of [960,1600])jobs.push(sharp(path.join(root,"source-assets","brand","about-project-courtyard.png")).resize({width,withoutEnlargement:true}).webp({quality:86,effort:5}).toFile(path.join(dist,"assets/images/about",`about-project-courtyard-${width}.webp`)));
for(const name of ["landscaping","fiberglass","fitout-retail","fitout-projects","woodwork","recycling","rugs"]){
  for(const width of [760,1600]){
    jobs.push(sharp(path.join(root,"source-assets","about-showcase",`${name}.png`)).resize({width,withoutEnlargement:true}).webp({quality:87,effort:5}).toFile(path.join(dist,"assets/images/about",`${name}-${width}.webp`)));
  }
}
ensure(path.join(dist,"assets/images/landscaping"));
for(const name of ["landscape-hero","landscape-services","landscape-overview","home-gardens","villa-entrances","greenery","fiberglass","pergolas","paths","lighting","maintenance"]){
  for(const width of [760,1600]){
    jobs.push(sharp(path.join(root,"source-assets","landscaping-page",`${name}.png`)).resize({width,withoutEnlargement:true}).webp({quality:88,effort:5}).toFile(path.join(dist,"assets/images/landscaping",`${name}-${width}.webp`)));
  }
}
ensure(path.join(dist,"assets/images/custom-design"));
for(const width of [760,1600])jobs.push(sharp(path.join(root,"source-assets","custom-design","custom-planters.png")).resize({width,withoutEnlargement:true}).webp({quality:89,effort:5}).toFile(path.join(dist,"assets/images/custom-design",`custom-planters-${width}.webp`)));
ensure(path.join(dist,"assets/images/brand"));
const transparentLogo=path.join(root,"source-assets","brand","logo-transparent.png");
const brandMark=()=>sharp(transparentLogo).extract({left:175,top:70,width:900,height:650});
jobs.push(brandMark().resize({width:300,height:220,fit:"contain"}).webp({quality:92,alphaQuality:100}).toFile(path.join(dist,"assets/images/brand/archiciva-mark-transparent.webp")));
jobs.push(brandMark().resize({width:180,height:180,fit:"contain"}).png().toFile(path.join(dist,"assets/images/brand/apple-touch-icon.png")));
jobs.push(brandMark().resize({width:32,height:32,fit:"contain"}).png().toFile(path.join(dist,"assets/images/brand/favicon-32.png")));
jobs.push(sharp(path.join(root,"source-assets","brand","footer-commercial-register.png")).resize({width:160,height:160,fit:"cover"}).webp({quality:92,effort:5}).toFile(path.join(dist,"assets/images/brand/footer-commercial-register.webp")));
jobs.push(sharp(path.join(root,"source-assets","brand","footer-vat-logo.png")).resize({width:160,height:160,fit:"contain",background:"#08604f"}).webp({quality:92,effort:5}).toFile(path.join(dist,"assets/images/brand/footer-vat-logo.webp")));
jobs.push(sharp(path.join(root,"source-assets","brand","footer-saudi-palm.png")).resize({width:160,height:160,fit:"cover"}).webp({quality:92,effort:5}).toFile(path.join(dist,"assets/images/brand/footer-saudi-palm.webp")));
await Promise.all(jobs);

write("/",homePage());
write("/products/",listingPage({title:"كل المنتجات",description:"تصفح جميع المراكن والأحواض والنوافير والشلالات ومنتجات تنسيق الحدائق المتوفرة في الكتالوج الحالي.",path:"/products/",items:products,heading:"كل المنتجات",intro:"تصفح الكتالوج الحالي واستخدم البحث والفلاتر للوصول إلى المنتج الأقرب لمساحتك."}));
const planterDisplayOrder=["spherical","round","oval","fiber-decor","rattan-bamboo"];
write("/planters/pots/",listingPage({title:"المراكن",description:"تصفح المراكن، ثم المنتجات الديكورية من الفايبر، ثم منتجات الروتان والبامبو.",path:"/planters/pots/",categoryIds:planterDisplayOrder,items:products.filter(p=>planterDisplayOrder.includes(p.subcategory)).sort((a,b)=>planterDisplayOrder.indexOf(a.subcategory)-planterDisplayOrder.indexOf(b.subcategory)),heading:"المراكن",intro:"اكتشف المراكن بمختلف الأشكال والأحجام، والمنتجات الديكورية من الفايبر، ثم الروتان والبامبو."}));
write("/planters/basins/",listingPage({title:"الأحواض الزراعية",description:"تصفح الأحواض الزراعية المربعة والمستطيلة.",path:"/planters/basins/",categoryIds:["square","rectangular"],items:products.filter(p=>["square","rectangular"].includes(p.subcategory)),heading:"الأحواض الزراعية",intro:"أحواض زراعة مربعة ومستطيلة لتنسيق المداخل والحدائق والمساحات المختلفة."}));
for(const group of categoryGroups)write(`/${group.slug}/`,groupPage(group));
for(const category of categories)if(!categoryGroups.some(group=>group.slug===category.slug))write(`/${category.slug}/`,categoryPage(category));
for(const p of products)write(`/products/${p.slug}/`,productPage(p));
write("/cart/",cartPage());
write("/admin/",staticPage({title:"صفحة الإدارة",description:"لوحة إدارة متجر ArchiCiva",path:"/admin/",body:'<link rel="stylesheet" href="/assets/styles/admin.css"><div class="admin-shell"><div id="admin-message" role="status" aria-live="polite"></div><div id="admin-root"><h1>صفحة الإدارة</h1><p>جارٍ التحقق من الجلسة…</p></div></div><script type="module" src="/assets/scripts/admin.js"></script>'}).replace('<head>','<head><meta name="robots" content="noindex,nofollow">').replace('<body class="','<body class="admin-page '));
fs.writeFileSync(path.join(dist,"catalog-version.json"),JSON.stringify(Object.fromEntries(products.map(p=>[p.id,p.version]))));
write("/product-finder/",finderPage());
write("/custom-design/",customDesignPage());
write("/about/",staticPage({title:"من نحن",description:"شركة تشييد العمارة العربية للتشطيبات والـFit-Out والأعمال الخشبية والأثاث والمنتجات المصنوعة من الفيبر جلاس.",path:"/about/",body:`<div class="about-story-grid"><article class="about-story-card"><span class="eyebrow">01</span><h2>نبذة عن الشركة</h2><p>شركة <strong>تشييد العمارة العربية</strong> هي شركة رائدة في مجال <strong>التشطيبات والـFit-Out والأعمال الخشبية والأثاث</strong>، بالإضافة إلى تقديم منتجات <strong>ديكورية وزراعية مصنوعة من الفيبر جلاس</strong> للمساحات الداخلية والخارجية.</p><p>نؤمن بأن <strong>التفاصيل تصنع الفرق</strong>، لذلك نحرص على تقديم حلول متكاملة تجمع بين <strong>الجودة العالية، والتصميم العصري، والدقة في التنفيذ</strong>، لتلبية احتياجات عملائنا وتحويل أفكارهم إلى مساحات مميزة تجمع بين الجمال والوظيفية.</p></article><article class="about-story-card"><span class="eyebrow">02</span><h2>من نحن</h2><p>شركة متخصصة في <strong>أعمال التشطيبات والـFit-Out والأعمال الخشبية والأثاث</strong>، مع تقديم مجموعة متنوعة من <strong>المنتجات الديكورية والزراعية المصنوعة من الفيبر جلاس</strong>، والمصممة لتناسب المساحات الداخلية والخارجية.</p><p>نسعى إلى تقديم حلول تجمع بين <strong>التصميم المميز، جودة الخامات، ودقة التنفيذ</strong>، لنمنح كل مساحة طابعًا خاصًا يعكس ذوق واحتياجات عملائنا.</p></article></div>`}))
write("/contact/",staticPage({title:"تواصل معنا",description:"تواصل مع ArchiCiva للاستفسار عن المنتجات وتأكيد تفاصيل الطلب.",path:"/contact/",body:`<h2>واتساب</h2><p>للاستفسار عن المقاسات والخامات والتجهيز والتوصيل، تواصل معنا عبر الرقم المعتمد.</p><p><a class="button" href="https://wa.me/${site.whatsapp}?text=${whatsappGreeting}" target="_blank" rel="noopener">ابدأ المحادثة على واتساب</a></p><p>لم يتم نشر عنوان فعلي أو ساعات عمل لعدم توفر بيانات معتمدة.</p>`}));
write("/faq/",staticPage({title:"الأسئلة الشائعة",description:"إجابات واضحة عن طريقة الطلب والأسعار واختيار المنتجات في ArchiCiva.",path:"/faq/",body:`<div class="faq-list"><details><summary>كيف أطلب؟</summary><p>أضف المنتجات إلى السلة، أدخل بيانات التواصل، ثم راجع وأرسل الرسالة المنظمة عبر واتساب.</p></details><details><summary>هل الأسعار نهائية؟</summary><p>السعر ظاهر في بطاقة المنتج وصفحته، ويمكن إرسال المنتجات المختارة عبر واتساب.</p></details><details><summary>هل يوجد توصيل؟</summary><p>معلومات نطاق وتكلفة التوصيل غير متوفرة حاليًا. تواصل عبر واتساب لمعرفة التفاصيل.</p></details><details><summary>كيف أختار المقاس؟</summary><p>قِس المساحة وقارنها بالأبعاد المذكورة. إذا لم تظهر أبعاد المنتج فتحتاج إلى تأكيد عبر واتساب.</p></details><details><summary>هل يمكن طلب أكثر من قطعة؟</summary><p>نعم، يمكن زيادة الكمية في السلة وإرسال ملخص المنتجات والكميات.</p></details></div>`}));
write("/shipping-returns/",staticPage({title:"سياسة الاستبدال والاسترجاع",description:"ضوابط الاستبدال والاسترجاع لدى شركة تشييد العمارة العربية داخل المملكة ودول الخليج.",path:"/shipping-returns/",body:`<header class="policy-intro"><span class="eyebrow">شركة تشييد العمارة العربية</span><h2>سياسة واضحة لحماية حقوق العميل</h2><p>تهدف هذه السياسة إلى توضيح ضوابط الاستبدال والاسترجاع للمنتجات التي يتم شراؤها من شركة تشييد العمارة، بما يضمن وضوح الإجراءات والحقوق والالتزامات بين الشركة والعميل.</p></header><div class="policy-sections"><article><span class="policy-number">01</span><div><h2>الاستبدال والاسترجاع داخل المملكة العربية السعودية</h2><ul><li>يحق للعميل طلب استرجاع أو استبدال المنتج خلال خمسة أيام عمل من تاريخ استلام الطلب، وفقاً للشروط الواردة في هذه السياسة.</li><li>يشترط لقبول طلب الاسترجاع أو الاستبدال أن يكون المنتج بحالته الأصلية وغير مستخدم.</li><li>يجب أن يكون المنتج محفوظاً في تغليفه الأصلي، مع تقديم صور توضح حالة المنتج قبل إعادته إلى الشركة.</li></ul></div></article><article><span class="policy-number">02</span><div><h2>تكاليف الشحن</h2><ul><li>في حالة الاسترجاع، يتحمل العميل تكلفة إعادة المنتج إلى الشركة، ويتم خصم تكلفة الشحن ذات الصلة من المبلغ المسترد عند انطباق شروط الاسترجاع.</li><li>في حالة الاستبدال، يتحمل العميل تكلفة شحن المنتج إلى الشركة، وكذلك تكلفة شحن المنتج البديل إليه.</li></ul></div></article><article><span class="policy-number">03</span><div><h2>إجراءات الاسترجاع والاستبدال</h2><ul><li>يبدأ تنفيذ طلب الاسترجاع أو الاستبدال بعد وصول المنتج إلى الشركة وإجراء الفحص اللازم للتأكد من مطابقته لشروط السياسة.</li><li>بعد اعتماد الطلب، يتم استرداد المبلغ أو تجهيز المنتج البديل وفقاً للحالة والاتفاق مع العميل.</li><li>تستغرق معالجة طلبات الاسترجاع عادةً من 7 إلى 14 يوم عمل بعد استلام المنتج وفحصه، بحسب إجراءات المعالجة وطريقة الدفع.</li></ul></div></article><article><span class="policy-number">04</span><div><h2>الحالات المستثناة</h2><ul><li>لا يُقبل الاسترجاع أو الاستبدال إذا كان المنتج قد تم استخدامه أو تعرض لتغيير يؤثر على حالته الأصلية.</li><li>يكون الاستبدال بسبب وجود عيب أو تلف مثبت في المنتج، مع مراعاة إجراءات الفحص والتحقق.</li><li>المنتجات المصنّعة أو المنفذة حسب طلب العميل، بما في ذلك المنتجات المفصلة وفق مقاسات أو مواصفات أو رغبات خاصة، لا تكون قابلة للاسترجاع أو الاستبدال ما لم يوجد عيب أو خطأ من الشركة.</li><li>رسوم خدمات التركيب، إن وجدت، غير قابلة للاسترداد.</li></ul></div></article><article><span class="policy-number">05</span><div><h2>طلبات الاستبدال والاسترجاع لدول الخليج</h2><ul><li>المنتجات المشحونة إلى دول الخليج غير قابلة للاسترجاع، ويقتصر الاستبدال على الحالات التي يثبت فيها وجود عيب أو تلف في المنتج.</li><li>يتم تقييم الحالة بعد استلام البلاغ والمستندات أو الصور المطلوبة، ثم تحديد الإجراء المناسب.</li></ul></div></article><article><span class="policy-number">06</span><div><h2>المبالغ المدفوعة عبر خدمات الدفع بالتقسيط</h2><ul><li>في حال إتمام عملية الشراء من خلال خدمة دفع بالتقسيط أو وسيط دفع، قد تُخصم الرسوم التي تم تحصيلها من جهة الدفع، بالإضافة إلى تكاليف الشحن، وفقاً لشروط مزود الخدمة وطبيعة العملية.</li></ul></div></article><article><span class="policy-number">07</span><div><h2>التواصل وتقديم الطلب</h2><ul><li>يجب على العميل التواصل مع شركة تشييد العمارة خلال المدة المحددة في هذه السياسة لتقديم طلب الاسترجاع أو الاستبدال.</li><li>يفضل إرفاق رقم الطلب وصور المنتج وحالته وأي معلومات تساعد على سرعة دراسة الطلب.</li><li>تحتفظ الشركة بحق التحقق من حالة المنتج قبل اعتماد أي طلب استرجاع أو استبدال.</li></ul></div></article></div>`}))
write("/privacy/",staticPage({title:"سياسة الخصوصية والاستخدام",description:"نوضح لك هنا كيفية جمع واستخدام وحماية معلوماتك أثناء استخدام موقع شركة تشييد العمارة.",path:"/privacy/",body:`<div class="privacy-layout">
<section class="privacy-card privacy-card--intro"><header>${privacyIcon('<path d="M12 3 5 6v5c0 4.8 2.9 8.3 7 10 4.1-1.7 7-5.2 7-10V6z"/><path d="m9.5 12 1.7 1.7 3.6-4"/>')}<div><span class="eyebrow">الخصوصية أولًا</span><h2>سياسة الخصوصية</h2></div></header><p>بيان سياسة الخصوصية هذا يوضح كيف تستخدم وتحمي شركة تشييد العمارة أي معلومات يتم جمعها عند استخدام هذا الموقع. وتلتزم شركة تشييد العمارة بضمان حماية خصوصيتك ومعلوماتك. حيث سوف يطلب منك تقديم بعض المعلومات التي يمكن التعرف من خلالها على هويتك عند استخدام هذا الموقع، ولن يتم استخدام هذه المعلومات إلا وفقاً لبيان سياسة الخصوصية.</p><p>علماً أنه قد تتغير سياسة الخصوصية لشركة تشييد العمارة من وقت لآخر عن طريق تحديث هذه الصفحة. فيجب عليك مراجعة هذه الصفحة من وقت لآخر للتأكد من مناسبة هذه التغييرات.</p></section>
<section class="privacy-card privacy-card--current"><header>${privacyIcon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M8 12h8M8 16h5"/>')}<div><h2>استخدام الموقع الحالي</h2></div></header><p>تعمل السلة محليًا داخل متصفحك. لا يرسل الموقع بيانات الطلب إلى خادم؛ تُجهز رسالة واتساب لتراجعها قبل إرسالها.</p><p>لا توجد بوابة دفع أو حسابات عملاء في النسخة الحالية. تستخدم لوحة الإدارة Supabase لتسجيل دخول المسؤولين المصرح لهم وإدارة بيانات المنتجات وصورها، وتحتفظ بجلسة الدخول في متصفح المسؤول حتى تسجيل الخروج.</p></section>
<section class="privacy-card privacy-card--contact"><header>${privacyIcon('<path d="M4 13v-2a8 8 0 0 1 16 0v2"/><path d="M4 13h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2ZM20 13h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2ZM17 19c0 1.1-.9 2-2 2h-3"/>')}<div><h2>للاستفسارات والتواصل</h2><p>فريق خدمة العملاء متاح لاستقبال استفساراتك عبر الهاتف أو واتساب.</p></div></header><div class="privacy-contact-actions"><a href="tel:+966582873279"><span>رقم جوال خدمة العملاء</span><strong dir="ltr">0582873279</strong></a><a class="privacy-whatsapp" href="https://wa.me/966582873279" target="_blank" rel="noopener"><span>واتس آب مباشرة</span><strong>تواصل معنا عبر واتساب</strong></a></div></section>
<div class="privacy-grid">
<section class="privacy-card"><header>${privacyIcon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0M19 5v6M16 8h6"/>')}<div><h2>ما يتم جمعه من معلومات</h2><p>قد نقوم بجمع المعلومات التالية:</p></div></header><ul class="privacy-list"><li>الاسم</li><li>معلومات الاتصال بما في ذلك عنوان البريد الإلكتروني</li><li>معلومات ديموغرافية مثل الرمز البريدي، والبضائع المفضلة واهتماماتك</li><li>معلومات أخرى ذات صلة لاستطلاعات العملاء و/أو العروض</li></ul></section>
<section class="privacy-card"><header>${privacyIcon('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H3v-4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.4 7 7.2 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V3h4v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>')}<div><h2>كيفية استخدام المعلومات المجموعة</h2><p>نحن بحاجة إلى هذه المعلومات لفهم احتياجاتك ولتقديم خدمة أفضل، وعلى وجه الخصوص للأسباب التالية:</p></div></header><ul class="privacy-list"><li>حفظ السجلات الداخلية لنستخدم هذه المعلومات لتحسين منتجاتنا وخدماتنا.</li><li>قد نرسل رسائل البريد الإلكتروني الترويجية دورياً حول المنتجات الجديدة والعروض الخاصة أو غيرها من المعلومات التي نعتقد أنها قد تكون مثيرة لاهتماماتك باستخدام عنوان البريد الإلكتروني.</li><li>قد نستخدم المعلومات الخاصة بك للتواصل معك لأغراض أبحاث التسويق. سيتم التواصل معك عن طريق البريد الإلكتروني، الهاتف، أو البريد.</li><li>قد نستخدم هذه المعلومات لتعديل الموقع وفقاً لاهتماماتك.</li></ul></section>
</div>
<section class="privacy-card privacy-card--security"><header>${privacyIcon('<path d="M12 3 5 6v5c0 4.8 2.9 8.3 7 10 4.1-1.7 7-5.2 7-10V6z"/><path d="M9 12h6M12 9v6"/>')}<div><span class="eyebrow">الأمان والثقة</span><h2>حماية المعلومات</h2></div></header><p>نحن ملتزمون بضمان حماية معلوماتك الخاصة من الوصول أو الكشف عنها من أي جهة غير مصرح لها بذلك، ووضعنا جميع الإجراءات اللازمة ميدانياً وإلكترونياً لحماية وتأمين المعلومات التي يتم جمعها على موقعنا.</p></section>
<section class="privacy-card privacy-card--wide"><header>${privacyIcon('<circle cx="12" cy="12" r="8"/><path d="M12 4a3 3 0 0 0 3 3 3 3 0 0 0 3 3M8.5 11h.01M13 14h.01M9 17h.01"/>')}<div><h2>كيف نستخدم ملفات الكوكيز</h2></div></header><div class="privacy-paragraphs"><p>ملفات الكوكيز هي ملفات صغيرة يطلب منك السماح بوضعها على القرص الصلب لجهاز الكمبيوتر الخاص بك. بمجرد الموافقة، يتم إضافتها مما يساعد على تحليل حركة المرور على الشبكة ويتيح لك معرفة متى قمت بزيارة موقع معين. ملفات الكوكيز تسمح لتطبيقات الويب للرد عليك كفرد، وعليه يتم تخصيص التطبيق حسب احتياجاتك، معتمداً على خبراتك السابقة والبضائع التي نالت على إعجابك أو لم تنل على رضائك.</p><p>نحن نستخدم ملفات الكوكيز لتسجيل حركة المرور وتحديد الصفحات التي تمت زيارتها، مما يساعدنا على تحليل البيانات حول حركة المرور على الويب وتحسين موقعنا حسب احتياجات العملاء. نحن فقط نستخدم هذه المعلومات لأغراض التحليل الإحصائي ومن ثم يتم إزالة البيانات من النظام.</p><p>ملفات الكوكيز تساعدنا على تقديم خدمة أفضل، من خلال تمكيننا من رصد الصفحات التي تجدها مفيدة، والتي لم تكن كذلك. ملفات الكوكيز بأي حال لا تتيح لنا الوصول إلى جهاز الكمبيوتر الخاص بك أو أي معلومات عنك، وغيرها من البيانات التي لم تختر مشاركتها معنا.</p><p>يمكنك اختيار قبول أو رفض ملفات الكوكيز. معظم المتصفحات الإلكترونية تقبل ملفات الكوكيز ولكن بإمكانك تعديل إعدادات المتصفح لرفض ملفات الكوكيز إذا كنت تفضل ذلك مما قد يمنعك من الاستفادة الكاملة من الموقع.</p></div></section>
<div class="privacy-grid privacy-grid--compact">
<section class="privacy-card"><header>${privacyIcon('<circle cx="11" cy="12" r="8"/><path d="M3 12h16M11 4a13 13 0 0 1 0 16M11 4a13 13 0 0 0 0 16M15 5h6v6M21 5l-7 7"/>')}<div><h2>روابط لمواقع أخرى</h2></div></header><p>قد يحتوي موقعنا على روابط لمواقع أخرى. نريد لفت انتباهك بأننا غير مسؤولين عن حماية خصوصية معلوماتك التي قد تقدمها أثناء زيارتك لتلك المواقع، وهذه المواقع لا تخضع لبيان الخصوصية هذا.</p></section>
<section class="privacy-card"><header>${privacyIcon('<circle cx="8" cy="9" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M14 20a4 4 0 0 1 8 0M14 12l4 2-4 2"/>')}<div><h2>مشاركة معلوماتك مع أطراف أخرى</h2></div></header><p>نحن لا نتاجر ببيع أو توزيع أو تأجير معلوماتك الشخصية لأطراف ثالثة ما لم نحصل على موافقتك أو يقضي به القانون للقيام بذلك.</p><p>نحن نستخدم معلوماتك الشخصية لإرسال معلومات عن العروض والمستجدات في شركة تشييد العمارة.</p></section>
<section class="privacy-card"><header>${privacyIcon('<path d="M4 21V7l8-4 8 4v14M8 21v-5h8v5M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01"/>')}<div><h2>عن شركة تشييد العمارة</h2></div></header><p>شركة تشييد العمارة تعتبر واجهة مميزة ومتنوعة لتقديم أحواض الزرع الكبيرة، والمراكن والشلالات والنوافير الجاهزة المصنوعة من الفايبر جلاس عالي الجودة، بخامات ذات جودة عالمية ممتازة.</p></section>
<section class="privacy-card"><header>${privacyIcon('<path d="M4 4h5l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v5a2 2 0 0 1-2 2C9.2 22 2 14.8 2 6a2 2 0 0 1 2-2Z"/><circle cx="17" cy="7" r="4"/><path d="M13 7h8M17 3a6 6 0 0 1 0 8M17 3a6 6 0 0 0 0 8"/>')}<div><h2>طرق التواصل</h2></div></header><div class="privacy-links"><a href="https://www.archiciva.com" target="_blank" rel="noopener"><span>الموقع الإلكتروني</span><strong dir="ltr">www.archiciva.com</strong></a><a href="tel:+966582873279"><span>رقم الجوال</span><strong dir="ltr">0582873279</strong></a></div></section>
</div>
<section class="privacy-thanks">${privacyIcon('<path d="M12 21s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.3-8 11-8 11Z"/>')}<div><h2>شكراً لثقتكم</h2><p>شركة تشييد العمارة العربية للمقاولات</p></div></section>
</div>`}));

write("/wholesale/",staticPage({title:"بيع جملة للتجار وأصحاب المشاريع",description:"تواصل مع ArchiCiva لطلبات الجملة وتجهيز مشاريع المراكن والأحواض والنوافير والشلالات.",path:"/wholesale/",body:`<h2>طلبات الجملة والمشاريع</h2><p>نوفر للتجار وأصحاب المشاريع مجموعة من المراكن والأحواض الزراعية والنوافير والشلالات. أرسل لنا نوع المنتجات والكميات والمقاسات المطلوبة ومدينة التسليم، وسنتواصل معك لمراجعة التفاصيل وعرض السعر.</p><p><a class="button button--wide" href="https://wa.me/${site.whatsapp}?text=${encodeURIComponent("مرحبًا، أود الاستفسار عن بيع الجملة للتجار وأصحاب المشاريع. المنتجات المطلوبة: ")}" target="_blank" rel="noopener">تواصل معنا عبر واتساب</a></p><div class="wholesale-email-actions"><a class="button" href="mailto:b2b@archiciva.store">البريد الإلكتروني لطلبات الجملة</a><a class="button" href="mailto:sales@archiciva.store">البريد الإلكتروني للمبيعات</a></div>`}));

const urls=["/","/products/","/product-finder/","/planters/pots/","/planters/basins/","/custom-design/","/about/","/contact/","/wholesale/","/faq/","/shipping-returns/","/privacy/",...categoryGroups.map(x=>`/${x.slug}/`),...categories.map(x=>`/${x.slug}/`),...products.map(x=>`/products/${x.slug}/`)];
for(const slug of hiddenCategoryPaths)write(`/${slug}/`,staticPage({title:'القسم غير متاح',description:'هذا القسم غير متاح حاليًا.',path:`/${slug}/`,body:'<p>هذا القسم غير متاح حاليًا. يمكنك تصفح المنتجات المتوفرة من صفحة كل المنتجات.</p>'}).replace('<head>','<head><meta name="robots" content="noindex,follow">'));
fs.writeFileSync(path.join(dist,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(urls)].map(url=>`  <url><loc>${site.url}${url}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(dist,"robots.txt"),`User-agent: *\nAllow: /\nDisallow: /cart/\nDisallow: /admin/\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(dist,"404.html"),finalizeHtml(staticPage({title:"الصفحة غير موجودة",description:"لم نتمكن من العثور على الصفحة المطلوبة.",path:"/404/",body:`<p>قد يكون الرابط تغير أو كُتب بطريقة غير صحيحة.</p><p><a class="button" href="/">العودة للرئيسية</a></p>`}),"/"));
console.log(`Built ${products.length} products and ${new Set(urls).size} indexable routes.`);
