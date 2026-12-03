import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { guides, findGuide } from "@/lib/guides";
import {shoppingCategories,categoryPath} from "@/lib/shopping-categories";
import { GuideCard } from "@/components/guide-card";
import { Icon } from "@/components/icon";
import {BreadcrumbJsonLd,ArticleJsonLd} from "@/components/seo-jsonld";
import {affiliateProducts} from "@/lib/affiliate-products";
import {AffiliateProductCard} from "@/components/affiliate-product-card";
export function generateStaticParams() { return guides.map(g => ({ slug: g.slug })); }
export function generateMetadata({ params }: { params: Promise<{slug: string}> }): Promise<Metadata> {
  return params.then(({slug}) => {
    const guide = findGuide(slug);
    if (!guide) return { title: "Ratgeber nicht gefunden" };
    return { title: guide.title, description: guide.excerpt,
      alternates: { canonical: `https://findmydup.de/ratgeber/${slug}/` },
      openGraph:{type:"article",title:guide.title,description:guide.excerpt,url:`https://findmydup.de/ratgeber/${slug}/`,images:[{url:"https://findmydup.de/share-image/",width:1200,height:630,alt:"FindMyDup – Produkte suchen und Preise vergleichen"}]},
      twitter:{card:"summary_large_image",title:guide.title,description:guide.excerpt,images:["https://findmydup.de/share-image/"]} };
  });
}
export default async function GuidePage({ params }: { params: Promise<{slug: string}> }) {
  const {slug} = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();
  const categories=shoppingCategories.filter(c=>c.guideSlugs.includes(guide.slug));
  const relatedSlugs=new Set(categories.flatMap(c=>c.guideSlugs));
  const related = guides.filter(g => g.category === guide.category && g.slug !== guide.slug).sort((a,b)=>Number(relatedSlugs.has(b.slug))-Number(relatedSlugs.has(a.slug))).slice(0,2);
  const products=guide.slug==="sonnenschutz-kaufen"
    ?affiliateProducts.filter(p=>p.category==="Sonnenschutz").slice(0,3)
    :guide.slug==="gesichtsserum-vergleichen"
    ?affiliateProducts.filter(p=>p.category==="Gesichtspflege").slice(0,3)
    :[];
  const guideUrl=`https://findmydup.de/ratgeber/${guide.slug}/`;
  return (
    <main id="main" className="shell article-layout">
      <BreadcrumbJsonLd items={[{name:"Startseite",url:"https://findmydup.de/"},{name:"Ratgeber",url:"https://findmydup.de/ratgeber/"},{name:guide.title,url:`https://findmydup.de/ratgeber/${guide.slug}/`}]}/>
      <ArticleJsonLd headline={guide.title} description={guide.excerpt} category={guide.category} keywords={guide.keywords} url={guideUrl} datePublished={guide.datePublished} dateModified={guide.dateModified}/>
      <nav className="breadcrumb" aria-label="Brotkrumennavigation">
        <Link href="/">Startseite</Link><span>/</span><Link href="/ratgeber/">Ratgeber</Link><span>/</span><span aria-current="page">{guide.title}</span>
      </nav>
      <article className="guide-article">
        <span className="eyebrow">{guide.category.toUpperCase()} · {guide.readMinutes} MINUTEN LESEZEIT</span>
        <h1>{guide.title}</h1>
        {guide.datePublished && <p>Veröffentlicht: <time dateTime={guide.datePublished}>{new Intl.DateTimeFormat("de-DE", {dateStyle:"long",timeZone:"UTC"}).format(new Date(guide.datePublished))}</time></p>}
        {guide.dateModified && <p>Aktualisiert: <time dateTime={guide.dateModified}>{new Intl.DateTimeFormat("de-DE", {dateStyle:"long",timeZone:"UTC"}).format(new Date(guide.dateModified))}</time></p>}
        <p className="article-lead">{guide.excerpt}</p>
        {guide.comparison && <div className="guide-table-wrap"><table className="guide-table"><caption>{guide.comparison.caption}</caption><thead><tr>{guide.comparison.headers.map((header,i)=><th scope="col" key={i}>{header}</th>)}</tr></thead><tbody>{guide.comparison.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table><p>Die Übersicht fasst die Kaufkriterien dieses Ratgebers zusammen. Maßgeblich sind die Angaben zum konkreten Modell oder Tarif.</p></div>}
        <div className="article-index"><strong>In diesem Ratgeber</strong>
          <ol>{guide.sections.map((section,i) => <li key={i}><a href={`#abschnitt-${i+1}`}>{section.heading}</a></li>)}</ol>
        </div>
        {guide.sections.map((section,i) => (
          <section id={`abschnitt-${i+1}`} key={i} className="article-section">
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph,j) => {
              const link = section.inlineLink;
              const start = link?.paragraphIndex === j ? paragraph.indexOf(link.text) : -1;
              if (!link || start < 0) return <p key={j}>{paragraph}</p>;
              return <p key={j}>{paragraph.slice(0,start)}<Link className="text-link" href={link.href}>{link.text}</Link>{paragraph.slice(start+link.text.length)}</p>;
            })}
            {section.tips && <div className="article-tips"><h3>Deine Checkliste</h3><ul>{section.tips.map(tip => <li key={tip}>{tip}</li>)}</ul></div>}
          </section>
        ))}
        {guide.sources?.length?<section className="article-section"><h2>Quellen und weiterführende Informationen</h2><p>Herstellerinformationen dienen zur Einordnung; sie sind keine unabhängigen Produkttests.</p><ul>{guide.sources.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul></section>:null}
        <aside className="article-disclosure">
          <strong>Transparenter Vergleich statt Preisversprechen</strong>
          <p>Dieser Ratgeber enthält allgemeine Einkaufshinweise und keinen eigenen Produkttest. Verlinkte Händlerprodukte sind Affiliate-Werbelinks. Preise, Verfügbarkeit und Produkteigenschaften sind beim jeweiligen Händler zu prüfen.</p>
        </aside>
      </article>
      {(categories.length>0||guide.links?.length)?<section className="article-section"><h2>Passende Produkte und weitere Kaufhilfen</h2><ul>{categories.map(c=><li key={c.slug}><Link href={categoryPath(c.slug)}>{c.name}: Kaufkriterien und Händlerkataloge</Link></li>)}{guide.links?.map(l=><li key={l.href}><Link href={l.href}>{l.name}</Link></li>)}</ul></section>:null}
      {products.length>0&&<section className="search-products" aria-label="Passende Produkte aus dem Beauty-Katalog">
        <div className="section-heading">
          <div><span className="eyebrow">ERGÄNZEND ZUM RATGEBER</span>
            <h2>Passende Beauty-Produkte entdecken</h2>
            <p>Händlerangebote aus einem älteren Awin-Feed. Keine unabhängige Produktempfehlung; aktuelle Preise und Angaben bitte im Shop prüfen.</p>
          </div>
          <Link className="text-link" href="/produkte/">Zum gesamten Beauty-Katalog <Icon name="arrow"/></Link>
        </div>
        <div className="affiliate-grid">{products.map(p=><AffiliateProductCard key={p.id} product={p}/>)}</div>
      </section>}
      <div className="article-next">
        <div className="section-heading"><div><span className="eyebrow">WEITERLESEN</span><h2>Weitere Ratgeber</h2></div>
          <Link className="text-link" href="/ratgeber/">Alle Themen <Icon name="arrow" /></Link></div>
        <div className="guides-grid">{related.map(g => <GuideCard key={g.slug} guide={g} />)}</div>
      </div>
    </main>
  );
}
