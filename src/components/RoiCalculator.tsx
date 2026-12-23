import React, { useState } from 'react';
import { Calculator, AlertCircle, ArrowRight } from 'lucide-react';
import { formatRubFull } from '../utils/format';

interface RoiCalculatorProps {
  lang: 'ru' | 'en';
  onRequestQuote: (summary: string, estimatedBudget: number) => void;
}

const PROFILES = [
  { id: 'industrial', labelRu: 'Промышленные стоки', labelEn: 'Industrial Wastewater', baseFactor: 1.0, reagentShare: 0.35 },
  { id: 'agro', labelRu: 'Сельскохозяйственные отходы', labelEn: 'Agricultural Waste', baseFactor: 1.15, reagentShare: 0.42 },
  { id: 'mining', labelRu: 'Шахтные и карьерные воды', labelEn: 'Mining & Quarry Water', baseFactor: 1.25, reagentShare: 0.38 },
  { id: 'local', labelRu: 'Локальные очистные (ЛОС)', labelEn: 'Local Treatment Plants', baseFactor: 0.9, reagentShare: 0.3 },
];

export const RoiCalculator: React.FC<RoiCalculatorProps> = ({ lang, onRequestQuote }) => {
  const [profileId, setProfileId] = useState('industrial');
  const [dailyVolume, setDailyVolume] = useState(500);
  const [currentCostPerM3, setCurrentCostPerM3] = useState(85);
  const [penaltyPerYear, setPenaltyPerYear] = useState(3500000);

  const profile = PROFILES.find((p) => p.id === profileId) ?? PROFILES[0];

  const annualVolume = dailyVolume * 330;
  const currentAnnualOpex = annualVolume * currentCostPerM3 + penaltyPerYear;
  const estimatedAnnualSavings = Math.round(currentAnnualOpex * profile.reagentShare);
  const estimatedCapex = Math.round((14_000_000 + dailyVolume * 38_000) * profile.baseFactor);
  const paybackYears = estimatedAnnualSavings > 0 ? (estimatedCapex / estimatedAnnualSavings).toFixed(1) : '—';

  const handleSend = () => {
    const summary =
      lang === 'en'
        ? `ROI Demo Calculation: ${profile.labelEn}, volume ${dailyVolume} m³/day, current cost ${currentCostPerM3} RUB/m³, est. CAPEX ${formatRubFull(estimatedCapex)}, est. payback ~${paybackYears} yrs (requires lab test).`
        : `Расчёт из калькулятора на сайте: профиль «${profile.labelRu}», объём ${dailyVolume} м³/сут, текущие затраты ${currentCostPerM3} ₽/м³, ориентир. CAPEX ${formatRubFull(estimatedCapex)}, ориентир. окупаемость ~${paybackYears} г. (требует уточнения по ТЗ).`;
    onRequestQuote(summary, estimatedCapex);
  };

  return (
    <div className="bg-white border border-[#D8D5CE] rounded-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-[#D8D5CE] bg-[#F5F4F0]/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-[#111214] text-white flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#111214]">
              {lang === 'en'
                ? 'Economic Efficiency Estimator (Indicative Model)'
                : 'Калькулятор экономической эффективности (Демо-модель)'}
            </h3>
            <p className="text-xs text-[#57554E] mt-0.5">
              {lang === 'en'
                ? 'Preliminary projection prior to accredited laboratory sampling'
                : 'Предварительная оценка потенциала внедрения УАП до лабораторного анализа проб'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#C84B1D]/10 border border-[#C84B1D]/30 text-[#9E3712] text-xs font-mono">
          <AlertCircle className="w-3.5 h-3.5" />
          {lang === 'en' ? 'Indicative · TBD by spec' : 'Ориентировочно · по ТЗ'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 lg:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-[#D8D5CE]">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#57554E] mb-2.5">
              {lang === 'en' ? '01 / Sector Profile' : '01 / Отраслевой профиль'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PROFILES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProfileId(p.id)}
                  className={`text-left px-3.5 py-2.5 rounded-sm border text-xs font-semibold transition-colors cursor-pointer ${
                    profileId === p.id
                      ? 'bg-[#111214] border-[#111214] text-white'
                      : 'bg-[#F5F4F0] border-[#D8D5CE] text-[#3F3E3A] hover:border-[#111214]'
                  }`}
                >
                  {lang === 'en' ? p.labelEn : p.labelRu}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-medium text-[#3F3E3A]">
                {lang === 'en' ? 'Daily wastewater volume' : 'Суточный объём стоков'}
              </span>
              <span className="font-mono font-semibold text-[#111214]">{dailyVolume} м³/сут</span>
            </div>
            <input
              type="range"
              min={50}
              max={3000}
              step={50}
              value={dailyVolume}
              onChange={(e) => setDailyVolume(Number(e.target.value))}
              className="w-full accent-[#C84B1D] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#8E8A80] font-mono mt-1">
              <span>50 м³</span>
              <span>1 500 м³</span>
              <span>3 000 м³</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-medium text-[#3F3E3A]">
                {lang === 'en' ? 'Current treatment / reagent cost' : 'Текущие затраты на очистку и реагенты'}
              </span>
              <span className="font-mono font-semibold text-[#111214]">{currentCostPerM3} ₽/м³</span>
            </div>
            <input
              type="range"
              min={25}
              max={250}
              step={5}
              value={currentCostPerM3}
              onChange={(e) => setCurrentCostPerM3(Number(e.target.value))}
              className="w-full accent-[#C84B1D] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-medium text-[#3F3E3A]">
                {lang === 'en' ? 'Annual excess discharge penalties' : 'Ежегодные платежи за сверхнормативный сброс'}
              </span>
              <span className="font-mono font-semibold text-[#111214]">{formatRubFull(penaltyPerYear)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={15000000}
              step={500000}
              value={penaltyPerYear}
              onChange={(e) => setPenaltyPerYear(Number(e.target.value))}
              className="w-full accent-[#C84B1D] cursor-pointer"
            />
          </div>
        </div>

        {/* Contrast Graphite Calculation Sheet */}
        <div className="lg:col-span-5 bg-[#111214] text-[#F5F4F0] p-6 lg:p-8 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#9A968C]">
              {lang === 'en' ? 'Indicative Projection (Demo)' : 'Предварительный расчёт (Демо)'}
            </div>

            <div className="pb-4 border-b border-[#2A2D33]">
              <div className="text-xs text-[#9A968C]">
                {lang === 'en' ? 'Estimated Annual Savings Potential' : 'Потенциальная годовая экономия'}
              </div>
              <div className="text-3xl font-bold font-mono text-white mt-1.5">
                ~ {formatRubFull(estimatedAnnualSavings)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#2A2D33]">
              <div>
                <div className="text-xs text-[#9A968C]">
                  {lang === 'en' ? 'Indicative CAPEX' : 'Ориентир CAPEX'}
                </div>
                <div className="text-base font-bold font-mono text-white mt-1">
                  {formatRubFull(estimatedCapex)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9A968C]">
                  {lang === 'en' ? 'Est. Payback' : 'Окупаемость'}
                </div>
                <div className="text-base font-bold font-mono text-[#E87A4E] mt-1">
                  ~ {paybackYears} {lang === 'en' ? 'yrs' : 'лет'}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#8E8A80] leading-relaxed">
              {lang === 'en'
                ? 'Values are indicative for demonstration only. Confirmed technical and financial metrics are issued strictly after wastewater lab testing.'
                : 'Расчёт носит демонстрационный характер и не является офертой. Реальные показатели подтверждаются после анализа проб стоков заказчика.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSend}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-[#C84B1D] hover:bg-[#A63B14] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'Send Calculation to CRM' : 'Передать расчёт в CRM и запросить КП'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
