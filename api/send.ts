import type { VercelRequest, VercelResponse } from '@vercel/node';
import https from 'https';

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
        
        const payload: any = {
            chat_id: TELEGRAM_CONFIG.CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        };
        if (message_id) {
            payload.reply_to_message_id = message_id;
        }

        const data = JSON.stringify(payload);
        
        const options = {
            hostname: 'api.telegram.org',
            port: 443,
            path: `/bot${TELEGRAM_CONFIG.TOKEN}/sendMessage`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };

        const result: any = await new Promise((resolve, reject) => {
            const request = https.request(options, (response) => {
                let responseBody = '';
                response.on('data', (chunk) => { responseBody += chunk; });
                response.on('end', () => {
                    try {
                        resolve({ ok: response.statusCode === 200, data: JSON.parse(responseBody) });
                    } catch (e) {
                        resolve({ ok: false, data: {} });
                    }
                });
            });
            request.on('error', (e) => reject(e));
            request.write(data);
            request.end();
        });

        return res.status(200).json({
            success: result.ok,
            message_id: result.data?.result?.message_id ?? null
        });
    } catch (err: any) {
        return res.status(500).json({ success: false, error: err?.message });
    }
}
