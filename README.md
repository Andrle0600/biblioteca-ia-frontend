# BibliotecaIaFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.6.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Backend local

El frontend utiliza la API real en `http://localhost:8080/api`. La URL está centralizada en `src/app/services/api-config.ts`. Inicia el backend y luego ejecuta `npm start` para abrir `http://localhost:4200`. No se utilizan datos ni autenticación simulados.

## Portadas y asistente de lectura

Las portadas del catálogo y del detalle usan primero `imagenUrl` del backend. Las rutas relativas se resuelven contra su servidor. Si no hay imagen o no carga, se consulta la portada pública por ISBN en Open Library; si esa edición no tiene portada, se busca la misma obra y autor y se identifica como portada de referencia. Si ninguna fuente responde, se muestra «Portada no disponible». No se modifican los registros de la base de datos.

Fuente de portadas: [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers).

El botón flotante **BiblioAI** abre el chatbot. Requiere iniciar sesión y usa el JWT de la sesión para leer `GET /api/chat/historial` y enviar `POST /api/chat/mensaje`. Las respuestas y sugerencias provienen del backend; los libros sugeridos enlazan al catálogo. La conversación se limpia de la interfaz cuando se cambia de usuario o se cierra sesión.

Para la prueba manual: configura una `GEMINI_API_KEY` válida en el backend y genera los embeddings del catálogo mediante `POST /api/chat/embeddings/regenerar` como ADMIN. Luego inicia sesión, pulsa BiblioAI y envía un mensaje. Gemini genera tanto los embeddings como las respuestas; la clave permanece en el backend. Los errores de conexión, de sesión y del proveedor se muestran en la interfaz.
