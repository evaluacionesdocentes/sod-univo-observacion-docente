# SOD-UNIVO con memoria real en EdgeOne Pages

Esta versión NO depende solo de `localStorage`. Guarda y lee los resultados tabulados en EdgeOne KV mediante Pages Functions.

## Archivos principales

- `index.html`: herramienta SOD-UNIVO con botones de memoria online.
- `functions/api/sod/index.js`: API real para guardar/cargar datos en EdgeOne KV.

## Configuración necesaria en EdgeOne

1. Cree o abra un proyecto en EdgeOne Pages.
2. Use **Importar repositorio Git** o **Carga directa de carpeta/proyecto**. Debe subir la carpeta completa, no solo el HTML.
3. Active **Storage / KV** en EdgeOne.
4. Cree un namespace KV, por ejemplo: `sod_univo`.
5. Vincule ese namespace al proyecto con el nombre de variable exactamente: `sod_kv`.
6. En variables de entorno del proyecto agregue:
   - `SOD_ADMIN_PIN` = un PIN privado para guardar/actualizar datos.
7. Despliegue el proyecto.

## Uso

1. Abra el enlace normal del proyecto.
2. Cargue las carpetas/archivos de observación docente.
3. Presione **Guardar online** o **Guardar resultados en memoria online**.
4. Escriba el PIN administrador.
5. La herramienta guardará los datos en KV y copiará un enlace público similar a:

   `https://su-proyecto.edgeone.app/?public=1&id=observacion_docente_2026`

6. Ese enlace público carga automáticamente los datos guardados y es el que puede compartir para presentación.

## Importante

- Si sube solo `index.html`, la memoria online NO funcionará. Debe publicar también la carpeta `functions`.
- EdgeOne KV tiene consistencia eventual; otros usuarios podrían tardar hasta 60 segundos en ver cambios recientes.
- El valor máximo por registro KV es 25 MB. Si los resultados crecen demasiado, habría que dividir por facultad o por lote.
