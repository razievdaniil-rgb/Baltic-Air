const iconFan=(x,y)=>`<g transform="translate(${x} ${y})" fill="none" stroke="currentColor" stroke-width="2"><circle r="15"/><path d="M0-3C-18-22 16-23 9-7L3 0m0 1C29-8 12 23 2 12L0 4m-3 0C-12 29-29 1-13-3L-4 0"/><circle r="3" fill="currentColor"/></g>`;
const node=(key,x,y,label,art,path='supply',w=106,h=91)=>`<g class="air-node air-${path}" role="button" tabindex="0" aria-label="${label}" aria-pressed="false" data-flow-node="${key}" transform="translate(${x} ${y})"><rect class="air-node-bg" width="${w}" height="${h}" rx="12"/><g class="air-node-icon">${art}</g><text x="${w/2}" y="${h-15}" text-anchor="middle">${label}</text></g>`;
const grille=`<g stroke="currentColor" stroke-width="2"><rect x="34" y="14" width="38" height="24" rx="3"/><path d="M39 20h28m-28 6h28m-28 6h28"/></g>`;
const filter=`<g stroke="currentColor" stroke-width="2" fill="none"><rect x="36" y="12" width="34" height="33" rx="3"/><path d="m40 16 6 24 6-24 6 24 6-24"/></g>`;
const heater=`<g stroke="currentColor" stroke-width="2" fill="none"><rect x="35" y="12" width="36" height="33" rx="3"/><path d="M42 18v21m7-21v21m7-21v21m7-21v21M29 22h6m36 13h7"/></g>`;
export const flowSection=`<section class="v3-engineering v6-airflow" aria-labelledby="engineering-title"><div class="container">
 <div class="air-heading"><div><span class="v5-kicker">КАК РАБОТАЕТ ВЕНТИЛЯЦИЯ</span><h2 id="engineering-title">Путь воздуха. От улицы — и обратно.</h2></div><p>Выберите поток или нажмите на узел схемы, чтобы увидеть его задачу.</p></div>
 <div class="air-mode-controls" role="group" aria-label="Показать поток воздуха"><button type="button" data-air-mode="all" aria-pressed="true">Вся система</button><button type="button" data-air-mode="supply" aria-pressed="false"><i class="supply-dot"></i>Приток</button><button type="button" data-air-mode="extract" aria-pressed="false"><i class="extract-dot"></i>Вытяжка</button></div>
 <div class="air-board" data-mode="all">
 <svg class="air-desktop" viewBox="0 40 920 365" fill="none" role="group" aria-label="Интерактивная схема: синий приток слева направо, оранжевая вытяжка справа налево">
 <defs><marker id="air-blue-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="m1 1 7 4-7 4" fill="none" stroke="#3655cf" stroke-width="1.7"/></marker><marker id="air-orange-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="m1 1 7 4-7 4" fill="none" stroke="#b87940" stroke-width="1.7"/></marker></defs>
 <rect x="20" y="53" width="127" height="309" rx="18" fill="#f2f6fb"/><text class="air-zone-title" x="83" y="81" text-anchor="middle">УЛИЦА</text><path d="M47 100h70m-60 8h50" stroke="#cad7e8" stroke-width="2"/>
 <rect x="718" y="53" width="180" height="309" rx="18" fill="#f2f6fb"/><text class="air-zone-title" x="808" y="81" text-anchor="middle">ПОМЕЩЕНИЕ</text><g stroke="#becce0" stroke-width="2"><path d="M792 185h57v35h-57Zm28 35v8m-15 0h30M780 238h80m-72 0v30m64-30v30"/><circle cx="761" cy="222" r="9"/><path d="M754 236v23h16m-16-9h-8v22"/></g>
 <rect x="182" y="113" width="429" height="139" rx="16" fill="#f8faff" stroke="#e1e7f2"/><text class="air-unit-title" x="396" y="103" text-anchor="middle">ПРИТОЧНАЯ УСТАНОВКА</text>
 <g class="air-route air-supply"><path class="air-track" d="M82 168H812"/><path class="air-moving" d="M82 168H812"/><path class="air-dir" d="M155 168h23m144 0h19m114 0h18m137 0h76m45 0h34" marker-end="url(#air-blue-arrow)"/><text class="air-route-label" x="648" y="146" text-anchor="middle">Подача</text></g>
 <g class="air-route air-extract"><path class="air-track" d="M813 307H82"/><path class="air-moving" d="M813 307H82"/><path class="air-dir" d="M704 307h-75m-126 0h-70m-100 0H182" marker-end="url(#air-orange-arrow)"/><text class="air-route-label" x="298" y="284" text-anchor="middle">Удаление отработанного воздуха</text></g>
 ${node('intake',36,124,'Забор воздуха','<path d="M26 31h52m-12-8 12 8-12 8" stroke="currentColor" stroke-width="2"/>')}
 ${node('filter',204,124,'Фильтр',filter)}
 ${node('heater',348,124,'Нагреватель',heater)}
 ${node('supplyfan',492,124,'Вентилятор',iconFan(53,29))}
 ${node('diffuser',752,124,'Диффузор',grille)}
 ${node('grille',752,263,'Вытяжная решётка',grille,'extract')}
 ${node('extractfan',518,263,'Вентилятор',iconFan(53,29),'extract')}
 ${node('discharge',36,263,'Выброс наружу','<path d="M78 31H26m12-8-12 8 12 8" stroke="currentColor" stroke-width="2"/>','extract')}
 <text class="air-bottom-note" x="460" y="393" text-anchor="middle">Приток и вытяжка — отдельные каналы. Потоки показаны условно.</text>
 </svg>
 <div class="air-mobile"><div class="air-mobile-route air-supply"><strong>Улица → Помещение</strong><div class="air-mobile-chain"><button data-flow-node="filter">Фильтр</button><span>→</span><button data-flow-node="heater">Нагреватель</button><span>→</span><button data-flow-node="supplyfan">Вентилятор</button></div><button class="air-mobile-end" data-flow-node="diffuser">Через диффузор — в помещение ↓</button></div><div class="air-mobile-room"><span>Помещение</span><span>Свежий воздух поступает, отработанный удаляется</span></div><div class="air-mobile-route air-extract"><strong>Помещение → Улица</strong><div class="air-mobile-chain"><button data-flow-node="grille">Решётка</button><span>→</span><button data-flow-node="extractfan">Вентилятор</button><span>→</span><button data-flow-node="discharge">Выброс</button></div></div></div>
 </div>
 <div class="air-explainer" aria-live="polite"><div class="air-explainer-icon" aria-hidden="true">↔</div><div><h3>Два потока — один воздухообмен</h3><p>Приток подаёт подготовленный наружный воздух. Вытяжка удаляет отработанный воздух по отдельному каналу.</p></div><span class="air-explainer-hint">Нажмите на любой узел</span></div>
 <div class="air-footer"><span>Учебная схема без рециркуляции. Состав оборудования зависит от проекта.</span><a href="/uslugi/proektirovanie-ventilyatsii/">Проектирование системы ↗</a></div>
</div></section>`;
