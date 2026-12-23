# TripCTRL

*by OmT Finance*

Versión **0.8.1** (se muestra en la pantalla de inicio). Las correcciones y ajustes suben el último número (0.1.1); las novedades, el del medio (0.2.0).

App web instalable (PWA) para organizar los viajes: plan día a día, documentos de cada viajero en regla (con DocCTRL), gastos y maleta. Mismo estilo que las demás apps de OmT, en tonos coral.

## Estilo (desde la 0.4.0, como UnderCTRL 2.0, PayCTRL 2.0 y el resto de apps)

- **Estilo Apple por defecto**: fondo liso negro o gris claro, lista de viajes y filas del plan, papeles y maleta en tarjetas agrupadas con separadores, iconos en cuadrados de color, cifras en SF Pro Rounded, barras de material translúcido y colores del sistema (`html[data-ui="apple"]`, bloque al final de `styles.css`). El **estilo OmT** de siempre (fondos de color) queda como opción en ⋯ → Opciones de visualización (`display.ui`, también en `boot.js` antes de pintar).
- **Icono nuevo**: avión blanco con su ruta de puntos sobre un cuadrado con degradado coral (`logoSVG`, `icons/icon.svg`; PNG con `qlmanage -t -s 512` + `sips`, el maskable con el dibujo al 80 %).
- **Entrada el doble de rápida**: el icono aparece, sale el punto de partida, se traza la ruta, se dibuja el avión y lo recorre un brillo (`.lg-*` en `.splash`); el cristal dura 0,7 s. `SHINE_DELAY_MS`/`SHINE_CYCLE_MS` en `app.js` deben coincidir con `.lg-shine`.
- Fondos OmT con colores más vivos y distintos entre sí.
- **Instrucciones de uso** en el menú ⋯ (apartados plegables).

## Funcionamiento

- Pantalla de inicio con el logo; al pulsar **Entrar** se pasa a la app. Siempre en vertical.
- **Próximo viaje** (desde la 0.5.0, como el próximo plan de BingAPP): tarjeta de colores según el destino (España en verdes, Europa en azules, resto del mundo en coral) con un brillo que la recorre, el emoji del destino, la cuenta atrás en grande («24 días», «Mañana», «Hoy» o «Día 2 de 4» con barra de progreso), lo siguiente del plan, chips de papeles, maleta y presupuesto, y los viajeros en círculos de colores. (Desde la 0.6.1, sin las cifras de debajo: viajes próximos, días del año y documentos.)
- **Icono del destino** (0.6.0): `destinos.js` lee el nombre del viaje y elige el tipo de viaje (playa 🏖️, esquí ⛷️, crucero 🚢…), un sitio emblemático, la ciudad (desde la 0.7.0, `DEST_CITY_LIST`: todas las capitales de provincia y de comunidad de España, las capitales de país y de región y las ciudades principales de Europa y las más conocidas del mundo, cada una con su emoji característico, p. ej. Barcelona 🦎, Salamanca 🐸, Viena 🎡, Tokio 🗼) con la bandera del país en la esquina, o la bandera del país. Si no lo encuentra, pregunta el país al buscador de lugares de Open-Meteo (gratis, sin clave; solo se envía el nombre del sitio, y está permitido en la CSP de `vercel.json`) y lo guarda en el viaje (`cc`, `ccFor`). En el editor se puede elegir otro icono a mano (`icon`) y, en un viaje nuevo, la zona (España, Europa, resto del mundo) se propone sola según el destino.
- **Resumen emergente** (0.6.0): al tocar la tarjeta del próximo viaje sale un resumen grande (como el del próximo plan de BingAPP): emoji, cuenta atrás, fechas, zona y bandera, viajeros, papeles, maleta, gasto, lo primero del plan y notas; «Ver viaje completo» abre la ficha.
- Filtro **Próximos / Pasados / Todos** y buscador (destino, notas, reservas, lugares…).
- **Viaje**: destino, ida y vuelta, dónde (España, Europa UE/Schengen o resto del mundo), quién viaja, presupuesto y notas. Ficha con cuatro pestañas:
  - **Plan**: un bloque por día con vuelos, trenes o buses, coche de alquiler, alojamiento, actividades, restaurantes y otros, con hora, lugar (enlace al mapa), localizador (se copia con un toque) y precio. Alojamiento y coche muestran los días que siguen activos. **Al calendario** descarga un `.ics` con el viaje y cada reserva.
  - **Papeles**: lo que necesita cada viajero según el destino (DNI; DNI o pasaporte y tarjeta sanitaria europea en Europa; pasaporte con 6 meses de validez fuera; carnet si hay coche) y, fuera de Europa, visado y seguro de viaje. Con DocCTRL vinculado se comprueba la caducidad sola; sin él, se marca a mano.
  - **Gastos**: total (lo reservado en el plan + los gastos apuntados), por persona, barra del presupuesto y reparto por categorías.
  - **Maleta**: lista con casillas, «Lista básica» según el destino y «Desmarcar todo».
