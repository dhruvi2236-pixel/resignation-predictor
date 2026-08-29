'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart3, Database, Info, Settings2, ShieldCheck, Workflow, X } from 'lucide-react';
import { fetchDashboardSummary, fetchResignationPrediction } from '@/lib/api';

type DashboardData = {
  total_employees: number;
  active_employees: number;
  resigned_employees: number;
  resignation_rate: number;
  average_salary: number;
  average_satisfaction_score: number;
  top_departments: Record<string, number>;
  department_metrics: Array<{
    department: string;
    employee_count: number;
    resigned_count: number;
    resignation_rate: number;
    average_satisfaction: number;
    average_salary: number;
  }>;
  satisfaction_distribution: Array<{ score: number; employee_count: number }>;
};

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

type CardInfo = {
  title: string;
  summary: string;
  detail: string;
  links?: Array<{ label: string; href: string }>;
};

function InfoButton({ info, onOpen, dark = false }: { info: CardInfo; onOpen: (info: CardInfo) => void; dark?: boolean }) {
  return (
    <div className="group relative shrink-0">
      <button type="button" onClick={() => onOpen(info)} className={`flex h-8 w-8 items-center justify-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 ${dark ? 'bg-white/10 text-white hover:bg-sky-600' : 'bg-slate-100 text-slate-600 hover:bg-sky-700 hover:text-white'}`} aria-label={`More information about ${info.title}`} title={`More information about ${info.title}`}>
        <Info size={16} strokeWidth={2.5} />
      </button>
      <div className="pointer-events-none absolute right-0 top-10 z-20 w-64 translate-y-1 rounded-lg border border-slate-200 bg-white p-3 text-left opacity-0 shadow-xl transition-all group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{info.title}</p>
        <p className="mt-1 text-xs leading-5 text-slate-600">{info.summary}</p>
        <button type="button" onClick={() => onOpen(info)} className="mt-2 text-xs font-semibold text-sky-700 hover:text-sky-900">Open details</button>
      </div>
    </div>
  );
}

function CardInfoModal({ info, onClose }: { info: CardInfo; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="card-info-title">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 p-6">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">Dashboard explanation</p><h2 id="card-info-title" className="mt-1 text-2xl font-bold text-slate-900">{info.title}</h2></div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200" aria-label="Close information" title="Close"><X size={18} strokeWidth={2.5} /></button>
        </div>
        <div className="space-y-5 p-6 text-sm leading-6 text-slate-600"><p className="text-base text-slate-700">{info.detail}</p>{info.links && <div className="border-t border-slate-200 pt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Explore further</p><div className="flex flex-wrap gap-2">{info.links.map((link) => <Link key={link.href} href={link.href} onClick={onClose} className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-100">{link.label}</Link>)}</div></div>}</div>
      </div>
    </div>
  );
}

