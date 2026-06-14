# Kumite Score

Marcador web para kumite con pantalla dividida AKA/AO, tiempo de 1:30, Senshu exclusivo, controles por teclado y pitido al terminar.

## Controles

- `1`: Yuko para AKA
- `2`: Waza-Ari para AKA
- `3`: Ippon para AKA
- `4`: Yuko para AO
- `5`: Waza-Ari para AO
- `6`: Ippon para AO
- `S`: Senshu para AKA
- `D`: Senshu para AO
- `Espacio`: Hajime/Yame
- `R`: Reset

## Ejecutar localmente

Abre `index.html` en el navegador o usa un servidor local:

```bash
python3 -m http.server 4173
```

Luego entra a `http://127.0.0.1:4173/`.

## Deploy en Vercel

Este proyecto es una web estatica sin build step. Conecta el repositorio de GitHub en Vercel y usa la configuracion por defecto:

- Framework Preset: `Other`
- Build Command: vacio
- Output Directory: `.`
