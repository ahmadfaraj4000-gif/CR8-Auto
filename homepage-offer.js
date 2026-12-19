(() => {
  async function showOffer() {
    if (!window.cr8Supabase) return;
    const field = document.getElementById('discountCode');
    if (field?.value.trim()) return;
    const screen = field ? 'booking' : 'home';
    const { data, error } = await window.cr8Supabase.rpc('website_popup',{screen});
    const offer = data?.[0];
    if (error || !offer || !/^[A-Z][A-Z0-9]{2,19}$/.test(offer.code)) return;
    const dialog = document.getElementById('home-offer');
    if (dialog?.open) return;
    const amount = Number(offer.discount);
    if (!dialog?.showModal || !(amount > 0)) return;
    const value = offer.discount_type === 'percent' ? amount + '%' :
      amount.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(amount)?0:2});
    dialog.querySelector('h2').textContent = value + ' off';
    dialog.querySelector('code').textContent = offer.code;
    const action = dialog.querySelector('a');
    if (field) {
      if (field.value.trim()) return;
      action.textContent = 'Apply code';
      action.href = '#discountPanel';
      action.onclick = event => {
        event.preventDefault();
        dialog.close();
        field.dispatchEvent(new CustomEvent('apply-coupon',{detail:offer.code}));
      };
    } else {
      action.href = 'booking.html#coupon=' + offer.code;
    }
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target === dialog) dialog.close();
    };
    if (document.querySelector('dialog[open],.cookie-notice:not([hidden])') ||
        document.activeElement?.matches('input,textarea,select')) return;
    dialog.showModal();
  }

  function start() {
    const notice = document.querySelector('.cookie-notice');
    const open = () => showOffer().catch(() => {});
    if (!notice || notice.hidden) return open();
    const observer = new MutationObserver(() => {
      if (!notice.hidden) return;
      observer.disconnect();
      open();
    });
    observer.observe(notice, {attributes:true,attributeFilter:['hidden']});
  }

  // A page restored from the back/forward cache skips DOMContentLoaded.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    document.getElementById('home-offer')?.close();
    start();
  });

  if (document.readyState!=='complete') window.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
