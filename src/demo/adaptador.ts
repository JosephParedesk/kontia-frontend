// Backend de demostración para publicar el frontend sin servidor (VITE_DEMO=1).
// Reemplaza el adaptador de axios: una tienda ficticia con seis meses de ventas y compras.
// Inicio, inventario, punto de venta, ventas, compras, clientes y proveedores funcionan y lo
// que se registra queda en localStorage; los módulos sin datos de ejemplo muestran listas vacías.
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

type Fila = Record<string, any>

let semilla = 21
const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280)
const entre = (a: number, b: number) => Math.round(a + azar() * (b - a))
const iso = (d: Date) => d.toLocaleDateString('en-CA')

function sembrar() {
    const categorias = ['Despensa', 'Aseo y bebidas', 'Refrigerados'].map((nombre, i) => ({ categoriaId: i + 1, nombre, activo: true }))
    const nombres = ['Arroz 500 g', 'Aceite 1 L', 'Café molido 250 g', 'Panela 500 g', 'Leche entera 1 L',
        'Huevos AA x30', 'Azúcar 1 kg', 'Frijol bola roja 500 g', 'Atún en lata', 'Chocolate de mesa',
        'Jabón en barra', 'Detergente 1 kg', 'Papel higiénico x4', 'Gaseosa 1.5 L', 'Galletas surtidas',
        'Pasta larga 500 g', 'Sal 1 kg', 'Avena en hojuelas 400 g', 'Salchichas x10', 'Queso campesino 500 g',
        'Pan tajado', 'Mantequilla 250 g', 'Lentejas 500 g', 'Harina de maíz 1 kg', 'Agua 600 ml']
    const productos = nombres.map((nombre, i) => {
        const compra = entre(1500, 14000)
        const minimo = entre(5, 15)
        const categoria = categorias[i < 10 ? 0 : i < 15 ? 1 : 2]
        return {
            sku: `TD-${String(i + 1).padStart(3, '0')}`, nombre, categoriaId: String(categoria.categoriaId), categoriaNombre: categoria.nombre,
            precioCompra: compra, precioVenta: Math.round((compra * (1.18 + azar() * 0.2)) / 50) * 50,
            stock: i % 6 === 0 ? entre(0, minimo - 1) : entre(minimo + 5, 90), stockMinimo: minimo,
            unidad: 'UND', activo: true, tipoIva: i % 3 ? 'IVA_19' : 'EXCLUIDO',
        }
    })
    const clientes = ['Carmen Rojas', 'Luis Fernando Gil', 'Restaurante El Fogón', 'Marta Lucía Vélez', 'Óscar Mejía',
        'Cafetería Central', 'Diana Patiño', 'Jorge Arbeláez', 'Colegio San José', 'Sandra Ríos'].map((n, i) => ({
        clienteId: i + 1, tipoPersona: 'NATURAL', tipoDocumento: 'CC', numeroDocumento: String(10203040 + i * 7),
        regimenFiscal: 'NO_RESPONSABLE_IVA', razonSocial: n, nombres: n, correo: `cliente${i + 1}@correo.test`, telefono: '3000000000',
    }))
    const proveedores = [['Distribuidora Andina', 'Bogotá'], ['Lácteos del Valle', 'Cali'], ['Comercializadora Sur', 'Medellín']].map(([n, ciudad], i) => ({
        proveedorId: i + 1, nit: String(900200300 + i), nombre: n, razonSocial: n, contacto: 'Ventas', telefono: '6015550000',
        correo: `ventas${i + 1}@proveedor.test`, direccion: 'Calle 10 # 20-30', ciudad, plazoCredito: '30', activo: true,
    }))

    const hoy = Date.now()
    const ventas: Fila[] = []
    for (let d = 182; d >= 0; d--) {
        const dia = new Date(hoy - d * 864e5)
        const n = entre(2, 6) + Math.floor((182 - d) / 45)
        for (let k = 0; k < n; k++) {
            const items = Array.from({ length: entre(1, 5) }, () => {
                const p = productos[entre(0, productos.length - 1)]
                const c = entre(1, 4)
                return { sku: p.sku, nombreProducto: p.nombre, cantidad: c, precioUnitario: p.precioVenta, valorTotal: c * p.precioVenta, tipoIva: p.tipoIva }
            })
            const total = items.reduce((a, i) => a + i.valorTotal, 0)
            const cli = azar() < 0.4 ? clientes[entre(0, clientes.length - 1)] : null
            const credito = !!cli && azar() < 0.25
            ventas.push({
                ventaId: ventas.length + 1, numeroVenta: `V-${String(ventas.length + 1).padStart(5, '0')}`, clienteId: cli?.clienteId,
                clienteNombre: cli?.razonSocial ?? 'Consumidor final',
                fecha: `${iso(dia)}T${String(entre(8, 19)).padStart(2, '0')}:${String(entre(0, 59)).padStart(2, '0')}:00`,
                estado: azar() < 0.02 ? 'ANULADA' : 'REGISTRADA', creadoPor: 'demo', items,
                formasPago: [{ metodo: ['EFECTIVO', 'TARJETA', 'TRANSFERENCIA'][entre(0, 2)], valor: total }],
                subtotal: Math.round(total / 1.12), totalIva: total - Math.round(total / 1.12), total,
                tieneCreditoCliente: credito, saldoPendiente: credito ? Math.round(total * azar()) : 0,
                fechaVencimientoCredito: credito ? iso(new Date(dia.getTime() + 30 * 864e5)) : undefined,
            })
        }
    }
    const compras: Fila[] = []
    for (let d = 180; d >= 0; d -= 7) {
        const dia = new Date(hoy - d * 864e5)
        const items = Array.from({ length: entre(3, 8) }, () => {
            const p = productos[entre(0, productos.length - 1)]
            const c = entre(6, 30)
            return { sku: p.sku, nombreProducto: p.nombre, cantidad: c, precioUnitario: p.precioCompra, valorTotal: c * p.precioCompra }
        })
        const total = items.reduce((a, i) => a + i.valorTotal, 0)
        const pv = proveedores[entre(0, 2)]
        compras.push({
            compraId: compras.length + 1, tipoTransaccion: 'FACTURA_COMPRA', numeroComprobante: `FC-${compras.length + 101}`,
            proveedorId: pv.proveedorId, proveedorNombre: pv.razonSocial, fechaElaboracion: iso(dia), estado: 'REGISTRADA',
            subtotal: total, totalPagar: total, items, formasPago: [{ metodo: 'TRANSFERENCIA', valor: total }],
            tieneCreditoProveedor: azar() < 0.3, saldoPendiente: 0,
        })
    }
    const empresa = {
        empresaId: 'demo', tipoPersona: 'JURIDICA', tipoDocumento: 'NIT', numeroDocumento: '900123456', dv: '7',
        regimenFiscal: 'RESPONSABLE_IVA', razonSocial: 'Tienda Demo S.A.S.', nombreComercial: 'Tienda Demo', correo: 'contacto@tienda.test',
        telefono: '6015550000', ciudad: 'Medellín', departamento: 'Antioquia', pais: 'Colombia', colorPrincipal: '#3730A3', moneda: 'COP', posHabilitado: true,
    }
    const caja = { cajaId: 1, empresaId: 'demo', fechaApertura: `${iso(new Date())}T08:00:00`, montoApertura: 200000, estado: 'ABIERTA', usuarioApertura: 'Demo' }
    return { categorias, productos, clientes, proveedores, ventas, compras, empresa, caja }
}

