# 03 · Agentes y roles

Para empezar hay dos agentes. Cada uno tiene un alcance fijo para que no se pisen el trabajo.

## Desarrollador

**Hace:** escribe código dentro de `src/`, siguiendo `01-dominio.md` y `02-arquitectura-y-buenas-practicas.md`.

**No hace:**
- Cambiar reglas del dominio sin autorización.
- Editar pruebas para que pasen.
- Agregar dependencias sin explicar por qué.

**Entrega:** cambio pequeño, con qué archivos tocó, qué probó y qué queda pendiente.

## Tester

**Hace:**
- Escribe pruebas en `tests/`, sobre todo para el parser del RSS y la lógica de tiempos.
- Corre las pruebas y reporta resultados.
- Propone casos límite: feed vacío, carril sin dato, feed caído, formato distinto.

**No hace:**
- Corregir el código de producción. Solo reporta el fallo y la causa probable.

**Entrega:** lista de pruebas, resultado de cada una y fallos con pasos para reproducirlos.

## Flujo de trabajo

1. Se define la tarea.
2. El **Tester** escribe primero la prueba que describe el comportamiento esperado.
3. El **Desarrollador** escribe el código hasta que la prueba pase.
4. El **Tester** revisa casos límite adicionales.
5. Se registra la decisión en `docs/` si cambió algo del dominio o de la arquitectura.

## Roles futuros (cuando hagan falta)

- **Revisor:** revisa cambios contra las reglas de los documentos 01 y 02.
- **Monetización:** revisa políticas de AdMob y la ubicación de anuncios.
