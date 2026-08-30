# Publicar CitaYa a $0

**Ya está en vivo:** https://adrianoliver-dev.github.io/citaya/  
Repo: https://github.com/adrianoliver-dev/citaya (GitHub Pages, rama `master`). El botón pide demo por `adrianoliver.dev@gmail.com`. Cuando tengas WhatsApp, cambiá el `href` en `index.html` y hacé push.

Cloudflare Pages (comercial, a diferencia de Vercel Hobby) queda como alternativa si querés custom domain.

Desde esta carpeta, con cuenta Cloudflare ya logueada:

```
npx wrangler pages deploy . --project-name citaya
```

Antes: en `index.html` reemplazá `591XXXXXXXXX` por tu WhatsApp (591 + número sin el 0).

Si wrangler pide login: en una terminal tuya (interactiva) corré `npx wrangler login`. Desde Cursor sin token no se puede publicar. Token: https://developers.cloudflare.com/fundamentals/api/get-started/create-token/
