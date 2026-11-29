// Paleta clara (colors.ts original) y su versión oscura — mismas claves en
// ambas, mismo verde de marca (#3730A3 / #6366F1) en los dos modos para que
// siga siendo reconociblemente Kontia. Los acentos saturados (primary,
// accent, purple, orange, red, y las variantes *Light usadas como fondo de
// chip de ícono) casi no cambian entre modos porque ya tienen luminancia
// suficiente para leerse bien tanto en fondo claro como oscuro — lo que
// cambia de verdad son las superficies (fondo de página/tarjeta/sidebar) y
// el texto, que si o si necesitan invertirse.
//
// Un solo lugar (acá) define los valores reales; colors.ts solo referencia
// estas claves como variables CSS (así ningún otro archivo del frontend
// tiene que cambiar) y themeStore.ts es quien aplica estos valores como
// custom properties al elemento raíz cuando cambia el modo.

export interface Paleta {
    sidebarBg: string
    sidebarActiveBg: string
    sidebarActiveText: string
    sidebarText: string
    sidebarTextMuted: string
    sidebarHoverBg: string
    sidebarBorder: string
    authPanelBg: string
    primary: string
    primaryDark: string
    primaryHover: string
    primaryLight: string
    accent: string
    accentBg: string
    accentLight: string
    purple: string
    purpleLight: string
    orange: string
    orangeLight: string
    red: string
    redLight: string
    heading: string
    textSecondary: string
    textMuted: string
    border: string
    pageBg: string
    cardBg: string
}

export const PALETA_CLARA: Paleta = {
    sidebarBg: '#FFFFFF',
    sidebarActiveBg: '#3730A3',
    sidebarActiveText: '#FFFFFF',
    sidebarText: '#6B7280',
    sidebarTextMuted: '#6B7280',
    sidebarHoverBg: '#F5F6FA',
    sidebarBorder: '#E5E7EB',
    authPanelBg: '#3730A3',
    primary: '#3730A3',
    primaryDark: '#3730A3',
    primaryHover: '#4F46E5',
    primaryLight: '#E0E7FF',
    accent: '#6366F1',
    accentBg: '#A5B4FC',
    accentLight: '#E0E7FF',
    purple: '#4F46E5',
    purpleLight: '#A5B4FC',
    orange: '#F59E0B',
    orangeLight: '#E5E7EB',
    red: '#ff4d4f',
    redLight: '#fff1f0',
    heading: '#1E1B4B',
    textSecondary: '#6B7280',
    textMuted: '#6B7280',
    border: '#E5E7EB',
    pageBg: '#F5F6FA',
    cardBg: '#FFFFFF',
}

export const PALETA_OSCURA: Paleta = {
    sidebarBg: '#13141F',
    sidebarActiveBg: '#3730A3',
    sidebarActiveText: '#FFFFFF',
    sidebarText: '#A5A9BE',
    sidebarTextMuted: '#7C8096',
    sidebarHoverBg: '#1C1E2E',
    sidebarBorder: '#262938',
    authPanelBg: '#312E81', // un toque más claro que en modo claro — sobre fondo oscuro #3730A3 se veía casi negro
    primary: '#6366F1',      // un poco más claro que #3730A3 para que no se pierda sobre fondo oscuro
    primaryDark: '#3730A3',
    primaryHover: '#818CF8',
    primaryLight: '#25264A', // chip oscuro — el ícono (accent, claro) es quien da el contraste, no el chip
    accent: '#6366F1',
    accentBg: '#A5B4FC',
    accentLight: '#2E3060',
    purple: '#818CF8',
    purpleLight: '#25264A',
    orange: '#F59E0B',
    orangeLight: '#2E2A1C',
    red: '#ff7875',
    redLight: '#3A1F1F',
    heading: '#E7E8F0',
    textSecondary: '#A5A9BE',
    textMuted: '#8A8EA4',
    border: '#262938',
    pageBg: '#0F1018',
    cardBg: '#191B28',
}
