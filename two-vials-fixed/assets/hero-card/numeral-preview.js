/* Review links render a chosen numeral on the complete site. */
const numeralStyle = new URLSearchParams(location.search).get('numeral');
if (/^0[1-8]$/.test(numeralStyle)) {
  for (const numeral of document.querySelectorAll('[data-hero-numeral]')) {
    numeral.src = 'assets/hero-card/lettering/25-' + numeralStyle + '.webp';
  }
}

// Preserve readable live text while the dimensional lettering loads.
for (const image of document.querySelectorAll('.pep-metal-type img')) {
  const showLettering = () => image.parentElement.setAttribute('data-metal-ready', '');
  if (image.complete && image.naturalWidth) showLettering();
  else image.addEventListener('load', showLettering, { once: true });
}
