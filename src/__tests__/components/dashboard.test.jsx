import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BarChart from '../../components/dashboard/BarChart';
import CategoryFilter from '../../components/dashboard/CategoryFilter';
import DataTable from '../../components/dashboard/DataTable';
import StatCard from '../../components/dashboard/StatCard';

describe('<StatCard />', () => {
  test('renders label, value and hint as an accessible group', () => {
    render(<StatCard label="Products" value={36} hint="in the catalogue" accent="cyan" />);
    const group = screen.getByRole('group', { name: 'Products' });
    expect(within(group).getByText('36')).toBeInTheDocument();
    expect(within(group).getByText('in the catalogue')).toBeInTheDocument();
    expect(group).toHaveClass('accent-cyan');
  });
  test('hint is optional', () => {
    render(<StatCard label="Orders" value="0" />);
    expect(screen.queryByText(/catalogue/)).not.toBeInTheDocument();
  });
});

describe('<BarChart />', () => {
  const data = [{ label: 'Phones', value: 50 }, { label: 'Audio', value: 25 }];
  test('exposes each bar as a labelled list item', () => {
    render(<BarChart title="Reviews" data={data} formatValue={(n) => `${n} reviews`} />);
    expect(screen.getByRole('list', { name: 'Reviews' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Phones: 50 reviews' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Audio: 25 reviews' })).toBeInTheDocument();
  });
  test('scales bars relative to the maximum', () => {
    const { container } = render(<BarChart title="Reviews" data={data} />);
    const fills = container.querySelectorAll('.bar-fill');
    expect(fills[0]).toHaveStyle({ width: '100%' });
    expect(fills[1]).toHaveStyle({ width: '50%' });
  });
  test('vertical orientation sizes by height', () => {
    const { container } = render(<BarChart title="T" data={data} orientation="vertical" />);
    expect(container.querySelector('.bar-fill')).toHaveStyle({ height: '100%' });
  });
  test('shows the empty message when every value is zero', () => {
    render(<BarChart title="Spend" data={[{ label: 'Mon', value: 0 }]} emptyMessage="Nothing yet" />);
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

describe('<CategoryFilter />', () => {
  test('marks the active category and reports clicks', async () => {
    const onChange = jest.fn();
    render(<CategoryFilter value="audio" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Audio' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Phones' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Phones' }));
    expect(onChange).toHaveBeenCalledWith('phones');
  });
});

describe('<DataTable />', () => {
  const columns = [{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price', align: 'right', render: (r) => `₹${r.price}` }];
  const rows = Array.from({ length: 12 }, (_, i) => ({ id: i, name: `Item ${String(i).padStart(2, '0')}`, price: (i + 1) * 10 }));
  const names = () => screen.getAllByRole('row').slice(1).map((r) => within(r).getAllByRole('cell')[0].textContent);

  test('renders the caption, headers and first page of rows', () => {
    render(<DataTable caption="Products" columns={columns} rows={rows} pageSize={5} />);
    expect(screen.getByRole('table', { name: 'Products' })).toBeInTheDocument();
    expect(names()).toHaveLength(5);
    expect(screen.getByText(/Page 1 of 3 · 12 rows/)).toBeInTheDocument();
  });
  test('sorts ascending then descending when a header is clicked, and announces it via aria-sort', async () => {
    const user = userEvent.setup();
    render(<DataTable caption="P" columns={columns} rows={rows} pageSize={3} />);
    const priceHeader = screen.getByRole('columnheader', { name: /price/i });
    expect(priceHeader).toHaveAttribute('aria-sort', 'none');
    await user.click(within(priceHeader).getByRole('button'));
    expect(priceHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(names()).toEqual(['Item 00', 'Item 01', 'Item 02']);
    await user.click(within(priceHeader).getByRole('button'));
    expect(priceHeader).toHaveAttribute('aria-sort', 'descending');
    expect(names()).toEqual(['Item 11', 'Item 10', 'Item 09']);
  });
  test('honours initialSort and does not mutate the rows prop', () => {
    const copy = [...rows];
    render(<DataTable caption="P" columns={columns} rows={rows} initialSort={{ key: 'price', dir: 'desc' }} pageSize={2} />);
    expect(names()).toEqual(['Item 11', 'Item 10']);
    expect(rows).toEqual(copy);
  });
  test('paginates with Previous/Next and disables them at the ends', async () => {
    const user = userEvent.setup();
    render(<DataTable caption="P" columns={columns} rows={rows} pageSize={5} />);
    const prev = screen.getByRole('button', { name: 'Previous' });
    const next = screen.getByRole('button', { name: 'Next' });
    expect(prev).toBeDisabled();
    await user.click(next);
    await user.click(next);
    expect(screen.getByText(/Page 3 of 3/)).toBeInTheDocument();
    expect(names()).toEqual(['Item 10', 'Item 11']);
    expect(next).toBeDisabled();
    await user.click(prev);
    expect(screen.getByText(/Page 2 of 3/)).toBeInTheDocument();
  });
  test('shows a friendly row when there is no data', () => {
    render(<DataTable caption="P" columns={columns} rows={[]} />);
    expect(screen.getByText(/no rows match/i)).toBeInTheDocument();
    expect(screen.getByText(/Page 1 of 1 · 0 rows/)).toBeInTheDocument();
  });
});
