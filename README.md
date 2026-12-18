<p align="center">
  <img src="imagenes/logo.png" alt="Red Mesh for Home Assistant" width="520">
</p>

<h1 align="center">📶 HA-Red-Mesh</h1>

<p align="center">
  El mapa de tu red AiMesh de ASUS en Home Assistant.<br>
  Qué nodos funcionan, cómo se une cada uno, qué aparatos tienen y qué puedes mejorar.
</p>

<p align="center">
  <a href="https://github.com/DIAZGZA/HA-Red-Mesh/releases"><img src="https://img.shields.io/github/v/release/DIAZGZA/HA-Red-Mesh?label=versi%C3%B3n&color=0b7fdc" alt="versión"></a>
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5.svg?logo=homeassistantcommunitystore&logoColor=white" alt="HACS"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-ff8c0f" alt="licencia: MIT"></a>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=DIAZGZA&repository=HA-Red-Mesh&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Abrir en HACS"></a>
  <a href="https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDIAZGZA%2FHA-Red-Mesh%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fred_mesh_nodo_caido.yaml"><img src="https://my.home-assistant.io/badges/blueprint_import.svg" alt="Importar el aviso de nodo caído"></a>
</p>

<p align="center">
  <a href="#-instalación-rápida">Instalación</a> · <a href="#-opciones">Opciones</a> · <a href="#-aviso-al-móvil">Aviso al móvil</a> · <a href="#-qué-debes-saber">Qué debes saber</a>
</p>

<br>

<p align="center">
  <a href="https://www.home-assistant.io"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/DIAZGZA/HA-CRA-Alarmas/main/imagenes/home-assistant-wordmark-color-on-dark.svg">
    <img src="https://raw.githubusercontent.com/DIAZGZA/HA-CRA-Alarmas/main/imagenes/home-assistant-wordmark-color-on-light.svg" alt="Home Assistant" width="240">
  </picture></a>
</p>

---

<p align="center">
  <img src="imagenes/tarjeta.png" alt="Tarjeta Red Mesh con el mapa de nodos, la lista de clientes de un nodo, la ficha de un móvil y los consejos" width="700">
</p>

<sub>Todos los nombres, direcciones y aparatos de las imágenes son inventados.</sub>

## ✨ Qué hace

| | |
|---|---|
| 🌳 **Mapa como en AiMesh** | El router arriba y cada nodo colgando del suyo, con iconos redondos y líneas de color: verde por cable, naranja por wifi, rojo a trazos si está caído |
| 🏠 **Icono por estancia** | El icono sale de la ubicación del nodo: salón, despacho, jardín, garaje, baño… |
| 🌐 **IP de cada nodo y WAN** | La IP de cada nodo, y en el router la de la red local, la pública y si hay Internet |
| 🚦 **Colores** | Verde si va bien, naranja si la señal es regular o va por 2,4 GHz, rojo si está caído |
| 📱 **Lista de clientes** | Pulsa un nodo y verás sus aparatos al lado, como en el router: todos, con cable o inalámbricos, con su MAC, IP, banda y señal |
| 🧭 **Itinerancia** | Pulsa un aparato y verás por qué nodos ha pasado hoy, con la hora |
| 💡 **Consejos** | Nodos caídos, enlaces débiles, nodos por 2,4 GHz, saltos de más y aparatos con mala señal |
| 🔔 **Aviso al móvil** | Cuando un nodo se cae y cuando vuelve |
| 🌗 **Tema claro y oscuro** | Y se adapta al ancho del móvil |

## 📋 Antes de empezar

