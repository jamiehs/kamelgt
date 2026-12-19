import { render, fireEvent } from '@testing-library/react';
import App from './App';
import broadcasts from './data/broadcasts';
import { getCurrentBroadcastSeason } from './helpers';

const seasonSelect = (container: HTMLElement) =>
    container.querySelector('select.broadcast-season') as HTMLSelectElement;

afterEach(() => window.history.replaceState(null, '', '/'));

test('renders without crashing', () => {
    render(<App />);
});

describe('broadcast season in the URL', () => {
    const oldSeason = broadcasts[0].id;
    const current = getCurrentBroadcastSeason(broadcasts).id;

    test('starts on the season the URL names', () => {
        window.history.replaceState(null, '', `/?season=${oldSeason}#broadcasts`);
        const { container } = render(<App />);
        expect(seasonSelect(container).value).toBe(oldSeason);
    });

    test('starts on the current season without one', () => {
        const { container } = render(<App />);
        expect(seasonSelect(container).value).toBe(current);
    });

    test('choosing a season puts it in the URL, keeping the section', () => {
        window.history.replaceState(null, '', '/#broadcasts');
        const { container } = render(<App />);
        fireEvent.change(seasonSelect(container), { target: { value: oldSeason } });
        expect(window.location.search).toBe(`?season=${oldSeason}`);
        expect(window.location.hash).toBe('#broadcasts');
    });

    test('choosing the current season takes it out again', () => {
        window.history.replaceState(null, '', `/?season=${oldSeason}`);
        const { container } = render(<App />);
        fireEvent.change(seasonSelect(container), { target: { value: current } });
        expect(window.location.search).toBe('');
    });
});
