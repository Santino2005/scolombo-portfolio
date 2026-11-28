# GenoPass PRO – Smart Access & Visitor Management

> **Enterprise Access Control, Dynamic QR Badges & Audit Trails**  
> [Español](#español) | [English](#english)

---

## Deployments
- **Web:** [https://genopasspro.vercel.app](https://genopasspro.vercel.app)
---

## Español

### Problema & Solución
En plantas industriales, el control peatonal dependía de planillas en papel o datos volátiles en `localStorage`. Si el navegador se cerraba o cambiaba el turno, los registros se perdían, creando fallas de seguridad.

**GenoPass PRO** digitaliza el flujo en la nube:
- **Puesto de Guardia:** Registro ágil por DNI, captura de foto en vivo vía webcam y sector de destino.
- **Credenciales QR:** Emisión de gafetes con QR dinámico para reingresos y registro de egresos por escáner web.
- **Auditoría:** Historial centralizado y exportación automática a Excel (.xlsx).

### Stack & Justificación
- **Spring Boot (Java 21):** API REST robusta, validada con **JaCoCo (+80% test coverage)**.
- **React 19 & Tailwind:** UI veloz e intuitiva para pantallas táctiles y puestos de guardia.
- **PostgreSQL & Supabase:** Persistencia cloud confiable de visitas y fotos fuera del navegador.

---

## English

### Problem & Solution
Industrial facilities relied on paper logs or fragile browser storage. Cache resets or shift changes caused total log loss.

**GenoPass PRO** provides a secure cloud access platform:
- **Guard Station:** Instant DNI lookup, live webcam photo capture, and area routing.
- **QR Badges:** Dynamic passes for rapid check-in and camera-based exit check-out.
- **Audit Reports:** Centralized visit history with automated Excel (.xlsx) export.

### Stack & Rationale
- **Spring Boot 21:** Resilient backend architecture with **>80% JaCoCo test coverage**.
- **React 19:** High-performance responsive interface for desktop and kiosks.
- **PostgreSQL & Supabase:** Secure cloud data and photo persistence.

---

## Desarrollo y calidad / Development and quality

### Variables de entorno / Environment variables
Ninguna credencial vive en el código. / No credential lives in the code.

| Dónde / Where | Variables |
| --- | --- |
| Backend (Render, `backend/.env` en local) | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_BUCKET`, `CORS_ALLOWED_ORIGINS`, `DEMO_GUARD_USERNAME`, `DEMO_GUARD_PIN`, `HIBERNATE_DDL` |
| Frontend (Vercel, `frontend/.env` en local) | ver `frontend/.env.sample` |
| GitHub Actions | secrets `RENDER_API_KEY`, `RENDER_SERVICE_ID`; variable `GENOPASS_API_URL` |

Copiá `backend/.env.sample` y `frontend/.env.sample` a `.env` y completalos.

**Base de datos:** `backend/db/supabase-init.sql` crea el esquema con RLS, el rol `genopass_app` (el backend se conecta con él, no con `postgres`) y el bucket `visitors`. Con el esquema creado, usá `HIBERNATE_DDL=validate`.

### Comandos / Commands
```bash
# Backend
cd backend
./gradlew spotlessApply          # formatear
./gradlew check                  # Spotless + Checkstyle + tests + JaCoCo (>= 80% instrucciones, líneas y ramas)

# Frontend
cd frontend
npm run format && npm run lint
npm run test:coverage            # Vitest, umbral de 80%
```

### Hooks de git / Git hooks
Una vez por clon, desde la raíz del repo: `./.githooks/install.sh`.
- **pre-commit:** formato y lint del proyecto que tenga cambios staged.
- **pre-push:** tests con su umbral de coverage (y build del frontend).

### CI/CD
`.github/workflows/genopass-ci.yml` corre en cada push y PR que toque `Challenges/GenoPass/`: formato, lint, tests con coverage y build de cada parte. En `main`, si todo pasa, dispara el deploy del backend con la API de Render (el auto-deploy de Render está apagado), espera a que quede `live` y verifica `/health`. Vercel despliega el frontend desde su integración con Git.

