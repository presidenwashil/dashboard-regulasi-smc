import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pie, Doughnut, Bar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { useAdapter } from '../adapter/context';
import { countBy } from '../utils';
import type { Dokumen, Sesi, UserStatsData } from '../adapter/types';
import type { Notify } from '../components/Shared';

const legendOpt = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: true, position: 'right', labels: { color: '#f8fafc', font: { size: 11, weight: 'bold' } } } },
} satisfies ChartOptions<'doughnut'>;

const barOpt = {
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: 'y',
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: '#f8fafc', font: { size: 11, weight: 'bold' } }, grid: { color: '#334155' } },
    y: { ticks: { color: '#f8fafc', font: { size: 11, weight: 'bold' } }, grid: { color: '#334155' } },
  },
} satisfies ChartOptions<'bar'>;

const ds = (labels: string[], values: number[], colors: string | string[]) => ({
  labels,
  datasets: [{ data: values, backgroundColor: colors, borderRadius: 4, borderWidth: 0 }],
});

const sortDesc = (obj: Record<string, number>): [string, number][] =>
  Object.entries(obj).sort((a, b) => b[1] - a[1]);

function Card({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={`bg-gray-800 p-5 rounded-2xl shadow-lg border border-gray-700 ${className}`}>
      <h3 className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-widest text-center">{title}</h3>
      {children}
    </div>
  );
}

interface DashboardPageProps {
  docs: Dokumen[];
  sesi: Sesi;
  notify: Notify;
}

export default function DashboardPage({ docs, sesi, notify }: DashboardPageProps) {
  const api = useAdapter();
  const [stats, setStats] = useState<UserStatsData | null>(null);

  useEffect(() => {
    api.getUserStats(sesi)
      .then(setStats)
      .catch((e: Error) => notify(e.message, true));
  }, [api, sesi, notify]);

  const agg = useMemo(() => ({
    status: sortDesc(countBy(docs, (d) => d.statusDokumen)),
    jenis: sortDesc(countBy(docs, (d) => d.jenis)),
    pemilik: sortDesc(countBy(docs, (d) => d.pemilik)),
    topUnit: sortDesc(countBy(docs.filter((d) => d.unit && d.unit !== '-'), (d) => d.unit)).slice(0, 5),
  }), [docs]);

  const userBidang = stats ? sortDesc(stats.byBidang) : [];
  const userUnit = stats ? sortDesc(stats.byUnit) : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-linear-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_20px_rgba(6,182,212,0.15)] flex flex-col items-center justify-center text-center relative overflow-hidden h-36">
            <i className="ph ph-files absolute -right-4 -bottom-4 text-8xl text-cyan-500 opacity-10" />
            <h3 className="text-gray-400 font-semibold mb-1 z-10">Total Dokumen</h3>
            <span className="text-6xl font-black z-10 text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-500">
              {docs.length}
            </span>
          </div>
          <Card title="Status Dokumen">
            <div className="relative h-48">
              <Pie data={ds(agg.status.map((x) => x[0]), agg.status.map((x) => x[1]), ['#10b981', '#f59e0b', '#64748b'])} options={legendOpt} />
            </div>
          </Card>
          <Card title="Jenis Dokumen">
            <div className="relative h-48">
              <Doughnut
                data={ds(agg.jenis.map((x) => x[0]), agg.jenis.map((x) => x[1]), ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6'])}
                options={legendOpt}
              />
            </div>
          </Card>
        </div>

        <div className="xl:col-span-3 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Pemilik Dokumen">
              <div className="relative h-56">
                <Bar data={ds(agg.pemilik.map((x) => x[0]), agg.pemilik.map((x) => x[1]), '#0ea5e9')} options={barOpt} />
              </div>
            </Card>
            <Card title="Top 5 Sub Unit">
              <div className="relative h-56">
                <Bar data={ds(agg.topUnit.map((x) => x[0]), agg.topUnit.map((x) => x[1]), '#10b981')} options={barOpt} />
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-linear-to-br from-gray-800 to-gray-900 border border-purple-500/30 rounded-2xl p-6 shadow-[0_0_20px_rgba(139,92,246,0.15)] flex flex-col items-center justify-center text-center relative overflow-hidden h-full min-h-56">
              <i className="ph ph-users-three absolute -right-4 -bottom-4 text-8xl text-purple-500 opacity-10" />
              <h3 className="text-gray-400 font-semibold mb-1 z-10">Total User Aktif</h3>
              <span className="text-6xl font-black z-10 text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-pink-500">
                {stats?.totalUser ?? 0}
              </span>
            </div>
            <Card title="User per Bidang">
              <div className="relative h-56">
                <Bar data={ds(userBidang.map((x) => x[0]), userBidang.map((x) => x[1]), '#8b5cf6')} options={barOpt} />
              </div>
            </Card>
            <Card title="User per Unit">
              <div className="relative h-56">
                <Bar data={ds(userUnit.map((x) => x[0]), userUnit.map((x) => x[1]), '#ec4899')} options={barOpt} />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}