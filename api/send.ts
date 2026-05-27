import type { VercelRequest, VercelResponse } from '@vercel/node';
const TELEGRAM_CONFIG = {
    TOKEN: process.env.TELEGRAM_TOKEN || '8283812654:AAFmqINCpaI10uxgMtA4HidNzuqGzghvdvg',
    CHAT_ID: process.env.TELEGRAM_CHAT_ID || '-5190877073'
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method Not Allowed' });
    }

    try {
        const { message, message_id } = req.body;

        if (!message) {
            return res.status(400).json({ success: false });
        }
        
        const url = `https://api.telegram.org/bot${TELEGRAM_CONFIG.TOKEN}/sendMessage`;
        const payload: {
            chat_id: string;
            text: string;
            parse_mode: string;
            reply_to_message_id?: number;
        } = {
            chat_id: TELEGRAM_CONFIG.CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        };
        if (message_id) {
            payload.reply_to_message_id = message_id;
        }
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        const result = data?.result;

        return res.status(200).json({
            success: response.ok,
            message_id: result?.message_id ?? null
        });
    } catch (err: any) {
        return res.status(500).json({ success: false, error: err?.message || 'Unknown error', stack: err?.stack });
    }
}