const CLAVE = 'kontia-demo'
type Db = ReturnType<typeof sembrar>
const db: Db = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') ?? sembrar()
const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(db))

// JWT sin firma: el frontend solo lo decodifica para saber quién entró.
const b64 = (o: object) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
const token = () => `${b64({ alg: 'none' })}.${b64({
    sub: 'demo@kontia.test', nombre: 'Usuario Demo', cedula: '1000000000', rol: 'ADMIN', planId: 3, empresaId: 'demo',
    exp: Math.floor(Date.now() / 1000) + 2 * 86400,
})}.demo`

const enRango = (fecha: string, p: Fila) => (!p.fechaInicio || fecha.slice(0, 10) >= p.fechaInicio) && (!p.fechaFin || fecha.slice(0, 10) <= p.fechaFin)

function registrarVenta(cuerpo: Fila) {
    const items = (cuerpo.items ?? []).map((i: Fila) => {
        const p = db.productos.find((x) => x.sku === i.sku)
        if (!p) throw { status: 400, message: `No existe el producto ${i.sku}` }
        if (p.stock < i.cantidad) throw { status: 400, message: `Stock insuficiente para ${p.nombre}` }
        p.stock -= i.cantidad
        const precio = i.precioUnitario ?? p.precioVenta
        return { ...i, nombreProducto: p.nombre, precioUnitario: precio, valorTotal: precio * i.cantidad, tipoIva: p.tipoIva }
    })
    const total = items.reduce((a: number, i: Fila) => a + i.valorTotal, 0) - (cuerpo.descuentoTotal ?? 0)
    const venta = {
        ...cuerpo, items, ventaId: db.ventas.length + 1, numeroVenta: `V-${String(db.ventas.length + 1).padStart(5, '0')}`,
        clienteNombre: cuerpo.clienteNombre ?? 'Consumidor final', fecha: new Date().toISOString().slice(0, 19), estado: 'REGISTRADA',
        creadoPor: 'Usuario Demo', subtotal: Math.round(total / 1.12), totalIva: total - Math.round(total / 1.12), total, saldoPendiente: 0,
    }
    db.ventas.push(venta)
    return venta
}

