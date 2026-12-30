// The line icons both apps use. Each one is drawn on a 24 by 24 grid.
const icons={
    'refresh':'<path d="M20 5v6h-6M4 19v-6h6M5 9a8 8 0 0 1 15 2M19 15a8 8 0 0 1-15-2"/>',
    'chef':'<path d="M6 13.9A4 4 0 0 1 7.6 6.2a4.5 4.5 0 0 1 8.8 0A4 4 0 0 1 18 13.9V20H6z"/><path d="M6 17h12"/>',
    'utensils':'<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18"/><path d="M17 3c-2 1.5-3 4-3 7h3v11"/>',
    'megaphone':'<path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/>',
    'package':'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    'bike':'<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h2l3 11.5M5.5 17.5 9 10h6l-3 7.5"/>',
    'wallet':'<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 8h-5a4 4 0 0 0 0 8h5z"/><circle cx="16" cy="12" r=".6" fill="currentColor"/>',
    'phone':'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    'pin':'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    'check':'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    'x-circle':'<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
    'search':'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
    'flame':'<path d="M12 22c4 0 7-2.9 7-7 0-4-3-6.5-4-10-2.2 1.7-3 4-3 6-1-1-1.6-2.2-1.8-3.6C8 9 5 11.6 5 15c0 4.1 3 7 7 7z"/>',
    'store':'<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v1a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 12.5V20h14v-7.5M10 20v-5h4v5"/>',
    'bell':'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    'sparkles':'<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/>'
};
export const icon=name=>icons[name]?'<svg class="ic ic-'+name+'" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>':'';
