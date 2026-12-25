import { getAbsolutePostUrl, showToast } from './utilities.js';

export function initShareActions(post) {
  const shareBar = document.getElementById('post-share-bar');
  if (!shareBar || !post) return;
  shareBar.classList.remove('hidden');

  const permanentUrl = getAbsolutePostUrl(post.id);
  const shareText = `${post.title} — Verified Details on INSARFO:`;

  shareBar.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const channel = btn.getAttribute('data-share');
      const encodedUrl = encodeURIComponent(permanentUrl);
      const encodedText = encodeURIComponent(shareText);

      if (channel === 'whatsapp') {
        window.open(`https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`, '_blank', 'noopener,noreferrer');
      } else if (channel === 'telegram') {
        window.open(`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`, '_blank', 'noopener,noreferrer');
      } else if (channel === 'facebook') {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank', 'noopener,noreferrer');
      } else if (channel === 'native') {
        if (navigator.share) {
          try {
            await navigator.share({ title: post.title, text: shareText, url: permanentUrl });
          } catch {
            // User canceled share sheet
          }
        } else {
          copyToClipboard(permanentUrl);
        }
      } else if (channel === 'copy') {
        copyToClipboard(permanentUrl);
      }
    });
  });
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Permanent URL copied to clipboard!', 'success');
  } catch {
    const input = document.createElement('input');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    input.remove();
    showToast('Permanent URL copied!', 'success');
  }
}
