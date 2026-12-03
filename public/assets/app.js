const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('#main-nav');
if(menu&&nav){
 const closeMenu=()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');nav.classList.remove('is-open')};
 menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');nav.classList.toggle('is-open',open)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
 document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu()});
 matchMedia('(min-width:961px)').addEventListener('change',e=>{if(e.matches)closeMenu()});
}
const tabs=[...document.querySelectorAll('[data-solution]')];
const activateTab=tab=>{for(const t of tabs){const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!active}};
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>activateTab(tab));tab.addEventListener('keydown',e=>{let index;if(e.key==='ArrowRight'||e.key==='ArrowDown')index=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')index=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')index=0;else if(e.key==='End')index=tabs.length-1;else return;e.preventDefault();activateTab(tabs[index]);tabs[index].focus()})});
const filters=[...document.querySelectorAll('[data-filter]')];
filters.forEach(b=>b.addEventListener('click',()=>{filters.forEach(f=>{f.classList.toggle('active',f===b);f.setAttribute('aria-pressed',String(f===b))});let count=0;document.querySelectorAll('[data-category]').forEach(p=>{p.hidden=b.dataset.filter!=='all'&&p.dataset.category!==b.dataset.filter;if(!p.hidden)count++});const status=document.getElementById('filter-status');if(status)status.textContent=`Показано работ: ${count}`;document.dispatchEvent(new Event('screen-reflow'))}));
document.querySelectorAll('.request-form').forEach(form=>{
 const select=form.elements.service;
 const current=location.pathname.slice((document.documentElement.dataset.basePath||'').length).match(/^\/uslugi\/([^/]+)\/$/)?.[1];
 if(current&&[...select.options].some(o=>o.value===current))select.value=current;
 form.addEventListener('submit',e=>{
  e.preventDefault();if(!form.reportValidity())return;
  const phone=form.elements.phone.value.trim();
  if(phone.replace(/\D/g,'').length<10){form.elements.phone.setCustomValidity('Введите номер телефона: не менее 10 цифр.');form.elements.phone.reportValidity();return}
  const selected=select.selectedOptions[0];
  const body=`Имя: ${form.elements.name.value.trim()}\nТелефон: ${phone}\nУслуга: ${select.value?selected.textContent:'Нужна консультация'}\n\nЗадача:\n${form.elements.message.value.trim()}\n\nСогласие с политикой обработки данных на сайте подтверждено.`;
  const mailto='mailto:info@balticair.ru?subject='+encodeURIComponent('Обращение с сайта: '+(select.value?selected.textContent:'консультация'))+'&body='+encodeURIComponent(body);
  const status=form.querySelector('.form-status');status.hidden=false;status.replaceChildren();
  status.append('Письмо подготовлено. Проверьте и отправьте его в почтовом приложении. Если оно не открылось, ');
  const retry=document.createElement('a');retry.href=mailto;retry.textContent='откройте письмо ещё раз';status.append(retry,'. Можно также написать напрямую на info@balticair.ru или позвонить +7 (921) 933-06-44.');
  location.href=mailto;
 });
 form.elements.phone.addEventListener('input',()=>form.elements.phone.setCustomValidity(''));
});