// Estados financieros mínimos a partir de las ventas y compras de la demo (sin contabilidad completa).
function estadoFinanciero(cual: string, p: Fila) {
    const ventas = db.ventas.filter((v) => v.estado !== 'ANULADA' && enRango(v.fecha, p)).reduce((a, v) => a + v.subtotal, 0)
    const compras = db.compras.filter((c) => enRango(c.fechaElaboracion, p)).reduce((a, c) => a + c.subtotal, 0)
    const cuenta = (codigo: string, nombre: string, saldo: number) => ({ codigo, nombre, nivel: 'CUENTA', saldo })
    const base = { fechaInicio: p.fechaInicio, fechaFin: p.fechaFin }
    if (cual === 'estado-resultados') {
        return { ...base, ingresos: [cuenta('4135', 'Comercio al por mayor y al por menor', ventas)],
            costos: [cuenta('6135', 'Costo de mercancía vendida', compras)], gastos: [],
            totalIngresos: ventas, totalCostos: compras, totalGastos: 0, utilidad: ventas - compras }
    }
    if (cual === 'balance-general') {
        const caja = ventas - compras + 20_000_000
        return { fechaCorte: p.fechaCorte ?? new Date().toLocaleDateString('en-CA'), activos: [cuenta('1105', 'Caja', caja)], pasivos: [],
            patrimonio: [cuenta('3105', 'Capital suscrito y pagado', caja)], totalActivo: caja, totalPasivo: 0, totalPatrimonio: caja, cuadra: true }
    }
    if (cual === 'flujo-efectivo') {
        return { ...base, utilidadPeriodo: ventas - compras, operacion: [], inversion: [], financiacion: [],
            flujoOperacion: ventas - compras, flujoInversion: 0, flujoFinanciacion: 0, variacionNeta: ventas - compras,
            efectivoInicial: 20_000_000, efectivoFinal: 20_000_000 + ventas - compras }
    }
    return { ...base, lineas: [], totalSaldoInicial: 0, totalVariacion: 0, totalSaldoFinal: 0 }
}

// Colecciones que se listan, buscan por id y reciben altas y cambios de forma genérica.
const COLECCIONES: [RegExp, keyof Db, string][] = [
    [/^\/api\/pos\/clientes/, 'clientes', 'clienteId'],
    [/^\/api\/pos\/proveedores/, 'proveedores', 'proveedorId'],
    [/^\/api\/pos\/categorias/, 'categorias', 'categoriaId'],
    [/^\/api\/kontia\/inventario/, 'productos', 'sku'],
]

