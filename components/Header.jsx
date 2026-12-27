"use client";
import React, { useState, useEffect, useRef, useId } from 'react';
import { Menu, X, Home, Info, Send, Split, CalendarDays, ChevronDown, NotebookPen, Newspaper, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { getYears } from './store/yearSlice';
import { getState } from './store/stateSlice';
import { getExam } from './store/examSlice';

const NAV = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'States', type: 'state', icon: Split },
  { name: 'Years', type: 'year', icon: CalendarDays },
  { name: 'Notes', href: '/notes', icon: NotebookPen },
  { name: 'Articles', href: '/articles', icon: Newspaper, Search },
  { name: 'About', href: '/about', icon: Info },
];
const TELEGRAM = 'https://t.me/thepaperboat';
const FOCUS = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]';

// [URL key, Redux slice, field shown to the user, group label]
const SOURCES = [
  ["state", "state", "state", "State"],
  ["year", "year", "year", "Year"],
  ["exam", "exam", "exam", "Exam"], // change the 3rd value if your exam field differs
];

function SearchBox({ onDone, className = "" }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const boxRef = useRef(null);
  const listId = useId();
  const router = useRouter();
  const store = useSelector((s) => s);

  const text = query.trim().toLowerCase();
  const words = text.split(/\s+/);

  const results = !text
    ? []
    : SOURCES.flatMap(([key, slice, field, group]) =>
        (store[slice]?.info || []).map((item) => ({
          id: `${key}-${item._id}`,
          label: String(item[field] ?? ""),
          group,
          href: `/paper?${key}=${item._id}`,
        }))
      )
        .filter((r) => r.label && words.every((w) => r.label.toLowerCase().includes(w)))
        // names that start with the typed text come first
        .sort((a, b) => b.label.toLowerCase().startsWith(text) - a.label.toLowerCase().startsWith(text))
        .slice(0, 7);

  useEffect(() => {
    const onDown = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const go = (href) => {
    setQuery("");
    setOpen(false);
    setIndex(-1);
    router.push(href);
    onDone?.();
  };

  const submit = (e) => {
    e.preventDefault();
    if (results[index]) go(results[index].href);
    else if (text) go(`/paper?search=${encodeURIComponent(query.trim())}`);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") setOpen(false);
    if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || !results.length) return;
    e.preventDefault();
    setOpen(true);
    const step = e.key === "ArrowDown" ? 1 : -1;
    setIndex((i) => (i < 0 && step < 0 ? results.length - 1 : (i + step + results.length) % results.length));
  };

  const show = open && text.length > 0;

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <form onSubmit={submit} role="search" className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-[#FACC15]">
        <Search size={18} className="shrink-0 text-slate-500" />
        <input
          type="text"
          enterKeyHint="search"
          role="combobox"
          aria-label="Search papers"
          aria-expanded={show}
          aria-controls={listId}
          aria-activedescendant={show && results[index] ? results[index].id : undefined}
          autoComplete="off"
          placeholder="Search papers"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setIndex(-1); }}
          onFocus={() => { setOpen(true); onDone?.(); }}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent text-base text-slate-800 outline-none placeholder:text-slate-400 lg:text-sm"
        />
        {query && (
          <button type="button" onClick={() => { setQuery(""); setIndex(-1); }} aria-label="Clear search" className="text-slate-400 hover:text-slate-700">
            <X size={16} />
          </button>
        )}
      </form>

    
    </div>
  );
}

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const headerRef = useRef(null);
  const pathname = usePathname();
  const dispatch = useDispatch();
  const yearData = useSelector((s) => s.year);
  const stateData = useSelector((s) => s.state);

  const closeAll = () => { setIsOpen(false); setOpenMenu(null); };

  useEffect(() => {
    dispatch(getYears());
    dispatch(getState());
    dispatch(getExam());
  }, [dispatch]);

  useEffect(closeAll, [pathname]);

  // Close on Escape or a click outside the header
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeAll();
    const onDown = (e) => !headerRef.current?.contains(e.target) && setOpenMenu(null);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, []);

  // Stop the page scrolling behind the mobile menu
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  const renderOptions = (type) => {
    const data = type === 'year' ? yearData : stateData;
    const message = (text) => <p className="p-3 text-center text-sm text-slate-500">{text}</p>;

    if (!data || data.isLoading) return message('Loading...');
    if (data.isError) return message('Could not load. Refresh to try again.');
    if (!data.info?.length) return message('Nothing here yet');

    return (
      <ul className={`grid max-h-72 gap-1 overflow-y-auto p-2 ${type === 'year' ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {data.info.map((item) => (
          <li key={item._id}>
            <Link
              href={`/paper?${type}=${item._id}`}
              onClick={closeAll}
              className={`block truncate rounded-md px-3 py-2 text-sm font-medium capitalize text-slate-700 hover:bg-blue-50 hover:text-[#1E3A8A] ${FOCUS}`}
            >
              {type === 'year' ? item.year : item.state}
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full bg-[#1E3A8A] text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeAll} className={`flex shrink-0 items-center gap-2 rounded-md ${FOCUS}`}>
          <img src="/Images/logo.webp" alt="PaperBoat" className="h-9" />
          <span className="hidden text-xl font-extrabold sm:inline tracking-wide">
            PAPER<span className="text-[#FACC15]">BOAT</span>
          </span>
        </Link>

        {/* Search: always visible in the top bar */}
        <SearchBox onDone={closeAll} className="mx-3 min-w-0 flex-1 xl:max-w-[14rem]" />

        {/* Desktop */}
        <nav className="hidden h-full items-center xl:flex">
          {NAV.map(({ name, href, type }) => {
            const active = href ? isActive(href) : openMenu === name;
            const cls = `flex h-full items-center gap-1 border-b-[3px] px-3 text-[15px] font-medium transition-colors ${FOCUS} ${
              active ? 'border-[#FACC15] text-white' : 'border-transparent text-blue-100 hover:text-white'
            }`;

            if (href) {
              return (
                <Link key={name} href={href} onClick={closeAll} aria-current={active ? 'page' : undefined} className={cls}>
                  {name}
                </Link>
              );
            }

            return (
              <div key={name} className="relative h-full">
                <button type="button" onClick={() => setOpenMenu(active ? null : name)} aria-expanded={active} className={cls}>
                  {name}
                  <ChevronDown size={15} className={`transition-transform ${active ? 'rotate-180' : ''}`} />
                </button>
                {active && (
                  <div className={`absolute left-0 top-full mt-2 rounded-xl border border-slate-200 bg-white shadow-xl ${type === 'state' ? 'w-96' : 'w-64'}`}>
                    {renderOptions(type)}
                  </div>
                )}
              </div>
            );
          })}
          <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="ml-4 flex items-center gap-2 rounded-full bg-[#FACC15] px-5 py-2 text-sm font-semibold text-[#1E3A8A] hover:bg-[#FDE047] focus-visible:ring-2 focus-visible:ring-white">
            <Send size={16} /> Join us
          </a>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => { setIsOpen(!isOpen); setOpenMenu(null); }}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          className={`-mr-2 rounded-lg p-2 hover:bg-white/10 xl:hidden ${FOCUS}`}
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile backdrop */}
      {isOpen && <div onClick={closeAll} className="fixed inset-x-0 bottom-0 top-16 bg-slate-900/50 xl:hidden" />}

      {/* Mobile drawer */}
      <div className={`fixed bottom-0 right-0 top-16 flex w-[85%] max-w-sm flex-col bg-white text-slate-800 shadow-2xl transition-all duration-300 xl:hidden ${isOpen ? 'visible translate-x-0' : 'invisible translate-x-full'}`}>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.map(({ name, href, type, icon: Icon }) => {
            const expanded = openMenu === name;
            const active = href ? isActive(href) : expanded;
            const cls = `flex w-full items-center gap-3 rounded-lg px-3 py-3 font-medium ${FOCUS} ${
              active ? 'bg-blue-50 text-[#1E3A8A]' : 'hover:bg-slate-50'
            }`;

            if (href) {
              return (
                <Link key={name} href={href} onClick={closeAll} aria-current={active ? 'page' : undefined} className={cls}>
                  <Icon size={20} /> {name}
                </Link>
              );
            }

            return (
              <div key={name}>
                <button type="button" onClick={() => setOpenMenu(expanded ? null : name)} aria-expanded={expanded} className={cls}>
                  <Icon size={20} /> {name}
                  <ChevronDown size={18} className={`ml-auto transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && renderOptions(type)}
              </div>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 p-4">
          <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" onClick={closeAll} className="flex items-center justify-center gap-2 rounded-lg bg-[#FACC15] py-3 font-semibold text-[#1E3A8A]">
            <Send size={18} /> Join us on Telegram
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;