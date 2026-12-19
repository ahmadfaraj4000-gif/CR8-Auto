(() => {
  async function showOffer() {
    if (location.hash || !window.cr8Supabase) return;
    const field = document.getElementById('discountCode');
    if (field?.value.trim()) return;
    const screen = field ? 'booking' : 'home';
    const { data, error } = await window.cr8Supabase.rpc('website_popup',{screen});
    const offer = data?.[0];
    if (error || !offer || !/^[A-Z][A-Z0-9]{2,19}$/.test(offer.code)) return;
    const key = 'cr8:offer:' + offer.code;
    const dialog = document.getElementById('home-offer');
    const amount = Number(offer.discount);
    if (!dialog?.showModal || !(amount > 0) || localStorage.getItem(key)) return;
    const value = offer.discount_type === 'percent' ? amount + '%' :
      amount.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(amount)?0:2});
    dialog.querySelector('h2').textContent = value + ' off';
    dialog.querySelector('code').textContent = offer.code;
    const action = dialog.querySelector('a');
    if (field) {
      if (field.value.trim()) return;
      action.textContent = 'Apply code';
      action.href = '#discountPanel';
      action.addEventListener('click', event => {
        event.preventDefault();
        dialog.close();
        field.value = offer.code;
        field.dispatchEvent(new Event('input',{bubbles:true}));
        document.getElementById('discountPanel').open = true;
        field.focus();
      });
    } else {
      action.href = 'booking.html#coupon=' + offer.code;
    }
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    if (location.hash || document.querySelector('dialog[open],.cookie-notice:not([hidden])') ||
        document.activeElement?.matches('input,textarea,select')) return;
    dialog.showModal();
    localStorage.setItem(key,'seen');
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

  if (document.readyState!=='complete') window.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
