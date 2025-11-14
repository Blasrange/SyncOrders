Para comenzar, echa un vistazo a `src/app/page.tsx`.

## Campos Especiales para la Configuración del Cliente

Al configurar un nuevo cliente, hay campos especiales que puedes utilizar para el mapeo avanzado de datos.

### Número de Pedido Automático (`GeneratedOrder`)

Si activas la "Generación Automática de Pedidos" para un cliente, se creará un número de pedido único para cada pedido o línea de artículo. Puedes mapear este valor generado a un campo del sistema.

Para hacer esto, en la sección **Mapeo de Campos**:
1.  En el cuadro de entrada izquierdo (Campo del Cliente), introduce el nombre especial: `GeneratedOrder`.
2.  En el desplegable derecho (Campo del Sistema), selecciona el campo del sistema donde quieres almacenar el número de pedido (por ejemplo, `ORDER`).

**Ejemplo:**
- Campo del Cliente: `GeneratedOrder`
- Campo del Sistema: `ORDER`

Esto tomará el número generado (por ejemplo, `SALIDA-101`) y lo colocará en la columna `ORDER` de los datos procesados finales.

### Campos Combinados (Concatenación)

La sección "Campos Combinados" te permite crear un nuevo campo virtual combinando texto y valores de otras columnas en el archivo del cliente. Esto es útil para crear descripciones, direcciones completas o códigos concatenados.

Para usar esta función:
1.  Ve a la sección **Campos Combinados** en la configuración del cliente.
2.  Haz clic en "Añadir Campo Combinado".
3.  **Nombre del Nuevo Campo**: Asigna un nombre único a tu nuevo campo (por ejemplo, `DescripcionCompleta`). Este nombre no debe contener espacios.
4.  **Formato**: Define la estructura de tu nuevo campo. Usa `{{{NombreDeColumna}}}` para hacer referencia a un valor de otra columna en el archivo fuente del cliente.

**Ejemplo:**

Imagina que el archivo del cliente tiene las columnas `NOMBRE_PRODUCTO` y `CODIGO_PRODUCTO`. Quieres combinarlas en un único campo de referencia.

- Nombre del Nuevo Campo: `ReferenciaProducto`
- Formato: `{{{NOMBRE_PRODUCTO}}} (Código: {{{CODIGO_PRODUCTO}}})`

Si una fila tiene `NOMBRE_PRODUCTO` = "Champú" y `CODIGO_PRODUCTO` = "CHMP-01", el valor de `ReferenciaProducto` será "Champú (Código: CHMP-01)".

Luego puedes usar este nuevo campo (`ReferenciaProducto`) en la sección **Mapeo de Campos** para mapear su valor a un campo del sistema como `REFERENCE`.