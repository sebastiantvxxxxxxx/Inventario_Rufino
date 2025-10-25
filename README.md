
# Sistema de Gestión de Inventarios - Colegio Rufino José Cuervo Centro (Frontend SPA)

Este proyecto es una **aplicación frontend SPA** (sin backend) que simula un sistema de gestión de inventarios y solicitudes para el Colegio Rufino José Cuervo Centro.
La aplicación persiste datos en **localStorage** del navegador y se puede usar para demostraciones, pruebas y evidencias formativas.

## Características principales
- Login simple con usuarios de ejemplo (admin, almacenista, docente)
- CRUD de inventario (crear, editar, eliminar items)
- CRUD básico de usuarios (crear, editar, eliminar)
- Gestión de solicitudes (crear solicitud, aprobar/rechazar por admin o almacenista)
- Exportar inventario y solicitudes a CSV
- Persistencia en localStorage
- Formularios en modal y validaciones simples

## Archivos incluidos
- `index.html` - Interfaz principal
- `styles.css` - Estilos CSS
- `app.js` - Lógica JavaScript de la SPA
- `README.md` - Documentación (este archivo)

## Cómo usar
1. Para sembrar datos de ejemplo, usar el botón *Sembrar datos de ejemplo* en la pantalla de login.
2. Usuarios de prueba:
   - admin@rufino.com / admin123 (rol: admin)
   - almacen@rufino.com / almacen123 (rol: almacenista)
   - docente@rufino.com / docente123 (rol: docente)

> Nota: Esta SPA NO incluye backend. Para un sistema en producción, es necesario implementar un servidor, API y base de datos real.

## Sugerencias de mejora
- Conectar con una API REST (Node.js/Express, PHP, Python) y una base de datos (MySQL/MongoDB).
- Autenticación segura con JWT o sesiones de servidor.
- Mejorar validaciones y pruebas automatizadas.

