// @ts-check
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { defineConfig, fontProviders } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import starlight from "@astrojs/starlight";
import { satteriKatex } from "satteri-katex";
import starlightGroupPages from "starlight-group-pages";
import starlightLinksValidator from "starlight-links-validator";
import starlightTags from "starlight-tags";
import { citations } from "./src/plugins/citations.mjs";
import { mermaidFences } from "./src/plugins/mermaid.mjs";
import { writeTagsConfig } from "./src/lib/tags.mjs";

// starlight-tags reads its tag definitions (labels for the folded tag IDs) from this file.
writeTagsConfig("./src/content/docs", "./.astro/tags.yml");

// Sätteri, Astro 7's Markdown processor, with maths ($…$ and $$…$$, parsed by Sätteri and rendered by
// satteri-katex, a native port of rehype-katex), Mermaid fences turned into <pre class="mermaid"> for
// src/components/Mermaid.astro to render (src/plugins/mermaid.mjs) and pandoc-style citations
// ([@Norman1997] or @Norman1997, resolved against bibliography.bib and rendered in APA style under the
// page's `## References` heading; src/plugins/citations.mjs, a rehype plugin run through
// src/plugins/rehype-bridge.mjs). Starlight detects the Sätteri processor and adds its own plugins to it.
const processor = satteri({
  features: { math: true },
  mdastPlugins: [satteriKatex(), mermaidFences()],
  hastPlugins: [citations()],
});
// Astro caches each page's rendered Markdown until the page or the config digest changes, and the
// digest skips functions, so the plugin alone would not notice an edit to bibliography.bib. The
// file's hash here makes such an edit re-render every page.
Object.assign(processor.options, {
  bibliographyHash: createHash("sha1").update(readFileSync("./bibliography.bib")).digest("hex"),
});

