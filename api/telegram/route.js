import { NextResponse } from 'next/server';

export async function POST(request) {
  try {

    // Written by Mohammed Farhad
    // Written by Mohammed Farhad

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      console.error("❌ TELEGRAM ERROR: Missing bot token or chat ID in .env.local!");
      return NextResponse.json({ success: false, error: "Server environment configuration missing keys" }, { status: 500 });
    }

    const contentType = request.headers.get('content-type') || '';
    let response;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const photo = formData.get('photo');
      const message = formData.get('message');

      const telegramFormData = new FormData();
      telegramFormData.append('chat_id', chatId);
      telegramFormData.append('photo', photo);
      telegramFormData.append('caption', message);
      telegramFormData.append('parse_mode', 'HTML');

      response = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: 'POST',
        body: telegramFormData,
      });
    } 
    else {
      const body = await request.json();
      response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          chat_id: chatId, 
          text: body.message, 
          parse_mode: 'HTML' 
        }),
      });
    }

    const telegramData = await response.json();

    if (!response.ok || !telegramData.ok) {
      console.error("❌ TELEGRAM API REJECTION:", telegramData);
      return NextResponse.json({ success: false, error: telegramData.description }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("💥 CRITICAL BACKEND ERROR:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}