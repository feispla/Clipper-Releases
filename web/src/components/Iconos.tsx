/** Iconos SVG propios (sin dependencias). */
type P = { className?: string };
const base = (className = "size-5") => ({ className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const IcoReplay = ({ className }: P) => (<svg {...base(className)}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></svg>);
export const IcoMic = ({ className }: P) => (<svg {...base(className)}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0" /><path d="M12 17v5" /></svg>);
export const IcoVertical = ({ className }: P) => (<svg {...base(className)}><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></svg>);
export const IcoMusica = ({ className }: P) => (<svg {...base(className)}><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>);
export const IcoNube = ({ className }: P) => (<svg {...base(className)}><path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 13 3.5 3.5 0 0 0 6 19z" /><path d="M12 12v6M9.5 14.5 12 12l2.5 2.5" /></svg>);
export const IcoYoutube = ({ className }: P) => (<svg {...base(className)}><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" /></svg>);
export const IcoEscudo = ({ className }: P) => (<svg {...base(className)}><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" /><path d="m9 12 2 2 4-4" /></svg>);
export const IcoDescarga = ({ className }: P) => (<svg {...base(className)}><path d="M12 3v12M7 10l5 5 5-5" /><path d="M5 21h14" /></svg>);
export const IcoPlay = ({ className }: P) => (<svg {...base(className)}><path d="m8 5 11 7-11 7z" fill="currentColor" /></svg>);
export const IcoFlecha = ({ className }: P) => (<svg {...base(className)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IcoExterno = ({ className }: P) => (<svg {...base(className)}><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>);
export const IcoMenu = ({ className }: P) => (<svg {...base(className)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IcoCerrar = ({ className }: P) => (<svg {...base(className)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IcoPc = ({ className }: P) => (<svg {...base(className)}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>);
