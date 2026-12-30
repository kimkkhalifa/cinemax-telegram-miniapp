import { api } from 'sdk';

const MINI_APP_URL = 'https://t.me/cineemxxbot';

export default async function (message) {
  const text = message.text ?? '';
  if (text.startsWith('/start')) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'WELCOME TO CINEMAX 🍿\n\nYour home for Kenyan dubbed movies. Open CINEMAX to explore the library.',
      reply_markup: {
        inline_keyboard: [[
          { text: '🎬 OPEN CINEMAX', url: MINI_APP_URL },
        ]],
      },
    });
    return;
  }

  if (text.startsWith('/help')) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'CINEMAX brings Kenyan dubbed movies together in one place. Open the Mini App from the bot menu to get started.',
    });
  }
}
