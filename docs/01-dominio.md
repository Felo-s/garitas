# 01 · Dominio de Garitas

Vocabulario oficial del proyecto. Todo el código, la documentación y las conversaciones usan estos mismos nombres.

## Conceptos

- **Garita (Port):** cruce fronterizo. Ejemplo: Calexico East (250301), Calexico West (250302).
- **Carril (Lane):** línea dentro de una garita. Ejemplos: SENTRI, peatones, vehículos.
- **Tiempo de espera (WaitTime):** minutos reportados por CBP para un carril, con la hora de actualización.
- **Fuente (Feed):** RSS oficial de CBP por número de puerto. Es la única fuente de datos de tiempos.
- **Anuncio (Ad):** contenido publicitario. Vive separado de la información de tiempos.

## Reglas del dominio

- Los tiempos provienen solo del feed de CBP. No se inventan ni se estiman.
- Si un feed falla, se muestra la última hora de actualización conocida y un aviso de "datos no disponibles".
- Un carril sin dato se muestra como "sin información", nunca como 0 minutos.
- Los anuncios nunca cubren ni reemplazan los tiempos de espera.

## Fuentes de datos

- Calexico East: https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250301
- Calexico West: https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250302
