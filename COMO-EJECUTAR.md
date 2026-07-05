# Como ejecutar el proyecto

## Paso 1: Abrir el emulador Android

Abrir PowerShell y ejecutar:

```powershell
& "C:\Users\EMER\AppData\Local\Android\Sdk\emulator\emulator.exe" -avd Medium_Phone_API_35
```

Esperar a que el emulador cargue completamente (que se vea la pantalla de inicio del celular).

## Paso 2: Ejecutar la app

Abrir **otra terminal** PowerShell (no cerrar la del emulador) y ejecutar:

```powershell
cd D:\AppMobil
npx expo start --android
```

## Si sale error "not authorized"

Ejecutar estos comandos uno por uno:

```powershell
& "C:\Users\EMER\AppData\Local\Android\Sdk\platform-tools\adb.exe" kill-server
```

```powershell
& "C:\Users\EMER\AppData\Local\Android\Sdk\platform-tools\adb.exe" start-server
```

Si sigue sin funcionar, cerrar el emulador y abrirlo con wipe-data:

```powershell
& "C:\Users\EMER\AppData\Local\Android\Sdk\emulator\emulator.exe" -avd Medium_Phone_API_35 -wipe-data
```

Luego volver a ejecutar `npx expo start --android`.

## Recargar la app (sin cerrar)

Presionar **R** en la terminal donde esta corriendo Expo.

## Generar APK

```powershell
cd D:\AppMobil
eas build -p android --profile preview
```

Esto sube el codigo a los servidores de Expo, compila y te da un link para descargar el APK.

## Notas

- El emulador usa una terminal, la app usa otra terminal. No cerrar ninguna.
- La API apunta a: `https://www.magus-ecommerce.com/ecommerce-back/public/api`
- Para desarrollo local cambiar en `services/api.ts` a: `http://10.0.2.2:8000/api`
