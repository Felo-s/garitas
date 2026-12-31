# 04 · Decisión: fuente de datos de tiempos

**Fecha:** 2026-12-30
**Estado:** aceptada

## Contexto

Garitas consulta el RSS oficial de CBP por puerto (ver `01-dominio.md`). Hoy la app no tiene backend. Se planea tener uno más adelante, pero no es urgente.

## Decisión

1. Por ahora, la app descarga el RSS de CBP directamente desde el dispositivo.
2. La app nunca consume el RSS ni el JSON directamente en las pantallas. Consume una interfaz `ProveedorTiempos`, con un adaptador por fuente.
3. El formato interno es el modelo de dominio en `src/domain/tiempos.ts`. Todos los adaptadores terminan en ese modelo.
4. Cuando exista un backend, su respuesta será JSON con el contrato de `05-contrato-json-backend.md`. El backend parseará el RSS y devolverá datos ya limpios.
5. La variable de configuración elige el adaptador activo. Migrar es cambiar esa variable, no reescribir pantallas.

## Estructura

```
src/domain/tiempos.ts              # Tipos puros: Garita, Carril, TiempoEspera
src/services/wait-times/
├── provider.ts                    # Interfaz ProveedorTiempos (WaitTimeProvider)
├── cache.ts                       # Última respuesta válida y su hora
└── adapters/
    ├── rss-cbp.ts                 # Hoy: RSS de CBP -> modelo de dominio
    └── json-backend.ts            # Después: JSON del backend -> modelo de dominio
```

## Consecuencias

- Las reglas del dominio no cambian al migrar: sin estimaciones, carril sin dato como "sin información", 0 como dato válido.
- El adaptador `rss-cbp.ts` se borra al migrar, pero sus pruebas se reutilizan para validar el parser del backend.
- Cada consulta directa a CBP desde cada teléfono sigue siendo un riesgo de carga. Se mitiga con caché local y un intervalo mínimo entre consultas, definidos en `cache.ts`.
- Los términos de uso de CBP sobre acceso automatizado deben revisarse antes de publicar. No se verificaron en esta decisión.

## Pendiente

- Definir el intervalo mínimo de consulta.
- Definir si el backend guardará histórico además de la respuesta en vivo.
- Definir el servicio de alojamiento del backend, cuando llegue el momento.
