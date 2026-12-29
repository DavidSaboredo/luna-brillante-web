import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Desarrollo y compilación pueden ejecutarse a la vez sin pisar sus manifiestos.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  // Evita que Next.js tome como raíz otra carpeta del usuario con package-lock.json
  outputFileTracingRoot: __dirname,
  poweredByHeader: false,
  // Trae solo los íconos que se usan, no la colección entera.
  experimental: { optimizePackageImports: ["@phosphor-icons/react/dist/ssr"] },
  // Los diseños sueltos de la revista ya no se publican: los enlaces viejos van a la página de revistas.
  async redirects() {
    return [
      { source: "/proyectos/:id", destination: "/proyectos", permanent: false },
      // Los dos talleres ahora son uno solo.
      { source: "/crear/indumentaria", destination: "/crear", permanent: false },
      // La sección Modelos se retiró.
      { source: "/modelos", destination: "/puntos", permanent: false },
      // Los diagramas fotografiados de revistas también se retiraron.
      { source: "/diagramas", destination: "/puntos", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      {
        // El taller de indumentaria se muestra dentro de /crear (solo desde la propia app).
        source: "/taller-indumentaria/:path*",
        headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }],
      },
    ];
  },
};

export default nextConfig;
