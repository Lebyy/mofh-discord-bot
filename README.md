<h1 align="center">MOFH Discord Bot</h1>
<p align="center">
  <img src="assets/banner.svg" alt="MOFH Discord Bot banner: manage a free host on the MOFH network from Discord" width="100%">
</p>
<p align="center">
  <a href="https://github.com/Lebyy/mofh-discord-bot/blob/master/package.json"><img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge"></a>
  <a href="https://github.com/Lebyy/mofh-discord-bot/blob/master/LICENSE"><img alt="License: The Unlicense" src="https://img.shields.io/badge/license-Unlicense-6b7280?style=for-the-badge"></a>
  <a href="https://github.com/discordjs/discord.js"><img alt="discord.js 12" src="https://img.shields.io/badge/discord.js-12-5865F2?style=for-the-badge&logo=discord&logoColor=white"></a>
  <a href="https://nodejs.org"><img alt="Node.js" src="https://img.shields.io/badge/Node.js-JavaScript-339933?style=for-the-badge&logo=nodedotjs&logoColor=white"></a>
</p>

A Discord bot for managing a free host on the MOFH network. It handles account creation, password resets, suspension, domain checks, and user domains from Discord.

## 🧭 How it works

<p align="center">
  <img src="assets/flow.svg" alt="Flow: a Discord command goes to a command handler, which calls the MOFH API and parses the XML response into a Discord reply." width="100%">
</p>

The bot uses `discord.js` 12, sends MOFH requests with `axios`, and parses XML responses with `xml2js`.

## 💬 Command modules

`createaccount`, `resetpassword`, `suspendaccount`, `unsuspendaccount`, `getavailability`, `getuserdomains`, `ping`, and `help`.

## ⚙️ Setup

1. Run `npm install`.
2. Put a Discord bot token in `config.json`.
3. Rename `dotenv` to `.env` and add your MOFH username and key.
4. Whitelist your server IP on MOFH.
5. Start the bot with `npm start`.

Do not use a Discord user account token in `config.json`. Selfbotting is against Discord's Terms of Service.

## 🔗 Links

- [Node.js](https://nodejs.org)
- [discord.js](https://discord.js.org)
- [discord.js on npm](https://npmjs.com/package/discord.js)

## 📝 License

[The Unlicense](https://github.com/Lebyy/mofh-discord-bot/blob/master/LICENSE).
