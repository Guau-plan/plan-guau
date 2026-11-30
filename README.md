# Plan Guau 🐾

MVP móvil en español para organizar los perfiles y cuidados de perros, gatos y otras mascotas. Está hecho con Expo + React Native + TypeScript y guarda los datos localmente en el dispositivo.

## Funciones

- Pantalla de bienvenida.
- Perfiles de mascotas con especie, edad y notas.
- Agenda de cuidados por mascota y estado completado/pendiente.
- Persistencia local con AsyncStorage; no necesita cuenta ni configuración de Supabase.

## Ejecutar

1. Instala Node.js LTS y las dependencias:

   ```bash
   npm install
   ```

2. Inicia Expo:

   ```bash
   npx expo start
   ```

3. Escanea el QR con Expo Go o usa las opciones para abrir un emulador Android/iOS.

Para comprobar los tipos: `npm run typecheck`.

> Los datos se almacenan solo en el dispositivo y no se sincronizan entre usuarios. La fecha del cuidado se introduce como texto libre en esta primera versión; no se envían notificaciones push.
