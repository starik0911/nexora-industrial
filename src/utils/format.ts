import * as XLSX from 'xlsx';
import type { EnterpriseLead, PartnerLead } from '../types';

export function formatRub(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(2)} млрд ₽`;
  }
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)} млн ₽`;
  }
  return `${amount.toLocaleString('ru-RU')} ₽`;
}

export function formatRubFull(amount: number): string {
  return `${Math.round(amount).toLocaleString('ru-RU')} ₽`;
}

export function generateEnterpriseProposalText(ent: EnterpriseLead): string {
  const today = new Date().toLocaleDateString('ru-RU');
  return `ПРЕДВАРИТЕЛЬНОЕ КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ (ДЕМО-ШАБЛОН)
Дата: ${today}
Исх. № NEX-UAP-${ent.id.toUpperCase()}

Кому: ${ent.name}
Контактное лицо: ${ent.contactName} (${ent.contactRole})
Регион: ${ent.region} | Отрасль: ${ent.industry}

1. РЕЗЮМЕ ЗАДАЧИ И ПРЕДВАРИТЕЛЬНЫЙ АНАЛИЗ
По результатам предварительного анализа профиля предприятия выявлена потенциальная потребность в модернизации узла очистки промышленных стоков / переработки отходов:
${ent.aiNeedAnalysis}

Ключевые факторы:
${ent.painPoints.map((p, i) => `  ${i + 1}. ${p}`).join('\n')}

2. ПРЕДЛАГАЕМОЕ ТЕХНОЛОГИЧЕСКОЕ РЕШЕНИЕ
Рекомендуемое направление: ${ent.recommendedSolution}
Технологическая база: Установка активации процессов (УАП) — модульное исполнение для промышленного внедрения.

*Примечание: точная производительность, энергопотребление и подтверждённые характеристики определяются после получения опросного листа и лабораторных проб стоков заказчика.*

3. ОРИЕНТИРОВОЧНЫЙ БЮДЖЕТ И ЭТАПЫ ВНЕДРЕНИЯ
• Ориентировочный бюджет проекта (требует уточнения по ТЗ): ${formatRubFull(ent.estimatedBudget)}
• Этап 1: Обследование площадки и анализ проб стоков (1–2 недели)
• Этап 2: Подбор конфигурации и технико-экономическое обоснование
• Этап 3: Пилотное тестирование / поставка и пусконаладка комплекса УАП

4. СЛЕДУЮЩИЙ ШАГ
Предлагаем провести 30-минутную техническую онлайн-консультацию с инженерами-технологами NEXORA INDUSTRIAL для согласования опросного листа.

С уважением,
Коммерческая служба NEXORA INDUSTRIAL
Email: industrial@nexora-demo.example.ru`;
}

export function generatePartnerProposalText(prt: PartnerLead): string {
  const today = new Date().toLocaleDateString('ru-RU');
  return `ПРЕДЛОЖЕНИЕ О КОММЕРЧЕСКОМ ПАРТНЁРСТВЕ (ДЕМО-ШАБЛОН)
Дата: ${today}
Исх. № NEX-PRT-${prt.id.toUpperCase()}

Кому: ${prt.name}
Категория: ${prt.category}
Контактное лицо: ${prt.contactName} (${prt.contactRole})
Регион: ${prt.region}

1. СУТЬ ПАРТНЁРСТВА
Команда NEXORA INDUSTRIAL развивает коммерческую экосистему внедрения промышленной технологии очистки воды и переработки отходов УАП.

Предлагаемый формат взаимодействия:
${prt.cooperationFormat}

2. ПОТЕНЦИАЛ СИНЕРГИИ
${prt.aiSynergyAnalysis}

• Ориентировочный годовой потенциал совместных проектов (демо-оценка): ${formatRubFull(prt.estimatedAnnualVolume)}

3. УСЛОВИЯ СОТРУДНИЧЕСТВА (ОБСУЖДАЮТСЯ ИНДИВИДУАЛЬНО)
• Предоставление технических материалов, опросных листов и инженерной поддержки пресейла;
• Прозрачная модель вознаграждения (агентский % / дилерская скидка / субподряд на СМР и ПНР);
• Закрепление клиентов и проектов в единой CRM-системе NEXORA INDUSTRIAL.

4. СЛЕДУЮЩИЙ ШАГ
Предлагаем провести вводную встречу для обсуждения пилотных объектов в вашем регионе.

С уважением,
Департамент партнёрских программ NEXORA INDUSTRIAL`;
}

export function exportRowsToCsv(filename: string, rows: Record<string, string | number | boolean>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [
    headers.map(escape).join(';'),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(';')),
  ].join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportRowsToXlsx(filename: string, sheetName: string, rows: Record<string, string | number | boolean>[]) {
  if (!rows.length) return;
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
