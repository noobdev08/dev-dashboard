import { useEffect, useState } from 'react';

const DEVELOPERS = [
  { id: 'DEV-001', label: 'Ava Chen · SDE2' },
  { id: 'DEV-002', label: 'Noah Patel · SDE1' },
  { id: 'DEV-003', label: 'Mia Lopez · SDE1' },
  { id: 'DEV-004', label: 'Lucas Reed · SDE2' },
  { id: 'DEV-005', label: 'Emma Roy · SDE1' },
  { id: 'DEV-006', label: 'Ishan Mehta · SDE3' },
  { id: 'DEV-007', label: 'Owen Brooks · SDE2' },
  { id: 'DEV-008', label: 'Zara Khan · SDE1' },
];

const MONTHS = [
  { value: '2026-03', label: 'March 2026' },
  { value: '2026-04', label: 'April 2026' },
];

function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [devId, setDevId] = useState('DEV-001');
  const [month, setMonth] = useState('2026-04');

  useEffect(() => {
    fetch(`http://localhost:3001/api/metrics/${devId}?month=${month}`)
      .then(res => res.json())
      .then(data => {
        setReport(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [devId, month]);

  const getActionItems = () => {
    if (!report) return [];
    const actions = [];
    const bugRate = report.metrics.bugRateRaw;
    const cycleTime = report.metrics.cycleTimeRaw;

    if (bugRate >= 0.5) {
      actions.push({
        task: "Investigate escaped bug",
        desc: "Review the root cause bucket (test gap or edge case) and add a targeted regression test before the next release."
      });
    }
    if (cycleTime > 5) {
      actions.push({
        task: "Break down ticket scope",
        desc: "Split JIRA issues into smaller sub-tasks (aim for max 2 days each) so feedback loops are faster."
      });
    }
    if (bugRate === 0 && cycleTime <= 4) {
      actions.push({
        task: "Share your workflow",
        desc: "Your metrics are strong this month. Consider running a short PR review session with junior teammates."
      });
    }
    if (actions.length === 0) {
      actions.push({
        task: "Monitor lead time",
        desc: "Work is shipping cleanly. Keep an eye on lead time — if it creeps above 4 days, check for deployment pipeline delays."
      });
    }
    return actions;
  };

  const patternColor = {
    "Healthy flow": "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    "Quality watch": "text-amber-400 bg-amber-500/10 border-amber-500/20",
    "Needs review": "text-rose-400 bg-rose-500/10 border-rose-500/20",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded border border-emerald-500/20 uppercase tracking-widest">
                Dev Productivity MVP
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              DevPerformance <span className="text-slate-500 font-light">v1.0</span>
            </h1>
            {report && !loading && (
              <p className="text-slate-400 text-lg mt-1">
                Analysis for <span className="text-white font-semibold">{report.devName}</span>
                {' '}· {report.team}
                {' '}· <span className="text-slate-500">{report.manager}</span>
              </p>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs uppercase text-slate-500 font-bold tracking-tighter">Developer</label>
              <select
                className="bg-slate-900 border border-slate-700 text-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
                value={devId}
                onChange={(e) => setDevId(e.target.value)}
              >
                {DEVELOPERS.map(d => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs uppercase text-slate-500 font-bold tracking-tighter">Month</label>
              <select
                className="bg-slate-900 border border-slate-700 text-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              >
                {MONTHS.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {loading && (
          <div className="flex items-center justify-center h-64 text-slate-500 font-mono">
            Loading metrics...
          </div>
        )}

        {!loading && report && (
          <>
            {/* Pattern Hint Badge */}
            <div className="mb-8">
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold border ${patternColor[report.patternHint] || patternColor['Healthy flow']}`}>
                <span className="w-2 h-2 rounded-full bg-current"></span>
                {report.patternHint}
              </span>
            </div>

            {/* Metric Cards */}
            <section className="mb-10">
              <h2 className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-4">This Month's Metrics</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <MetricCard title="Cycle Time" value={report.metrics.cycleTime} subtitle="In Progress → Done" color="blue" />
                <MetricCard title="Lead Time" value={report.metrics.leadTime} subtitle="PR Open → Prod" color="purple" />
                <MetricCard title="PR Throughput" value={report.metrics.throughput} subtitle="Merged PRs" color="emerald" />
                <MetricCard title="Deploy Freq." value={`${report.metrics.deploys}x`} subtitle="Prod Deployments" color="cyan" />
                <MetricCard title="Bug Rate" value={report.metrics.bugRate} subtitle="Escaped to Prod" color="rose" />
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Insight + Actions */}
              <div className="lg:col-span-2 space-y-6">
                {/* Insight */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-8 rounded-2xl shadow-xl">
                  <h3 className="text-blue-400 font-bold uppercase text-xs tracking-[0.2em] mb-4">What this means</h3>
                  <p className="text-xl font-medium leading-relaxed text-slate-100">
                    {report.summary}
                  </p>
                </div>

                {/* Actions */}
                <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl">
                  <h3 className="text-slate-400 font-bold uppercase text-xs tracking-[0.2em] mb-6">Recommended Next Steps</h3>
                  <div className="space-y-6">
                    {getActionItems().map((item, idx) => (
                      <div key={idx} className="flex gap-4 items-start group">
                        <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center flex-shrink-0 font-bold border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-white transition-all">
                          {idx + 1}
                        </div>
                        <div>
                          <h4 className="text-white font-bold text-base leading-none mb-1">{item.task}</h4>
                          <p className="text-slate-400 leading-relaxed text-sm">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="bg-slate-900/30 border border-slate-800 p-6 rounded-2xl h-fit">
                <h3 className="text-slate-500 font-bold uppercase text-xs tracking-[0.2em] mb-4">Profile</h3>
                <div className="space-y-4">
                  <ProfileStat label="Level" value={report.level} />
                  <ProfileStat label="Team" value={report.team} />
                  <ProfileStat label="Service Type" value={report.serviceType} />
                  <ProfileStat label="Manager" value={report.manager} />
                  <ProfileStat label="Month" value={MONTHS.find(m => m.value === month)?.label} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function MetricCard({ title, value, subtitle, color }) {
  const colorMap = {
    blue: 'text-blue-400',
    purple: 'text-purple-400',
    rose: 'text-rose-400',
    emerald: 'text-emerald-400',
    cyan: 'text-cyan-400',
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl hover:bg-slate-800/50 transition-all cursor-default group">
      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1 group-hover:text-slate-300">{title}</p>
      <p className={`text-2xl font-mono font-bold mb-1 ${colorMap[color]}`}>{value}</p>
      <p className="text-slate-600 text-[10px] uppercase font-bold">{subtitle}</p>
    </div>
  );
}

function ProfileStat({ label, value }) {
  return (
    <div className="border-b border-slate-800/50 pb-3 last:border-0">
      <p className="text-slate-500 text-[10px] uppercase font-black">{label}</p>
      <p className="text-slate-200 font-medium capitalize">{value}</p>
    </div>
  );
}

export default App;