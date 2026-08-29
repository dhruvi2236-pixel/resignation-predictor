'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, BarChart3, CheckCircle2, Database, FileSpreadsheet, Filter, GitBranch, Search, Settings2, Table2, Workflow } from 'lucide-react';
import { fetchDataPreview, fetchModelBenchmark, fetchResignationPrediction } from '@/lib/api';

type PredictionData = {
  model: string;
  test_employees: number;
  actual_test_resignation_rate: number;
  predicted_probability_rate: number;
  predicted_resignation_rate: number;
  threshold: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
};

type BenchmarkData = {
  split: string;
  test_employees: number;
  tuning: string;
  best_model: string;
  results: Array<{
    model: string;
    configuration: string;
    roc_auc: number;
    precision: number;
    recall: number;
    f1_score: number;
  }>;
};

type DataPreview = {
  source: string;
  total_rows: number;
  total_columns: number;
  columns: string[];
  rows: Array<Record<string, string | number | boolean | null>>;
};

const stages = [
  ['Goal', 'Estimate resignation probability for each employee and produce an expected resignation rate for HR planning.'],
  ['Data collection', 'Load the employee CSV containing 100,000 historical employee records and the Resigned outcome.'],
  ['EDA and data understanding', 'Check resignation balance, department distribution, salary, satisfaction, and other workforce patterns before modeling.'],
  ['Feature preparation', 'Use profile, role, work, performance, salary, workload, training, promotion, and satisfaction attributes. Remove Employee_ID and raw Hire_Date.'],
  ['Preprocessing', 'Standardize numeric fields and one-hot encode categorical fields. Unknown categories are ignored safely.'],
  ['Train and test', 'Use a stratified 80/20 split. The 20,000-record test set preserves the historical resignation balance and stays unseen during training.'],
  ['Hyperparameter tuning', 'Use 3-fold GridSearchCV to test Logistic Regression C values [0.01, 0.1, 1, 10] using validation ROC-AUC.'],
  ['Algorithm benchmarking', 'Compare baseline Logistic Regression, tuned Logistic Regression, Random Forest, Decision Tree, and Extra Trees on the same holdout data.'],
  ['Prediction', 'Generate a 0% to 100% resignation probability for each test employee. Average probability is the expected resignation rate.'],
  ['Decision threshold', 'Classify an employee as likely to resign when probability is at least 50%. This threshold can be changed for business needs.'],
  ['Evaluation', 'Measure ROC-AUC, precision, recall, and F1 so the model is judged on more than accuracy.'],
  ['Communication', 'Present the actual rate, forecast rate, model comparison, assumptions, and limitations before HR action.'],
];

const processTabs = [
  { id: 'overview', label: 'Overview', icon: Workflow },
  { id: 'dataset', label: 'Dataset', icon: Database },
  { id: 'table', label: 'Table format', icon: Table2 },
  { id: 'preprocess', label: 'Preprocessing', icon: Settings2 },
  { id: 'eda', label: 'EDA', icon: Search },
  { id: 'results', label: 'Model results', icon: BarChart3 },
] as const;

const columns = [
  ['Employee_ID', 'Identifier', 'Unique employee key; excluded from modeling'],
  ['Department', 'Category', 'Business unit such as Engineering or Sales'],
  ['Gender', 'Category', 'Employee gender category'],
  ['Age', 'Numeric', 'Employee age in years'],
  ['Job_Title', 'Category', 'Current role title'],
  ['Hire_Date', 'Date', 'Original hire date; excluded in this POC'],
  ['Years_At_Company', 'Numeric', 'Tenure in years'],
  ['Education_Level', 'Category', 'Highest education level'],
  ['Performance_Score', 'Numeric', 'Performance rating'],
  ['Monthly_Salary', 'Numeric', 'Monthly salary amount'],
  ['Work_Hours_Per_Week', 'Numeric', 'Average weekly hours'],
  ['Projects_Handled', 'Numeric', 'Projects handled'],
  ['Overtime_Hours', 'Numeric', 'Overtime hours'],
  ['Sick_Days', 'Numeric', 'Sick days taken'],
  ['Remote_Work_Frequency', 'Numeric', 'Remote work frequency percentage'],
  ['Team_Size', 'Numeric', 'Number of people in the team'],
  ['Training_Hours', 'Numeric', 'Training hours completed'],
  ['Promotions', 'Numeric', 'Number of promotions'],
  ['Employee_Satisfaction_Score', 'Numeric', 'Satisfaction score from 1 to 5'],
  ['Resigned', 'Target', 'Boolean outcome: True or False'],
];

