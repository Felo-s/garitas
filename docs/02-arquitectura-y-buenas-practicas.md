# 02 · Arquitectura y buenas prácticas

## Estructura de carpetas

```
garitas-app/
├── src/
│   ├── domain/        # Modelos y reglas puras. Sin React, sin red.
│   ├── services/      # Llamadas a CBP y parser del RSS
│   ├── screens/       # Pantallas
│   ├── components/    # Piezas visuales reutilizables
│   └── ads/           # Todo lo de publicidad, aislado
├── tests/             # Espejo de src/
└── docs/              # Decisiones y reglas del proyecto
```

## Reglas de dependencia

- `domain` no importa nada de `services`, `screens`, `components` ni `ads`.
- `screens` usan `services` y `domain`, nunca al revés.
- `ads` no conoce los tiempos de espera.

## Buenas prácticas

- **Un cambio a la vez**, con un commit pequeño y un mensaje claro.
- **Pruebas primero para el parser del RSS**, porque es la parte más frágil si CBP cambia el formato.
- **Errores visibles**: si un feed falla, la pantalla dice "datos no disponibles" y muestra la última actualización.
- **Anuncios no invasivos**: solo un banner discreto en la parte inferior. Nada de pantallas completas.
- **Secretos fuera del código**: los IDs de AdMob van en configuración.
- **Documentar decisiones** en `docs/` con fecha y motivo.
- **Mantener el alcance**: no agregar funciones que no estén en el backlog.

## Stack

- React Native con Expo (Android e iOS desde el mismo código).
- Expo Go para pruebas rápidas. AdMob requiere un build de desarrollo, así que el banner empieza como marcador de posición.
