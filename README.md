<p align="center"><img src="site/img/logo-192.png" width="96" alt="Logo de Can’t Paste"></p>

# Can’t Paste

Lo que no se puede pegar, se teclea. Can’t Paste escribe tu portapapeles donde Ctrl+V no funciona: consolas de VM, KVM-IP, iDRAC, iLO, BIOS y RDP.

- **Web:** https://cantpaste.alonsite.es
- **Descargar:** [última versión](https://github.com/VictorAlonsoMarques/CanTpaste/releases/latest) (instalador MSI o portable para Windows, sin firmar)

![La web de Can’t Paste](docs/web.png)

## La aplicación

Las capturas son de la versión anterior y todavía muestran el nombre «ClickPaste X».

![Selector de destino](docs/cap-selector.webp)

| Menú | Ajustes |
|---|---|
| ![Menú](docs/cap-menu.webp) | ![Ajustes](docs/cap-ajustes.webp) |

## La web

Está en `site/`: HTML, CSS y JS sin compilar. Los instaladores no se guardan en git, están en Releases.

```bash
npx -y http-server@14.1.1 site -p 5180 -c-1
```

## Licencia

Obra derivada de [ClickPaste](https://github.com/Collective-Software/ClickPaste), de Collective Software LLC. [BSD de 3 cláusulas](LICENSE).
