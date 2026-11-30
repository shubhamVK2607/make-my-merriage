// One test per Log in and Sign up frame from Stitch (plan auth.md section 8). The API is replaced by
// a fake, so each state can be shown on purpose.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/apiFetch';
import { login, signup } from './api';
import { AuthPage } from './AuthPage';

vi.mock('./api', () => ({ login: vi.fn(), signup: vi.fn(), getMe: vi.fn(), logout: vi.fn() }));
const loginMock = vi.mocked(login);
const signupMock = vi.mocked(signup);

function renderAuth(state?: unknown, pathname = '/app/login') {
  const router = createMemoryRouter(
    [
      { path: '/app/login', element: <AuthPage mode="login" /> },
      { path: '/app/signup', element: <AuthPage mode="signup" /> },
      { path: '/app/setup', element: <p>Setup page</p> },
    ],
    { initialEntries: [{ pathname, state }] },
  );
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

const emailInput = () => screen.getByLabelText('Email') as HTMLInputElement;
const passwordInput = () => screen.getByLabelText('Password') as HTMLInputElement;
const submitButton = () => screen.getByRole('button', { name: /^Log/ }) as HTMLButtonElement;

async function fillAndSend(user: ReturnType<typeof userEvent.setup>) {
  await user.type(emailInput(), 'riya@example.com');
  await user.type(passwordInput(), 'password1234');
  await user.click(submitButton());
}

beforeEach(() => {
  loginMock.mockReset();
  signupMock.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('AuthPage, Log in', () => {
  it('switch changes the address and the heading, and keeps the typed email', async () => {
    const user = userEvent.setup();
    const router = renderAuth();
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeTruthy();

    await user.type(emailInput(), 'riya@example.com');
    await user.click(screen.getByRole('link', { name: 'Sign up' }));
    expect(router.state.location.pathname).toBe('/app/signup');
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeTruthy();

    await user.click(screen.getAllByRole('link', { name: 'Log in' })[0]!);
    expect(router.state.location.pathname).toBe('/app/login');
    expect(emailInput().value).toBe('riya@example.com');
  });

  it('field errors: empty password and a bad email, and nothing is sent', async () => {
    const user = userEvent.setup();
    renderAuth();

    await user.type(emailInput(), 'riya@');
    await user.click(submitButton());

    expect(await screen.findByText('Enter a valid email address')).toBeTruthy();
    expect(screen.getByText('Enter your password')).toBeTruthy();
    expect(emailInput().getAttribute('aria-invalid')).toBe('true');
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('wrong password: red banner, red border on both fields, values kept', async () => {
    loginMock.mockRejectedValue(new ApiError(401, { code: 'INVALID_CREDENTIALS', message: 'x' }));
    const user = userEvent.setup();
    renderAuth();

    await fillAndSend(user);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('That email or password is not right. Please try again.');
    expect(emailInput().value).toBe('riya@example.com');
    expect(passwordInput().value).toBe('password1234');
    expect(emailInput().getAttribute('aria-invalid')).toBe('true');
    expect(passwordInput().getAttribute('aria-invalid')).toBe('true');
    // The clicked button was disabled while sending, so focus comes back to the form.
    expect(document.activeElement).toBe(emailInput());
  });

  it('too many attempts: banner, disabled button and a countdown that ends', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    loginMock.mockRejectedValue(
      new ApiError(429, { code: 'RATE_LIMITED', message: 'x' }, 14 * 60 + 32),
    );
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderAuth();

    await fillAndSend(user);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Too many attempts. Please try again in 15 minutes.');
    expect(submitButton().disabled).toBe(true);
    expect(screen.getByRole('timer').textContent).toBe('You can try again in 14:32');

    await act(async () => {
      await vi.advanceTimersByTimeAsync((14 * 60 + 32) * 1000);
    });

    expect(submitButton().disabled).toBe(false);
    expect(screen.queryByRole('timer')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('loading: fields read-only, button disabled with "Logging in...", a second click sends nothing', async () => {
    loginMock.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    renderAuth();

    await fillAndSend(user);

    expect(await screen.findByText('Logging in...')).toBeTruthy();
    expect(submitButton().disabled).toBe(true);
    expect(emailInput().readOnly).toBe(true);
    expect(passwordInput().readOnly).toBe(true);

    await user.click(submitButton());
    expect(loginMock).toHaveBeenCalledTimes(1);
  });

  it('session ended: the grey banner shows only when the router state says so', async () => {
    const router = renderAuth({ sessionEnded: true });
    const note = await screen.findByText('Your session has ended. Please log in again.');
    expect(note.closest('[role="status"]')).not.toBeNull();
    // The note is cleared from the history, so a reload does not show it again.
    expect(router.state.location.state).toBeNull();

    cleanup();
    renderAuth();
    expect(screen.queryByText('Your session has ended. Please log in again.')).toBeNull();
  });

  it('server error: red banner and the values kept', async () => {
    loginMock.mockRejectedValue(new ApiError(500, { code: 'SERVER_ERROR', message: 'x' }));
    const user = userEvent.setup();
    renderAuth();

    await fillAndSend(user);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Something went wrong on our side. Please try again.');
    expect(emailInput().value).toBe('riya@example.com');
    expect(passwordInput().value).toBe('password1234');
  });

  it('"Forgot password?" shows the coming-soon note and stays on the page', async () => {
    const user = userEvent.setup();
    const router = renderAuth();

    await user.click(screen.getByRole('button', { name: 'Forgot password?' }));

    const note = screen.getByText('Coming soon. Password reset is not ready yet.');
    expect(note.closest('[role="status"]')).not.toBeNull();
    expect(router.state.location.pathname).toBe('/app/login');
  });
});

describe('AuthPage, Sign up', () => {
  const nameInput = () => screen.getByLabelText('Your name') as HTMLInputElement;
  const createButton = () => screen.getByRole('button', { name: /^Creat/ }) as HTMLButtonElement;

  async function fillSignup(user: ReturnType<typeof userEvent.setup>, password = 'secret123x') {
    await user.type(nameInput(), 'Riya Sharma');
    await user.type(emailInput(), 'riya@example.com');
    await user.type(passwordInput(), password);
    await user.click(createButton());
  }

  it('field errors: an empty form shows a message under each field, and nothing is sent', async () => {
    const user = userEvent.setup();
    renderAuth(undefined, '/app/signup');

    await user.click(createButton());

    expect(await screen.findByText('Enter your name')).toBeTruthy();
    expect(screen.getByText('Enter a valid email address')).toBeTruthy();
    expect(screen.getByText('Create a password')).toBeTruthy();
    expect(signupMock).not.toHaveBeenCalled();
  });

  it('weak password: the red line, a red cross on "8 or more characters", and nothing is sent', async () => {
    const user = userEvent.setup();
    renderAuth(undefined, '/app/signup');

    await fillSignup(user, 'abc');

    expect(
      await screen.findByText('Use at least 8 characters, with a letter and a number.'),
    ).toBeTruthy();
    const lengthRule = screen.getByText('8 or more characters').closest('li');
    expect(lengthRule?.getAttribute('data-state')).toBe('failed');
    expect(passwordInput().getAttribute('aria-invalid')).toBe('true');
    expect(signupMock).not.toHaveBeenCalled();
  });

  it('email already used: the line under Email, and "Log in instead" opens Log in with the email', async () => {
    signupMock.mockRejectedValue(new ApiError(409, { code: 'EMAIL_EXISTS', message: 'x' }));
    const user = userEvent.setup();
    const router = renderAuth(undefined, '/app/signup');

    await fillSignup(user);

    const link = await screen.findByRole('link', { name: 'Log in instead' });
    expect(link.parentElement?.textContent).toContain('An account with this email already exists.');
    expect(emailInput().getAttribute('aria-invalid')).toBe('true');

    await user.click(link);
    expect(router.state.location.pathname).toBe('/app/login');
    expect(emailInput().value).toBe('riya@example.com');
  });

  it('a send refused for another reason: typing a weak password shows no red until the next send', async () => {
    signupMock.mockRejectedValue(new ApiError(409, { code: 'EMAIL_EXISTS', message: 'x' }));
    const user = userEvent.setup();
    renderAuth(undefined, '/app/signup');

    await fillSignup(user);
    await screen.findByRole('link', { name: 'Log in instead' });

    await user.clear(passwordInput());
    await user.type(passwordInput(), 'abc');

    const lengthRule = screen.getByText('8 or more characters').closest('li');
    expect(lengthRule?.getAttribute('data-state')).toBe('open');
    expect(screen.queryByText('Use at least 8 characters, with a letter and a number.')).toBeNull();
    expect(passwordInput().getAttribute('aria-invalid')).not.toBe('true');

    // Sending it now refuses the password, so the red shows.
    await user.click(createButton());
    expect(
      await screen.findByText('Use at least 8 characters, with a letter and a number.'),
    ).toBeTruthy();
    expect(lengthRule?.getAttribute('data-state')).toBe('failed');
  });

  it('too many attempts: the banner and a disabled button', async () => {
    signupMock.mockRejectedValue(new ApiError(429, { code: 'RATE_LIMITED', message: 'x' }, 3600));
    const user = userEvent.setup();
    renderAuth(undefined, '/app/signup');

    await fillSignup(user);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Too many sign-up attempts. Please try again in an hour.');
    expect(createButton().disabled).toBe(true);
  });

  it('loading: fields read-only, "Creating your account...", a second click sends nothing', async () => {
    signupMock.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    renderAuth(undefined, '/app/signup');

    await fillSignup(user);

    expect(await screen.findByText('Creating your account...')).toBeTruthy();
    expect(createButton().disabled).toBe(true);
    expect(nameInput().readOnly).toBe(true);
    expect(emailInput().readOnly).toBe(true);
    expect(passwordInput().readOnly).toBe(true);

    await user.click(createButton());
    expect(signupMock).toHaveBeenCalledTimes(1);
  });

  it('server error: red banner and the values kept', async () => {
    signupMock.mockRejectedValue(new ApiError(500, { code: 'SERVER_ERROR', message: 'x' }));
    const user = userEvent.setup();
    renderAuth(undefined, '/app/signup');

    await fillSignup(user);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Something went wrong on our side. Please try again.');
    expect(nameInput().value).toBe('Riya Sharma');
    expect(emailInput().value).toBe('riya@example.com');
    expect(passwordInput().value).toBe('secret123x');
  });
});
