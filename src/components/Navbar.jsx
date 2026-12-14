import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown, Search, Settings as SettingsIcon } from "lucide-react";
import Logo from "./Logo";

// Search — and the lesson index it drags in — loads on first use rather than
// with every page. It's warmed up as soon as a visitor shows intent (hover,
// focus, ⌘K) so opening it rarely waits on the network.
const loadSearchModal = () => import("./SearchModal");
const SearchModal = lazy(loadSearchModal);

// The dropdown contents (lessons, blog posts, calculator lists, 3D stills)
// load the same way: on the first hover or focus of the nav, never with
// the page itself.
let megaPromise = null;
const loadMega = () => (megaPromise ??= import("./nav/MegaMenu"));

// Each item has a small 3D icon rendered in Blender (public/3d/nav-icon-*).
const navItems = [
  { id: "calculators", label: "Calculators", to: "/calculators", icon: "calculator", blurb: "Free money calculators" },
  { id: "verdict", label: "Verdict", to: "/verdict", icon: "scale", blurb: "Decide between two options" },
  { id: "learn", label: "Learn", to: "/learn", icon: "book", blurb: "Short lessons" },
  { id: "blog", label: "Blog", to: "/blog", icon: "chart", blurb: "Articles and guides" },
  { id: "tools", label: "Tools", to: "/tools", icon: "target", blurb: "Planners and checkups" },
];
const iconSrc = (name) => `/3d/nav-icon-${name}.webp`;

