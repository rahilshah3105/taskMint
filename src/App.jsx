import { useEffect, useState } from 'react'
import './App.css'
import './mint-ui/mint.css'
import './mint-ui/mint-compat.css'
import Main from './components/Main'
import DeveloperApps from './components/DeveloperApps'
import {
  MintThemeProvider,
  MintHeader,
  MintFooter,
  AdSlot,
  SponsorCard,
  // DonateCard, // Donate section temporarily disabled
  ToolGuide,
  CookieConsent,
  MINT_CONFIG,
} from './mint-ui'

import { TodoProvider } from './context/TodoContext'

const GUIDE_SECTIONS = [
  {
    heading: 'A todo list built for developers',
    body: 'TaskMint keeps the workflow short: capture a task, set a priority, add a category and a due date, then clear it. There is no onboarding wizard, no account and no sync server to configure. Everything you type is stored in your browser, so the list is available the moment the page loads and works offline after the first visit.',
  },
  {
    heading: 'How to prioritise when everything feels urgent',
    body: 'Use three priorities deliberately. High means something breaks or someone is blocked if it is not done today. Medium means it matters this week. Low is everything that would be nice to finish. If more than a third of your list is High, the list is not prioritised yet. Move the rest to Medium and protect a small number of genuinely urgent items.',
  },
  {
    heading: 'Categories, due dates and subtasks',
    body: 'Categories separate work, personal and side-project tasks without forcing you into separate apps. Due dates are optional; use them for real deadlines rather than for every task. Subtasks are best for work that takes more than one sitting: break the task into steps you can finish in 15–30 minutes, then work through them in order.',
  },
  {
    heading: 'Where your tasks are stored',
    body: 'Tasks are saved in your browser localStorage under the TaskMint key. They never leave your device unless you export them. That makes the tool private and fast, but it also means clearing site data, using private browsing or switching browsers will hide your list. Export a JSON backup before clearing browser data or moving to a new machine.',
  },
  {
    heading: 'Backups and moving between devices',
    body: 'Use the export option to download a JSON file containing your tasks. Keep it somewhere you already back up, such as a synced documents folder. To move devices, export on the old device and import the file on the new one. Treat the file as personal data: it can contain project names, client details and deadlines.',
  },
  {
    heading: 'A simple daily routine',
    body: 'Start the day by reviewing High tasks and picking the one you will finish first. Add new work as it arrives instead of keeping it in your head. At the end of the day, clear completed tasks and move anything unfinished to a realistic date. A short review keeps the list trustworthy, and a trustworthy list is the only kind that reduces stress.',
  },
];

const GUIDE_FAQS = [
  {
    q: 'Is TaskMint free?',
    a: 'Yes. The task list, filters, priorities, subtasks and JSON backup are free. The site may show labelled ads or sponsor messages to cover hosting costs.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. TaskMint works without sign-up. Tasks are stored in your browser, so there is no account and no server-side task database.',
  },
  {
    q: 'Will my tasks sync across devices?',
    a: 'Not automatically. Export a JSON backup and import it on the other device. Automatic sync would require an account and a server, which is intentionally out of scope for a local-first tool.',
  },
  {
    q: 'What happens if I clear my browser data?',
    a: 'Locally stored tasks are removed. Export a backup first if you want to keep them.',
  },
  {
    q: 'Can I use it for work projects?',
    a: 'Yes. Keep client names and confidential details out of shared screenshots, and treat exported backups as sensitive files.',
  },
  {
    q: 'Can I search subtasks?',
    a: 'Yes. Search matches task titles and subtask text. When only a subtask matches, the task is shown with its checklist expanded and the matching text highlighted.',
  },
  {
    q: 'Can I edit a subtask?',
    a: 'Yes. Expand a task checklist, hover over a subtask, and use the edit button. Press Enter to save or Escape to cancel.',
  },
  {
    q: 'Can I reorder subtasks?',
    a: 'Yes. Drag a subtask by its grip handle, or focus the handle and use the up/down arrow keys. The subtask order is saved with the task in this browser.',
  },
  {
    q: 'Can I reorder my tasks?',
    a: 'Yes. Drag a task by its grip handle, or focus the handle and use the up/down arrow keys. Moving a task switches the sort to Custom order and saves that order in this browser.',
  },
  {
    q: 'Can I share my task list?',
    a: 'Yes. Use Share to copy a readable summary, a JSON payload, or a shareable link. Links point to the public TaskMint site and only show a preview first; nothing changes in your list until you choose Add or Replace. Links contain your task text, so only send them to people you trust.',
  },
];

