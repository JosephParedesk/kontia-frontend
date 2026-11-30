# Kontia — frontend

Interfaz de **Kontia**, un SaaS de punto de venta y ERP multiempresa para pequeñas y medianas
empresas colombianas.

**Stack:** React 19 · TypeScript · Vite · Ant Design · TanStack Query · Zustand ·
React Hook Form + Zod · Recharts · ExcelJS.

Backend: [kontia-backend](https://github.com/JosephParedesk/kontia-backend).

## Qué incluye

| Módulo | Para qué |
|---|---|
| `dashboard` | Resumen del negocio: ventas, stock bajo y gráficas |
| `sales` | Punto de venta, cotizaciones y recibos |
| `inventory` | Productos, categorías e importación de catálogo desde Excel |
| `purchases` | Compras a proveedores e importación de facturas |
| `clients` | Clientes y proveedores |
| `accounting` | Plan de cuentas, asientos, centros de costo y estados financieros |
| `payroll` | Empleados, nómina y acumulados iniciales |
| `billing` | Facturación electrónica ante la DIAN (vía Factus) y notas crédito |
| `reports` | Reportes (incluido kárdex) exportables a Excel |
| `settings` / `admin` | Empresa, usuarios y permisos por rol; panel de superadministrador |

La paleta vive en un solo lugar (`src/shared/theme/palette.ts`), con versión clara y oscura
aplicada como variables CSS, así que el cambio de tema no re-renderiza componentes.

## Correr en local

```bash
pnpm install
echo "VITE_API_URL=http://localhost:8090" > .env.local
pnpm dev
```

`VITE_API_URL` apunta al gateway del backend.

## Demo sin backend

Con `VITE_DEMO=1` ninguna petición sale del navegador: `src/demo/adaptador.ts` reemplaza el adaptador de axios con una tienda ficticia (25 productos, 10 clientes y seis meses de ventas y compras). Se entra con la cuenta demo que ya viene escrita en el login. Las ventas del punto de venta descuentan stock y lo registrado queda en `localStorage`; los módulos sin datos de ejemplo (nómina, facturación electrónica) muestran listas vacías. Es lo que se publica en Vercel (ver `vercel.json`).

```bash
VITE_DEMO=1 pnpm build
```
