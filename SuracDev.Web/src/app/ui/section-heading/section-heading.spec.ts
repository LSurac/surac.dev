import { render, screen } from '@testing-library/angular';
import { UiSectionHeading } from './section-heading';

describe('ui-section-heading', () => {
  it('is a level-two heading whose accessible name is the title without the number', async () => {
    await render(UiSectionHeading, { inputs: { number: '02', title: 'Projekte' } });

    const heading = screen.getByRole('heading', { level: 2, name: 'Projekte' });

    expect(heading).toHaveTextContent('02');
  });

  it('shows the title alone when the sections of a page are not numbered', async () => {
    await render(UiSectionHeading, { inputs: { title: 'Problem' } });

    expect(screen.getByRole('heading', { level: 2 }).textContent?.trim()).toBe('Problem');
  });
});