function normalizeRoute(pathname) {
  const clean = String(pathname || '').replace(/\/+$/, '') || '';
  return clean === '/apps' || clean === '/guide' ? clean : '/';
}

function MainLayout() {
  const [route, setRoute] = useState(() => normalizeRoute(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener('popstate', handlePopState);

    // A share link always opens the task page, even if an old link had another path.
    if (window.location.hash.startsWith('#share=') && route !== '/') {
      window.history.replaceState({}, '', `/${window.location.search}${window.location.hash}`);
      setRoute('/');
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, [route]);

  const navigate = (nextRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Tasks', href: '/', active: route === '/', onClick: () => navigate('/') },
    { label: 'Apps', href: '/apps', active: route === '/apps', onClick: () => navigate('/apps') },
    { label: 'Guide', href: '/guide', active: route === '/guide', onClick: () => navigate('/guide') },
  ];

  return (
    <div className="mint-app">
      <a className="mint-skip-link" href="#main">Skip to content</a>

      <MintHeader
        brand="TaskMint"
        tagline="Developer todo list"
        links={navLinks}
        homeHref="/"
        actions={
          <a
            className="mint-btn mint-btn--secondary mint-btn--sm"
            href={MINT_CONFIG.suiteUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            All tools
          </a>
        }
      />

      <main className="mint-main" id="main">
        {/* Top AdSlot temporarily disabled
        <section className="mint-container" style={{ paddingTop: 22 }}>
          <AdSlot
            client={import.meta.env.VITE_ADSENSE_CLIENT_ID}
            slot={import.meta.env.VITE_ADSENSE_TOP_SLOT}
            minHeight={90}
          />
        </section>
        */}

        <div className="mint-container" style={{ paddingTop: 22, paddingBottom: 10 }}>
          {route === '/' && <Main />}
          {route === '/apps' && (
            <div className="mint-card" style={{ marginBottom: 28 }}>
              <DeveloperApps />
            </div>
          )}
        </div>

        {/* SponsorCard & DonateCard temporarily disabled
        <section className="mint-container" style={{ paddingBottom: 26 }}>
          <div className="mint-grid">
            <SponsorCard
              title="Reach organised developers"
              description="TaskMint is used by people planning real work. A productivity, hosting or developer-tool sponsor fits naturally beside the list."
              cta="Ask about placement"
            />
            <DonateCard />
          </div>
        </section>
        */}

        {route === '/guide' && (
          <ToolGuide
            id="guide"
            eyebrow="Task guide"
            title="How to run a todo list that you actually keep using"
            intro="TaskMint is deliberately small: capture, prioritise, finish, review. This guide covers the workflow, where your data lives and how to keep a backup."
            sections={GUIDE_SECTIONS}
            faqs={GUIDE_FAQS}
            related={[
              { label: 'DevMint developer tools', href: 'https://devmint-tools.vercel.app/' },
              { label: 'PassGen password generator', href: 'https://passgen-tools.vercel.app/' },
              { label: 'TextMint text utilities', href: 'https://textmint.netlify.app/' },
            ]}
          />
        )}

        {/* Bottom AdSlot temporarily disabled
        <section className="mint-container" style={{ paddingBottom: 28 }}>
          <AdSlot
            client={import.meta.env.VITE_ADSENSE_CLIENT_ID}
            slot={import.meta.env.VITE_ADSENSE_BOTTOM_SLOT}
            minHeight={90}
          />
        </section>
        */}
      </main>

      <MintFooter
        brand="TaskMint"
        description="A fast, local-first developer todo list with priorities, subtasks and JSON backups. Part of the Mint suite."
      />
      <CookieConsent />
    </div>
  );
}

function App() {
  return (
    <MintThemeProvider defaultTheme="light">
      <TodoProvider>
        <MainLayout />
      </TodoProvider>
    </MintThemeProvider>
  )
}

export default App
