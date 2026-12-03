/* Keep semantic units within a viewport. Long collections continue on a new screen,
   rather than shrinking text, clipping it, or adding an inner vertical scrollbar. */
(() => {
 const main=document.querySelector('main');
 if(!main)return;
 const records=[];
 let ready=false;
 const vh=()=>window.innerHeight;
 const panel=element=>{element.classList.add('screen-panel');return element};
 const makePanel=(classes='')=>{const el=document.createElement('section');el.className=`screen-panel ${classes}`;return el};
 const originalRoot=element=>element.closest('.screen-panel');
 function splitProse(root){
  const fragment=document.createDocumentFragment();let section;
  for(const node of [...root.children]){
   if(node.matches('h2,.cost-table')||!section){section=makePanel('container prose prose-screen');fragment.append(section)}
   section.append(node);
  }
  root.replaceWith(fragment);
 }
 // Service pages: scope, initial data and cost are separate reading units.
 const detail=main.querySelector('.service-detail');
 let openingResult;
 if(detail){
  const blocks=[...detail.firstElementChild.children];openingResult=blocks.shift();
  const fragment=document.createDocumentFragment();
  for(const block of blocks){const el=makePanel('container service-reading');el.append(block);fragment.append(el)}
  const cost=fragment.lastElementChild;
  if(cost){cost.classList.add('screen-pair','service-cost');cost.append(detail.querySelector('.service-aside'))}
  detail.replaceWith(fragment);
 }
 const article=main.querySelector('article.article-body');
 if(article){
  const date=article.querySelector('.article-date');
  if(date)main.querySelector('.page-intro')?.append(date);
  const fragment=document.createDocumentFragment();
  for(const child of [...article.children]){
   const section=makePanel('container article-body article-screen');
   if(child.matches('section'))section.append(...child.childNodes);else section.append(child);
   fragment.append(section);
  }
  article.replaceWith(fragment);
 }
 for(const root of main.querySelectorAll(':scope > section.prose'))splitProse(root);
 // A callout is its own action screen, not an extra half-screen below a catalogue.
 for(const callout of [...main.querySelectorAll(':scope > section > .callout')]){
  const section=makePanel('container callout-screen');
  callout.parentElement.after(section);section.append(callout);
 }
 const intro=main.querySelector(':scope > .page-intro');
 if(intro){
  const opening=makePanel('opening-screen');intro.before(opening);
  const crumbs=main.querySelector(':scope > .breadcrumbs');if(crumbs)opening.append(crumbs);
  opening.append(intro);
  if(openingResult){const wrap=document.createElement('div');wrap.className='container opening-result';wrap.append(openingResult);opening.append(wrap)}
 }
 for(const root of main.children){
  if(root.matches('section'))panel(root);
 }
 // On a phone, the enquiry form and contact introduction must each fit comfortably.
 const request=main.querySelector('#request');
 let requestParts;
 if(request){
  const grid=request.querySelector('.request-grid');
  requestParts={root:request,grid,lead:grid.firstElementChild,form:grid.querySelector('form'),extra:null};
  panel(request);
 }
 const hero=main.querySelector('.project-hero');
 const heroRoute=hero?.querySelector('.hero-route');
 const heroLandscape=hero?.querySelector('.hero-landscape');
 let routeScreen;
 if(hero&&heroRoute){
  routeScreen=makePanel('hero-task-screen');
  routeScreen.hidden=true;hero.after(routeScreen);
 }
 // Register one collection per section. Items keep their nodes and state on reflow.
 const selectors=[
  '.expertise-table','.object-directory','.delivery-grid > ol',
  '.service-list','.solution-cards','.projects-grid','.document-grid',
  '.articles-grid','.cost-table','.principles-grid','.v3-task-grid','.v3-object-links',
 ];
 for(const selector of selectors)for(const collection of main.querySelectorAll(selector)){
  const root=originalRoot(collection);if(!root||records.some(r=>r.root===root))continue;
  const head=collection.querySelector(':scope > .cost-head');
  records.push({root,collection,items:[...collection.children].filter(e=>e!==head),head,extras:[],pair:false});
 }
 for(const root of main.querySelectorAll('.passport-feature,.proof-section,.solution-detail,.about-grid,.contact-grid,.service-cost,.sitemap-grid,.v3-evidence')){
  if(!root.classList.contains('screen-panel')||records.some(r=>r.root===root))continue;
  root.classList.add('screen-pair');
  records.push({root,collection:root,items:[...root.children],head:null,extras:[],pair:true});
 }
 const footer=document.querySelector('footer.footer');
 if(footer){
  const contents=footer.firstElementChild;const screen=makePanel('footer-screen');
  footer.append(screen);screen.append(contents);
  const collection=screen.querySelector('.footer-grid');
  records.push({root:screen,collection,items:[...collection.children],head:null,extras:[],pair:false});
 }
 // A single open answer prevents a FAQ from expanding into several screens.
 main.querySelectorAll('.faq-list').forEach((list,index)=>{
  const name=`screen-faq-${index}`;
  for(const item of list.querySelectorAll('details')){
   item.name=name;
   item.addEventListener('toggle',()=>{if(item.open)for(const other of list.querySelectorAll('details'))if(other!==item)other.open=false});
  }
 });
 function setCount(root,collection,count,pair){
  root.classList.toggle('screen-fragment',pair&&count===1);
  if(!pair)collection.classList.toggle('screen-collection-single',count===1);
 }
 function reset(record){
  for(const extra of record.extras)extra.remove();record.extras=[];
  for(const item of record.items)record.collection.append(item);
  record.root.classList.remove('screen-fragment');
  record.collection.classList.remove('screen-collection-single');
 }
 function paginate(record){
  reset(record);
  const {root,collection,items,head,pair}=record;
  const visible=items.filter(item=>!item.hidden);
  const template=root.cloneNode(true);
  let templateCollection=pair?template:template.querySelector(
   collection.classList.contains('expertise-table')?'.expertise-table':
   collection.classList.contains('object-directory')?'.object-directory':
   collection.tagName==='OL'?'.delivery-grid > ol':
   '.'+[...collection.classList].filter(c=>c!=='screen-collection-single').join('.'));
  if(!templateCollection)return;
  templateCollection.replaceChildren();if(head)templateCollection.append(head.cloneNode(true));
  // Filters live once, at the beginning of their catalogue.
  for(const element of template.querySelectorAll('.project-filters,#filter-status'))element.remove();
  for(const element of [template,...template.querySelectorAll('[id]')])element.removeAttribute('id');
  for(const item of items)item.remove();
  let current=root,currentCollection=collection,last=root,count=0;
  const budget=vh();
  for(const item of visible){
   currentCollection.append(item);setCount(current,currentCollection,count+1,pair);
   if(current.getBoundingClientRect().height>budget+2&&count>0){
    item.remove();setCount(current,currentCollection,count,pair);
    const next=template.cloneNode(true);panel(next);next.classList.add('screen-continuation');
    currentCollection=pair?next:next.querySelector(
     collection.classList.contains('expertise-table')?'.expertise-table':
     collection.classList.contains('object-directory')?'.object-directory':
     collection.tagName==='OL'?'.delivery-grid > ol':
     '.'+[...collection.classList].filter(c=>c!=='screen-collection-single').join('.'));
    last.after(next);record.extras.push(next);last=next;current=next;count=0;
    currentCollection.append(item);setCount(current,currentCollection,1,pair);
   }
   count++;
  }
  // Hidden filtered items remain available for the filter controls and future reflow.
  for(const item of items.filter(item=>item.hidden))collection.append(item);
 }
 function configureRequest(){
  if(!requestParts)return;
  const {root,grid,lead,form}=requestParts;
  if(requestParts.extra){root.before(lead);requestParts.extra.remove();requestParts.extra=null;grid.prepend(lead)}
  root.id='request';root.classList.remove('request-form-screen');
  if(root.getBoundingClientRect().height<=vh()+2)return;
  const leadScreen=makePanel('request-section request-contact-screen');
  const leadGrid=document.createElement('div');leadGrid.className='container request-grid';leadGrid.append(lead);leadScreen.append(leadGrid);root.before(leadScreen);
  const title=document.createElement('h2');title.className='request-compact-title';title.textContent='Подготовить обращение';form.before(title);
  root.classList.add('request-form-screen');requestParts.extra=leadScreen;
 }
 function configureHero(){
  if(!hero||!heroRoute)return;
  routeScreen.hidden=true;heroLandscape.append(heroRoute);
  hero.classList.toggle('hero-compact',vh()<760);
  if(matchMedia('(max-width:700px)').matches){
   routeScreen.hidden=false;routeScreen.append(heroRoute);
   hero.classList.add('hero-mobile-screen');
  }else hero.classList.remove('hero-mobile-screen');
 }
 function fitOpening(){
  const opening=main.querySelector('.opening-screen');
  if(!opening)return;
  const result=opening.querySelector('.opening-result');
  if(result&&opening.getBoundingClientRect().height>vh()-document.querySelector('.header').getBoundingClientRect().height+2){
   const separate=makePanel('container opening-result-screen');separate.append(...result.childNodes);opening.after(separate);result.remove();
  }
 }
 function reflow(){
  if(document.activeElement?.matches('input,textarea,select'))return;
  document.documentElement.style.setProperty('--screen-height',`${vh()}px`);
  document.documentElement.style.setProperty('--site-header-height',`${document.querySelector('.header').getBoundingClientRect().height}px`);
  document.documentElement.classList.add('screen-layout');
  for(const el of document.querySelectorAll('.request-compact-title'))el.remove();
  configureHero();configureRequest();
  for(const record of records)paginate(record);
  if(footer){
   const offset=Math.min(0,vh()-footer.getBoundingClientRect().height);
   footer.style.setProperty('--footer-bottom',`${offset}px`);
  }
  fitOpening();
  document.documentElement.dataset.screenLayout='ready';ready=true;
 }
 const descriptions={supply:'Подаёт наружный воздух. Расход рассчитываем по назначению и загрузке помещений.',extract:'Удаляет отработанный воздух, тепло и запахи. Согласуем вытяжку с объёмом притока.',measure:'Измеряем фактические расходы воздуха и регулируем систему. Результаты фиксируем в документах.'};
 const controls=[...document.querySelectorAll('[data-system]')];
 for(const button of controls)button.addEventListener('click',()=>{
  for(const item of controls)item.setAttribute('aria-pressed',String(item===button));
  document.querySelector('.v3-system-art').dataset.activeSystem=button.dataset.system;
  document.querySelector('.v3-system-explanation').textContent=descriptions[button.dataset.system];
 });

 const cutaway=document.querySelector('.cutaway-toggle');
 if(cutaway)cutaway.addEventListener('click',()=>{
  const open=cutaway.getAttribute('aria-pressed')!=='true';
  cutaway.setAttribute('aria-pressed',String(open));
  cutaway.closest('.v3-system-art').dataset.cutaway=String(open);
  cutaway.firstChild.textContent=open?'Скрыть внутренности ':'Показать внутренности ';
 });
 let timer;
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(reflow,100)};
 window.addEventListener('resize',schedule);
 document.addEventListener('screen-reflow',schedule);
 document.addEventListener('focusout',()=>{if(ready)schedule()});
 (document.fonts?.ready||Promise.resolve()).then(reflow);
})();
