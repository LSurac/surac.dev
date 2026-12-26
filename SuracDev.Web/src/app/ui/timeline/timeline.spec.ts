import { render, screen, within } from '@testing-library/angular';
import { UiTimeline } from './timeline';

describe('ui-timeline', () => {
  it('lists entries with period, title, organisation, bullets and stack line', async () => {
    await render(UiTimeline, {
      inputs: {
        label: 'Berufsstationen',
        bulletsLabel: 'Aufgaben und Ergebnisse',
        entries: [
          {
            id: 1,
            period: '09/2022 – heute',
            title: 'Softwareentwickler',
            organisation: 'Beispiel GmbH',
            location: 'Musterstadt',
            summary: 'Zusammenfassung.',
            bullets: ['Erster Punkt', 'Zweiter Punkt'],
            detail: '.NET · Angular',
          },
          { id: 2, period: '2019 – 2022', title: 'Ausbildung', organisation: 'Schule', bullets: [] },
        ],
      },
    });

    const entries = within(screen.getByRole('list', { name: 'Berufsstationen' })).getAllByRole('listitem', {
      name: undefined,
    });
    const first = screen.getByRole('heading', { level: 3, name: 'Softwareentwickler' }).closest('article')!;

    expect(entries.length).toBeGreaterThanOrEqual(2);
    expect(within(first).getByText('09/2022 – heute')).toBeInTheDocument();
    expect(within(first).getByText(/Beispiel GmbH/)).toBeInTheDocument();
    expect(within(first).getByText('Zweiter Punkt')).toBeInTheDocument();
    expect(within(first).getByText('.NET · Angular')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Ausbildung' })).toBeInTheDocument();
  });

  it('opens the bullets of the first entry only and keeps the older ones one click away', async () => {
    const entry = { period: '2020', organisation: 'Beispiel GmbH' };
    await render(UiTimeline, {
      inputs: {
        label: 'Berufsstationen',
        bulletsLabel: 'Aufgaben und Ergebnisse',
        entries: [
          { ...entry, id: 1, title: 'Aktuelle Stelle', bullets: ['Neuer Punkt'] },
          { ...entry, id: 2, title: 'Frühere Stelle', bullets: ['Älterer Punkt'] },
          { ...entry, id: 3, title: 'Praktikum', bullets: [] },
        ],
      },
    });

    expect(screen.getByText('Neuer Punkt').closest('details')).toHaveAttribute('open');
    expect(screen.getByText('Älterer Punkt').closest('details')).not.toHaveAttribute('open');
    expect(screen.getAllByText('Aufgaben und Ergebnisse')).toHaveLength(2);
  });
});
