import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Menu } from './Menu';

function setup() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Menu
        trigger="Add"
        items={[
          { to: '/a', label: 'First' },
          { to: '/b', label: 'Second' },
          { to: '/c', label: 'Third' },
        ]}
      />
      <button type="button">Outside</button>
    </MemoryRouter>,
  );
  const button = screen.getByRole('button', { name: 'Add' });
  return { user, button };
}

describe('Menu', () => {
  it('opens from the button and focuses the first item', async () => {
    const { user, button } = setup();
    expect(button.getAttribute('aria-expanded')).toBe('false');

    await user.click(button);

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'First' }));
  });

  it('closes on Escape and gives focus back to the button', async () => {
    const { user, button } = setup();
    await user.click(button);

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('moves with the arrow keys, Home and End', async () => {
    const { user, button } = setup();
    await user.click(button);

    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Second' }));
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Third' }));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'First' }));
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Third' }));
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'First' }));
  });

  it('closes on a click outside', async () => {
    const { user, button } = setup();
    await user.click(button);

    await user.click(screen.getByRole('button', { name: 'Outside' }));

    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('closes on Tab and keeps focus moving on from the button', async () => {
    const { user, button } = setup();
    await user.click(button);

    await user.tab();

    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Outside' }));
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes after an item is chosen and focus returns to the button', async () => {
    const { user, button } = setup();
    await user.click(button);

    await user.click(screen.getByRole('menuitem', { name: 'Second' }));

    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(button);
  });
});

describe('Menu actions', () => {
  it('an action item runs its function once, closes the menu and keeps focus on the button', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <MemoryRouter>
        <Menu
          trigger="..."
          buttonLabel="Actions"
          items={[
            { label: 'Edit', onSelect: onEdit },
            { label: 'Delete', onSelect: onDelete, tone: 'danger' },
          ]}
        />
      </MemoryRouter>,
    );
    const button = screen.getByRole('button', { name: 'Actions' });
    await user.click(button);
    expect(screen.getByRole('menuitem', { name: 'Delete' }).className).toContain('text-error-dark');

    await user.keyboard('{ArrowDown}{Enter}');

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(button);
  });
});
