const chinese = document.documentElement.lang.toLowerCase().startsWith('zh');
const copyLabel = chinese ? '複製' : 'Copy';
const copiedLabel = chinese ? '已複製' : 'Copied';

const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      textarea.remove();
      return copied;
    } catch {
      return false;
    }
  }
};

for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
  const code = pre.querySelector('code');
  if (!code || pre.querySelector('.copy-button')) continue;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';
  button.textContent = copyLabel;
  button.setAttribute('aria-label', copyLabel);

  button.addEventListener('click', async () => {
    const copied = await copyText(code.textContent ?? '');
    if (!copied) return;
    button.textContent = copiedLabel;
    button.dataset.copied = 'true';
    window.setTimeout(() => {
      button.textContent = copyLabel;
      delete button.dataset.copied;
    }, 1600);
  });

  pre.appendChild(button);
}

export {};
