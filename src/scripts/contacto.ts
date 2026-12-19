/**
 * contacto.ts — Formulario de /contacto (simulación de envío)
 *
 * Markup en pages/contacto.astro:
 *   #nombre #email #mensaje #ubicacion   campos
 *   #submit-btn                          botón Enviar
 *   [data-contacto-reset]                botón "Enviar otro mensaje"
 *   #form-main / #form-success           estado normal / estado "enviado"
 *
 * TODO(SCATUR): reemplazar el setTimeout por un envío real (fetch / FormSubmit / EmailJS).
 */

const REQUIRED_IDS = ['nombre', 'email', 'mensaje'] as const;
const FAKE_SEND_MS = 1200;

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

/** Marca un campo vacío en rojo hasta que el usuario escribe. */
function markInvalid(el: HTMLElement): void {
  el.style.borderColor = 'var(--accent)';
  el.style.boxShadow = '0 0 0 3px rgba(230,57,70,0.1)';
  el.addEventListener(
    'input',
    () => {
      el.style.borderColor = '';
      el.style.boxShadow = '';
    },
    { once: true },
  );
}

/** Valida los campos obligatorios; devuelve true si todos tienen texto. */
function validate(): boolean {
  let valid = true;
  REQUIRED_IDS.forEach((id) => {
    const el = byId<HTMLInputElement>(id);
    if (el && !el.value.trim()) {
      markInvalid(el);
      valid = false;
    }
  });
  return valid;
}

function handleSubmit(): void {
  if (!validate()) return;

  const btn = byId<HTMLButtonElement>('submit-btn');
  if (btn) {
    btn.textContent = 'Enviando...';
    btn.style.opacity = '0.7';
    btn.disabled = true;
  }

  setTimeout(() => {
    byId('form-main')?.classList.add('hide');
    byId('form-success')?.classList.add('show');
  }, FAKE_SEND_MS);
}

function resetForm(): void {
  (['nombre', 'email', 'mensaje', 'ubicacion'] as const).forEach((id) => {
    const el = byId<HTMLInputElement>(id);
    if (el) el.value = '';
  });
  const btn = byId<HTMLButtonElement>('submit-btn');
  if (btn) {
    btn.textContent = 'Enviar';
    btn.style.opacity = '';
    btn.disabled = false;
  }
  byId('form-main')?.classList.remove('hide');
  byId('form-success')?.classList.remove('show');
}

export function initContactoForm(): void {
  if (!byId('form-main')) return;

  byId('submit-btn')?.addEventListener('click', handleSubmit);
  document.querySelector('[data-contacto-reset]')?.addEventListener('click', resetForm);

  // Enter en un campo de una línea pasa al siguiente; en el último envía.
  const inputs = [...document.querySelectorAll<HTMLInputElement>('.form-input:not(textarea):not(select)')];
  inputs.forEach((input, i) => {
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const next = inputs[i + 1];
      if (next) next.focus();
      else handleSubmit();
    });
  });
}
