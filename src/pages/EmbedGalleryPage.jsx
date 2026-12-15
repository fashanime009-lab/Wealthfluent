import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema } from "@/components/seo/schema";
import { EMBEDS, embedCode } from "@/data/embeds";
import { trackEvent } from "@/lib/analytics";

function EmbedCard({ embed }) {
  const [theme, setTheme] = useState("light");
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);
  const code = embedCode(embed, { theme });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      trackEvent("embed_code_copy", { embed_id: embed.id, theme });
    } catch {
      setCopied(false);
    }
  };

  const tab = (value, label) => (
    <button
      type="button"
      onClick={() => setTheme(value)}
      aria-pressed={theme === value}
      className={`h-8 px-3 text-[12.5px] font-semibold transition ${
        theme === value
          ? "bg-[#111814] text-white dark:bg-[#eef1ec] dark:text-[#0b1210]"
          : "text-[#111814]/65 hover:text-[#111814] dark:text-[#eef1ec]/65 dark:hover:text-[#eef1ec]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section id={embed.id} className="scroll-mt-24 border border-[#111814]/12 bg-[#ffffff] p-6 dark:border-[#eef1ec]/12 dark:bg-[#0b1210] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[20px] font-extrabold leading-tight text-[#111814] dark:text-[#eef1ec]">{embed.title}</h2>
          <p className="mt-1.5 text-[14px] leading-6 text-[#111814]/70 dark:text-[#eef1ec]/70">{embed.blurb}</p>
        </div>
        <div className="flex border border-[#111814]/15 dark:border-[#eef1ec]/15" role="group" aria-label="Widget colours">
          {tab("light", "Light")}
          {tab("dark", "Dark")}
        </div>
      </div>

      <label htmlFor={`${embed.id}-code`} className="mt-5 block text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111814]/55 dark:text-[#eef1ec]/50">
        Embed code
      </label>
      <textarea
        id={`${embed.id}-code`}
        readOnly
        value={code}
        rows={5}
        onFocus={(e) => e.target.select()}
        className="mt-2 w-full resize-none border border-[#111814]/15 bg-[#f6f8f5] p-3 font-mono-tech text-[12px] leading-5 text-[#111814]/80 outline-none focus:border-[#047857] dark:border-[#eef1ec]/15 dark:bg-[#111a17] dark:text-[#eef1ec]/80 dark:focus:border-[#34d399]"
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-10 items-center bg-[#047857] px-4 text-[13.5px] font-semibold text-white transition hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#052e22] dark:hover:bg-[#6ee7b7]"
        >
          {copied ? "Copied" : "Copy code"}
        </button>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          aria-expanded={preview}
          className="inline-flex h-10 items-center border border-[#111814]/15 px-4 text-[13.5px] font-semibold text-[#111814] transition hover:border-[#111814]/40 dark:border-[#eef1ec]/15 dark:text-[#eef1ec] dark:hover:border-[#eef1ec]/40"
        >
          {preview ? "Hide preview" : "Preview"}
        </button>
        <Link to={embed.guidePath} className="text-[13px] font-semibold text-[#047857] hover:underline dark:text-[#34d399]">
          See it on its guide page
        </Link>
      </div>

      {preview && (
        <div className={`mt-5 p-4 ${theme === "dark" ? "bg-[#0b1210]" : "bg-[#f3f4f1]"}`}>
          <iframe
            src={`/embed/${embed.id}${theme === "dark" ? "?theme=dark" : ""}`}
            title={`${embed.title} preview`}
            width="100%"
            height={embed.height}
            className="block w-full border-0"
            loading="lazy"
          />
        </div>
      )}
    </section>
  );
}

export default function EmbedGalleryPage() {
  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <div className="mx-auto max-w-[820px] px-5 py-16 sm:px-8">
        <Seo
          title="Free Financial Calculators to Embed on Your Website"
          description="Add free, ad-free net worth and income tools to your blog or website: net worth by age for the US, UK, Canada and Australia, India's top 1%, and a global net worth percentile. Copy, paste, done."
          path="/embed"
          keywords="embed financial calculator, free net worth calculator widget, finance widget for website, net worth by age widget"
          jsonLd={breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Embed our tools", path: "/embed" },
          ])}
        />

        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#047857] dark:text-[#34d399]">For bloggers and publishers</p>
        <h1 className="mt-3 font-display text-[34px] font-extrabold leading-[1.1] text-[#111814] dark:text-[#eef1ec] sm:text-[42px]">
          Free financial tools for your website
        </h1>
        <p className="mt-5 text-[16px] leading-7 text-[#111814]/75 dark:text-[#eef1ec]/75">
          Writing about net worth, saving or the top 1%? Give your readers a tool they can use right there in your article. Each one runs
          on official data (the Federal Reserve, ONS, Statistics Canada, ABS and the World Inequality Lab) and is kept up to date by us.
        </p>

        <ul className="mt-6 grid gap-2 text-[14.5px] leading-6 text-[#111814]/80 dark:text-[#eef1ec]/80 sm:grid-cols-2">
          <li>✓ Free, with no sign-up or API key</li>
          <li>✓ No ads and no tracking cookies inside the tool</li>
          <li>✓ Works on mobile and fits your page's width</li>
          <li>✓ Updated automatically when new data comes out</li>
        </ul>

        <div className="mt-6 border-l-2 border-[#047857] pl-4 text-[14px] leading-6 text-[#111814]/70 dark:border-[#34d399] dark:text-[#eef1ec]/70">
          <strong className="font-semibold text-[#111814] dark:text-[#eef1ec]">How to add one:</strong> copy the code and paste it into your page
          as HTML (in WordPress, use a Custom HTML block). The only condition is to keep the short credit link under the tool. If your site
          removes scripts, the tool still works; it just won&apos;t resize itself.
        </div>

        <div className="mt-10 space-y-6">
          {EMBEDS.map((embed) => (
            <EmbedCard key={embed.id} embed={embed} />
          ))}
        </div>

        <div className="mt-12 text-[14px] leading-6 text-[#111814]/70 dark:text-[#eef1ec]/70">
          <h2 className="font-display text-[20px] font-extrabold text-[#111814] dark:text-[#eef1ec]">Questions</h2>
          <p className="mt-3">
            <strong className="font-semibold text-[#111814] dark:text-[#eef1ec]">Does it slow my page down?</strong> The tool loads lazily,
            only when a reader scrolls near it, so it doesn&apos;t delay the rest of your page.
          </p>
          <p className="mt-3">
            <strong className="font-semibold text-[#111814] dark:text-[#eef1ec]">What do you collect from my readers?</strong> Nothing they
            type leaves their browser, and the tool sets no cookies. If a reader shares their result, the share shows only the outcome, never
            their amounts.
          </p>
          <p className="mt-3">
            <strong className="font-semibold text-[#111814] dark:text-[#eef1ec]">Want a different tool or country?</strong>{" "}
            <Link to="/contact" className="font-semibold text-[#047857] hover:underline dark:text-[#34d399]">
              Tell us
            </Link>{" "}
            and we&apos;ll consider adding it.
          </p>
        </div>
      </div>
    </div>
  );
}
