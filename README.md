# Garitas

App móvil para consultar los tiempos de espera en las garitas de cruce fronterizo, con publicidad discreta como primera forma de monetización. Funciona para Android e iOS desde un solo código base (React Native con Expo).

## Estado

En desarrollo. Hoy la app descarga el RSS oficial de CBP directamente desde el dispositivo, detrás de la interfaz `ProveedorTiempos`. El backend está planeado para más adelante.

## Documentación

- [Dominio](docs/01-dominio.md): vocabulario y reglas de los tiempos de espera.
- [Arquitectura y buenas prácticas](docs/02-arquitectura-y-buenas-practicas.md)
- [Agentes y roles](docs/03-agentes.md)
- [Decisión: fuente de datos](docs/04-decision-fuente-de-datos.md)
- [Contrato JSON del backend (borrador)](docs/05-contrato-json-backend.md)
- [Seguridad](SECURITY.md)

## Desarrollo

- Node 22 (ver `.nvmrc`).
- `npm install`, luego `npm test`, `npm run lint` y `npm run typecheck`.
