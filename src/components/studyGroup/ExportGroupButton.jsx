import React from 'react';
import { PrinterIcon } from '@heroicons/react/24/outline';
import { sortLessons } from '../../utils/lessonSortingUtils';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(value) {
  if (!value) return '';
  try {
    const d = new Date(value);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '';
  }
}

export function ExportGroupButton({ lessons = [], group }) {
  const handlePrint = () => {
    const sorted = sortLessons(lessons);
    const origin = window.location.origin;

    const rows = sorted.map((lesson, idx) => {
      const progress = group?.lesson_progress?.[lesson.id] || [];
      const current = progress.find(p => !p.completed_at);
      const completed = progress.find(p => p.completed_at);
      const member = current || completed;
      const memberName = member?.name || '—';
      const status = completed ? 'Terminé' : current ? 'En cours' : 'Libre';
      const statusColor = completed ? '#16a34a' : current ? '#2563eb' : '#9ca3af';
      const lessonUrl = `${origin}/lesson/${lesson.slug || lesson.id}`;

      return `
        <tr>
          <td class="num">${idx + 1}</td>
          <td class="lesson">
            <a href="${escapeHtml(lessonUrl)}" target="_blank">${escapeHtml(lesson.name)}</a>
            ${lesson.description ? `<div class="desc">${escapeHtml(lesson.description)}</div>` : ''}
          </td>
          <td class="member">${escapeHtml(memberName)}</td>
          <td class="status"><span class="badge" style="background:${statusColor}">${escapeHtml(status)}</span></td>
          <td class="date">${completed ? formatDate(completed.completed_at) : ''}</td>
        </tr>`;
    }).join('');

    const total = sorted.length;
    const claimed = sorted.filter(l => (group?.lesson_progress?.[l.id] || []).length > 0).length;
    const done = sorted.filter(l => (group?.lesson_progress?.[l.id] || []).some(p => p.completed_at)).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Groupe d'étude — ${escapeHtml(group?.book?.name || '')}</title>
<style>
  @page { margin: 1.5cm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937; margin: 0; padding: 24px; }
  .header { text-align: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #2563eb; }
  .header h1 { font-size: 22px; margin: 0 0 6px; color: #1e3a8a; }
  .header .meta { font-size: 13px; color: #6b7280; }
  .stats { display: flex; justify-content: center; gap: 32px; margin: 16px 0 24px; }
  .stat { text-align: center; }
  .stat .val { font-size: 24px; font-weight: 700; color: #2563eb; }
  .stat .lbl { font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
  .progress-wrap { max-width: 300px; margin: 0 auto 24px; }
  .progress-bar { height: 8px; background: #e5e7eb; border-radius: 999px; overflow: hidden; }
  .progress-fill { height: 100%; background: linear-gradient(90deg, #2563eb, #1d4ed8); border-radius: 999px; }
  .progress-label { text-align: center; font-size: 12px; color: #6b7280; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  thead th { background: #1e3a8a; color: #fff; padding: 10px 12px; text-align: left; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.4px; }
  thead th:first-child { border-radius: 8px 0 0 0; }
  thead th:last-child { border-radius: 0 8px 0 0; }
  tbody tr { border-bottom: 1px solid #e5e7eb; }
  tbody tr:nth-child(even) { background: #f9fafb; }
  tbody td { padding: 10px 12px; vertical-align: top; }
  .num { text-align: center; color: #9ca3af; font-weight: 600; width: 36px; }
  .lesson a { color: #2563eb; text-decoration: none; font-weight: 600; }
  .lesson a:hover { text-decoration: underline; }
  .desc { font-size: 11px; color: #6b7280; margin-top: 2px; }
  .member { font-weight: 500; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; color: #fff; font-size: 11px; font-weight: 600; }
  .date { color: #6b7280; white-space: nowrap; }
  .footer { margin-top: 24px; text-align: center; font-size: 11px; color: #9ca3af; }
  @media print { body { padding: 0; } .no-print { display: none; } }
</style>
</head>
<body>
  <div class="header">
    <h1>Groupe d'étude — ${escapeHtml(group?.book?.name || '')}</h1>
    <div class="meta">
      ${group?.objective ? escapeHtml(group.objective) + ' · ' : ''}
      Créé par ${escapeHtml(group?.owner_name || '')}
      ${group?.end_date ? ' · Échéance : ' + formatDate(group.end_date) : ''}
    </div>
  </div>

  <div class="stats">
    <div class="stat"><div class="val">${total}</div><div class="lbl">Total</div></div>
    <div class="stat"><div class="val">${claimed}</div><div class="lbl">Pris</div></div>
    <div class="stat"><div class="val">${done}</div><div class="lbl">Terminés</div></div>
    <div class="stat"><div class="val">${pct}%</div><div class="lbl">Progression</div></div>
  </div>

  <div class="progress-wrap">
    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div class="progress-label">${done} / ${total} cours terminés</div>
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Cours</th>
        <th>Étudiant</th>
        <th>Statut</th>
        <th>Date</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="footer">
    Document généré le ${new Date().toLocaleDateString('fr-FR')} depuis Torademy
  </div>

  <script>
    window.onload = () => setTimeout(() => window.print(), 300);
  </script>
</body>
</html>`;

    const w = window.open('', '_blank');
    if (!w) {
      alert('Veuillez autoriser les pop-ups pour imprimer le tableau.');
      return;
    }
    w.document.write(html);
    w.document.close();
  };

  return (
    <button
      onClick={handlePrint}
      className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
      title="Imprimer / exporter la liste des cours"
    >
      <PrinterIcon className="w-5 h-5 mr-2" />
      Imprimer la liste
    </button>
  );
}
