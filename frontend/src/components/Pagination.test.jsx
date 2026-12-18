import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import Pagination from './Pagination';

it('supports independent pagination controls on the same page', async () => {
  const user = userEvent.setup();
  const firstPageChange = vi.fn();
  const secondPageChange = vi.fn();
  const firstLimitChange = vi.fn();
  render(
    <>
      <section aria-label="First dataset">
        <Pagination page={1} limit={10} rowCount={10}
          pagination={{ total: 25, totalPages: 3 }} disabled={false}
          onPageChange={firstPageChange} onLimitChange={firstLimitChange} />
      </section>
      <section aria-label="Second dataset">
        <Pagination page={2} limit={25} rowCount={5}
          pagination={{ total: 30, totalPages: 2 }} disabled={false}
          onPageChange={secondPageChange} onLimitChange={vi.fn()} />
      </section>
    </>
  );
  const first = within(screen.getByRole('region', { name: 'First dataset' }));
  const second = within(screen.getByRole('region', { name: 'Second dataset' }));
  expect(first.getByLabelText('Rows per page')).toHaveValue('10');
  expect(second.getByLabelText('Rows per page')).toHaveValue('25');
  expect(second.getByText('26–30 of 30')).toBeInTheDocument();
  expect(second.getByRole('button', { name: 'Next page' })).toBeDisabled();
  await user.click(first.getByRole('button', { name: 'Next page' }));
  expect(firstPageChange).toHaveBeenCalledWith(2);
  expect(secondPageChange).not.toHaveBeenCalled();
  await user.selectOptions(first.getByLabelText('Rows per page'), '50');
  expect(firstLimitChange).toHaveBeenCalledWith(50);
});