const iconBtn =
  "hidden h-10 w-10 place-items-center rounded-xl text-[#111814]/60 transition hover:bg-[#111814]/[0.06] hover:text-[#111814] dark:text-[#eef1ec]/55 dark:hover:bg-[#eef1ec]/10 dark:hover:text-[#eef1ec] lg:grid";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mega, setMega] = useState(null); // the loaded MegaMenu module
  const [open, setOpen] = useState(null); // which dropdown is open
  const [dir, setDir] = useState(0); // -1 / 1: which way the content slides in
  const [hl, setHl] = useState(null); // hover pill: { left, width }
  const [panelH, setPanelH] = useState(0);

  const itemRefs = useRef({});
  const navRef = useRef(null);
  const contentRef = useRef(null);
  const closeTimer = useRef(null);
  const openTimer = useRef(null);

  const warm = useCallback(() => {
    loadMega().then((m) => setMega(m));
  }, []);

  const closeAll = useCallback(() => {
    clearTimeout(openTimer.current);
    setOpen(null);
    setHl(null);
    setMobileOpen(false);
    setMobileSection(null);
  }, []);

  const moveHighlight = (id) => {
    const el = itemRefs.current[id];
    if (el) setHl({ left: el.offsetLeft, width: el.offsetWidth });
  };

  const openMenu = (id, delay = 90) => {
    warm();
    clearTimeout(closeTimer.current);
    clearTimeout(openTimer.current);
    moveHighlight(id);
    openTimer.current = setTimeout(() => {
      setOpen((prev) => {
        if (prev && prev !== id) {
          const order = navItems.map((n) => n.id);
          setDir(order.indexOf(id) > order.indexOf(prev) ? 1 : -1);
        } else {
          setDir(0);
        }
        return id;
      });
    }, open ? 0 : delay);
  };

  const scheduleClose = () => {
    clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => {
      setOpen(null);
      setHl(null);
    }, 160);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        loadSearchModal();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setOpen((prev) => {
          if (prev) itemRefs.current[prev]?.focus();
          return null;
        });
        setHl(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // The panel animates its height to fit whichever menu is showing, so
  // moving between items morphs one panel instead of swapping boxes.
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPanelH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, mega]);

  // Number the links in the open menu so they fade in one after another.
  useLayoutEffect(() => {
    contentRef.current?.querySelectorAll("a").forEach((a, i) => a.style.setProperty("--i", Math.min(i, 14)));
  }, [open, mega]);

  const Menu_ = open && mega ? mega.default : null;

  return (
    <>
      <header
        className={`sticky top-0 z-[80] transition-[padding] duration-300 ${scrolled ? "lg:px-4 lg:pt-3" : ""}`}
      >
        <div
          className={`mx-auto transition-[max-width,border-radius,box-shadow] duration-300 ${
            scrolled
              ? "max-w-[1240px] border-b border-[#111814]/10 bg-[#eef1ec]/85 shadow-[0_12px_32px_-18px_rgba(10,40,30,0.35)] backdrop-blur-xl dark:border-[#eef1ec]/10 dark:bg-[#0b1210]/85 lg:rounded-2xl lg:border"
              : "max-w-full border-b border-transparent bg-[#eef1ec] dark:bg-[#0b1210]"
          }`}
          onPointerLeave={scheduleClose}
          onPointerEnter={() => clearTimeout(closeTimer.current)}
        >
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-6">
            <div className={`flex items-center transition-[height] duration-300 ${scrolled ? "h-[64px]" : "h-[72px]"}`}>
              <Link to="/" onClick={closeAll} className="flex flex-shrink-0 items-center gap-2.5">
                <Logo />
              </Link>

              <nav
                ref={navRef}
                aria-label="Main"
                className="relative ml-8 hidden items-center lg:flex"
                onPointerEnter={warm}
                onFocus={warm}
              >
                {/* The pill that slides under whichever item is hovered */}
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 h-10 -translate-y-1/2 rounded-xl bg-gradient-to-b from-[#ffffff] to-[#e6ece5] shadow-[inset_0_1px_0_#ffffff,0_8px_16px_-10px_rgba(10,40,30,0.5),0_0_0_1px_rgba(17,24,20,0.06)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] dark:from-[#1c2a25] dark:to-[#131d1a] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_16px_-10px_rgba(0,0,0,0.8)] ${
                    hl ? "opacity-100" : "opacity-0"
                  }`}
                  style={hl ? { left: hl.left, width: hl.width } : undefined}
                />
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    ref={(el) => (itemRefs.current[item.id] = el)}
                    onClick={closeAll}
                    onPointerEnter={() => openMenu(item.id)}
                    onFocus={() => openMenu(item.id, 0)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        openMenu(item.id, 0);
                        setTimeout(() => contentRef.current?.querySelector("a")?.focus(), 60);
                      }
                    }}
                    aria-expanded={open === item.id}
                    aria-haspopup="true"
                    className={({ isActive }) =>
                      `group/nav relative z-[1] flex h-10 items-center gap-1 rounded-xl px-3 text-[13.5px] font-semibold transition ${
                        isActive || open === item.id
                          ? "text-[#111814] dark:text-[#eef1ec]"
                          : "text-[#111814]/60 hover:text-[#111814] dark:text-[#eef1ec]/55 dark:hover:text-[#eef1ec]"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <img
                          src={iconSrc(item.icon)}
                          alt=""
                          aria-hidden="true"
                          width="26"
                          height="26"
                          className={`-my-1 mr-1 hidden h-[26px] w-[26px] drop-shadow-[0_4px_4px_rgba(10,40,30,0.25)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/nav:-translate-y-0.5 group-hover/nav:-rotate-[10deg] group-hover/nav:scale-[1.22] xl:block ${
                            open === item.id ? "-translate-y-0.5 -rotate-[10deg] scale-[1.22]" : ""
                          }`}
                        />
                        {item.label}
                        <ChevronDown
                          size={13}
                          strokeWidth={2.5}
                          aria-hidden="true"
                          className={`opacity-50 transition-transform duration-300 ${open === item.id ? "rotate-180" : ""}`}
                        />
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#047857] dark:bg-[#34d399]"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="ml-auto flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  onPointerEnter={loadSearchModal}
                  onFocus={loadSearchModal}
                  aria-label="Search (⌘K)"
                  className={iconBtn}
                >
                  <Search size={17} />
                </button>
                <Link to="/settings" aria-label="Settings" className={iconBtn}>
                  <SettingsIcon size={17} />
                </Link>
                <Link
                  to="/verdict"
                  className="nav-shine relative ml-2 hidden h-10 items-center overflow-hidden rounded-xl bg-[#047857] px-4 text-[13px] font-semibold text-white shadow-[0_10px_20px_-12px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] lg:inline-flex"
                >
                  Get your verdict
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    warm();
                    setMobileOpen((v) => !v);
                  }}
                  aria-label={mobileOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileOpen}
                  className="burger relative ml-1 h-10 w-10 rounded-xl text-[#111814] transition hover:bg-[#111814]/[0.06] dark:text-[#eef1ec] dark:hover:bg-[#eef1ec]/10 lg:hidden"
                >
                  <span aria-hidden="true" />
                  <span aria-hidden="true" />
                  <span aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Desktop mega dropdown: one panel that morphs between menus */}
          <div
            className={`absolute left-1/2 top-full z-[81] hidden w-[880px] max-w-[calc(100vw-32px)] -translate-x-1/2 pt-2 lg:block ${
              open && Menu_ ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <div
              className={`origin-top overflow-hidden rounded-3xl border border-[#111814]/10 bg-[#ffffff]/[0.97] shadow-[0_40px_80px_-30px_rgba(10,40,30,0.45)] backdrop-blur-xl transition-[opacity,transform,height] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]/[0.97] ${
                open && Menu_ ? "opacity-100" : "opacity-0"
              }`}
              // Swings down from the nav bar like a hinged 3D panel.
              style={{
                height: open && Menu_ ? panelH : 0,
                transform: open && Menu_ ? "perspective(1400px) rotateX(0deg) scale(1)" : "perspective(1400px) rotateX(-14deg) scale(0.97)",
              }}
            >
              <div ref={contentRef} className="p-5">
                {Menu_ && (
                  <div key={open} className={`mega-stagger ${dir === 1 ? "mega-in-right" : dir === -1 ? "mega-in-left" : "mega-in"}`}>
                    <Menu_ id={open} onNavigate={closeAll} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: full-height sheet, sections expand in place */}
        <div
          className={`fixed inset-x-0 bottom-0 top-[72px] z-[79] overflow-y-auto bg-[#eef1ec] transition-[opacity,transform] duration-300 dark:bg-[#0b1210] lg:hidden ${
            mobileOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
          }`}
        >
          <div className="flex flex-col gap-2 px-5 pb-8 pt-3">
            {navItems.map((item, i) => {
              const expanded = mobileSection === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] ${mobileOpen ? "mobile-in" : ""}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex items-center">
                    <NavLink
                      to={item.to}
                      onClick={closeAll}
                      className={({ isActive }) =>
                        `flex flex-1 items-center gap-3 py-2.5 pl-3 pr-2 ${isActive ? "text-[#047857] dark:text-[#34d399]" : "text-[#111814] dark:text-[#eef1ec]"}`
                      }
                    >
                      <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-gradient-to-b from-[#f4f7f2] to-[#e6ece5] shadow-[inset_0_1px_0_#ffffff] dark:from-[#1c2a25] dark:to-[#131d1a] dark:shadow-none">
                        <img src={iconSrc(item.icon)} alt="" aria-hidden="true" width="40" height="40" className="h-10 w-10 drop-shadow-[0_4px_4px_rgba(10,40,30,0.25)]" />
                      </span>
                      <span>
                        <span className="block text-[15.5px] font-bold">{item.label}</span>
                        <span className="block text-[12.5px] font-medium text-[#111814]/50 dark:text-[#eef1ec]/45">{item.blurb}</span>
                      </span>
                    </NavLink>
                    <button
                      type="button"
                      aria-label={`${expanded ? "Hide" : "Show"} ${item.label} links`}
                      aria-expanded={expanded}
                      onClick={() => setMobileSection(expanded ? null : item.id)}
                      className="mr-2 grid h-10 w-10 place-items-center rounded-xl text-[#111814]/60 dark:text-[#eef1ec]/60"
                    >
                      <ChevronDown size={18} className={`transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#111814]/8 px-2 py-2 dark:border-[#eef1ec]/8">
                        {mega && expanded ? <mega.MobileSection id={item.id} onNavigate={closeAll} /> : null}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="mobile-in mt-2 grid grid-cols-2 gap-2" style={{ animationDelay: "240ms" }}>
              <button
                type="button"
                onClick={() => {
                  closeAll();
                  setSearchOpen(true);
                }}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-[#111814]/10 bg-[#ffffff] text-[14px] font-semibold text-[#111814] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] dark:text-[#eef1ec]"
              >
                <Search size={16} /> Search
              </button>
              <Link
                to="/settings"
                onClick={closeAll}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-[#111814]/10 bg-[#ffffff] text-[14px] font-semibold text-[#111814] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] dark:text-[#eef1ec]"
              >
                <SettingsIcon size={16} /> Settings
              </Link>
            </div>
            <Link
              to="/verdict"
              onClick={closeAll}
              className="mobile-in flex h-12 items-center justify-center rounded-2xl bg-[#047857] text-[14px] font-semibold text-white"
              style={{ animationDelay: "280ms" }}
            >
              Get your verdict
            </Link>
            {/* The footer is a long scroll away on a phone. */}
            <div className="mobile-in flex justify-center gap-6 pt-2 text-[13px] font-medium text-[#111814]/60 dark:text-[#eef1ec]/55" style={{ animationDelay: "320ms" }}>
              <Link to="/about" onClick={closeAll}>
                About us
              </Link>
              <Link to="/contact" onClick={closeAll}>
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </header>
      {searchOpen && (
        // Own boundary: without it the modal's load would fall through to
        // App's route-level Suspense and blank the whole page behind it.
        <Suspense fallback={null}>
          <SearchModal open onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
