// Cloudflare Turnstile: a check, usually invisible, that a person and not a program is publishing a new show or sending
// feedback, so no one can fill FreeFORM's service or flood inboxes from a script. Used by the editor and the front pages.
// The site key is public. Empty: no check, and the service doesn't ask for one until its TURNSTILE_SECRET is set.

export const TURNSTILE_SITE_KEY = '0x4AAAAAAGdM-NHlWNKFN-OC';

interface Turnstile {
  render(el: HTMLElement, o: Record<string, unknown>): string;
  remove(id: string): void;
}

let loading: Promise<Turnstile> | null = null;
const load = () => (loading ??= new Promise<Turnstile>((ok, fail) => {
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  s.async = true;
  s.onload = () => ok((window as unknown as { turnstile: Turnstile }).turnstile);
  s.onerror = () => { loading = null; fail(new TypeError('Turnstile did not load')); }; // TypeError: callers say "check your connection"
  document.head.append(s);
}));

const FAILED = {
  en: "FreeFORM couldn't check that you're a person (it does that to stop programs flooding its service). Reload the page and try again.",
  es: 'FreeFORM no pudo comprobar que eres una persona (lo hace para que ningún programa sature su servicio). Vuelve a cargar la página e inténtalo de nuevo.',
};

/** A Turnstile token for the service, or undefined when the check is off. Shows a box only if Cloudflare needs a click. */
export async function personCheck(lang: 'en' | 'es' = 'en'): Promise<string | undefined> {
  if (!TURNSTILE_SITE_KEY) return undefined;
  const ts = await load();
  return new Promise((ok, fail) => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:1000';
    document.body.append(box);
    let id = '';
    const done = () => { if (id) ts.remove(id); box.remove(); };
    id = ts.render(box, {
      sitekey: TURNSTILE_SITE_KEY, appearance: 'interaction-only', language: lang,
      callback: (token: string) => { done(); ok(token); },
      'error-callback': () => { done(); fail(new Error(FAILED[lang])); },
      'timeout-callback': () => { done(); fail(new Error(FAILED[lang])); },
    });
  });
}
