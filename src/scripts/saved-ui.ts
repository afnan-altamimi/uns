import { getSaved, toggleSaved, isSaved, onStorageChange, addToPlan, inPlan } from '../lib/storage';

export function toast(msg: string) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout((el as HTMLElement & { _t?: number })._t);
  (el as HTMLElement & { _t?: number })._t = window.setTimeout(() => el.classList.remove('show'), 2200);
}

function sync() {
  document.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((b) => {
    const on = isSaved(b.dataset.save!);
    b.setAttribute('aria-pressed', String(on));
    const label = on ? b.dataset.labelOn : b.dataset.labelOff;
    if (label) {
      b.setAttribute('aria-label', label);
      const txt = b.querySelector('[data-label]');
      if (txt) txt.textContent = label;
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-plan-add]').forEach((b) => {
    const on = inPlan(b.dataset.planAdd!);
    b.setAttribute('aria-pressed', String(on));
    const txt = b.querySelector('[data-label]');
    if (txt) txt.textContent = (on ? b.dataset.labelOn : b.dataset.labelOff) ?? '';
  });
  const n = getSaved().length;
  document.querySelectorAll<HTMLElement>('[data-saved-count]').forEach((c) => {
    c.hidden = n === 0;
    c.textContent = String(n);
  });
}

/** Delegated handlers for save / add-to-plan / share buttons anywhere on the page. */
export function initSaveButtons() {
  document.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;
    const save = target.closest<HTMLButtonElement>('[data-save]');
    if (save) {
      e.preventDefault();
      toggleSaved(save.dataset.save!);
      return;
    }
    const plan = target.closest<HTMLButtonElement>('[data-plan-add]');
    if (plan) {
      e.preventDefault();
      if (!inPlan(plan.dataset.planAdd!)) {
        addToPlan([plan.dataset.planAdd!]);
        if (plan.dataset.toast) toast(plan.dataset.toast);
      }
      return;
    }
    const all = target.closest<HTMLButtonElement>('[data-plan-all]');
    if (all) {
      e.preventDefault();
      addToPlan(all.dataset.planAll!.split(',').filter(Boolean));
      if (all.dataset.toast) toast(all.dataset.toast);
      return;
    }
    const share = target.closest<HTMLButtonElement>('[data-share]');
    if (share) {
      e.preventDefault();
      const url = new URL(share.dataset.share!, location.origin).href;
      const title = share.dataset.title ?? document.title;
      try {
        if (navigator.share) await navigator.share({ title, url });
        else {
          await navigator.clipboard.writeText(url);
          toast(share.dataset.copied ?? 'Copied');
        }
      } catch {
        /* user cancelled */
      }
    }
  });
  onStorageChange(sync);
  sync();
}
