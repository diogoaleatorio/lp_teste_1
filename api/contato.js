const nodemailer = require('nodemailer');
require('dotenv').config();

module.exports = async (req, res) => {
    // Configura headers do CORS para permitir a requisição do seu domínio
    res.setHeader('Access-Control-Allow-Origin', '*'); // Em produção, troque '*' pelo seu domínio Vercel
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // A Vercel trata requisições OPTIONS automaticamente, mas é bom ter isso para segurança
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Apenas requisições POST são permitidas' });
    }

    console.log("API endpoint /api/contato foi acionado.");

    try {
        const { nome, email, whatsapp } = req.body;
        console.log("Dados recebidos:", { nome, email, whatsapp });

        if (!nome || !email || !whatsapp) {
            console.error("Erro de validação: Campos ausentes.");
            return res.status(400).json({ message: 'Todos os campos são obrigatórios.' });
        }

        console.log(`Verificando variáveis de ambiente. EMAIL_USER: ${process.env.EMAIL_USER ? 'Encontrado' : 'AUSENTE'}`);
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.error("Erro de configuração do servidor: EMAIL_USER ou EMAIL_PASS não definidas no ambiente da Vercel.");
            return res.status(500).json({ message: 'Erro de configuração no servidor.' });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
        console.log("Transportador do Nodemailer criado com sucesso.");

        const mailOptions = {
            from: `"Formulário de Contato" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            replyTo: email,
            subject: `Nova mensagem de ${nome}`,
            html: `
                <h2>Nova Mensagem do Snaptravel</h2>
                <p><strong>Nome:</strong> ${nome}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>WhatsApp:</strong> ${whatsapp}</p>
            `,
        };

        console.log("Enviando e-mail...");
        const info = await transporter.sendMail(mailOptions);
        console.log('E-mail enviado com sucesso! ID da Mensagem:', info.messageId);
        return res.status(200).json({ message: 'Mensagem enviada com sucesso!' });

    } catch (error) {
        console.error('Erro crítico no endpoint /api/contato:', error);
        return res.status(500).json({ message: 'Erro inesperado no servidor.' });
    }
};