/* Visual studies only. The production sidebar does not load this file. */
(function (root) {
  const line = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const icons = {
    a: {
      home: line('<path d="m4 10 8-6.5 8 6.5v9a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"/>'),
      operator: line('<rect x="4" y="5" width="13" height="16" rx="2.5"/><path d="M9 2h9a3 3 0 0 1 3 3v11"/><circle cx="10.5" cy="11" r="2.3"/><path d="M7 17c.5-2.9 6.5-2.9 7 0"/>'),
      reminders: line('<path d="M5 17.5h14l-1.6-2.2V10a5.4 5.4 0 0 0-10.8 0v5.3zM10 20.5h4M12 2v2.5"/>'),
      settings: line('<path d="M4 6h3m5 0h8M4 12h9m5 0h2M4 18h3m5 0h8"/><circle cx="9.5" cy="6" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/><circle cx="9.5" cy="18" r="2.5"/>')
    },
    b: {
      home: line('<path class="wash" d="m4 10 8-6 8 6v9H4z"/><path d="m3.5 10 8.5-6.5 8.5 6.5M5 9v10a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9M9.5 20.5v-6h5v6"/>'),
      operator: line('<rect class="wash" x="4" y="3.5" width="16" height="17" rx="3"/><rect x="4" y="3.5" width="16" height="17" rx="3"/><circle cx="10" cy="9.5" r="2"/><path d="M6.8 16c.5-2.6 5.9-2.6 6.4 0M16 8h1M16 12h1M16 16h1"/>'),
      reminders: line('<path class="wash" d="M5 17.5h14l-1.5-3V10a5.5 5.5 0 0 0-11 0v4.5z"/><path d="M5 17.5h14l-1.5-3V10a5.5 5.5 0 0 0-11 0v4.5zM10 20.5h4M12 2v2.5"/>'),
      settings: line('<circle class="wash" cx="12" cy="12" r="7.5"/><path d="m9 3-.6 2.1-2 .9-1.9-.5L3 8l1.5 1.6v2.3L3 13.5 4.5 16l2-.4 1.9 1L9 19h3l.7-2.4 1.9-1 1.9.4 1.5-2.5-1.5-1.6V9.6L18 8l-1.5-2.5-1.9.5-2-.9L12 3z" transform="translate(1.5 1)"/><circle cx="12" cy="12" r="2.5"/>')
    },
    c: {
      home: line('<path d="m3.5 10 8.5-7 8.5 7M5.5 9v11h5v-6h3v6h5V9"/>'),
      operator: line('<path d="M5 3.5h10l4 4v13H5zM15 3.5v4h4"/><circle cx="11.5" cy="11" r="2"/><path d="M8 17c.5-2.7 6.5-2.7 7 0"/>'),
      reminders: line('<path d="M5 18h14l-2-3v-5a5 5 0 0 0-10 0v5zM10 21h4M12 2v3M3 6l1.5-1.5M21 6l-1.5-1.5"/>'),
      settings: line('<path d="M6 3v4m0 5v9M12 3v10m0 5v3M18 3v4m0 5v9"/><rect x="3.5" y="7" width="5" height="5" rx="1"/><rect x="9.5" y="13" width="5" height="5" rx="1"/><rect x="15.5" y="7" width="5" height="5" rx="1"/>')
    }
  };
  const toggle = line('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M5.7 8h.6m-.6 4h.6m-.6 4h.6"/>');
  const css = `
    body[data-sidebar-study] .app-shell { grid-template-columns:clamp(176px,15.55vw,232px) minmax(0,1fr); }
    body[data-sidebar-study].sidebar-collapsed .app-shell { grid-template-columns:76px minmax(0,1fr); }
    body[data-sidebar-study] .sidebar { padding:28px 12px 20px; border:0; border-radius:16px; box-shadow:none; }
    body[data-sidebar-study] .sidebar-toggle { width:52px; height:44px; color:var(--study-muted); }
    body[data-sidebar-study] .sidebar svg { width:22px; height:22px; flex-shrink:0; }
    body[data-sidebar-study] .sidebar .wash { fill:currentColor; fill-opacity:.1; stroke:none; }
    body[data-sidebar-study] .nav-list { display:flex; flex:1; flex-direction:column; gap:10px; margin-top:50px; min-height:0; }
    body[data-sidebar-study] .nav-item { height:52px; min-height:52px; flex-shrink:0; padding:0 15px; gap:14px; border:0; border-radius:10px; color:var(--study-muted); box-shadow:none; }
    body[data-sidebar-study] .nav-item span { font-size:14px; font-weight:500; letter-spacing:.015em; }
    body[data-sidebar-study] .nav-item.active { color:var(--study-text); background:var(--study-active); }
    body[data-sidebar-study] .nav-item.active span { font-weight:600; }
    body[data-sidebar-study] .nav-item:hover { color:var(--study-text); background:var(--study-hover); }
    body[data-sidebar-study] .nav-item.active:hover { background:var(--study-active); }
    body[data-sidebar-study] .nav-item:active { transform:scale(.98); }
    body[data-sidebar-study] { --study-text:#f4f4f2; --study-muted:#c1c0bc; --study-active:rgba(255,255,255,.12); --study-hover:rgba(255,255,255,.065); }
    [data-appearance=light] body[data-sidebar-study] { --study-text:#353631; --study-muted:#696a63; --study-active:rgba(79,73,61,.085); --study-hover:rgba(79,73,61,.045); }
    body[data-sidebar-study=a] .sidebar { background:linear-gradient(155deg,rgba(128,120,105,.12),transparent 58%),rgba(44,44,42,.72); backdrop-filter:blur(20px) saturate(115%); }
    [data-appearance=light] body[data-sidebar-study=a] .sidebar { background:linear-gradient(155deg,rgba(255,255,255,.32),transparent 58%),rgba(231,227,219,.72); }
    body[data-sidebar-study=a] .nav-item[data-view=settings],body[data-sidebar-study=b] .nav-item[data-view=settings] { margin-top:auto; }
    body[data-sidebar-study=b] .app-shell { grid-template-columns:clamp(184px,16.1vw,240px) minmax(0,1fr); }
    body[data-sidebar-study=b] .sidebar { border-radius:22px; background:#272724; box-shadow:0 12px 40px #00000016; backdrop-filter:none; }
    body[data-sidebar-study=b] .nav-list { gap:7px; margin-top:62px; }
    body[data-sidebar-study=b] .nav-item { border-radius:13px; height:54px; }
    body[data-sidebar-study=b] .nav-item.active { color:#e4c790; background:#a894691f; }
    [data-appearance=light] body[data-sidebar-study=b] .sidebar { background:#fbf8f2; box-shadow:0 12px 40px #55432209; }
    [data-appearance=light] body[data-sidebar-study=b] .nav-item.active { color:#725625; background:#eae1cf; }
    body[data-sidebar-study=c] .sidebar { border-radius:8px; background:linear-gradient(160deg,#292d2eaa,#181b1ced); backdrop-filter:blur(16px); }
    body[data-sidebar-study=c] .nav-list { gap:18px; margin-top:100px; }
    body[data-sidebar-study=c] .nav-item { border-radius:6px; height:58px; }
    body[data-sidebar-study=c] .nav-item svg { stroke-width:1.6; }
    body[data-sidebar-study=c] .nav-item.active { color:#e3eef0; background:#8daabf20; }
    [data-appearance=light] body[data-sidebar-study=c] .sidebar { background:linear-gradient(160deg,#e9e9e3dd,#dedfd9cc); }
    [data-appearance=light] body[data-sidebar-study=c] .nav-item.active { color:#34505a; background:#8ba5ad26; }
    @media (prefers-reduced-transparency:reduce) { body[data-sidebar-study] .sidebar { background:var(--wb-surface); backdrop-filter:none; } }
  `;
  function apply(variant) {
    const doc = root.document;
    let style = doc.getElementById('sidebar-study-css');
    if (!style) { style = doc.createElement('style'); style.id = 'sidebar-study-css'; doc.head.append(style); }
    style.textContent = css;
    doc.body.dataset.sidebarStudy = variant;
    doc.querySelector('#sidebar-toggle').innerHTML = toggle;
    doc.querySelectorAll('.nav-item').forEach(button => {
      button.querySelector('img,svg')?.remove();
      button.insertAdjacentHTML('afterbegin', icons[variant][button.dataset.view]);
    });
  }
  root.SidebarStudies = {icons, toggle, css, apply};
})(globalThis);
