# Segundos FC – Tu tiempo, tu Mundial

> **Hackatón "Tu tiempo, tu Mundial" 2026 · Universidad Austral**
> [Español](#español) | [English](#english)

[![Demo de Segundos FC](./media/segundos-ranking.webp)](./media/segundos-fc-demo.mp4)

[Ver el video de la demo](./media/segundos-fc-demo.mp4) (45 s) · [Abrir la app](https://segundofs-fc.github.io/segundos-fc/) · [Código](https://github.com/segundofs-fc/segundos-fc)

---

## Español

### El problema
La fase de grupos del Mundial 2026 tiene 72 partidos en pocas semanas, muchos en horario de trabajo o de cursada en Argentina. Nadie puede verlos todos, y no hay una forma simple de saber cuáles valen la pena para cada uno.

### La solución
Segundos FC arma un ranking de todos los partidos según el perfil de cada persona: selecciones y jugadores favoritos, horarios libres, interés por la historia, los fenómenos virales o los underdogs. Cada partido queda como **Imperdible**, **Relevante** o **Para ver el resumen**, con las horas que lleva cada lista.

- Perfil con preguntas y selecciones favoritas, guardado en el navegador.
- Tope diario de partidos completos: baja de categoría los de menor prioridad que compiten por el mismo día.
- Gemini ajusta los pesos del ranking e infiere selecciones desde una respuesta abierta, con un cálculo local de respaldo si falla.
- El historial de los últimos cuatro mundiales como una de las variables de ponderación.

| Perfil | Cada partido con su porqué |
| --- | --- |
| ![Perfil](./media/segundos-profile.webp) | ![Partidos](./media/segundos-cards.webp) |

### Mi parte
Equipo de dos ([@Santino2005](https://github.com/Santino2005) y un compañero).

### Stack
React, TypeScript, Vite, Gemini API y GitHub Pages.

---

## English

### The problem
The 2026 World Cup group stage packs 72 matches into a few weeks, many during work or school hours in Argentina. Nobody can watch them all, and there is no simple way to know which ones are worth it for each person.

### The solution
Segundos FC ranks every match from each person's profile: favorite teams and players, free hours, and taste for history, viral moments or underdogs. Each match lands in **Must-watch**, **Relevant** or **Highlights only**, with the hours each list takes.

- Profile questions and favorite teams, saved in the browser.
- A daily cap on full matches that demotes lower-priority games competing for the same day.
- Gemini adjusts the ranking weights and infers teams from a free-text answer, with a local fallback if it fails.
- Results from the last four World Cups as one of the weighting factors.

### My part
Team of two ([@Santino2005](https://github.com/Santino2005) and a teammate).

### Stack
React, TypeScript, Vite, Gemini API and GitHub Pages.