function PredictionChart({ prediction }: { prediction: PredictionData }) {
  const bars = [
    ['Actual test rate', prediction.actual_test_resignation_rate, 'bg-slate-500'],
    ['Avg predicted probability', prediction.predicted_probability_rate, 'bg-sky-500'],
    ['Predicted at 50% threshold', prediction.predicted_resignation_rate, 'bg-orange-500'],
  ] as const;

  return (
    <div className="space-y-4">
      {bars.map(([label, value, color]) => (
        <div key={label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-slate-600">{label}</span>
            <strong className="text-slate-900">{value}%</strong>
          </div>
          <div className="h-3 rounded-full bg-slate-100">
            <div className={`h-3 rounded-full ${color}`} style={{ width: `${Math.min(value, 100)}%` }} />
          </div>
        </div>
      ))}
      <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:grid-cols-4">
        <span>Precision <strong className="block text-slate-900">{prediction.precision}%</strong></span>
        <span>Recall <strong className="block text-slate-900">{prediction.recall}%</strong></span>
        <span>F1 score <strong className="block text-slate-900">{prediction.f1_score}%</strong></span>
        <span>ROC-AUC <strong className="block text-slate-900">{prediction.roc_auc}%</strong></span>
      </div>
    </div>
  );
}

function PredictionInfoModal({
  prediction,
  data,
  onClose,
}: {
  prediction: PredictionData;
  data: DashboardData;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true" aria-labelledby="prediction-info-title">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-start justify-between border-b border-slate-200 bg-white p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">Methodology</p>
            <h2 id="prediction-info-title" className="mt-1 text-2xl font-bold text-slate-900">How the resignation prediction works</h2>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200" aria-label="Close prediction information" title="Close">
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="grid gap-6 p-6 text-sm leading-6 text-slate-600 md:grid-cols-2">
          <div className="rounded-xl border border-sky-100 bg-sky-50 p-5 md:col-span-2">
            <div className="flex items-center gap-2 text-slate-900">
              <ShieldCheck size={18} className="text-sky-700" />
              <h3 className="font-semibold">Model card</h3>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <p><span className="block text-xs uppercase tracking-wide text-slate-500">Algorithm</span><strong className="text-slate-900">{prediction.model}</strong></p>
              <p><span className="block text-xs uppercase tracking-wide text-slate-500">Target</span><strong className="text-slate-900">Resigned</strong></p>
              <p><span className="block text-xs uppercase tracking-wide text-slate-500">Split</span><strong className="text-slate-900">80% train / 20% test</strong></p>
              <p><span className="block text-xs uppercase tracking-wide text-slate-500">Decision threshold</span><strong className="text-slate-900">{(prediction.threshold * 100).toFixed(0)}%</strong></p>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">1. Goal and data</h3>
            <p className="mt-2">The goal is to estimate which employees may resign and summarize the expected resignation rate. The model uses the employee CSV with {data.total_employees.toLocaleString()} records. The observed baseline is {data.resignation_rate}% resigned employees.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">2. EDA evidence</h3>
            <p className="mt-2">Before modeling, the dashboard calculates workforce size, active/resigned counts, department distribution, average salary (${data.average_salary.toFixed(2)}), and average satisfaction ({data.average_satisfaction_score.toFixed(2)} out of 5). These checks describe the population and identify retention patterns.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">3. Feature preparation</h3>
            <p className="mt-2">The target is <strong>Resigned</strong>. Employee ID is removed because it is only an identifier, and Hire Date is removed in this version because it is not transformed into tenure features. The remaining numeric and categorical employee attributes are used as predictors.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">4. Preprocessing</h3>
            <p className="mt-2">Numeric fields are standardized with StandardScaler. Text fields such as department, gender, job title, and education level are converted using OneHotEncoder. Unknown categories are handled safely with <code className="rounded bg-slate-100 px-1">handle_unknown=ignore</code>.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">5. Training and testing</h3>
            <p className="mt-2">The data is split into 80% training and 20% testing. The split is stratified, so the resignation ratio stays similar in both sets. This result is evaluated on {prediction.test_employees.toLocaleString()} records the model did not train on.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">6. ML algorithm</h3>
            <p className="mt-2">A Logistic Regression classifier is placed after preprocessing in one pipeline. Class weighting is balanced because resignations are the minority class. The model outputs a probability from 0% to 100% for each employee.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">7. From probability to rate</h3>
            <p className="mt-2">The average of all test employee probabilities gives the forecast rate: <strong>{prediction.predicted_probability_rate}%</strong>. Separately, employees with probability at or above {(prediction.threshold * 100).toFixed(0)}% are counted as likely to resign, producing the threshold rate: <strong>{prediction.predicted_resignation_rate}%</strong>.</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">8. Quality proof</h3>
            <p className="mt-2">Precision ({prediction.precision}%) measures how many flagged employees actually resigned. Recall ({prediction.recall}%) measures how many resignations were found. F1 balances both, while ROC-AUC ({prediction.roc_auc}%) measures ranking quality across thresholds.</p>
          </div>
          <div className="border-t border-slate-200 pt-5 md:col-span-2">
            <h3 className="font-semibold text-slate-900">End-to-end explanation</h3>
            <p className="mt-2">CSV data → EDA checks → remove identifier fields → encode categories and scale numbers → stratified 80/20 split → train Logistic Regression → predict test probabilities → apply the 50% threshold → calculate the predicted rate and validation metrics → present the evidence in the dashboard.</p>
            <p className="mt-3 text-xs text-slate-500">This is a POC evaluation on historical data. It supports prioritizing investigation, not automatic HR decisions. Future production work should include time-based validation, calibration, fairness checks, monitoring, and a business-approved threshold.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProcessModal({
  prediction,
  benchmark,
  loading,
  onClose,
}: {
  prediction: PredictionData;
  benchmark: BenchmarkData | null;
  loading: boolean;
  onClose: () => void;
}) {
  const stages = [
    ['Goal', 'Estimate resignation probability for each employee and produce a measurable expected resignation rate.'],
    ['Understand the data', 'Run EDA for workforce size, resignation balance, departments, salary, satisfaction, and distributions before modeling.'],
    ['Prepare features', 'Use employee profile, role, work, performance, salary, workload, training, promotion, and satisfaction fields. Remove Employee_ID and the raw Hire_Date.'],
    ['Preprocess', 'Standardize numeric fields and one-hot encode categorical fields. Unknown categories are ignored safely.'],
    ['Train and test', 'Use a stratified 80/20 split so the test set preserves the 9% resignation balance. The test set contains 20,000 unseen employees.'],
    ['Tune and benchmark', 'Tune Logistic Regression C across [0.01, 0.1, 1, 10], then compare it with the baseline and Random Forest on the same holdout.'],
    ['Predict and decide', `Generate a probability for every test employee. The average probability is the forecast rate (${prediction.predicted_probability_rate}%). A 50% threshold creates the likely-to-resign rate (${prediction.predicted_resignation_rate}%).`],
    ['Evaluate and communicate', `Report ROC-AUC (${prediction.roc_auc}%), precision (${prediction.precision}%), recall (${prediction.recall}%), and F1 (${prediction.f1_score}%) before using the model for decisions.`],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true" aria-labelledby="process-title">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">End-to-end workflow</p>
            <h2 id="process-title" className="mt-1 text-2xl font-bold text-slate-900">ML Process and Benchmark</h2>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200" aria-label="Close ML process" title="Close"><X size={18} strokeWidth={2.5} /></button>
        </div>

        <div className="p-6">
          <div className="grid gap-4 md:grid-cols-2">
            {stages.map(([title, description], index) => (
              <div key={title} className="flex gap-4 rounded-xl border border-slate-200 p-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">{index + 1}</span>
                <div><h3 className="font-semibold text-slate-900">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{description}</p></div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 p-5">
            <div className="mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-sky-700" /><h3 className="font-semibold text-slate-900">Algorithm benchmark</h3></div>
            {loading && <p className="text-sm text-slate-500">Running benchmark on the shared test set...</p>}
            {!loading && benchmark && <>
              <p className="mb-4 text-sm text-slate-500">{benchmark.split}. Best ROC-AUC: <strong className="text-slate-900">{benchmark.best_model}</strong>.</p>
              <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><tr><th className="py-2 pr-4">Model</th><th className="py-2 pr-4">ROC-AUC</th><th className="py-2 pr-4">Precision</th><th className="py-2 pr-4">Recall</th><th className="py-2">F1</th></tr></thead><tbody>{benchmark.results.map((result) => <tr key={result.model} className="border-b border-slate-100"><td className="py-3 pr-4 font-medium text-slate-900">{result.model}</td><td className="py-3 pr-4">{result.roc_auc}%</td><td className="py-3 pr-4">{result.precision}%</td><td className="py-3 pr-4">{result.recall}%</td><td className="py-3">{result.f1_score}%</td></tr>)}</tbody></table></div>
              <p className="mt-4 text-xs leading-5 text-slate-500">Tuning detail: {benchmark.tuning}. Metrics use the same 20,000-record holdout, making the comparison fair.</p>
            </>}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-sky-50 p-4"><Database size={18} className="text-sky-700" /><p className="mt-2 text-xs uppercase tracking-wide text-slate-500">Data source</p><strong className="text-slate-900">CSV, 100,000 rows</strong></div>
            <div className="rounded-xl bg-amber-50 p-4"><Settings2 size={18} className="text-amber-700" /><p className="mt-2 text-xs uppercase tracking-wide text-slate-500">Pipeline</p><strong className="text-slate-900">Preprocess → train → score</strong></div>
            <div className="rounded-xl bg-emerald-50 p-4"><Workflow size={18} className="text-emerald-700" /><p className="mt-2 text-xs uppercase tracking-wide text-slate-500">Current model</p><strong className="text-slate-900">{prediction.model}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkforceSplit({ active, resigned }: { active: number; resigned: number }) {
  const total = active + resigned;
  const resignedPercent = total ? (resigned / total) * 100 : 0;

  return (
    <div className="flex flex-col items-center">
      <div
        className="grid h-52 w-52 shrink-0 place-items-center rounded-full"
        style={{ background: `conic-gradient(#f97316 ${resignedPercent}%, #0ea5e9 0)` }}
      >
        <div className="grid h-36 w-36 place-items-center rounded-full bg-white text-center">
          <strong className="text-3xl text-slate-900">{resignedPercent.toFixed(1)}%</strong>
          <span className="text-[11px] uppercase tracking-wide text-slate-500">resigned</span>
        </div>
      </div>
      <div className="mt-7 grid w-full gap-3 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2">
        <p className="rounded-lg bg-sky-50 px-3 py-2"><span className="mr-2 inline-block h-3 w-3 rounded-full bg-sky-500" />Active: <strong>{active.toLocaleString()}</strong></p>
        <p className="rounded-lg bg-orange-50 px-3 py-2"><span className="mr-2 inline-block h-3 w-3 rounded-full bg-orange-500" />Resigned: <strong>{resigned.toLocaleString()}</strong></p>
        <p className="text-xs leading-5 text-slate-500 sm:col-span-2">Share of the full dataset, calculated from the Resigned field.</p>
      </div>
    </div>
  );
}

function DepartmentAttritionChart({ metrics }: { metrics: DashboardData['department_metrics'] }) {
  const maxRate = Math.max(...metrics.map((item) => item.resignation_rate), 1);

  return (
    <div className="space-y-4">
      {metrics.map((item) => (
        <div key={item.department}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-slate-600">{item.department}</span>
            <span className="font-semibold text-slate-900">{item.resignation_rate}%</span>
          </div>
          <div className="h-3 rounded-full bg-slate-100">
            <div
              className="h-3 rounded-full bg-orange-500"
              style={{ width: `${(item.resignation_rate / maxRate) * 100}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {item.resigned_count} resigned of {item.employee_count.toLocaleString()} employees
          </p>
        </div>
      ))}
    </div>
  );
}

function SatisfactionChart({ distribution }: { distribution: DashboardData['satisfaction_distribution'] }) {
  const maxCount = Math.max(...distribution.map((item) => item.employee_count), 1);
  const totalCount = distribution.reduce((total, item) => total + item.employee_count, 0);
  const tickValues = [0, 25, 50, 75, 100];

  return (
    <div className="mt-8">
      <div className="flex gap-3">
        <div className="flex h-64 w-10 shrink-0 flex-col justify-between pb-9 pt-1 text-right text-[11px] font-medium text-slate-400">
          {[...tickValues].reverse().map((tick) => <span key={tick}>{Math.round((maxCount * tick) / 100).toLocaleString()}</span>)}
        </div>
        <div className="relative h-64 min-w-0 flex-1 border-b border-l border-slate-200">
          <div className="pointer-events-none absolute inset-x-0 bottom-9 top-1 flex flex-col justify-between">
            {tickValues.map((tick) => <div key={tick} className="border-t border-dashed border-slate-200" />)}
          </div>
          <div className="absolute inset-x-3 bottom-9 top-1 flex items-end justify-between gap-3 sm:gap-5">
            {distribution.map((item) => {
              const percentage = totalCount ? (item.employee_count / totalCount) * 100 : 0;
              const height = Math.max((item.employee_count / maxCount) * 100, 2);

              return (
                <div key={item.score} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <div className="relative flex h-full w-full items-end justify-center">
                    <span className="absolute bottom-[calc(var(--bar-height)+0.5rem)] whitespace-nowrap text-xs font-bold text-slate-700 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" style={{ '--bar-height': `${height}%` } as React.CSSProperties}>{item.employee_count.toLocaleString()}</span>
                    <div
                      className="w-full max-w-20 rounded-t-lg bg-gradient-to-t from-sky-600 to-cyan-400 shadow-[0_6px_14px_rgba(14,165,233,0.18)] transition-all duration-300 group-hover:from-sky-700 group-hover:to-cyan-500 group-focus-within:from-sky-700 group-focus-within:to-cyan-500"
                      style={{ height: `${height}%` }}
                      title={`${item.employee_count.toLocaleString()} employees with satisfaction score ${item.score}`}
                      tabIndex={0}
                      aria-label={`Score ${item.score} out of 5: ${item.employee_count.toLocaleString()} employees, ${percentage.toFixed(1)} percent of the dataset`}
                    />
                  </div>
                  <span className="mt-3 text-xs font-semibold text-slate-600">{item.score}/5</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500"><span>Lower satisfaction</span><span className="font-medium text-slate-700">{totalCount.toLocaleString()} employees</span><span>Higher satisfaction</span></div>
    </div>
  );
}

export default function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [selectedCardInfo, setSelectedCardInfo] = useState<CardInfo | null>(null);

  useEffect(() => {
    Promise.all([fetchDashboardSummary(), fetchResignationPrediction()])
      .then(([summary, predictionResult]) => {
        setData(summary);
        setPrediction(predictionResult);
      })
      .catch((error) => {
        console.error('Dashboard fetch failed:', error);
      })
      .finally(() => setLoading(false));
  }, []);

  const insightCards = data
    ? [
        {
          title: 'Retention Risk',
          value: `${data.resignation_rate}%`,
          text: 'Current attrition rate indicates active retention pressure across the workforce.',
        },
        {
          title: 'Avg Satisfaction',
          value: data.average_satisfaction_score.toFixed(2),
          text: 'Moderate employee sentiment suggests room to improve engagement and morale.',
        },
        {
          title: 'Avg Monthly Salary',
          value: `$${data.average_salary.toFixed(2)}`,
          text: 'Compensation is a key retention signal and should be reviewed by department.',
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">HR Analytics POC</p>
            <h1 className="mt-2 text-4xl font-bold">Employee Overview Dashboard</h1>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/process" className="flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-800" aria-label="Open ML process and benchmark" title="View the complete ML process">
              <Workflow size={17} />
              <span>Process</span>
            </Link>
            <button type="button" onClick={() => setShowHelp((current) => !current)} className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition hover:bg-sky-700" aria-label="Open dashboard help" title="How to read this dashboard">
              <Info size={20} strokeWidth={2.5} />
            </button>
          </div>
        </header>

        {showHelp && (
          <div className="mb-6 rounded-2xl border border-sky-200 bg-sky-50 p-5 text-sm text-slate-700 shadow-sm">
            <h2 className="mb-2 text-base font-semibold text-slate-900">Dashboard guide</h2>
            <ul className="space-y-2">
              <li><strong>KPIs:</strong> show the headline employee health numbers for quick leadership review.</li>
              <li><strong>Department bars:</strong> visualize which teams have the highest employee volume.</li>
              <li><strong>Prediction signal graph:</strong> highlights retention risk factors based on attrition, satisfaction, and compensation.</li>
              <li><strong>Evidence summary:</strong> explains the business story behind the numbers for TL discussions.</li>
            </ul>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-slate-600 shadow-sm ring-1 ring-slate-200">
            Loading HR analytics dashboard...
          </div>
        ) : !data ? (
          <div className="rounded-2xl bg-rose-50 p-8 text-rose-700 shadow-sm ring-1 ring-rose-200">
            Unable to load dashboard data from the backend.
          </div>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-4">
              {[
                { label: 'Total Employees', value: data.total_employees, summary: 'All employee records in the CSV-backed workforce dataset.', detail: 'This is the total number of employee rows currently available for analysis. It is the denominator for the active, resigned, and resignation-rate metrics.', links: [{ label: 'View employee data', href: '/process#table' }, { label: 'Open process', href: '/process' }] },
                { label: 'Active Employees', value: data.active_employees, summary: 'Employees whose Resigned value is False.', detail: 'Active employees are calculated by subtracting records with Resigned=True from the full dataset. This gives the current non-resigned population represented in the historical data.', links: [{ label: 'View workforce split', href: '/process#dataset' }] },
                { label: 'Resigned', value: data.resigned_employees, summary: 'Employees whose historical outcome is Resigned=True.', detail: 'This count is the positive class used by the classification model. It is useful for understanding the outcome balance before reviewing model performance.', links: [{ label: 'Review EDA', href: '/process#eda' }] },
                { label: 'Resignation Rate', value: `${data.resignation_rate}%`, summary: 'Resigned employees as a share of the full dataset.', detail: 'The rate is calculated as resigned employees divided by total employees. It is a descriptive historical baseline, not a prediction of future turnover.', links: [{ label: 'View model results', href: '/process#results' }] },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-start justify-between gap-3"><p className="text-sm text-slate-500">{item.label}</p><InfoButton info={{ title: item.label, summary: item.summary, detail: item.detail, links: item.links }} onOpen={setSelectedCardInfo} /></div>
                  <p className="mt-3 text-3xl font-bold text-slate-900">{item.value}</p>
                </div>
              ))}
            </section>

            <section className="mt-8 grid gap-6 lg:grid-cols-3">
              {insightCards.map((card) => (
                <div key={card.title} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-start justify-between gap-3"><p className="text-sm text-slate-500">{card.title}</p><InfoButton info={{ title: card.title, summary: card.text, detail: `${card.text} This value is calculated from the complete employee dataset and should be interpreted alongside the other dashboard measures.`, links: [{ label: 'View EDA', href: '/process#eda' }, { label: 'View data table', href: '/process#table' }] }} onOpen={setSelectedCardInfo} /></div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{card.text}</p>
                </div>
              ))}
            </section>

            <section className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3"><h2 className="text-xl font-semibold">Workforce Split</h2><InfoButton info={{ title: 'Workforce Split', summary: 'Compares active and resigned employees across the full dataset.', detail: 'This ring chart shows the balance between employees with Resigned=False and Resigned=True. The center percentage is the historical resigned share.', links: [{ label: 'View dataset details', href: '/process#dataset' }, { label: 'View employee data', href: '/process#table' }] }} onOpen={setSelectedCardInfo} /></div>
                  <span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-sky-700">Dataset</span>
                </div>
                <WorkforceSplit active={data.active_employees} resigned={data.resigned_employees} />
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Attrition by Department</h2>
                    <p className="mt-1 text-sm text-slate-500">Actual resignation rate among the five largest teams</p>
                  </div>
                  <div className="flex items-center gap-3"><InfoButton info={{ title: 'Attrition by Department', summary: 'Compares historical resignation rates across the largest departments.', detail: 'Each bar shows resigned employees divided by employees in that department. Rates are more useful than raw counts when departments have different sizes.', links: [{ label: 'Review EDA', href: '/process#eda' }, { label: 'Open process', href: '/process' }] }} onOpen={setSelectedCardInfo} /><span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-orange-700">Evidence</span></div>
                </div>
                <DepartmentAttritionChart metrics={data.department_metrics} />
              </div>
            </section>

            <section className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Satisfaction Distribution</h2>
                    <p className="mt-1 text-sm text-slate-500">Employee count grouped by rounded score</p>
                  </div>
                  <div className="flex items-center gap-3"><InfoButton info={{ title: 'Satisfaction Distribution', summary: 'Groups employees by their rounded satisfaction score from 1 to 5.', detail: 'The bars show how many employees fall into each rounded satisfaction score. This describes the shape of employee sentiment but does not establish causation.', links: [{ label: 'Review EDA', href: '/process#eda' }, { label: 'View employee data', href: '/process#table' }] }} onOpen={setSelectedCardInfo} /><span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-sky-700">Evidence</span></div>
                </div>
                <SatisfactionChart distribution={data.satisfaction_distribution} />
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3"><h2 className="text-xl font-semibold">Chart Reading</h2><InfoButton info={{ title: 'Chart Reading', summary: 'Explains how to interpret the dashboard visualizations.', detail: 'Use workforce split for the baseline, department attrition for comparison across teams, and satisfaction distribution for the overall sentiment shape. Treat all three as descriptive evidence.', links: [{ label: 'Open EDA guide', href: '/process#eda' }] }} onOpen={setSelectedCardInfo} /></div>
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-amber-700">TL View</span>
                </div>
                <div className="space-y-4 text-sm leading-6 text-slate-600">
                  <p><strong className="text-slate-900">Workforce Split:</strong> establishes the active-to-resigned baseline.</p>
                  <p><strong className="text-slate-900">Department Attrition:</strong> compares resignation rates fairly, instead of comparing only department size.</p>
                  <p><strong className="text-slate-900">Satisfaction Distribution:</strong> shows whether employee sentiment is concentrated at the low, middle, or high end.</p>
                  <p className="border-t border-slate-100 pt-4 text-xs text-slate-500">These charts are calculated from the CSV-backed summary endpoint.</p>
                </div>
              </div>
            </section>

            {prediction && (
              <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">Resignation Rate Prediction</h2>
                    <p className="mt-1 text-sm text-slate-500">{prediction.model}, evaluated on {prediction.test_employees.toLocaleString()} unseen employees</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <InfoButton info={{ title: 'Resignation Rate Prediction', summary: 'Compares observed outcomes with model-generated resignation rates.', detail: 'The prediction card compares the known test-set rate, the average predicted probability, and the rate produced by the decision threshold. The supporting metrics describe model quality.', links: [{ label: 'View model results', href: '/process#results' }, { label: 'Review preprocessing', href: '/process#preprocess' }] }} onOpen={setSelectedCardInfo} />
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">Validated</span>
                  </div>
                </div>
                <PredictionChart prediction={prediction} />
                <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">The headline forecast is the average predicted probability. The threshold rate counts employees at or above {(prediction.threshold * 100).toFixed(0)}% predicted risk. Use ROC-AUC, precision, recall, and F1 to judge model quality before making HR decisions.</p>
              </section>
            )}

            {selectedCardInfo && <CardInfoModal info={selectedCardInfo} onClose={() => setSelectedCardInfo(null)} />}


            <section className="mt-8 rounded-2xl bg-slate-900 p-6 text-white shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Evidence Summary</h2>
                <span className="rounded-full bg-white/10 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-sky-200">
                  TL Summary
                </span>
              </div>

              <ul className="space-y-3 text-sm leading-6 text-slate-200">
                <li>• The company currently has <strong className="text-white">{data.resigned_employees}</strong> resigned employees out of <strong className="text-white">{data.total_employees}</strong>, which translates to a <strong className="text-white">{data.resignation_rate}%</strong> attrition rate.</li>
                <li>• The largest employee groups are in <strong className="text-white">{Object.keys(data.top_departments)[0]}</strong>, <strong className="text-white">{Object.keys(data.top_departments)[1]}</strong>, and <strong className="text-white">{Object.keys(data.top_departments)[2]}</strong>, indicating where retention focus should be targeted first.</li>
                <li>• Average satisfaction is <strong className="text-white">{data.average_satisfaction_score.toFixed(2)}</strong> out of 5, suggesting engagement is decent but not strong enough to ignore.</li>
                <li>• Average salary is <strong className="text-white">${data.average_salary.toFixed(2)}</strong> per month, which is a useful benchmark for compensation and turnover analysis.</li>
              </ul>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
