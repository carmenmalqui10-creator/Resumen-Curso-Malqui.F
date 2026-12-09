[README.md](https://github.com/user-attachments/files/36076958/README.md)
# Análisis de datos con Python y Looker Studio

Página web del trabajo de investigación sobre análisis de datos. Resume las cuatro unidades de aprendizaje con contenido explicado y pequeñas demostraciones interactivas.

## Contenido

| Unidad | Tema |
|---|---|
| 1 | Entornos de trabajo (Google Colab, JupyterLab, Visual Studio Code) y lenguaje Python |
| 2 | Librerías NumPy y Pandas, carga de datos CSV y Excel, filtrado |
| 3 | Librerías Matplotlib y Seaborn (histplot, boxplot, violinplot, heatmap, pairplot) |
| 4 | Estilos visuales, colores, etiquetas, Google Looker Studio y fuentes de datos |
| Cierre | Conclusiones del trabajo |

## Estructura del proyecto

```
.
├── index.html   # Estructura y contenido de la página
├── styles.css   # Estilos y diseño responsivo
├── script.js    # Interactividad
└── README.md    # Este archivo
```

## Cómo usarla

1. Guarda los tres archivos (`index.html`, `styles.css` y `script.js`) en la misma carpeta.
2. Abre `index.html` con doble clic en cualquier navegador moderno.

No requiere instalación, servidor ni librerías externas. Solo usa Google Fonts, que se cargan por Internet; sin conexión, la página funciona con tipografías del sistema.

## Funciones interactivas

- **Celda de código del inicio:** se escribe y se ejecuta sola al cargar la página.
- **Pestañas de herramientas (Unidad 1):** se pueden usar con ratón o con las flechas del teclado.
- **Botones "Copiar":** copian los ejemplos de código al portapapeles.
- **Filtro de ventas (Unidad 2):** filtra una tabla de ejemplo por vendedor y mes, y muestra el código de Pandas equivalente.
- **Explorador de gráficos (Unidad 3):** dibuja los cinco tipos de gráfico de Seaborn con datos de ejemplo.
- **Simulador de estilos (Unidad 4):** cambia el estilo de Matplotlib, el color, las etiquetas y el tamaño de un gráfico de barras, y muestra el código resultante.

Los datos de los gráficos son de ejemplo y sirven solo para ilustrar.

## Personalización

- **Textos:** edita `index.html`. Cada unidad es una `<section>` con su propio `id`.
- **Colores y tipografías:** cambia las variables al inicio de `styles.css`, en el bloque `:root`.
- **Datos de ejemplo:** en `script.js`, el arreglo `ventasData` controla la tabla del filtro y `vals` el gráfico de barras de estilos.
- **Autoría:** agrega tu nombre, curso e institución en el pie de página (`<footer>` de `index.html`).

## Compatibilidad

Funciona en las versiones recientes de Chrome, Edge, Firefox y Safari, en computadora y en celular. Respeta la preferencia del sistema de reducir animaciones.

## Referencia

Hinojosa (2015). Referencia citada en el trabajo sobre el lenguaje Python.