Necesitas la integración **[AsusRouter](https://github.com/Vaskivskyi/ha-asusrouter)** (HACS), versión 0.40.3 o posterior, configurada con tu router principal. Es la que lee los datos; esta tarjeta los dibuja.

> [!WARNING]
> Con **Asuswrt-Merlin 388.10** esa integración bloquea la web del router. Usa la 388.10_2 o posterior.

## 🚀 Instalación rápida

**1.** Pulsa **Abrir en HACS**, descarga **Red Mesh** y recarga el navegador.

[![Abrir en HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=DIAZGZA&repository=HA-Red-Mesh&category=plugin)

**2.** Edita un panel, pulsa **Añadir tarjeta** y busca **Red Mesh**. No hace falta configurar nada: encuentra sola los nodos.

<details>
<summary><b>Si el botón no funciona: añadir el repositorio a mano</b></summary>

1. En HACS, abre el menú **⋮ → Repositorios personalizados**.
2. Pega `https://github.com/DIAZGZA/HA-Red-Mesh` y elige el tipo **Panel** (en inglés, *Dashboard*).
3. Busca **Red Mesh** y descárgala.

</details>

<details>
<summary><b>📱 En el móvil, con tema oscuro</b></summary>

<p align="center">
  <img src="imagenes/movil.png" alt="La tarjeta en el móvil" width="360">
</p>

</details>

## ⚙️ Opciones

Todas se cambian en el editor visual de la tarjeta. Al abrirlo, **la tarjeta encuentra sola tus nodos**: verás la lista con su estado y su IP, y podrás ponerle nombre a cada uno u ocultarlo.

| Opción | Por defecto | Qué hace |
|---|---|---|
| `title` | Red mesh | Título de la tarjeta. Vacío para no ponerlo |
| `devices_entity` | Se busca solo | El sensor *Connected Devices* del router, si tienes más de uno |
| `wan_entity` | Se busca solo | El sensor *Internet* del router, si tienes más de uno |
| `show_ip` | `true` | La IP debajo de cada nodo |
| `show_wan` | `true` | La IP pública y si hay Internet, en el router |
| `show_mac` | `true` | La MAC de cada aparato en la lista de clientes |
| `show_logo` | `true` | El logo encima de la lista de clientes |
| `show_clients` | `true` | La lista de clientes del nodo elegido |
| `show_guests` | `true` | Incluir los aparatos de la red de invitados |
| `hide_never_seen` | `false` | Ocultar los nodos que la integración nunca ha visto conectados |
| `sort_clients` | `signal` | Ordenar los aparatos por señal (`signal`) o por nombre (`name`) |
| `show_tips` | `true` | La lista de consejos |
| `max_tips` | `6` | Cuántos consejos como mucho |
| `weak_signal` | `-75` | Desde cuántos dBm un aparato tiene señal débil |
| `weak_link` | `-70` | Desde cuántos dBm el enlace entre nodos es débil |
| `names` | | Nombre propio para un nodo, por su MAC |
| `hide` | | Nodos que no quieres ver, por su MAC. Sus aparatos pasan al nodo de arriba |

```yaml
type: custom:red-mesh-card
title: Red de casa
show_ip: false
weak_signal: -72
names:
  "AA:BB:CC:DD:EE:01": Planta de arriba
hide:
  - "AA:BB:CC:DD:EE:02"
```

> [!TIP]
> El nombre de cada nodo sale del router. Ponlo en la web del router, en **AiMesh → nodo → Ubicación**, y servirá para todo. Con `names` solo cambia en la tarjeta.

## 🔔 Aviso al móvil

Pulsa el botón, elige los nodos, tu móvil y cuántos minutos esperar.

[![Importar el aviso de nodo caído](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDIAZGZA%2FHA-Red-Mesh%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fred_mesh_nodo_caido.yaml)

## ⚠️ Qué debes saber

- **De qué nodo cuelga cada uno.** Cuando un nodo se une por wifi, la integración da la dirección de la antena a la que se conecta. La tarjeta deduce de qué nodo es esa antena. Si alguno sale colgando del sitio equivocado, cuéntalo en [Issues](https://github.com/DIAZGZA/HA-Red-Mesh/issues), sin direcciones MAC completas.
- **Señal de cada aparato.** La integración solo la da si está activado el rastreador de ese aparato (*device_tracker*). Sin él, el aparato sale sin señal.
- **Nodos que nunca se han visto.** Si un nodo ya estaba caído cuando instalaste la integración, no hay datos suyos: sale con el modelo y el final de su MAC.
- **Solo lee.** No cambia nada del router.

## 📄 Licencia

[MIT](LICENSE). Proyecto no oficial, sin relación con ASUS ni con Home Assistant. Los nombres y logotipos de ASUS, AiMesh y Home Assistant pertenecen a sus dueños.
