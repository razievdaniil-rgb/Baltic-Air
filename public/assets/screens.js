/* Native document flow, with the footer revealed beneath the content. */
(() => {
 const footer=document.querySelector('footer.footer');
 function resize(){
  if(footer)footer.style.setProperty('--footer-bottom',Math.min(0,innerHeight-footer.offsetHeight)+'px');
  document.documentElement.classList.add('screen-layout');
  document.documentElement.dataset.screenLayout='ready';
 }
 if(footer)new ResizeObserver(resize).observe(footer);
 window.addEventListener('resize',resize);
 (document.fonts?.ready||Promise.resolve()).then(resize);
 const descriptions={supply:'Подаёт наружный воздух. Расход рассчитываем по назначению и загрузке помещений.',extract:'Удаляет отработанный воздух, тепло и запахи. Согласуем вытяжку с объёмом притока.',measure:'Измеряем фактические расходы воздуха и регулируем систему. Результаты фиксируем в документах.'};
 const controls=[...document.querySelectorAll('[data-system]')];
 for(const button of controls)button.addEventListener('click',()=>{
  for(const item of controls)item.setAttribute('aria-pressed',String(item===button));
  document.querySelector('.v3-system-art').dataset.activeSystem=button.dataset.system;
  document.querySelector('.v3-system-explanation').textContent=descriptions[button.dataset.system];
 });
})();
