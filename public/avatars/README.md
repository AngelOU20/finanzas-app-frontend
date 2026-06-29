# Avatares 3D

Esta carpeta contiene los PNGs que se muestran en el `AvatarPicker` del perfil. Los archivos en `public/` son servidos por Vite tal cual están: `public/avatars/avatar-01.png` queda accesible en `/avatars/avatar-01.png`.

## Cómo agregar los avatares de AvatarVibe

1. Abrí el pack en Figma: <https://www.figma.com/community/file/1587102189902134264/free-3d-avatar-assets>
2. Click en **"Open in Figma"** (necesitas cuenta gratis).
3. Una vez abierto, click en **"Duplicate to your drafts"** (icono arriba a la derecha) — esto te lo copia a tu workspace para que puedas exportar.
4. Elegí los 12 avatares que más te gusten. Para cada uno:
   - Click sobre el avatar (asegurate de seleccionar el grupo entero, no una capa interna).
   - En el panel derecho, sección **Export**, click "+", elegí **PNG** y **1x** (o 2x si querés mejor calidad).
   - Click **Export <nombre>**.
5. Renombrá los archivos a `avatar-01.png`, `avatar-02.png`, ..., `avatar-12.png` y pegálos en esta carpeta (`public/avatars/`).

## Cómo cambiar la cantidad

El número de avatares y sus paths están en [`src/config/avatars.js`](../../src/config/avatars.js). Si querés más o menos de 12, edita el array `AVATAR_OPTIONS` y ajustá los archivos en esta carpeta.

## Mientras no haya archivos

El `AvatarPicker` muestra un icono de persona como placeholder en cada slot vacío. La selección igual funciona — cuando agregues los archivos las imágenes aparecen sin tocar más nada.

## Persistencia

La elección se persiste en el backend vía `PATCH /users/me/` con el campo `avatar` (formato `avatar-NN`). Ver [`src/features/auth/hooks/useUpdateMe.js`](../../src/features/auth/hooks/useUpdateMe.js). El [`UserAvatar`](../../src/components/UserAvatar.jsx) lee `user.avatar` directamente desde la query `useMe`, así que al elegir un avatar se ve al instante en header, account drawer y profile cover.
