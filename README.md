# Relay

Share a room link and chat across devices.

[Live demo](https://carlosrcardoza.uk/labs/relay/) · [Portfolio](https://carlosrcardoza.uk/#labs) · English / Español

## Try it

Send a message, copy the invitation and open it on another device.

Rooms use link access, polling every 1.6 seconds and a maximum of 200 messages. No verified identity or private messaging. Reload after expiry.

The Java service keeps temporary data in memory for up to 30 minutes from the first write or until restart. Access is based on a random room token. Use fictional data only.

## En español

Comparte una sala y conversa entre dispositivos. Abre una invitación en dos navegadores y envía mensajes en ambas direcciones. Crea otra sala y comprueba que empieza vacía.

## Run locally

Requires JDK 21. Run from the repository root.

```sh
javac --release 21 -encoding UTF-8 Labs.java
java Labs 8090
```

Open [127.0.0.1:8090](http://127.0.0.1:8090/). The server binds to loopback. The UI uses native browser JavaScript, HTML and CSS.

## Browser test

Keep the server running. In a second terminal with Node.js 20+ run

```sh
npm install --no-save playwright-core@1.60.0
npx playwright-core install chromium
node test.cjs
```

The test exercises the primary workflow and checks English, Spanish, persistence of the language preference and mobile layout. Set `CHROME` to use an installed Chromium executable.
