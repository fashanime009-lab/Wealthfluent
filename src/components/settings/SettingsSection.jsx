export default function SettingsSection({ id, title, description, children }) {
  return (
    <section
      id={id}
      className="scroll-mt-28 overflow-hidden rounded-3xl bg-[#ffffff] shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10"
    >
      <div className="px-6 pt-6 sm:px-8 sm:pt-7">
        <h2 className="font-display text-[19px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">{title}</h2>
        {description && <p className="mt-1 text-[13px] text-[#111814]/55 dark:text-[#eef1ec]/50">{description}</p>}
      </div>
      <div className="pb-1">{children}</div>
    </section>
  );
}
