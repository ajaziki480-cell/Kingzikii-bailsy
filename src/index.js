import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "@whiskeysockets/baileys";
import pino from "pino";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)), ".."
);

const config = JSON.parse(
  fs.readFileSync(path.join(root, "config.json"), "utf8")
);

const logger = pino({ level: "silent" });

async function startBot() {
  if (!/^\d{8,15}$/.test(config.phoneNumber)) {
    throw new Error("Periksa nomor WhatsApp di config.json");
  }

  const { state, saveCreds } = await useMultiFileAuthState(
    path.join(root, "session")
  );

  const sock = makeWASocket({
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ["balisy", "Chrome", "1.0.0"],
    markOnlineOnConnect: false,
    syncFullHistory: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log("[ONLINE] balisy berhasil terhubung!");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code === DisconnectReason.loggedOut) {
        console.log("[LOGOUT] Silakan pairing ulang.");
        return;
      }

      console.log("[RECONNECT] Menghubungkan kembali...");
      setTimeout(() => startBot().catch(console.error), 3000);
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const m = msg.message;
      const text = (
        m.conversation ||
        m.extendedTextMessage?.text ||
        ""
      ).trim();

      if (!text.startsWith(config.prefix)) continue;

      const command = text
        .slice(config.prefix.length)
        .trim()
        .toLowerCase();

      const chat = msg.key.remoteJid;

      if (command === "ping") {
        await sock.sendMessage(chat, {
          text: "Pong! balisy aktif."
        }, { quoted: msg });
      }

      if (command === "menu") {
        await sock.sendMessage(chat, {
          text: [
            "╭━━〔 Kingzikii/balisy 〕",
            "┃ /menu - Menu bot",
            "┃ /ping - Cek status",
            "╰━━━━━━━━━━━━━━━━"
          ].join("\n")
        }, { quoted: msg });
      }
    }
  });

  if (!state.creds.registered) {
    const code = await sock.requestPairingCode(
      config.phoneNumber
    );

    console.log("PAIRING CODE:", code);
    console.log("Masukkan kode melalui menu Perangkat Tertaut WhatsApp.");
  }
}

console.log("=== Kingzikii/balisy ===");

startBot().catch(console.error);
