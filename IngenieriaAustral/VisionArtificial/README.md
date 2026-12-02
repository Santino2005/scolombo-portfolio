# Visión Artificial – Universidad Austral (2C 2026)

> [Español](#español) | [English](#english)

Trabajos prácticos de la materia Visión Artificial, hechos en equipo con [@julian-ritondale](https://github.com/julian-ritondale) y [@NachoCor2007](https://github.com/NachoCor2007). Cada carpeta tiene su `requirements.txt` y se corre con `python <tp>/main.py`.

## Demo

[![Recorrido por los cinco TPs](demo/assets/tpfinal/sample3_result.webp)](demo/media/vision-artificial-demo.mp4)

[Ver el video](demo/media/vision-artificial-demo.mp4) (1:29): un recorrido por la página [`demo/index.html`](demo/index.html), que explica cada TP con resultados generados por su propio código.

- **TP1:** simulación interactiva de la regla de decisión con los umbrales reales (el TP original usa la webcam).
- **TP2:** el árbol de decisión clasificando las piezas, una prueba de rotación y la precisión con validación leave-one-out.
- **TP3:** el pipeline real sobre una escena sintética con verdad conocida, con su error en milímetros y grados.
- **TP4:** las predicciones del modelo sobre las imágenes de prueba.
- **TP Final:** la app de Gradio funcionando, el FEN resultante y un caso donde falla.

Para abrirla: `python -m http.server` desde esta carpeta y entrar a `http://localhost:8000/demo/`. Los resultados se regeneran con los scripts de `demo/tools/` (dependencias en `demo/requirements.txt`).

---

## Español

| TP | Qué hace | Técnicas |
| --- | --- | --- |
| [TP1](./tp1) | Detecta si estás mirando la pantalla y dispara una alarma si no | MediaPipe Face Mesh, landmarks de iris y párpados |
| [TP2](./tp2) | Reconoce piezas de Tetris por su forma en la cámara | Umbral adaptativo, contornos, momentos de Hu, árbol de decisión |
| [TP3](./tp3) | Ubica marcadores ArUco en milímetros sobre un plano | Homografía imagen → mundo, vista cenital |
| [TP4](./tp4) | Detecta personas, autos, aviones y tanques en imágenes | YOLOv8n entrenado con un dataset propio |
| [TP Final](./tpFinal) | Convierte la foto de un tablero de ajedrez en su posición (FEN) y la abre en Lichess | YOLOv8n-pose, YOLOv8n, homografía, python-chess, Gradio |

### TP1 – Detector de mirada
Con la webcam y el modelo Face Mesh de MediaPipe sigue los puntos de los ojos: comisuras, párpados e iris.
- Calcula la apertura del ojo (relación alto/ancho) para descartar parpadeos.
- Mide dónde está el iris dentro del ojo, en horizontal y en vertical, y lo compara con un rango "mirando al frente".
- Si durante 10 cuadros seguidos el iris sale del rango o no se ve la cara, muestra un video de alerta con sonido. Cuando volvés a mirar la pantalla, se corta.

### TP2 – Clasificador de piezas de Tetris
Reconoce las cinco piezas de Tetris (Z, I, L, O y T) a partir de su forma.
- Cada imagen del dataset se binariza con umbral adaptativo y se toma el contorno más grande.
- De cada contorno se calculan los 7 momentos de Hu en escala logarítmica. No cambian con la posición, la escala ni la rotación, así que una misma pieza da los mismos números aunque esté girada o más lejos.
- Con esos momentos se entrena un árbol de decisión (scikit-learn). El modelo y su gráfico quedan en `models/`.
- `python tp2/main.py --demo` clasifica en vivo lo que ve la cámara.

### TP3 – Localización con homografía planar
Mide en milímetros dónde están marcadores ArUco apoyados sobre una mesa, con una cámara fija.
- **Registro (tecla R):** un marcador de tamaño conocido define el origen, los ejes y la escala. Con sus cuatro esquinas se calcula la homografía de la imagen al plano en milímetros.
- **Localización:** cada marcador que se mueve sobre el plano muestra su posición (x, y) en mm y su orientación.
- Una segunda ventana dibuja una vista cenital del plano con los ejes y los marcadores.

### TP4 – Detección de objetos con YOLOv8
Entrenamos un YOLOv8n propio, en Colab, para cuatro clases: persona, auto, avión y tanque.
- El entrenamiento está en `TP4_Vision_Artificial-7.ipynb`.
- Los pesos quedan en `best.pt` y la configuración del dataset en `data.yaml`.
- `main.py` predice sobre una imagen, varias o una carpeta, con umbral de confianza configurable, visor interactivo y modo sin ventana.
- En `output/` están las predicciones sobre las imágenes de prueba: soldados, tanques, aviones y un portaaviones.

### TP Final – De la foto al FEN
Sacás una foto a un tablero de ajedrez real y la app (Gradio) devuelve la posición en notación FEN, con un link para analizarla en Lichess.
1. **Esquinas del tablero:** un YOLOv8n-pose detecta 8 puntos clave del tablero, entrenado con 339 imágenes de Roboflow. Después las esquinas se refinan ajustándolas a las líneas reales del tablero (gradientes de Sobel y ajuste robusto).
2. **Piezas:** un YOLOv8n detecta las 12 clases de piezas, entrenado con 606 imágenes. En validación: precisión 0,966, recall 0,986 y mAP50 0,979.
3. **Casillas:** una homografía lleva el tablero a una vista cenital de 800×800 px. Cada pieza se asigna a su casilla usando la base de su caja, y si dos compiten por la misma gana la de mayor confianza.
4. **FEN:** arma la notación con el turno, los enroques y la captura al paso que indica el usuario. La valida con `python-chess` y genera el link de análisis de Lichess.

Si la detección automática falla, las esquinas se pueden marcar a mano. En `presentacion/` están las slides (`slides.html`) y el guion de la exposición, y en `samples/` las fotos de prueba.

---

## English

Coursework for the Computer Vision course at Universidad Austral (second term, 2026), built as a team of three.

- **TP1 – Gaze tracker:** MediaPipe Face Mesh follows the eye and iris landmarks. If you look away from the screen for 10 frames, an alert video with sound plays.
- **TP2 – Tetris piece classifier:** adaptive thresholding and contours, then 7 log-scaled Hu moments per shape (invariant to position, scale and rotation) feed a decision tree. Includes a live camera demo.
- **TP3 – Planar homography localization:** one ArUco marker of known size registers a metric plane. Then every marker on it is located in millimetres with its orientation, plus a top-down view.
- **TP4 – Object detection:** a custom YOLOv8n trained in Colab for person, car, airplane and tank, with a CLI for images, folders and batch runs.
- **Final project – Photo to FEN:** a Gradio app.
  - A YOLOv8n-pose model finds the board corners, refined against the board lines.
  - A YOLOv8n model detects the 12 piece classes (validation mAP50 0.979).
  - A homography maps the pieces to squares; the app builds the FEN, validates it with python-chess and links to Lichess analysis.