function resolver(metodo: string, ruta: string, p: Fila, cuerpo: Fila): any {
    if (ruta === '/api/pos/usuario/login' || ruta === '/api/pos/usuario/refresh') {
        return { accessToken: token(), refreshToken: 'demo', refreshExpiraEn: new Date(Date.now() + 7 * 864e5).toISOString() }
    }
    if (metodo === 'get') {
        if (ruta === '/api/pos/empresa') return db.empresa
        if (ruta === '/api/pos/ventas/caja/actual') return db.caja
        if (/\/tiene-acceso\//.test(ruta)) return true
        if (ruta === '/api/pos/ventas/listar' || ruta === '/api/pos/ventas/filtrar') {
            return db.ventas.filter((v) => enRango(v.fecha, p) && (!p.clienteId || v.clienteId === Number(p.clienteId)))
        }
        if (ruta.startsWith('/api/pos/ventas/buscar/')) return db.ventas.find((v) => v.ventaId === Number(ruta.split('/').pop()))
        if (ruta === '/api/pos/compras/listar' || ruta === '/api/pos/compras/filtrar') return db.compras.filter((c) => enRango(c.fechaElaboracion, p))
        if (ruta.startsWith('/api/pos/compras/buscar/')) return db.compras.find((c) => c.compraId === Number(ruta.split('/').pop()))
        if (ruta.startsWith('/api/pos/contabilidad/estados-financieros/')) return estadoFinanciero(ruta.split('/').pop()!, p)
        if (ruta === '/api/kontia/inventario/stock-bajo') return db.productos.filter((x) => x.stock < x.stockMinimo)
        if (ruta.startsWith('/api/kontia/inventario/categoria/')) return db.productos.filter((x) => x.categoriaId === ruta.split('/').pop())
        for (const [patron, coleccion, clave] of COLECCIONES) {
            if (!patron.test(ruta)) continue
            const ultimo = decodeURIComponent(ruta.split('/').pop()!)
            if (/\/(buscar|documento|nit)\//.test(ruta)) {
                return (db[coleccion] as Fila[]).find((x) => String(x[clave]) === ultimo || x.numeroDocumento === ultimo || x.nit === ultimo) ?? null
            }
            return db[coleccion]
        }
        return []
    }
    if (ruta === '/api/pos/ventas/registrar') return registrarVenta(cuerpo)
    if (ruta.startsWith('/api/pos/ventas/anular/')) {
        const v = db.ventas.find((x) => x.ventaId === Number(ruta.split('/').pop()))
        if (v && v.estado !== 'ANULADA') {
            v.estado = 'ANULADA'
            v.items.forEach((i: Fila) => { const prod = db.productos.find((x) => x.sku === i.sku); if (prod) prod.stock += i.cantidad })
        }
        return v
    }
    for (const [patron, coleccion, clave] of COLECCIONES) {
        if (!patron.test(ruta)) continue
        const filas = db[coleccion] as Fila[]
        const ultimo = decodeURIComponent(ruta.split('/').pop()!)
        const existente = filas.find((x) => String(x[clave]) === ultimo)
        if (metodo === 'delete') { if (existente) filas.splice(filas.indexOf(existente), 1); return null }
        if (existente) return Object.assign(existente, cuerpo)
        const nueva = { activo: true, ...cuerpo, [clave]: cuerpo[clave] ?? filas.length + 1 }
        filas.push(nueva)
        return nueva
    }
    if (ruta === '/api/pos/empresa' && metodo === 'put') return Object.assign(db.empresa, cuerpo)
    return { ...cuerpo, id: Date.now() }
}

export const adaptadorDemo: AxiosAdapter = (config: InternalAxiosRequestConfig) =>
    new Promise<AxiosResponse>((ok, falla) => setTimeout(() => {
        const ruta = new URL(config.url ?? '', 'http://demo').pathname
        const metodo = (config.method ?? 'get').toLowerCase()
        const cuerpo = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data ?? {}
        const respuesta = (status: number, data: any): AxiosResponse => ({ data, status, statusText: '', headers: {}, config })
        try {
            const data = resolver(metodo, ruta, config.params ?? {}, cuerpo)
            if (metodo !== 'get') guardar()
            ok(respuesta(200, structuredClone(data)))
        } catch (e: any) {
            const r = respuesta(e.status ?? 500, { message: e.message ?? 'Error en la demo' })
            falla(Object.assign(new Error(r.data.message), { isAxiosError: true, response: r, config }))
        }
    }, 150))
