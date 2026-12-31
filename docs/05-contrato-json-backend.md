# 05 · Contrato JSON del backend (borrador)

Este contrato es la respuesta que devolverá el backend cuando exista. Lo definimos antes para que el backend y el adaptador `json-backend.ts` apunten al mismo lugar.

**Estado:** borrador. Cambiar la versión (`version`) si el contrato cambia de forma incompatible.

## Respuesta

```json
{
  "version": 1,
  "garita": {
    "id": "250301",
    "nombre": "Calexico East"
  },
  "actualizado": "2026-12-30T22:40:00-08:00",
  "estado": "ok",
  "carriles": [
    { "tipo": "SENTRI", "minutos": 25 },
    { "tipo": "peatones", "minutos": null },
    { "tipo": "vehiculos", "minutos": 0 }
  ]
}
```

## Campos

| Campo | Tipo | Regla |
|---|---|---|
| `version` | entero | Versión del contrato. Hoy: `1`. |
| `garita.id` | texto | Número de puerto de CBP. Ejemplo: `"250301"`. |
| `garita.nombre` | texto | Nombre para mostrar. |
| `actualizado` | fecha y hora ISO 8601 con zona | Hora de actualización reportada por CBP. |
| `estado` | texto | `"ok"` o `"datos_no_disponibles"`. |
| `carriles` | lista | Puede estar vacía. |
| `carriles[].tipo` | texto | `"SENTRI"`, `"peatones"` o `"vehiculos"`. |
| `carriles[].minutos` | entero o `null` | `null` significa sin información. `0` es un dato válido. |

## Reglas

- `minutos: null` se muestra como "sin información". Nunca se convierte en 0.
- `minutos: 0` es un tiempo real de cero minutos y se muestra como 0.
- Si `estado` es `"datos_no_disponibles"`, la app muestra la última `actualizado` conocida y el aviso correspondiente. Los carriles pueden venir vacíos.
- Campos desconocidos se ignoran, para que el backend pueda agregar datos sin romper las apps viejas.
- Si falta un campo obligatorio o tiene otro tipo, el adaptador falla de forma visible. No rellena valores.

## Errores

- HTTP `200` con `estado` válido: respuesta normal.
- HTTP `503`: el backend no pudo consultar CBP. La app usa la caché local y muestra el aviso.
- Cualquier otro error: se trata como `503` para la app.

## Pendiente

- Confirmar si el backend debe devolver varias garitas en una sola respuesta o una por garita.
- Definir la autenticación si el endpoint no es público.
