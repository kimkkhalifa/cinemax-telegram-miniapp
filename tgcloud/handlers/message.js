import { api } from 'sdk';

const CINEMAX_URL = 'https://app9282761732.tgcloud.ai/';

export default async function (message) {
  const text = message.text ?? '';
  if (text.startsWith('/start')) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'WELCOME TO CINEMAX 🍿\n\nYour home for Kenyan dubbed movies. Open CINEMAX to explore the library.',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🎬 OPEN CINEMAX', web_app: { url: CINEMAX_URL } }],
        ],
      },
    });
    return;
  }

  if (text.startsWith('/help')) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'CINEMAX brings Kenyan dubbed movies together in one place. Tap OPEN CINEMAX to get started.',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🎬 OPEN CINEMAX', web_app: { url: CINEMAX_URL } }],
        ],
      },
    });
  }
}
