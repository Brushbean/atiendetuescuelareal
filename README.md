# Atiende Tu Escuela — Ejemplo (estudiante)

Proyecto simple para registrar e iniciar sesión usuarios con verificación por correo.
- Frontend: `frontend/index.html` (HTML + JS simple)
- Backend: `backend/server.js` (Node.js + Express + PostgreSQL + nodemailer)

Cómo usar (local):
1. Instala Node.js.
2. Ve a `backend/` y crea un `.env` basándote en `.env.example`.
3. `npm install`
4. Ejecuta el script SQL `backend/db.sql` en tu base de datos Postgres.
5. `npm start`
6. Abre `http://localhost:3000` (el backend sirve el frontend estático).

Notas para Render (Postgres):
- En Render, crea un servicio de Postgres y copia `DATABASE_URL` a tu `ENV` en el servicio web.
- Asegúrate de configurar SMTP (o usa un servicio como Mailgun/SendGrid) para enviar códigos.
- Ajusta `DB_SSL`=true si la conexión requiere SSL (Render Postgres sí lo requiere).

Este proyecto está intencionalmente simple para que lo entienda un estudiante de preparatoria.