// https://astro.build/config
export default defineConfig({
  site: "https://tidipa.github.io",
  // Fetch pages on hover so navigation is near-instant (the nearest thing to Quartz's SPA routing).
  prefetch: { prefetchAll: true },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Noto Sans",
      cssVariable: "--sl-font",
      weights: [400, 600, 700],
      styles: ["normal", "italic"],
      subsets: ["latin", "latin-ext"],
    },
    {
      provider: fontProviders.google(),
      name: "Noto Sans Mono",
      cssVariable: "--sl-font-mono",
      weights: [400],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
      fallbacks: ["monospace"],
    },
  ],
  markdown: { processor },
  vite: {
    // Pre-bundle Mermaid for the dev server; src/components/Mermaid.astro loads it on demand.
    optimizeDeps: { include: ["mermaid"] },
    build: {
      chunkSizeWarningLimit: 1500,
      rolldownOptions: {
        onwarn(warning, defaultHandler) {
          if (
            warning.code === "MODULE_LEVEL_DIRECTIVE" &&
            warning.message.includes('"use astro:head-inject"')
          ) {
            return;
          }
          defaultHandler(warning);
        },
      },
    },
  },
  integrations: [
    starlight({
      title: "Tidipa",
      description:
        "A new, open source, independent, rational English translation of selections from the Pāḷi Tipiṭaka",
      components: {
        Head: "./src/components/Head.astro",
        PageTitle: "./src/components/PageTitle.astro",
        LastUpdated: "./src/components/LastUpdated.astro",
        // Quartz v5's graph view and backlinks (src/components/Graph.astro, Backlinks.astro).
        PageSidebar: "./src/components/PageSidebar.astro",
        Footer: "./src/components/Footer.astro",
        // Reader mode (Quartz v5) and a toggle for each sidebar, beside the theme picker.
        ThemeSelect: "./src/components/ThemeSelect.astro",
      },
      head: [
        { tag: "link", attrs: { rel: "alternate", type: "application/rss+xml", title: "Tidipa", href: "/index.xml" } },
      ],
      lastUpdated: true,
      // SEO tags and JSON-LD for each page, from its frontmatter.
      routeMiddleware: "./src/route-data.ts",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/tidipa/tidipa.github.io",
        },
      ],
      sidebar: [
        {
          label: "Introduction",
          items: [
            { label: "Tidipa", link: "/" },
            "motivation",
            "buddha",
            "ethics",
            "pali",
            "translation",
          ],
        },
        {
          label: "Khandhaka",
          items: [
            "khandhaka",
            "khandhaka/1-1", "khandhaka/1-2", "khandhaka/1-3", "khandhaka/1-4", "khandhaka/1-5",
            "khandhaka/1-6", "khandhaka/1-7", "khandhaka/1-8", "khandhaka/1-9", "khandhaka/1-10",
            "khandhaka/1-11", "khandhaka/1-12", "khandhaka/1-13", "khandhaka/1-14", "khandhaka/1-14-1",
            {
              label: "Kosambakakkhandhaka",
              collapsed: true,
              items: [
                "khandhaka/kosambakakkhandhaka",
                "khandhaka/kosambakakkhandhaka/1-kosambakavivadakatha",
                "khandhaka/kosambakakkhandhaka/2-dighavuvatthu",
                "khandhaka/kosambakakkhandhaka/3-balakalonakagamanakatha",
                "khandhaka/kosambakakkhandhaka/4-pacinavamsadayagamanakatha",
                "khandhaka/kosambakakkhandhaka/5-palileyyakagamanakatha",
                "khandhaka/kosambakakkhandhaka/6-attharasavatthukatha",
                "khandhaka/kosambakakkhandhaka/7-osarananujanana",
                "khandhaka/kosambakakkhandhaka/8-samghasamaggikatha",
                "khandhaka/kosambakakkhandhaka/9-upalisamghasamaggipuccha",
              ],
            },
            {
              label: "Saṃghabhedakakkhandhaka",
              collapsed: true,
              items: [
                "khandhaka/samghabhedakakkhandhaka",
                "khandhaka/samghabhedakakkhandhaka/1-chasakyapabbajjakatha",
                "khandhaka/samghabhedakakkhandhaka/2-devadattavatthu",
                "khandhaka/samghabhedakakkhandhaka/3-pancasatthukatha",
                "khandhaka/samghabhedakakkhandhaka/4-pakasaniyakamma",
                "khandhaka/samghabhedakakkhandhaka/5-ajatasattukumaravatthu",
                "khandhaka/samghabhedakakkhandhaka/6-abhimarapesana",
                "khandhaka/samghabhedakakkhandhaka/7-lohituppadakakamma",
                "khandhaka/samghabhedakakkhandhaka/8-nalagiripesana",
                "khandhaka/samghabhedakakkhandhaka/9-pancavatthuyacanakatha",
                "khandhaka/samghabhedakakkhandhaka/10-samghabhedakatha",
                "khandhaka/samghabhedakakkhandhaka/11-upalipanha",
              ],
            },
            {
              label: "Bhikkhunikkhandhaka",
              collapsed: true,
              items: [
                "khandhaka/bhikkhunikkhandhaka",
                "khandhaka/bhikkhunikkhandhaka/1-mahapajapatigotamivatthu",
                "khandhaka/bhikkhunikkhandhaka/2-atthagarudhamma",
                "khandhaka/bhikkhunikkhandhaka/3-bhikkhuniupasampadanujanana",
                "khandhaka/bhikkhunikkhandhaka/4-dutiyabhanavara",
                "khandhaka/bhikkhunikkhandhaka/5-tatiyabhanavara",
              ],
            },
            {
              label: "Pañcasatikakkhandhaka",
              collapsed: true,
              items: [
                "khandhaka/pancasatikakkhandhaka",
                "khandhaka/pancasatikakkhandhaka/1-sangitinidana",
                "khandhaka/pancasatikakkhandhaka/2-khuddanukhuddakasikkhapadakatha",
                "khandhaka/pancasatikakkhandhaka/3-brahmadandakatha",
              ],
            },
            {
              label: "Sattasatikakkhandhaka",
              collapsed: true,
              items: [
                "khandhaka/sattasatikakkhandhaka",
                "khandhaka/sattasatikakkhandhaka/1-pathamabhanavara",
                "khandhaka/sattasatikakkhandhaka/2-dutiyabhanavara",
              ],
            },
          ],
        },
        {
          label: "Dīgha Nikāya",
          items: [
            "dighanikaya",
            {
              label: "Brahmajālasutta",
              collapsed: true,
              items: [
                "dighanikaya/brahmajalasutta",
                "dighanikaya/brahmajalasutta/1-paribbajakakatha", "dighanikaya/brahmajalasutta/2-culasila",
                "dighanikaya/brahmajalasutta/3-majjhimasila", "dighanikaya/brahmajalasutta/4-mahasila",
                "dighanikaya/brahmajalasutta/5-sassatavada", "dighanikaya/brahmajalasutta/6-ekaccasassatavada",
                "dighanikaya/brahmajalasutta/7-antanantavada", "dighanikaya/brahmajalasutta/8-amaravikkhepavada",
                "dighanikaya/brahmajalasutta/9-adhiccasamuppannavada", "dighanikaya/brahmajalasutta/10-sannivada",
                "dighanikaya/brahmajalasutta/11-asannivada", "dighanikaya/brahmajalasutta/12-nevasanninasannivada",
                "dighanikaya/brahmajalasutta/13-ucchedavada", "dighanikaya/brahmajalasutta/14-ditthadhammanibbanavada",
                "dighanikaya/brahmajalasutta/15-paritassitavipphanditavara", "dighanikaya/brahmajalasutta/16-phassapaccayavara",
                "dighanikaya/brahmajalasutta/17-netamthanamvijjativara", "dighanikaya/brahmajalasutta/18-ditthigatikadhitthanavattakatha",
                "dighanikaya/brahmajalasutta/19-vivattakathadi",
              ],
            },
            {
              label: "Sāmaññaphalasutta",
              collapsed: true,
              items: [
                "dighanikaya/samannaphalasutta",
                "dighanikaya/samannaphalasutta/1-rajamaccakatha", "dighanikaya/samannaphalasutta/2-komarabhaccajivakakatha",
                "dighanikaya/samannaphalasutta/3-samannaphalapuccha", "dighanikaya/samannaphalasutta/4-puranakassapavada",
                "dighanikaya/samannaphalasutta/5-makkhaligosalavada", "dighanikaya/samannaphalasutta/6-ajitakesakambalavada",
                "dighanikaya/samannaphalasutta/7-pakudhakaccayanavada", "dighanikaya/samannaphalasutta/8-niganthanataputtavada",
                "dighanikaya/samannaphalasutta/9-sancayabelatthaputtavada", "dighanikaya/samannaphalasutta/10-pathamasanditthikasamannaphala",
                "dighanikaya/samannaphalasutta/11-dutiyasanditthikasamannaphala", "dighanikaya/samannaphalasutta/12-culasila",
                "dighanikaya/samannaphalasutta/13-majjhimasila", "dighanikaya/samannaphalasutta/14-mahasila",
                "dighanikaya/samannaphalasutta/15-nivaranappahana", "dighanikaya/samannaphalasutta/16-catujjhana",
                "dighanikaya/samannaphalasutta/17-atthanana", "dighanikaya/samannaphalasutta/18-ajatasattuupasakattapativedana",
              ],
            },
            "dighanikaya/lohiccasutta",
            {
              label: "Mahāpadānasutta",
              collapsed: true,
              items: [
                "dighanikaya/mahapadanasutta",
                "dighanikaya/mahapadanasutta/1-pubbenivasapatisamyuttakatha", "dighanikaya/mahapadanasutta/2-bodhisattadhammata",
                "dighanikaya/mahapadanasutta/3-dvattimsamahapurisalakkhana", "dighanikaya/mahapadanasutta/4-vipassisamanna",
                "dighanikaya/mahapadanasutta/5-jinnapurisa", "dighanikaya/mahapadanasutta/6-mahajanakayaanupabbajja",
                "dighanikaya/mahapadanasutta/7-brahmayacanakatha", "dighanikaya/mahapadanasutta/8-aggasavakayuga",
                "dighanikaya/mahapadanasutta/9-carikaanujanana", "dighanikaya/mahapadanasutta/10-devatarocana",
              ],
            },
            {
              label: "Mahānidānasutta",
              collapsed: true,
              items: [
                "dighanikaya/mahanidanasutta",
                "dighanikaya/mahanidanasutta/1-paticcasamuppada", "dighanikaya/mahanidanasutta/2-attapannatti",
                "dighanikaya/mahanidanasutta/3-naattapannatti", "dighanikaya/mahanidanasutta/4-attasamanupassana",
                "dighanikaya/mahanidanasutta/5-sattavinnanatthiti", "dighanikaya/mahanidanasutta/6-atthavimokkha",
              ],
            },
            {
              label: "Mahāparinibbānasutta",
              collapsed: true,
              items: [
                "dighanikaya/mahaparinibbanasutta",
                "dighanikaya/mahaparinibbanasutta/1-vassakarabrahmana", "dighanikaya/mahaparinibbanasutta/2-rajaaparihaniyadhamma",
                "dighanikaya/mahaparinibbanasutta/3-bhikkhuaparihaniyadhamma", "dighanikaya/mahaparinibbanasutta/4-sariputtasihanada",
                "dighanikaya/mahaparinibbanasutta/5-dussilaadinava", "dighanikaya/mahaparinibbanasutta/6-silavantaanisamsa",
                "dighanikaya/mahaparinibbanasutta/7-pataliputtanagaramapana", "dighanikaya/mahaparinibbanasutta/8-ariyasaccakatha",
                "dighanikaya/mahaparinibbanasutta/9-anavattidhammasambodhiparayana", "dighanikaya/mahaparinibbanasutta/10-dhammadasadhammapariyaya",
                "dighanikaya/mahaparinibbanasutta/11-ambapaliganika", "dighanikaya/mahaparinibbanasutta/12-veluvagamavassupagamana",
                "dighanikaya/mahaparinibbanasutta/13-nimittobhasakatha", "dighanikaya/mahaparinibbanasutta/14-marayacanakatha",
                "dighanikaya/mahaparinibbanasutta/15-ayusankharaossajjana", "dighanikaya/mahaparinibbanasutta/16-mahabhumicalahetu",
                "dighanikaya/mahaparinibbanasutta/17-atthaparisa", "dighanikaya/mahaparinibbanasutta/18-atthaabhibhayatana",
                "dighanikaya/mahaparinibbanasutta/19-atthavimokkha", "dighanikaya/mahaparinibbanasutta/20-anandayacanakatha",
                "dighanikaya/mahaparinibbanasutta/21-nagapalokita", "dighanikaya/mahaparinibbanasutta/22-catumahapadesakatha",
                "dighanikaya/mahaparinibbanasutta/23-kammaraputtacundavatthu", "dighanikaya/mahaparinibbanasutta/24-paniyaharana",
                "dighanikaya/mahaparinibbanasutta/25-pukkusamallaputtavatthu", "dighanikaya/mahaparinibbanasutta/26-yamakasala",
                "dighanikaya/mahaparinibbanasutta/27-upavanatthera", "dighanikaya/mahaparinibbanasutta/28-catusamvejaniyathana",
                "dighanikaya/mahaparinibbanasutta/29-anandapucchakatha", "dighanikaya/mahaparinibbanasutta/30-thuparahapuggala",
                "dighanikaya/mahaparinibbanasutta/31-anandaacchariyadhamma", "dighanikaya/mahaparinibbanasutta/32-mahasudassanasuttadesana",
                "dighanikaya/mahaparinibbanasutta/33-mallanamvandana", "dighanikaya/mahaparinibbanasutta/34-subhaddaparibbajakavatthu",
                "dighanikaya/mahaparinibbanasutta/35-tathagatapacchimavaca", "dighanikaya/mahaparinibbanasutta/36-parinibbutakatha",
                "dighanikaya/mahaparinibbanasutta/37-buddhasarirapuja", "dighanikaya/mahaparinibbanasutta/38-mahakassapattheravatthu",
                "dighanikaya/mahaparinibbanasutta/39-sariradhatuvibhajana", "dighanikaya/mahaparinibbanasutta/40-dhatuthupapuja",
              ],
            },
            {
              label: "Sakkapañhasutta",
              collapsed: true,
              items: [
                "dighanikaya/sakkapanhasutta",
                "dighanikaya/sakkapanhasutta/1-pancasikhagitagatha", "dighanikaya/sakkapanhasutta/2-sakkupasankama",
                "dighanikaya/sakkapanhasutta/3-gopakavatthu", "dighanikaya/sakkapanhasutta/4-vedanakammatthana",
                "dighanikaya/sakkapanhasutta/5-patimokkhasamvara", "dighanikaya/sakkapanhasutta/6-indriyasamvara",
                "dighanikaya/sakkapanhasutta/7-somanassapatilabhakatha",
              ],
            },
            {
              label: "Saṅgītisutta",
              collapsed: true,
              items: [
                "dighanikaya/sangitisutta",
                "dighanikaya/sangitisutta/1-ubbhatakanavasandhagara", "dighanikaya/sangitisutta/2-bhinnaniganthavatthu",
                "dighanikaya/sangitisutta/3-ekaka-duka", "dighanikaya/sangitisutta/4-tika", "dighanikaya/sangitisutta/5-catukka",
                "dighanikaya/sangitisutta/6-pancaka", "dighanikaya/sangitisutta/7-chakka", "dighanikaya/sangitisutta/8-sattaka",
                "dighanikaya/sangitisutta/9-atthaka", "dighanikaya/sangitisutta/10-navaka", "dighanikaya/sangitisutta/11-dasaka",
              ],
            },
            {
              label: "Dasuttarasutta",
              collapsed: true,
              items: [
                "dighanikaya/dasuttarasutta",
                "dighanikaya/dasuttarasutta/1-ekodhammo", "dighanikaya/dasuttarasutta/2-dvedhamma",
                "dighanikaya/dasuttarasutta/3-tayodhamma", "dighanikaya/dasuttarasutta/4-cattarodhamma",
                "dighanikaya/dasuttarasutta/5-pancadhamma", "dighanikaya/dasuttarasutta/6-chadhamma",
                "dighanikaya/dasuttarasutta/7-sattadhamma", "dighanikaya/dasuttarasutta/8-atthadhamma",
                "dighanikaya/dasuttarasutta/9-navadhamma", "dighanikaya/dasuttarasutta/10-dasadhamma",
              ],
            },
          ],
        },
        {
          label: "Majjhima Nikāya",
          items: [
            "majjhimanikaya",
            "majjhimanikaya/alagaddupamasutta", "majjhimanikaya/pasarasisutta", "majjhimanikaya/culahatthipadopamasutta",
            "majjhimanikaya/mahatanhasankhayasutta", "majjhimanikaya/culasunnatasutta",
          ],
        },
        {
          label: "Saṃyutta Nikāya",
          items: [
            "samyuttanikaya",
            {
              label: "Nidānasaṃyutta",
              collapsed: true,
              items: [
                "samyuttanikaya/nidanasamyutta/paticcasamuppadasutta", "samyuttanikaya/nidanasamyutta/vibhangasutta",
                "samyuttanikaya/nidanasamyutta/kaccanagottasutta", "samyuttanikaya/nidanasamyutta/paccayasutta",
                "samyuttanikaya/nidanasamyutta/nagarasutta", "samyuttanikaya/nidanasamyutta/nalakalapisutta",
                "samyuttanikaya/nidanasamyutta/susimaparibbajakasutta",
              ],
            },
            {
              label: "Dhātusaṃyutta",
              collapsed: true,
              items: ["samyuttanikaya/dhatusamyutta/sanidanasutta"],
            },
            {
              label: "Anamataggasaṃyutta",
              collapsed: true,
              items: [
                "samyuttanikaya/anamataggasamyutta",
                "samyuttanikaya/anamataggasamyutta/1-pathamavagga",
                "samyuttanikaya/anamataggasamyutta/2-dutiyavagga",
              ],
            },
            {
              label: "Khandhasaṃyutta",
              collapsed: true,
              items: [
                "samyuttanikaya/khandhasamyutta/anattalakkhanasutta", "samyuttanikaya/khandhasamyutta/upadanaparipavattasutta",
                "samyuttanikaya/khandhasamyutta/phenapindupamasutta", "samyuttanikaya/khandhasamyutta/palileyyasutta",
              ],
            },
            {
              label: "Saḷāyatanasaṃyutta",
              collapsed: true,
              items: [
                "samyuttanikaya/salayatanasamyutta/sabbasutta", "samyuttanikaya/salayatanasamyutta/dutiyadvayasutta",
                "samyuttanikaya/salayatanasamyutta/adittasutta", "samyuttanikaya/salayatanasamyutta/adittapariyayasutta",
                "samyuttanikaya/salayatanasamyutta/dukkhasamudayasutta",
              ],
            },
            {
              label: "Vedanāsaṃyutta",
              collapsed: true,
              items: [
                "samyuttanikaya/vedanasamyutta/sallasutta", "samyuttanikaya/vedanasamyutta/rahogatasutta",
                "samyuttanikaya/vedanasamyutta/sivakasutta",
              ],
            },
            {
              label: "Saccasaṃyutta",
              collapsed: true,
              items: [
                "samyuttanikaya/saccasamyutta/dhammacakkappavattanasutta", "samyuttanikaya/saccasamyutta/sisapavanasutta",
              ],
            },
          ],
        },
        {
          label: "Aṅguttara Nikāya",
          items: [
            "anguttaranikaya",
            "anguttaranikaya/kesamuttisutta", "anguttaranikaya/titthayatanasutta", "anguttaranikaya/nibbedhikasutta",
            "anguttaranikaya/rohitassasutta", "anguttaranikaya/cundasutta", "anguttaranikaya/donasutta", "anguttaranikaya/attakarisutta",
          ],
        },
        {
          label: "Articles",
          collapsed: true,
          items: [{ autogenerate: { directory: "articles" } }],
        },
        {
          label: "Books",
          collapsed: true,
          items: [{ autogenerate: { directory: "books" } }],
        },
        {
          label: "About",
          items: ["aboutme", "website"],
        },
      ],
      customCss: [
        "katex/dist/katex.min.css",
        "./src/styles/custom.css",
      ],
      logo: {
        src: "./src/assets/tidipa-icon.png",
      },
      favicon: "/favicon.png",
      defaultLocale: "root",
      locales: {
        root: {
          label: "English",
          lang: "en",
        },
      },
      plugins: [
        // Fails the build on a broken internal link or heading anchor.
        starlightLinksValidator(),
        // Tag badges, a tag index at /tags/ and a page per tag; labels come from .astro/tags.yml.
        starlightTags({ configPath: ".astro/tags.yml", onInlineTagsNotFound: "error" }),
        // Folder pages listing the articles and books (the Khandhaka keeps its own index).
        starlightGroupPages({ extendIndexPages: false, layout: "list" }),
      ],
    }),
  ],
});
