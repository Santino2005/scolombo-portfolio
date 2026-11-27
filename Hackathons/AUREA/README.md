# AUREA – Automatización académica sobre SIU Guaraní y Moodle

> **HackAI 2026 · Universidad Austral**
> 🇪🇸 [Español](#-español) | 🇬🇧 [English](#-english)

▶️ [Ver el video de la demo](./media/aurea-demo.mp4) (1 min, datos sintéticos)

---

## 🇪🇸 Español

### Qué es
AUREA es una capa sobre **SIU Guaraní** y **Moodle** que saca trabajo manual de la operación académica de la universidad. Su primer flujo da de baja a un alumno del aula del campus cuando SIU registra que aprobó la materia, y deja asentado por qué. Alrededor de ese flujo crecieron tres vistas:

- **Oficina de Alumnos:** inicio con lo que espera una decisión, revisión caso por caso con *lo que dice SIU · la regla · el aula hoy* lado a lado, auditoría que explica qué hizo AUREA y por qué, y las reglas de baja editables.
- **Estudiante:** inicio con lo que hay para hacer, notas nuevas, clases y avisos; materias, inscripciones, exámenes y *Mi carrera* con el avance del plan.
- **Docente:** entregas por corregir, el camino al acta de cada comisión y sus materias.

Durante la hackatón AUREA corrió **solo con datos sintéticos** (un mock de SIU y un Moodle local sembrados con un dataset generado). Ningún dato real de alumnos se leyó, guardó ni pasó a un modelo de IA.

### Estética Austral
La UI se rediseñó para que se lea como parte de los sistemas de la universidad: banda institucional azul noche (como el portal SIU y el Campus), azul Austral `#0F29A2` para links y acciones, el amarillo Austral en el wordmark y la pestaña activa, versalitas clásicas para el wordmark y una serif para los títulos. Todo sale de tokens (`design-system/tokens.json`) y cada par de colores está verificado a WCAG AA.

| Oficina: revisión de un caso | Estudiante: inicio |
| --- | --- |
| ![Revisión de un caso](./media/aurea-review.webp) | ![Inicio del estudiante](./media/aurea-student.webp) |
| **Oficina: inicio** | **Estudiante: Mi carrera** |
| ![Inicio de la oficina](./media/aurea-office.webp) | ![Mi carrera](./media/aurea-carrera.webp) |

### Mi parte
Equipo de tres ([@GarroteSantiago](https://github.com/GarroteSantiago), [@Santino2005](https://github.com/Santino2005), [@carlix-27](https://github.com/carlix-27)). Construí las vistas de la Oficina (inicio, revisión de casos, auditoría), el inicio del estudiante y la vista docente, el control de notas campus ↔ SIU y el discovery con la Oficina de Alumnos; además, el rediseño con la estética Austral que se ve en el video.

### Stack
TypeScript sobre Node.js 26 (sin build: type stripping), HTML renderizado en el servidor con CSP estricta, PostgreSQL, Moodle en contenedor, Vitest y Playwright, ESLint, Podman y Nix.

### Código
El repositorio del equipo es **privado** ([HackAI2026/AUREA](https://github.com/HackAI2026/AUREA)); esta carpeta solo muestra el resultado.

---

## 🇬🇧 English

### What it is
AUREA is a layer over **SIU Guaraní** and **Moodle** that removes manual work from the university's academic operations. Its first workflow removes a student from a campus course once SIU records that they passed it, and records why. Three views grew around it:

- **Student Office:** a home with what awaits a decision, a case-by-case review with *what SIU says · the rule · the course today* side by side, an audit log that explains what AUREA did and why, and editable removal rules.
- **Student:** a home with what to do, new grades, classes and notices; subjects, sign-ups, exams and *Mi carrera* with progress through the plan.
- **Teacher:** submissions to grade, the road to each section's grade record, and their subjects.

During the hackathon AUREA ran **only on synthetic data** (a SIU mock and a local Moodle seeded with a generated dataset). No real student data was read, stored or passed to an AI model.

### Austral look
The UI was redesigned to read as part of the university's systems: a night-blue institutional band (like the SIU portal and the Campus), Austral blue `#0F29A2` for links and actions, Austral's yellow on the wordmark and the current tab, classical capitals for the wordmark and a serif for titles. Everything comes from tokens (`design-system/tokens.json`) and every colour pair is checked at WCAG AA.

### My part
Team of three. I built the Office views (home, case review, audit), the student home and the teacher view, the campus ↔ SIU grade check and the discovery with the Student Office, plus the Austral-look redesign shown in the video.

### Code
The team repository is **private**; this folder only shows the result.
