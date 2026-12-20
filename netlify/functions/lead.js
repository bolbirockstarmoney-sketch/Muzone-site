// Sends website form requests to Telegram.
// Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Netlify → Site settings → Environment variables.
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };
  let d = {};
  try { d = JSON.parse(event.body || '{}'); } catch (e) { return { statusCode: 400, body: 'Bad request' }; }
  if (d.website) return { statusCode: 200, body: 'ok' }; // spam trap
  const clip = (s) => String(s || '').slice(0, 200);
  const kind = { certificate: '🎁 Сертифікат', corporate: '🏢 Корпоратив', band: '🎸 Muzone Band' }[d.kind] || '🥁 Пробний урок';
  const text = [
    `${kind} — нова заявка з сайту`,
    `Ім'я: ${clip(d.name)}`,
    `${d.kind === 'corporate' || d.kind === 'band' ? 'Подія' : 'Напрям'}: ${clip(d.direction) || 'не вказано'}`,
    d.who ? `Для кого: ${d.who === 'kid' ? 'дитина' : 'дорослий'}` : '',
    `${d.method === 'tg' ? 'Telegram' : 'Телефон'}: ${clip(d.contact)}`,
    `Сторінка: ${clip(d.page)}`,
  ].filter(Boolean).join('\n');
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text }),
  });
  return { statusCode: r.ok ? 200 : 502, body: r.ok ? 'ok' : 'telegram error' };
};
