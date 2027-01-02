import { createSignal, onCleanup } from 'solid-js';
import { site } from '../../shared/content';

type TurnstileApi = {
  render: (element: HTMLElement, options: {
    sitekey: string;
    action: string;
    appearance: 'interaction-only';
    theme: 'light';
    callback: (token: string) => void;
    'error-callback': () => void;
    'expired-callback': () => void;
  }) => string;
  remove: (id: string) => void;
};

type TurnstileWindow = Window & { turnstile?: TurnstileApi };
let loading: Promise<TurnstileApi> | undefined;

export function loadTurnstile() {
  const browser = window as TurnstileWindow;
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      loading = undefined;
      reject(new Error('Verification could not load.'));
    };
    const timer = window.setTimeout(fail, 12_000);
    script.onload = () => {
      if (!browser.turnstile) { fail(); return; }
      clearTimeout(timer);
      resolve(browser.turnstile);
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loading;
}

export function createTurnstile(action: string, container: () => HTMLElement) {
  const [token, setToken] = createSignal('');
  const [error, setError] = createSignal(false);
  let removeWidget: (() => void) | undefined;
  let version = 0;
  let started = false;

  function clear() {
    version++;
    started = false;
    removeWidget?.();
    removeWidget = undefined;
    setToken('');
    setError(false);
  }

  async function retry() {
    clear();
    if (!site.turnstileSiteKey) return;
    started = true;
    const current = version;
    try {
      const api = await loadTurnstile();
      if (current !== version) return;
      const widget = api.render(container(), {
        sitekey: site.turnstileSiteKey,
        action,
        // Hidden unless Cloudflare needs the visitor to do something.
        appearance: 'interaction-only',
        theme: 'light',
        callback: value => { if (current === version) setToken(value); },
        'error-callback': () => { if (current === version) { setToken(''); setError(true); } },
        'expired-callback': () => { if (current === version) setToken(''); },
      });
      removeWidget = () => api.remove(widget);
    } catch {
      if (current === version) setError(true);
    }
  }

  function start() {
    if (site.turnstileSiteKey && !started) void retry();
  }

  onCleanup(clear);
  return { clear, error, retry, start, token };
}

