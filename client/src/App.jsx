import { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import UrlForm from './components/UrlForm';
import AnalysisLoader from './components/AnalysisLoader';
import ScoreCard from './components/ScoreCard';
import DomStatsGrid from './components/DomStatsGrid';
import ScreenshotPreview from './components/ScreenshotPreview';
import IssuesList from './components/IssuesList';
import StrengthsList from './components/StrengthsList';
import SuggestionsList from './components/SuggestionsList';
import DomInspector from './components/DomInspector';
import PromptGenerator from './components/PromptGenerator';
import AuditHistory from './components/AuditHistory';
import CompareView from './components/CompareView';
import PrintReport from './components/PrintReport';
import { ArrowLeftIcon, DownloadSimpleIcon } from '@phosphor-icons/react';
import { analyzeWebsite } from './config/api';
import { addAudit, clearHistory, formatDate, getHostname, loadHistory, removeAudit } from './utils/auditHistory';
import { getSourceLabel } from './utils/review';

function App() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(loadHistory);
  const [compareIds, setCompareIds] = useState([]);

  const requestRef = useRef(null);

  const [theme, setTheme] = useState(() => (localStorage.getItem('ui-theme') === 'dark' ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('ui-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleRunAudit = async (targetUrl) => {
    const controller = new AbortController();
    requestRef.current = controller;
    setIsLoading(true);
    setErrorMessage('');
    setUrl(targetUrl);
    setResult(null);

    try {
      const data = await analyzeWebsite(targetUrl, controller.signal);
      setResult(data);
      setHistory((prev) => addAudit(prev, data));
      window.scrollTo(0, 0);
    } catch (error) {
      if (controller.signal.aborted) return; // the visitor left this audit
      setErrorMessage(error.message);
    } finally {
      if (requestRef.current === controller) setIsLoading(false);
    }
  };

  const handleReset = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setUrl('');
    setIsLoading(false);
    setErrorMessage('');
    setResult(null);
    setCompareIds([]);
  };

  const handleOpenAudit = (audit) => {
    setResult(audit.result);
    window.scrollTo(0, 0);
  };

  const handleCompare = (ids) => {
    setCompareIds(ids);
    window.scrollTo(0, 0);
  };

  // Opens the browser's print dialog, where the report can be saved as a PDF
  const handleExportPdf = () => {
    const originalTitle = document.title;
    window.addEventListener('afterprint', () => { document.title = originalTitle; }, { once: true });
    document.title = `ui-audit-${getHostname(result.url)}`;
    window.print();
  };

  const comparedAudits = compareIds
    .map((id) => history.find((audit) => audit.id === id))
    .filter(Boolean);
  const isComparing = comparedAudits.length === 2;

  const source = getSourceLabel(result?.review);

  return (
    <>
      <div className="print:hidden min-h-screen pb-24">
        <Navbar onReset={handleReset} theme={theme} onToggleTheme={toggleTheme} />

        <main className="max-w-6xl mx-auto px-5 sm:px-8">
          {!isLoading && !result && !isComparing && (
            <>
              <UrlForm onSubmit={handleRunAudit} errorMessage={errorMessage} initialUrl={errorMessage ? url : ''} />
              <AuditHistory
                history={history}
                onOpen={handleOpenAudit}
                onCompare={handleCompare}
                onRemove={(id) => setHistory((prev) => removeAudit(prev, id))}
                onClear={() => setHistory(clearHistory())}
              />
            </>
          )}

          {!isLoading && !result && isComparing && (
            <CompareView audits={comparedAudits} onBack={() => setCompareIds([])} />
          )}

          {isLoading && <AnalysisLoader url={url} />}

          {result && (
            <div className="pt-6 sm:pt-10">
              <div className="flex items-center justify-between gap-4">
                <button type="button" onClick={handleReset} className="flex items-center gap-2 text-muted hover:text-ink transition-colors">
                  <ArrowLeftIcon size={18} />
                  New audit
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="h-11 px-5 rounded-md bg-accent hover:bg-accent-hover text-on-accent font-semibold flex items-center gap-2 transition-colors"
                >
                  <DownloadSimpleIcon size={18} weight="bold" />
                  Save as PDF
                </button>
              </div>

              <h1 className="mt-8 text-4xl sm:text-6xl font-semibold tracking-[-0.035em] leading-[1.05] break-words">
                {getHostname(result.url)}
              </h1>
              <p className="mt-3 text-muted flex flex-wrap gap-x-6 gap-y-1">
                <a
                  href={result.url}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all underline decoration-line decoration-2 underline-offset-4 hover:text-ink hover:decoration-accent transition-colors"
                >
                  {result.url}
                </a>
                <span>{formatDate(result.timestamp)}</span>
                {source && <span>{source}</span>}
              </p>
              {result.review?.source === 'rules' && (
                <p role="note" className="mt-6 rounded-lg bg-surface px-5 py-4 max-w-3xl">
                  Gemini wasn’t available, so these scores come from simple page checks. Run the audit again for a full review.
                </p>
              )}

              <div className="mt-12 sm:mt-16 space-y-20 sm:space-y-24">
                <ScoreCard result={result} />

                <div className="grid lg:grid-cols-12 gap-12">
                  <div className="lg:col-span-7 space-y-16 min-w-0">
                    <IssuesList issues={result.review?.issues} />
                    <SuggestionsList suggestions={result.review?.suggestions} />
                    <StrengthsList strengths={result.review?.strengths} />
                  </div>
                  <div className="lg:col-span-5 order-first lg:order-none">
                    <div className="lg:sticky lg:top-8">
                      <ScreenshotPreview key={result.screenshotUrl} screenshotUrl={result.screenshotUrl} host={getHostname(result.url)} />
                    </div>
                  </div>
                </div>

                {result.domData && (
                  <section aria-labelledby="page-title">
                    <h2 id="page-title" className="text-2xl font-semibold tracking-tight">What’s on the page</h2>
                    <div className="mt-6 space-y-12">
                      <DomStatsGrid domData={result.domData} />
                      <DomInspector domData={result.domData} />
                    </div>
                  </section>
                )}

                <PromptGenerator key={result.timestamp} result={result} />
              </div>
            </div>
          )}
        </main>
      </div>

      {result && <PrintReport result={result} />}
    </>
  );
}

export default App;