export default function ProcessPage() {
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [benchmark, setBenchmark] = useState<BenchmarkData | null>(null);
  const [dataPreview, setDataPreview] = useState<DataPreview | null>(null);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [benchmarkLoading, setBenchmarkLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [predictionError, setPredictionError] = useState(false);
  const [benchmarkError, setBenchmarkError] = useState(false);
  const [dataError, setDataError] = useState(false);
  const [activeTab, setActiveTab] = useState<(typeof processTabs)[number]['id']>('overview');

  useEffect(() => {
    if (activeTab !== 'results') return;

    if (!prediction) {
      setPredictionLoading(true);
      fetchResignationPrediction()
        .then(setPrediction)
        .catch(() => setPredictionError(true))
        .finally(() => setPredictionLoading(false));
    }

    if (!benchmark) {
      setBenchmarkLoading(true);
      fetchModelBenchmark()
        .then(setBenchmark)
        .catch(() => setBenchmarkError(true))
        .finally(() => setBenchmarkLoading(false));
    }
  }, [activeTab, benchmark, prediction]);

  useEffect(() => {
    const selectHashTab = () => {
      const tab = processTabs.find(({ id }) => id === window.location.hash.slice(1));
      if (tab) setActiveTab(tab.id);
    };

    selectHashTab();
    window.addEventListener('hashchange', selectHashTab);
    return () => window.removeEventListener('hashchange', selectHashTab);
  }, []);

  useEffect(() => {
    if (activeTab !== 'table' || dataPreview) return;

    setDataLoading(true);
    fetchDataPreview()
      .then(setDataPreview)
      .catch(() => setDataError(true))
      .finally(() => setDataLoading(false));
  }, [activeTab, dataPreview]);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900">
          <ArrowLeft size={17} /> Back to dashboard
        </Link>

        <header className="mt-8 border-b border-slate-200 pb-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">HR Analytics POC</p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight">End-to-end ML Process</h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">A simple walkthrough of how this project turns employee data into a resignation prediction, validates competing algorithms, and communicates the result responsibly.</p>
            </div>
            <div className="hidden rounded-xl bg-sky-700 p-4 text-white sm:block"><Workflow size={30} /></div>
          </div>
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><Database className="text-sky-700" size={21} /><p className="mt-3 text-xs uppercase tracking-wide text-slate-500">Source</p><strong className="text-lg">Employee CSV</strong><p className="mt-1 text-sm text-slate-500">100,000 historical records</p></div>
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><Settings2 className="text-amber-600" size={21} /><p className="mt-3 text-xs uppercase tracking-wide text-slate-500">Pipeline</p><strong className="text-lg">Prepare → Train → Evaluate</strong><p className="mt-1 text-sm text-slate-500">Reproducible sklearn pipeline</p></div>
          <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><GitBranch className="text-emerald-600" size={21} /><p className="mt-3 text-xs uppercase tracking-wide text-slate-500">Target</p><strong className="text-lg">Resigned</strong><p className="mt-1 text-sm text-slate-500">Binary classification outcome</p></div>
        </section>

        <section className="mt-8 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="overflow-x-auto border-b border-slate-200 px-4 pt-4 sm:px-6">
            <div className="flex min-w-max gap-1" role="tablist" aria-label="Process sections">
              {processTabs.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" role="tab" aria-selected={activeTab === id} onClick={() => setActiveTab(id)} className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition ${activeTab === id ? 'border-sky-700 text-sky-700' : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900'}`}>
                  <Icon size={17} /> {label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'overview' && <div className="p-6" role="tabpanel">
            <div className="mb-6 flex items-center gap-2"><Workflow size={20} className="text-sky-700" /><h2 className="text-2xl font-semibold">Lifecycle stages</h2></div>
            <div className="grid gap-4 md:grid-cols-2">
              {stages.map(([title, description], index) => (
                <div key={title} className="flex gap-4 rounded-xl border border-slate-200 p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">{index + 1}</span>
                  <div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{description}</p></div>
                </div>
              ))}
            </div>
          </div>}

          {activeTab === 'dataset' && <div className="p-6" role="tabpanel">
            <div className="flex items-start gap-3"><FileSpreadsheet className="mt-1 text-sky-700" /><div><h2 className="text-2xl font-semibold">Dataset: employee history</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">The source is a row-level CSV snapshot. Each row represents one employee observation and contains workforce context plus the outcome used for supervised learning.</p></div></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-lg bg-sky-50 p-4"><p className="text-xs uppercase tracking-wide text-sky-700">Rows</p><strong className="text-2xl">100,000</strong><p className="mt-1 text-sm text-slate-600">Historical employees</p></div><div className="rounded-lg bg-slate-50 p-4"><p className="text-xs uppercase tracking-wide text-slate-500">Columns</p><strong className="text-2xl">20</strong><p className="mt-1 text-sm text-slate-600">19 inputs + 1 target</p></div><div className="rounded-lg bg-emerald-50 p-4"><p className="text-xs uppercase tracking-wide text-emerald-700">Target</p><strong className="text-2xl">Resigned</strong><p className="mt-1 text-sm text-slate-600">Binary True / False label</p></div></div>
            <div className="mt-6 grid gap-4 text-sm leading-6 text-slate-600 md:grid-cols-2"><div className="rounded-lg border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">What one row means</h3><p className="mt-2">A single employee record combines profile information, role and education, work patterns, compensation, development activity, and satisfaction. <code>Resigned</code> is the historical result the model learns to estimate.</p></div><div className="rounded-lg border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">Model boundary</h3><p className="mt-2"><code>Employee_ID</code> is an identifier, not a behavioral signal. <code>Hire_Date</code> is parsed as a date during cleaning but omitted from this POC because tenure engineering is not yet applied.</p></div></div>
          </div>}

          {activeTab === 'table' && <div className="p-6" role="tabpanel">
            <div className="flex items-start gap-3"><Table2 className="mt-1 text-sky-700" /><div><h2 className="text-2xl font-semibold">Table format and field contract</h2><p className="mt-1 text-sm leading-6 text-slate-600">The CSV should remain rectangular: one header row, one employee per row, consistent field names, and no merged cells or presentation-only columns.</p></div></div>
            <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Column</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Meaning / handling</th></tr></thead><tbody>{columns.map(([name, type, meaning]) => <tr key={name} className="border-t border-slate-100"><td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold text-slate-800">{name}</td><td className="px-4 py-2.5"><span className={`rounded-full px-2 py-1 text-xs font-semibold ${type === 'Target' ? 'bg-emerald-100 text-emerald-700' : type === 'Identifier' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'}`}>{type}</span></td><td className="px-4 py-2.5 text-slate-600">{meaning}</td></tr>)}</tbody></table></div>
            <p className="mt-4 text-xs leading-5 text-slate-500">Example row: <code>1,Engineering,Female,36,Engineering Manager,2015-02-03,...,3.47,False</code>. Keep dates in ISO YYYY-MM-DD format, numeric fields numeric, and the target consistently boolean.</p>
            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between gap-4"><div><h3 className="text-lg font-semibold">Actual data preview</h3><p className="mt-1 text-sm text-slate-500">First 10 rows loaded from the backend CSV ({dataPreview?.total_rows.toLocaleString() ?? '...'} total rows).</p></div><span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Live CSV</span></div>
              {dataLoading && <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Loading actual employee records...</p>}
              {dataError && <p className="mt-4 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">The employee CSV preview could not be loaded. Start the backend on port 8000 and refresh.</p>}
              {!dataLoading && !dataError && dataPreview && <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200"><table className="w-full min-w-[1500px] text-left text-xs"><thead className="bg-slate-900 text-white"><tr><th className="px-3 py-3">#</th>{dataPreview.columns.map((column) => <th key={column} className="whitespace-nowrap px-3 py-3 font-mono font-medium">{column}</th>)}</tr></thead><tbody>{dataPreview.rows.map((row, index) => <tr key={String(row.Employee_ID ?? index)} className="border-t border-slate-100 odd:bg-white even:bg-slate-50"><td className="px-3 py-2 text-slate-400">{index + 1}</td>{dataPreview.columns.map((column) => <td key={column} className="whitespace-nowrap px-3 py-2 text-slate-700">{String(row[column] ?? '—')}</td>)}</tr>)}</tbody></table></div>}
            </div>
          </div>}

          {activeTab === 'preprocess' && <div className="p-6" role="tabpanel">
            <div className="flex items-start gap-3"><Filter className="mt-1 text-amber-600" /><div><h2 className="text-2xl font-semibold">Preprocessing: make fields model-ready</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">Transformations are fitted inside the sklearn pipeline using the training split, then applied unchanged to the unseen test split. This prevents test information leaking into training.</p></div></div>
            <div className="mt-6 grid gap-4 md:grid-cols-2"><div className="rounded-lg border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">1. Clean and validate</h3><p className="mt-2 text-sm leading-6 text-slate-600">Check missing values and duplicate rows. Parse <code>Hire_Date</code> as a date. Confirm numeric ranges and the two-class <code>Resigned</code> label before splitting the data.</p></div><div className="rounded-lg border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">2. Select predictors</h3><p className="mt-2 text-sm leading-6 text-slate-600">Remove <code>Resigned</code> from the inputs, then exclude <code>Employee_ID</code> and raw <code>Hire_Date</code>. Keep profile, role, work, performance, salary, workload, training, promotion, and satisfaction fields.</p></div><div className="rounded-lg border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">3. Transform types</h3><p className="mt-2 text-sm leading-6 text-slate-600"><code>StandardScaler</code> puts numeric fields on a comparable scale. <code>OneHotEncoder</code> converts text categories into indicator columns and ignores categories not seen during training.</p></div><div className="rounded-lg border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">4. Split without leakage</h3><p className="mt-2 text-sm leading-6 text-slate-600">Use a stratified 80/20 split with a fixed random seed. The 80,000 training rows fit transformations and the classifier; 20,000 untouched rows provide the final check.</p></div></div>
          </div>}

          {activeTab === 'eda' && <div className="p-6" role="tabpanel">
            <div className="flex items-start gap-3"><Search className="mt-1 text-emerald-600" /><div><h2 className="text-2xl font-semibold">EDA: understand the workforce first</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">Exploratory analysis describes the population and tests whether the data is plausible before a model is trusted.</p></div></div>
            <div className="mt-6 grid gap-4 md:grid-cols-3"><div className="rounded-lg bg-slate-50 p-4"><h3 className="font-semibold text-slate-900">Population shape</h3><p className="mt-2 text-sm leading-6 text-slate-600">Count rows and columns, inspect field names and data types, then check missing values and duplicate records.</p></div><div className="rounded-lg bg-slate-50 p-4"><h3 className="font-semibold text-slate-900">Outcome balance</h3><p className="mt-2 text-sm leading-6 text-slate-600">Compare active and resigned counts. The resignation rate is the baseline a model must improve on or explain.</p></div><div className="rounded-lg bg-slate-50 p-4"><h3 className="font-semibold text-slate-900">Workforce patterns</h3><p className="mt-2 text-sm leading-6 text-slate-600">Compare departments, salary, weekly hours, tenure, workload, and satisfaction to identify possible retention signals.</p></div></div>
            <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900"><strong>Dashboard evidence:</strong> the dashboard surfaces total workforce, active versus resigned split, department resignation rates, average salary, average satisfaction, and satisfaction distribution. These are descriptive patterns, not proof that any single attribute causes resignation.</div>
          </div>}

          {activeTab === 'results' && <div className="p-6" role="tabpanel">
            <div className="flex items-start gap-3"><BarChart3 className="mt-1 text-sky-700" /><div><h2 className="text-2xl font-semibold">Model results</h2><p className="mt-1 text-sm leading-6 text-slate-600">Live benchmark metrics are loaded below from the same stratified holdout used by the pipeline.</p></div></div>
          </div>}
        </section>

        {activeTab === 'results' && <section className="mt-8 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-6 flex items-center gap-2"><BarChart3 size={20} className="text-sky-700" /><div><h2 className="text-2xl font-semibold">Benchmark and results</h2><p className="mt-1 text-sm text-slate-500">Every model uses the same stratified holdout for a fair comparison.</p></div></div>
          {predictionLoading && <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Calculating the prediction...</p>}
          {predictionError && <p className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">The prediction could not be loaded. Start the backend on port 8000 and refresh.</p>}
          {prediction && <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4"><p className="text-xs uppercase tracking-wide text-slate-500">Observed test rate</p><strong className="text-2xl">{prediction.actual_test_resignation_rate}%</strong></div>
            <div className="rounded-lg bg-sky-50 p-4"><p className="text-xs uppercase tracking-wide text-slate-500">Forecast probability rate</p><strong className="text-2xl text-sky-800">{prediction.predicted_probability_rate}%</strong></div>
            <div className="rounded-lg bg-emerald-50 p-4"><p className="text-xs uppercase tracking-wide text-slate-500">Test employees</p><strong className="text-2xl text-emerald-800">{prediction.test_employees.toLocaleString()}</strong></div>
          </div>}
          {benchmarkLoading && <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Running the model benchmark in the background...</p>}
          {benchmarkError && <p className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">The benchmark could not be loaded. Start the backend on port 8000 and refresh.</p>}
          {benchmark && prediction && <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-emerald-50 p-4"><p className="text-xs uppercase tracking-wide text-slate-500">Best by ROC-AUC</p><strong className="text-lg text-emerald-800">{benchmark.best_model}</strong></div>
            </div>
            <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><tr><th className="py-3 pr-4">Model</th><th className="py-3 pr-4">ROC-AUC</th><th className="py-3 pr-4">Precision</th><th className="py-3 pr-4">Recall</th><th className="py-3">F1</th></tr></thead><tbody>{benchmark.results.map((result) => <tr key={result.model} className="border-b border-slate-100"><td className="py-3 pr-4 font-medium">{result.model}</td><td className="py-3 pr-4">{result.roc_auc}%</td><td className="py-3 pr-4">{result.precision}%</td><td className="py-3 pr-4">{result.recall}%</td><td className="py-3">{result.f1_score}%</td></tr>)}</tbody></table></div>
            <div className="mt-5 flex gap-3 rounded-lg border border-slate-200 p-4 text-sm leading-6 text-slate-600"><CheckCircle2 className="mt-1 shrink-0 text-emerald-600" size={18} /><p><strong className="text-slate-900">Result:</strong> {benchmark.tuning}. The tuned model ties the baseline on this holdout, while Random Forest scores lower. This is a measured outcome, not an assumption that more complexity is better.</p></div>
          </>}
        </section>}

        <section className="mt-8 rounded-xl bg-slate-900 p-6 text-white shadow-lg">
          <h2 className="text-2xl font-semibold">Simple TL explanation</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-200">We use historical employee attributes to train a Logistic Regression classifier. The model learns patterns associated with the Resigned label, then predicts probabilities for employees it did not see during training. We compare those predictions with the known test outcomes and benchmark other algorithms. The forecast is a risk signal for prioritizing investigation, not an automatic HR decision.</p>
        </section>
      </div>
    </main>
  );
}
