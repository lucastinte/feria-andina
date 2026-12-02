# Revisión clase 3 · Código del catálogo generado con IA

Revisión "como si fuera a producción" del código de la demo (`Catalogo.tsx` y `api/productos.ts`), usando la tabla del tema 1, la tabla de HTTP y la regla del SQL.

## Código revisado

```tsx
function Catalogo({ cooperativaId }: any) {
  const [productos, setProductos] = useState([]);
  useEffect(() => {
    fetch(`/api/productos?coop=${cooperativaId}`)
      .then(r => r.json()).then(setProductos);
  }, []);
  return productos.map((p, i) =>
    <div key={i} onClick={() => agregar(p)}>{p.nombre}</div>);
}

// api/productos.ts
db.query(`SELECT * FROM productos WHERE cooperativa_id = ${id}`);
```

## Planilla de hallazgos

| Dónde | Qué mirar | Hallazgo | Veredicto |
|---|---|---|---|
| Componente | Tipos | Las props son `any`: no se sabe qué recibe y TypeScript no avisa errores. | 🟡 Ajustar: `{ cooperativaId: number }` |
| Componente | Estado | Los productos están en `useState`, pero también los usan el buscador y el carrito. | 🟡 Ajustar: slice `catalogo` de Redux |
| Componente | Efectos | `useEffect` con `[]`: si cambia la cooperativa, sigue mostrando los productos de la anterior. | 🟡 Ajustar: `[dispatch, cooperativaId]` |
| Componente | Estado | El `fetch` no revisa `r.ok` ni tiene `catch`: no hay estado de carga ni de error. | 🟡 Ajustar: `createAsyncThunk` con cargando, listo y error |
| Componente | Listas | `key={i}`: al filtrar o reordenar, React confunde los elementos. | 🟡 Ajustar: `key={p.id}` |
| Componente | Accesibilidad | `<div onClick>` como botón: no se puede usar con teclado ni lo anuncia un lector de pantalla. | 🟡 Ajustar: `<button>` |
| Componente | Contrato | Manda `?coop=`, pero la API espera `cooperativaId`. | 🟡 Ajustar: usar el nombre del contrato |
| SQL | Consultas parametrizadas | `${id}` pegado en el SQL: inyección SQL. | 🔴 Descartar: `WHERE cooperativa_id = $1` con `[id]` |
| SQL | Columnas | `SELECT *` trae columnas que el front no usa. | 🟡 Ajustar: `SELECT id, nombre, precio, stock` |
| Endpoint | Validación y códigos HTTP | No valida el `id`: con `abc` o un negativo responde 500 o una lista vacía. | 🟡 Ajustar: 400 con `{ error }`; 500 genérico sin detalles de la base |
| Tests | ¿Prueban la regla o el código? | No hay tests. | 🟡 Ajustar: tests del caso válido, de los 400 y del caso sin stock |
| Docs | README y comentarios al día | No hay documentación del componente ni del endpoint. | 🟡 Ajustar: JSDoc y `docs/api-productos.md` |

Todos estos hallazgos ya están corregidos en el catálogo del M3 (PR #1). Ver `docs/bitacora-m3.md`.

## 2 reglas para el AGENTS.md
1. **SQL:** nunca pegues datos del usuario en el SQL con `${}`; usá parámetros (`$1`, `$2`…) y no uses `SELECT *`.
2. **Componentes:** prohibido `any` en props, `key={index}` y `div` con `onClick`. Tipá las props, usá el `id` como key y `<button>` para las acciones.
