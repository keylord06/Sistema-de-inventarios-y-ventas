// Build de produccion (ng build, el que usa el Dockerfile). La SPA llama a
// /api en su MISMO dominio y nginx (nginx/default.conf.template) lo reenvia
// a la capa de negocio. Asi no hay CORS ni "mixed content", y la URL real
// de negocio se cambia con una variable de entorno sin recompilar Angular.
// - ng serve sigue usando environment.development.ts (http://localhost:9090/api)
// - Android sigue usando environment.android.ts
export const environment = {
  production: true,
  apiUrl: '/api'
};