- Menú ⋯ por bloques desplegables (desde la 0.8.0, como UnderCTRL; solo uno abierto a la vez): **Viajeros** suelto; **Ajustes** (Opciones de visualización —oscuro/claro/automático, estilo Apple u OmT y cuatro fondos: Coral, Laguna, Atardecer y Noche— y Vínculo con DocCTRL); **Nube y copias** (Sincronización en la nube, Exportar copia e Importar copia); **Ayuda** (Instrucciones de uso e Información).

## Vínculo con DocCTRL

Igual que PayCTRL con UnderCTRL: con la nube activada en las dos apps con el **mismo usuario**, se introduce una vez la contraseña de DocCTRL; el dispositivo deriva sus claves (sales `docctrl-…`, la contraseña no se guarda) y `api/sync` (`peer-pull`) devuelve el bloque cifrado de la cuenta `doc:` de la misma base de datos. Se descifra aquí y solo se guarda tipo, caducidad e id de DNI, pasaporte, tarjeta sanitaria europea y carnet de conducir de cada persona (ni números ni fotos). Las personas se emparejan por nombre. Desde cada documento, ↗ abre su ficha en DocCTRL (`?open=id`) y «+» abre DocCTRL para añadir el que falta.

## Sincronización en la nube

Como DocCTRL y TaskCTRL (`api/sync.js`): usuario y contraseña derivan con PBKDF2 una clave de acceso y otra de cifrado (sales `tripctrl-…`), los datos se cifran con AES-GCM en el dispositivo y el servidor solo guarda bloques ilegibles (claves `trip:`). Se fusiona viaje a viaje (gana el cambio más reciente; los borrados se respetan). Crear cuenta pide la misma clave de registro que UnderCTRL. Límite de contraseñas incorrectas (0.8.1, `api/_guard.js`, igual en todas las apps): 10 cada 15 minutos por cuenta y conexión, y 200 a la hora por cuenta, que solo frena a conexiones que nunca han entrado; así un extraño no puede dejar fuera a quien ya usa la app. El vínculo con DocCTRL usa el mismo límite con la cuenta de DocCTRL.

## Configuración en Vercel

1. **Storage → Upstash Redis**: conecta la misma base de datos que usan las otras apps (sobre todo DocCTRL, para el vínculo) y vuelve a desplegar.
2. Comprueba `https://<tu-app>.vercel.app/api/sync`: debe decir `"configured": true`.

Los datos se guardan en el propio dispositivo (`localStorage`, `tripctrl:v1`).

## Seguridad

- **Política de seguridad (CSP) y cabeceras** en `vercel.json`, como en las demás apps de OmT: solo se ejecuta código de la propia app (nada en línea: lo que iba en `index.html` está en `boot.js`), solo se conecta a su propio servidor, no se puede incrustar en otra web (`frame-ancestors 'none'`), `nosniff`, `no-referrer` y sin permiso de cámara, micrófono ni ubicación.

## Analítica

Vercel Web Analytics (se activa en la pestaña Analytics del proyecto de Vercel, sin cookies). La app es una sola página, así que cada función se cuenta como una página virtual con `track()` en `app.js`. Solo se envía el nombre de la función, nunca datos de la app, y `beforeSend` (en `index.html`) quita de la dirección lo que va tras `?` o `#`.

## Desarrollo

Sitio estático sin dependencias ni paso de compilación:

```bash
python3 -m http.server 8000
```

Al cambiar archivos, sube `APP_VERSION` en `app.js`, la línea de versión de este README y la versión de `CACHE` en `sw.js`.

## Despliegue

Importa el repositorio en [Vercel](https://vercel.com/new) con el preset **Other** (sin comando de compilación). Cada `git push` a `main` se despliega automáticamente.
