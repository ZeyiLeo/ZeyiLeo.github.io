(() => {
  'use strict';

  const demo = document.querySelector('[data-commerce]');
  if (!demo) return;

  const form = demo.querySelector('[data-commerce-inputs]');
  const status = demo.querySelector('[data-commerce-status]');
  const output = name => demo.querySelector(`[data-result="${name}"]`);
  const cash = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const quantity = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
  const inputs = ['impressions', 'ctr', 'cpc', 'conversion', 'orderValue', 'organic'];
  const resultKeys = ['clicks', 'spend', 'orders', 'adRevenue', 'acos', 'tacos'];
  const chartKeys = ['adRevenue', 'organic', 'spend'];

  function updateChart(amounts) {
    const maximum = amounts ? Math.max(...chartKeys.map(key => amounts[key])) : 0;
    chartKeys.forEach(key => {
      const amount = amounts?.[key];
      demo.querySelector(`[data-amount="${key}"]`).textContent = amount === undefined ? '—' : cash.format(amount);
      const portion = maximum ? (amount / maximum) * 100 : 0;
      demo.querySelector(`[data-bar="${key}"]`).style.setProperty('--portion', `${portion}%`);
    });
  }

  function calculate() {
    const fields = inputs.map(name => form.elements[name]);
    const invalid = fields.find(field => !field.validity.valid || !Number.isFinite(field.valueAsNumber));
    if (invalid) {
      resultKeys.forEach(key => { output(key).textContent = '—'; });
      updateChart(null);
      status.textContent = `Check ${invalid.labels[0].textContent.trim()}. ${invalid.validationMessage}`;
      return;
    }

    const [impressions, ctr, cpc, conversion, orderValue, organic] = fields.map(field => field.valueAsNumber);
    const clicks = impressions * (ctr / 100);
    const spend = clicks * cpc;
    const orders = clicks * (conversion / 100);
    const adRevenue = orders * orderValue;
    const total = adRevenue + organic;
    const acos = adRevenue > 0 ? spend / adRevenue : null;
    const tacos = total > 0 ? spend / total : null;
    const formatRatio = ratio => Number.isFinite(ratio) ? percent.format(ratio) : '—';
    const values = {
      clicks: quantity.format(clicks),
      spend: cash.format(spend),
      orders: quantity.format(orders),
      adRevenue: cash.format(adRevenue),
      acos: formatRatio(acos),
      tacos: formatRatio(tacos)
    };
    resultKeys.forEach(key => { output(key).textContent = values[key]; });
    updateChart({ adRevenue, organic, spend });

    if (!total) status.textContent = 'Both cost ratios are undefined because revenue is zero.';
    else if (!adRevenue) status.textContent = `ACoS is undefined with zero ad revenue. TACoS is ${values.tacos}.`;
    else status.textContent = `Ad spend is ${values.spend}. ACoS is ${values.acos} and TACoS is ${values.tacos}.`;
  }

  form.addEventListener('input', calculate);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => requestAnimationFrame(calculate));
  calculate();
})();
