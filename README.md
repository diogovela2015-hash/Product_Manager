# Product Manager

Aplicación web para registrar usuarios e insertar productos asociados a la cuenta autenticada. Desarrollada con Svelte 5, TypeScript, Bootstrap 5 y Supabase.

## Instalación

1. Ejecutar `supabase.sql` en el SQL Editor del proyecto de Supabase configurado en `src/lib/supabase.ts`.
2. Instalar las dependencias y ejecutar la aplicación:

```bash
npm install
npm run dev
```

3. Abrir la dirección que indique Vite. Registrar una cuenta, confirmar el correo si Supabase lo solicita e iniciar sesión.
4. Completar el formulario de productos y presionar **Registrar producto**.

La configuración de Supabase se encuentra separada en `src/lib/supabase.ts` y utiliza la clave publicable. La política RLS permite insertar únicamente productos asociados al usuario autenticado.

Bootstrap 5.3.6 se incluye localmente en `static/vendor`.
