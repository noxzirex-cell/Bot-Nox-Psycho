require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { 
    Client, GatewayIntentBits, Partials, REST, Routes, 
    SlashCommandBuilder, ChannelType, PermissionFlagsBits, EmbedBuilder,
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    ContainerBuilder, SectionBuilder, TextDisplayBuilder, 
    SeparatorBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder,
    MessageFlags, StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
    ModalBuilder, TextInputBuilder, TextInputStyle, ThumbnailBuilder
} = require('discord.js');
const discordTranscripts = require('discord-html-transcripts');
const { createCanvas } = require('@napi-rs/canvas');

// ==========================================
// CONFIGURAÇÕES
// ==========================================
const config = {
    canalBan: "1566206192823312404",
    categoriaSuporte: "1568308808424489112",
    canalPainelTicket: "1568304762653380711",
    canalContadorVoz: "1567307867466498164",
    canalLogsBan: "1578648674685161482",
    canalLogsSaida: "1568353700068597770",
    canalLogsEntrada: "1568355243824254976",
    canalLojaMira: "1567998054030778509",
    canalLojaOtimizacao: "1574383795384352839",
    canalTranscript: "1562143825298980895",
    canalAvaliacao: "1571231280509747230",
    canalVerificacao: "1579091089250582618",
    cargoNaoVerificado: "1579121292324380712",
    cargoVerificado: "1560785907509108787"
};

const COR_INVISIVEL = 0x2B2D31;
const COR_ERRO = 0xED4245;

const EMOJI_ID = '<:Identificao:1579565527108689980>';
const EMOJI_CATEGORIA = '<:Categoria:1579564654534074510>';
const EMOJI_INFORMACAO = '<:Informao:1579601214507589762>';
const EMOJI_TICKET = '<:Ticket:1579599086502551637>';
const EMOJI_PAINEL = '<:Notebook:1579903129800015972>';
const EMOJI_SAIR = '<:Exit:1579904321322225684>';
const EMOJI_RESP = '<:Sauda:1579905484733808752>';
const EMOJI_CONFIRMAR = '<:Confirmar:1580170911418548355>';
const EMOJI_AVALIAR = '<:Avaliar:1580173272593731604>';
const EMOJI_CARRINHO = '<:Carrinho:1580170935212707880>';
const EMOJI_ERRADO = '<:X_:1580173505796907148>';
const EMOJI_PESQUISA = '<:Lupa:1580170774533374102>';
const EMOJI_PASTA = '<:Pasta:1580170861619585085>';
const EMOJI_QUESTAO = '<:Questo:1580170833580654644>';
const EMOJI_PARCEIRA = '<:Parceria:1580170963138641920>';
const EMOJI_FERRAMENTAS = '<:Ferramentas:1580170749031751840>';

const GIF_PAINEL = 'https://cdn.discordapp.com/attachments/1560786047456120832/1581083722692952144/clean_girl_makeup_banner_recortado.gif?ex=6b1dd276&is=6b1c80f6&hm=f17914ddd84681ee067c18cf5b90a2ba4ec7b8b840d71700dbe3a18614768cbb&animated=true';
const GIF_BANNER_BOT = path.join(__dirname, 'clean_girl_makeup_banner_recortado.gif');
const IMAGEM_OTIMIZACAO = 'attachment://thumbnail_nox_psycho_final.png';
const IMAGEM_MIRA = 'attachment://nox-crosshair.png';
const IMAGEM_PRECISIONFIX = 'attachment://precisionfix.jpg';

function criarEmbedRegisto(guild, user, titulo, descricao, cor = COR_INVISIVEL, data = new Date()) {
    const embed = new EmbedBuilder()
        .setColor(cor)
        .setAuthor({ name: user.tag, iconURL: user.displayAvatarURL() })
        .setTitle(titulo)
        .setDescription(`${descricao}\n\n**ID do membro**\n${user.id}`)
        .setThumbnail(user.displayAvatarURL({ size: 256 }))
        .setFooter({
            text: `${guild.name} • Registo de atividade`,
            ...(guild.iconURL() ? { iconURL: guild.iconURL() } : {})
        })
        .setTimestamp(data);

    return embed;
}

function criarPainelOtimizacao() {
    return new ContainerBuilder()
        .setAccentColor(COR_INVISIVEL)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
            `# ${EMOJI_CARRINHO} PACK DE OTIMIZAÇÃO WINDOWS\n` +
            `Adquire o pack de otimização para Windows 10/11, pensado para ajustar o PC a jogos como FiveM, Valorant e CS. Fala com a equipa para saber exatamente o que está incluído.\n\n` +
            `${EMOJI_INFORMACAO} **Preço**\n🇵🇹 Portugal: **5 €**\n🇧🇷 Brasil: **R$29,90**\n\n` +
            `Abra um ticket em <#${config.canalPainelTicket}> e aproveite enquanto a promoção está disponível.`
        ))
        .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(IMAGEM_OTIMIZACAO)));
}

function criarPainelMira() {
    return new ContainerBuilder()
        .setAccentColor(COR_INVISIVEL)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
            `# ${EMOJI_CARRINHO} NOX CROSSHAIR — MIRA FIXA\n` +
            `Adquire a Nox Crosshair e personaliza a tua mira para jogar ao teu estilo.\n\n` +
            `${EMOJI_INFORMACAO} **Preço**\n🇵🇹 Portugal: **3 €**\n🇧🇷 Brasil: **R$17,90**\n\n` +
            `Abra um ticket em <#${config.canalPainelTicket}> e aproveite enquanto a promoção está disponível.`
        ))
        .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(IMAGEM_MIRA)));
}

function criarPainelPrecisionfix() {
    return new ContainerBuilder()
        .setAccentColor(COR_INVISIVEL)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
            `# ${EMOJI_CARRINHO} PRECISIONFIX — SENSIBILIDADE & ACELERAÇÃO\n` +
            `Adquire o Precisionfix e ajusta a sensibilidade e a aceleração do rato ao teu estilo, com perfis por jogo como CS2, FiveM, Fortnite, Free Fire e Valorant.\n\n` +
            `${EMOJI_INFORMACAO} **Preço**\n🇵🇹 Portugal: **5 €**\n🇧🇷 Brasil: **R$29,90**\n\n` +
            `Abra um ticket em <#${config.canalPainelTicket}> e aproveite enquanto a promoção está disponível.`
        ))
        .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(IMAGEM_PRECISIONFIX)));
}

function criarMensagemPainelLoja(produto) {
    const caminhoImagem = path.join(__dirname, produto.imagem);
    if (!fs.existsSync(caminhoImagem)) {
        throw new Error(`Falta o ficheiro ${produto.imagem}; coloca-o na mesma pasta que index.js.`);
    }

    return {
        files: [{ attachment: caminhoImagem, name: produto.imagem }],
        components: [produto.criarPainel()],
        flags: MessageFlags.IsComponentsV2
    };
}

function criarBannerTicket() {
    const canvas = createCanvas(1200, 200);
    const ctx = canvas.getContext('2d');
    function rounded(x, y, w, h, r) {
        ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    function line(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    ctx.fillStyle = '#090909'; ctx.fillRect(0, 0, 1200, 200); ctx.save(); rounded(0, 0, 1200, 200, 36); ctx.clip();
    ctx.strokeStyle = '#171717'; ctx.lineWidth = 1;
    for (let x = 30; x < 1200; x += 60) line(x, 0, x, 200);
    for (let y = 20; y < 200; y += 40) line(0, y, 1200, y);
    ctx.restore(); ctx.fillStyle = '#FFFFFF'; rounded(8, 8, 100, 184, 46); ctx.fill();
    ctx.strokeStyle = '#090909'; ctx.lineWidth = 5; rounded(32, 54, 52, 92, 9); ctx.stroke();
    ctx.setLineDash([6, 7]); line(58, 65, 58, 135); ctx.setLineDash([]);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
    line(350,65,430,65); line(390,65,390,140); line(455,65,505,65); line(480,65,480,140); line(455,140,505,140);
    line(535,65,535,140); line(535,65,610,65); line(535,140,610,140); line(635,65,635,140);
    line(635,102,705,65); line(635,102,705,140); line(730,65,730,140); line(730,65,805,65);
    line(730,102,795,102); line(730,140,805,140); line(830,65,910,65); line(870,65,870,140);
    return canvas.toBuffer('image/png');
}

function criarImagemCaptcha(codigo) {
    const largura = 500, altura = 150;
    const canvas = createCanvas(largura, altura);
    const ctx = canvas.getContext('2d');
    const codigoLimpo = codigo.replace(/\s/g, '').toUpperCase();

    ctx.fillStyle = '#2B2D31';
    ctx.fillRect(0, 0, largura, altura);

    ctx.fillStyle = '#1F2125';
    ctx.fillRect(10, 10, largura - 20, altura - 20);

    ctx.strokeStyle = '#4A4D52';
    ctx.lineWidth = 1;
    for (let x = 20; x < largura; x += 25) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, altura);
        ctx.stroke();
    }

    const fontes5x7 = {
        A: ['01110','10001','10001','11111','10001','10001','10001'],
        B: ['11110','10001','10001','11110','10001','10001','11110'],
        C: ['01111','10000','10000','10000','10000','10000','01111'],
        D: ['11110','10001','10001','10001','10001','10001','11110'],
        E: ['11111','10000','10000','11110','10000','10000','11111'],
        F: ['11111','10000','10000','11110','10000','10000','10000'],
        G: ['01111','10000','10000','10111','10001','10001','01111'],
        H: ['10001','10001','10001','11111','10001','10001','10001'],
        I: ['11111','00100','00100','00100','00100','00100','11111'],
        J: ['00111','00010','00010','00010','10010','10010','01100'],
        K: ['10001','10010','10100','11000','10100','10010','10001'],
        L: ['10000','10000','10000','10000','10000','10000','11111'],
        M: ['10001','11011','10101','10101','10001','10001','10001'],
        N: ['10001','11001','10101','10011','10001','10001','10001'],
        O: ['01110','10001','10001','10001','10001','10001','01110'],
        P: ['11110','10001','10001','11110','10000','10000','10000'],
        Q: ['01110','10001','10001','10001','10101','10010','01101'],
        R: ['11110','10001','10001','11110','10100','10010','10001'],
        S: ['01111','10000','10000','01110','00001','00001','11110'],
        T: ['11111','00100','00100','00100','00100','00100','00100'],
        U: ['10001','10001','10001','10001','10001','10001','01110'],
        V: ['10001','10001','10001','10001','10001','01010','00100'],
        W: ['10001','10001','10001','10101','10101','10101','01010'],
        X: ['10001','10001','01010','00100','01010','10001','10001'],
        Y: ['10001','10001','01010','00100','00100','00100','00100'],
        Z: ['11111','00001','00010','00100','01000','10000','11111'],
        0: ['01110','10001','10011','10101','11001','10001','01110'],
        1: ['00100','01100','00100','00100','00100','00100','01110'],
        2: ['01110','10001','00001','00010','00100','01000','11111'],
        3: ['11110','00001','00001','01110','00001','00001','11110'],
        4: ['00010','00110','01010','10010','11111','00010','00010'],
        5: ['11111','10000','10000','11110','00001','00001','11110'],
        6: ['01110','10000','10000','11110','10001','10001','01110'],
        7: ['11111','00001','00010','00100','01000','01000','01000'],
        8: ['01110','10001','10001','01110','10001','10001','01110'],
        9: ['01110','10001','10001','01111','00001','00001','01110']
    };

    const larguraLetra = 5;
    const alturaLetra = 7;
    const tamanhoPixel = 11;
    const espacamento = 12;
    const larguraTotal = codigoLimpo.length * larguraLetra * tamanhoPixel +
        (codigoLimpo.length - 1) * espacamento;
    const inicioX = Math.floor((largura - larguraTotal) / 2);
    const inicioY = 50;

    ctx.fillStyle = '#FFFFFF';
    for (let indice = 0; indice < codigoLimpo.length; indice++) {
        const linhas = fontes5x7[codigoLimpo[indice]];
        if (!linhas) continue;
        const deslocamentoX = inicioX + indice * (larguraLetra * tamanhoPixel + espacamento);
        for (let y = 0; y < alturaLetra; y++) {
            for (let x = 0; x < larguraLetra; x++) {
                if (linhas[y][x] === '1') {
                    ctx.fillRect(deslocamentoX + x * tamanhoPixel, inicioY + y * tamanhoPixel, tamanhoPixel - 1, tamanhoPixel - 1);
                }
            }
        }
    }

    return canvas.toBuffer('image/png');
}

function gerarCodigoCaptcha() {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    for (let i = 0; i < 6; i++) {
        codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    return codigo;
}

const CAPTCHA_TTL_MS = 10 * 60 * 1000;
const captchaDB = new Map();
const spamMap = new Map();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});

const commands = [
    new SlashCommandBuilder().setName('regras').setDescription('Mostra as regras do servidor.'),
    new SlashCommandBuilder().setName('redes').setDescription('Mostra as redes sociais.'),
    new SlashCommandBuilder().setName('live').setDescription('Avisa que a live começou.'),
    new SlashCommandBuilder().setName('video').setDescription('Avisa que um novo vídeo saiu.'),
    new SlashCommandBuilder().setName('loja').setDescription('Publica os painéis nos canais da loja.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('precisionfix').setDescription('Publica o painel de venda do Precisionfix neste canal.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('avaliar').setDescription('Envia o painel para avaliar o servidor.'),
    new SlashCommandBuilder().setName('painel-ticket').setDescription('Cria o painel de tickets.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('painel-verificacao').setDescription('Envia o painel de verificação para o canal.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('painel-ban').setDescription('Envia o painel de aviso do canal de banimentos.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map(cmd => cmd.toJSON());

client.once('clientReady', async () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
    if (fs.existsSync(GIF_BANNER_BOT)) {
        try {
            await client.user.setBanner(GIF_BANNER_BOT);
            console.log('✅ Banner do bot atualizado.');
        } catch (error) {
            console.error('❌ Erro ao atualizar o banner do bot:', error);
        }
    } else {
        console.warn(`⚠️ Banner não atualizado: ficheiro ${path.basename(GIF_BANNER_BOT)} ausente.`);
    }

    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
        console.log('✅ Comandos registrados com sucesso.');
    } catch (error) { 
        console.error('❌ Erro ao registrar comandos:', error); 
    }
});

// ==========================================
// ENTRADA / SAÍDA
// ==========================================
client.on('guildMemberAdd', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    if (config.cargoNaoVerificado) await member.roles.add(config.cargoNaoVerificado).catch(() => {});

    const canalLog = member.guild.channels.cache.get(config.canalLogsEntrada);
    if (canalLog) {
        await canalLog.send({
            embeds: [criarEmbedRegisto(
                member.guild,
                member.user,
                '📥 Entrada do servidor',
                `<@${member.id}> entrou no servidor.`,
                0x57F287,
                member.joinedAt || new Date()
            )]
        });
    }
});

client.on('guildMemberRemove', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    const canalLog = member.guild.channels.cache.get(config.canalLogsSaida);
    if (canalLog) {
        await canalLog.send({
            embeds: [criarEmbedRegisto(
                member.guild,
                member.user,
                '📤 Saída do servidor',
                `<@${member.id}> saiu do servidor.`,
                0xED4245
            )]
        });
    }
});

client.on('guildBanAdd', async ban => {
    const canalLog = ban.guild.channels.cache.get(config.canalLogsBan);
    if (!canalLog) return;

    await canalLog.send({
        embeds: [criarEmbedRegisto(
            ban.guild,
            ban.user,
            '🔨 Membro banido',
            `**Membro:** <@${ban.user.id}>\n**Motivo:** ${ban.reason || 'Não foi indicado um motivo.'}`,
            COR_ERRO
        )]
    });
});

// ==========================================
// COMANDOS DE PREFIXO (!)
// ==========================================
const SENSI_JOGOS = [
    { nome: 'CS2', min: 0.70, max: 3.20 },
    { nome: 'Valorant', min: 0.18, max: 0.90 },
    { nome: 'Fortnite', min: 0.05, max: 0.45 },
    { nome: 'Apex Legends', min: 0.40, max: 2.20 },
    { nome: 'FiveM (GTA V)', min: 1.50, max: 8.00 },
];
const SENSI_DPIS = [400, 800, 1600];

function sortear(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

function criarMensagemSensi() {
    const jogo = sortear(SENSI_JOGOS);
    const dpi = sortear(SENSI_DPIS);
    const sens = Number((Math.random() * (jogo.max - jogo.min) + jogo.min).toFixed(2));
    const edpi = Math.round(dpi * sens);
    const container = new ContainerBuilder()
        .setAccentColor(COR_INVISIVEL)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
            `# 🎯 SENSI ALEATÓRIA\n` +
            `Saiu uma sensi aleatória para **${jogo.nome}**:\n\n` +
            `${EMOJI_INFORMACAO} **Jogo:** ${jogo.nome}\n` +
            `${EMOJI_INFORMACAO} **DPI:** ${dpi}\n` +
            `${EMOJI_INFORMACAO} **Sensibilidade:** ${sens}\n` +
            `${EMOJI_INFORMACAO} **eDPI:** ${edpi}\n\n` +
            `-# Escreve \`!sensi\` outra vez para sortear outra.`
        ));
    return { components: [container], flags: MessageFlags.IsComponentsV2 };
}

const SENSI_ALVOS = [
    { nome: 'CS2', edpi: 800 },
    { nome: 'Valorant', edpi: 280 },
    { nome: 'Fortnite', edpi: 120 },
    { nome: 'Apex Legends', edpi: 1200 },
    { nome: 'FiveM (GTA V)', fixa: 5.0 },
];
const SENSI_CACHE = new Map();
const SENSI_CACHE_TTL = 30 * 60 * 1000;
const MC_LINKS = { ts: 0, links: [] };
const PESQUISA_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
};
const SENSOR_INVALIDO = /^(the|a|an|top|best|new|gaming|this|same|great|high|its|optical|laser|flawless|perfect|pixart)$/i;

function limparNomeRato(nome) {
    return String(nome).replace(/[*_`~|>#]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
}

function normalizarTexto(texto) {
    return String(texto).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function textoDeHtml(html) {
    return String(html)
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&#x27;|&#39;|&apos;/gi, "'")
        .replace(/&quot;/gi, '"')
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/&amp;/gi, '&')
        .replace(/\s+/g, ' ')
        .trim();
}

function numeroInteiro(txt) {
    return parseInt(String(txt).replace(/[^\d]/g, ''), 10);
}

async function buscarHtml(url, tempo = 8000) {
    try {
        const res = await fetch(url, { headers: PESQUISA_HEADERS, redirect: 'follow', signal: AbortSignal.timeout(tempo) });
        if (!res.ok) return '';
        return await res.text();
    } catch {
        return '';
    }
}

async function specsMousespecs(nome) {
    const slug = normalizarTexto(nome).replace(/ /g, '-');
    if (!slug) return null;
    const dados = await buscarHtml('https://mousespecs.org/wp-json/wp/v2/search?search=' + encodeURIComponent(nome) + '&per_page=20');
    if (!dados) return null;
    let itens;
    try { itens = JSON.parse(dados); } catch { return null; }
    if (!Array.isArray(itens)) return null;
    const url = `https://mousespecs.org/${slug}/`;
    if (!itens.some(it => it && typeof it.url === 'string' && it.url.toLowerCase() === url)) return null;
    const pagina = await buscarHtml(url);
    if (!pagina) return null;
    const t = textoDeHtml(pagina);
    const sensorM = t.match(/Sensor Model\s+(.+?)\s+(?:Perfect Sensor|Resolution|Max Resolution|Min Resolution|Maximum|Max Tracking|Polling)/i);
    const dpiM = t.match(/Max Resolution \(CPI\/DPI\)\s+(\d[\d.,]*)/i) || t.match(/Resolution \(CPI\/DPI\)\s+\d[\d.,]*\s*-\s*(\d[\d.,]*)/i);
    const hzM = t.match(/Polling Rate\s+(\d[\d.,]*)\s*Hz/i);
    let sensor = sensorM ? sensorM[1].trim() : null;
    if (sensor && (/^[-–—]+$/.test(sensor) || /not published/i.test(sensor))) sensor = null;
    return {
        sensor,
        maxDpi: dpiM ? numeroInteiro(dpiM[1]) : null,
        polling: hzM ? numeroInteiro(hzM[1]) : null,
    };
}

async function linksMousecompare() {
    if (MC_LINKS.links.length && Date.now() - MC_LINKS.ts < 24 * 60 * 60 * 1000) return MC_LINKS.links;
    const home = await buscarHtml('https://mousecompare.com/', 12000);
    const links = [...new Set([...home.matchAll(/\/mouse\/[a-z0-9-]+\/[a-z0-9-]+\//gi)].map(m => m[0].toLowerCase()))];
    if (links.length) {
        MC_LINKS.ts = Date.now();
        MC_LINKS.links = links;
    }
    return links;
}

async function specsMousecompare(nome) {
    const links = await linksMousecompare();
    if (!links.length) return null;
    const toks = [...new Set(normalizarTexto(nome).split(' ').filter(t => t.length >= 2))];
    if (!toks.length) return null;
    let melhor = null;
    let melhorExtras = 99;
    let melhorLen = Infinity;
    for (const link of links) {
        const partes = link.split('/').filter(Boolean);
        if (partes.length < 3) continue;
        const modelo = partes.slice(2).join(' ').split(/[^a-z0-9]+/).filter(Boolean);
        const todos = new Set([...partes[1].split(/[^a-z0-9]+/), ...modelo]);
        if (!toks.every(t => todos.has(t))) continue;
        const extras = modelo.filter(t => !toks.includes(t)).length;
        if (extras > 1) continue;
        if (extras < melhorExtras || (extras === melhorExtras && link.length < melhorLen)) {
            melhor = link;
            melhorExtras = extras;
            melhorLen = link.length;
        }
    }
    if (!melhor) return null;
    const pagina = await buscarHtml('https://mousecompare.com' + melhor, 10000);
    if (!pagina) return null;
    const cab = textoDeHtml(pagina).slice(0, 700);
    const sensorM = cab.match(/Sensor\s+(.+?)\s+(?:Accel|IPS|Max DPI|Connection)/i);
    const dpiM = cab.match(/Max DPI\s+(\d[\d.,]*)/i);
    const hzM = cab.match(/Polling rate\s+(?:up to\s+)?(\d[\d.,]*)(?:\s*-\s*(\d[\d.,]*))?\s*Hz/i);
    let sensor = sensorM ? sensorM[1].replace(/\s*(optical\s+)?sensor$/i, '').trim() : null;
    if (sensor && (/^[-–—]/.test(sensor) || /not published/i.test(sensor))) sensor = null;
    const valoresHz = hzM ? [hzM[1], hzM[2]].filter(Boolean).map(numeroInteiro).filter(v => v >= 125 && v <= 8000) : [];
    return {
        sensor,
        maxDpi: dpiM ? numeroInteiro(dpiM[1]) : null,
        polling: valoresHz.length ? Math.max(...valoresHz) : null,
    };
}

function extrairArtigosSearx(html) {
    const saida = [];
    for (const parte of html.split(/<article[^>]*class="[^"]*result[^"]*"[^>]*>/i).slice(1)) {
        const bloco = parte.split(/<\/article>/i)[0];
        const tm = bloco.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
        const sm = bloco.match(/<p[^>]*class="[^"]*snippet[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
        const titulo = tm ? textoDeHtml(tm[1]) : '';
        const snippet = sm ? textoDeHtml(sm[1]) : '';
        if (titulo || snippet) saida.push({ titulo, snippet });
    }
    return saida;
}

function extrairArtigosBing(html) {
    const saida = [];
    for (const parte of html.split(/<li class="b_algo"/i).slice(1)) {
        const bloco = parte.split(/<\/li>/i)[0];
        const tm = bloco.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
        const titulo = tm ? textoDeHtml(tm[1]) : '';
        const resto = tm ? bloco.slice(bloco.indexOf(tm[0]) + tm[0].length) : bloco;
        const snippet = textoDeHtml(resto).slice(0, 500);
        if (titulo || snippet) saida.push({ titulo, snippet });
    }
    return saida;
}

function specsPorVotacao(textos) {
    const votosS = new Map();
    const votosD = new Map();
    const votosH = new Map();
    const somar = (mapa, chave) => {
        if (chave !== null && chave !== undefined && chave !== '') mapa.set(chave, (mapa.get(chave) || 0) + 1);
    };
    for (const texto of textos) {
        const paw = texto.match(/\b(?:paw|pmw)\s?-?\s?\d{4}\b/i);
        if (paw) {
            somar(votosS, paw[0].replace(/[\s-]/g, '').toUpperCase());
        } else {
            const m = texto.match(/(?:uses|with)\s+(?:an?\s+)?([A-Z][A-Za-z0-9+ -]{1,26}?)\s+(?:optical\s+)?sensor/i);
            if (m) {
                const s = m[1].replace(/\s*(optical)?$/i, '').trim();
                if (!SENSOR_INVALIDO.test(s)) somar(votosS, s);
            }
        }
        const dpis = [...new Set(
            [...texto.matchAll(/(\d[\d.,]{2,6})\s*dpi/gi)]
                .map(m => numeroInteiro(m[1]))
                .filter(n => n >= 200 && n <= 64000)
        )];
        if (dpis.length) somar(votosD, Math.max(...dpis));
        for (const m of texto.matchAll(/(\d[\d,.]*)\s*hz/gi)) {
            const v = numeroInteiro(m[1]);
            if (v >= 125 && v <= 8000) {
                somar(votosH, v);
                break;
            }
        }
    }
    const vencedor = mapa => {
        let melhor = null;
        let n = 0;
        for (const [k, c] of mapa) {
            if (c > n) { melhor = k; n = c; }
        }
        return melhor;
    };
    return { sensor: vencedor(votosS), maxDpi: vencedor(votosD), polling: vencedor(votosH) };
}

function specsDosArtigos(artigos, nome) {
    const frase = normalizarTexto(nome);
    if (!frase || !artigos.length) return null;
    const relevantes = artigos.filter(a => {
        const texto = ' ' + normalizarTexto(`${a.titulo} ${a.snippet}`) + ' ';
        return texto.includes(' ' + frase + ' ');
    });
    if (!relevantes.length) return null;
    return specsPorVotacao(relevantes.map(a => `${a.titulo} ${a.snippet}`));
}

async function specsBuscaWeb(nome) {
    const query = `${nome} mouse dpi sensor polling rate`;
    const searx = await buscarHtml('https://searxng.world/search?q=' + encodeURIComponent(query), 10000);
    if (searx) {
        const r = specsDosArtigos(extrairArtigosSearx(searx), nome);
        if (r && (r.sensor || r.maxDpi || r.polling)) return r;
    }
    const bing = await buscarHtml('https://www.bing.com/search?q=' + encodeURIComponent(query) + '&mkt=en-US&setlang=en&cc=US', 10000);
    if (bing) {
        const r = specsDosArtigos(extrairArtigosBing(bing), nome);
        if (r && (r.sensor || r.maxDpi || r.polling)) return r;
    }
    return null;
}

function juntarSpecs(...fontes) {
    const final = { sensor: null, maxDpi: null, polling: null };
    for (const fonte of fontes) {
        if (!fonte) continue;
        if (!final.sensor && fonte.sensor) final.sensor = fonte.sensor;
        if (!final.maxDpi && fonte.maxDpi) final.maxDpi = fonte.maxDpi;
        if (!final.polling && fonte.polling) final.polling = fonte.polling;
    }
    return final;
}

function criarPainelSensiRato(nome, specs) {
    const dpiRec = specs.maxDpi ? (specs.maxDpi >= 800 ? 800 : specs.maxDpi) : 800;
    const linhasSpecs = [];
    if (specs.sensor) linhasSpecs.push(`${EMOJI_PESQUISA} **Sensor:** ${specs.sensor}`);
    if (specs.maxDpi) linhasSpecs.push(`${EMOJI_PESQUISA} **DPI máximo:** ${specs.maxDpi}`);
    if (specs.polling) linhasSpecs.push(`${EMOJI_PESQUISA} **Polling:** ${specs.polling} Hz`);
    linhasSpecs.push(`${EMOJI_PESQUISA} **DPI recomendado:** ${dpiRec}`);

    const linhasJogos = SENSI_ALVOS.map(alvo => {
        if (alvo.fixa) return `**${alvo.nome}:** ${alvo.fixa.toFixed(1)}`;
        const sens = (alvo.edpi / dpiRec).toFixed(2);
        return `**${alvo.nome}:** ${sens} *(≈${alvo.edpi} eDPI)*`;
    });

    const achouAlgo = Boolean(specs.sensor || specs.maxDpi || specs.polling);
    const intro = achouAlgo
        ? `Pesquisei o **${nome}** e calculei a melhor sensi com base nas especificações encontradas:`
        : `Não encontrei especificações do **${nome}** na pesquisa, por isso usei valores base de rato gaming (800 DPI):`;

    const container = new ContainerBuilder()
        .setAccentColor(COR_INVISIVEL)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
            `# 🎯 MELHOR SENSI — ${nome.toUpperCase()}\n` +
            `${intro}\n\n` +
            `${linhasSpecs.join('\n')}\n\n` +
            `🎮 **Sensibilidades recomendadas:**\n` +
            `${linhasJogos.join('\n')}\n\n` +
            `-# Pesquisa na web em tempo real • escreve \`!sensi <nome do rato>\` para outro rato.`
        ));
    return { components: [container], flags: MessageFlags.IsComponentsV2 };
}

async function criarMensagemSensiRato(nomeBruto) {
    const nome = limparNomeRato(nomeBruto);
    if (!nome) return criarMensagemSensi();
    const chave = nome.toLowerCase();
    const emCache = SENSI_CACHE.get(chave);
    if (emCache && Date.now() - emCache.ts < SENSI_CACHE_TTL) {
        return criarPainelSensiRato(nome, emCache.specs);
    }
    let specs = { sensor: null, maxDpi: null, polling: null };
    try {
        const dasBases = juntarSpecs(await specsMousespecs(nome), await specsMousecompare(nome));
        specs = dasBases;
        if (!specs.sensor && !specs.maxDpi && !specs.polling) {
            specs = juntarSpecs(dasBases, await specsBuscaWeb(nome));
        }
        if (specs.sensor || specs.maxDpi || specs.polling) {
            if (SENSI_CACHE.size >= 100) SENSI_CACHE.delete(SENSI_CACHE.keys().next().value);
            SENSI_CACHE.set(chave, { ts: Date.now(), specs });
        }
    } catch (err) {
        console.log('❌ Erro na pesquisa de sensi:', err);
    }
    return criarPainelSensiRato(nome, specs);
}

const SETUP_COMBOS = [
    { cpu: 'Ryzen 5 5600', board: 'B550M (AM4)', preco: 190 },
    { cpu: 'Ryzen 5 3600', board: 'B450M (AM4)', preco: 145 },
    { cpu: 'Ryzen 5 5500', board: 'A520M (AM4)', preco: 150 },
    { cpu: 'Intel Core i5-10400F', board: 'H510M (LGA1200)', preco: 155 },
    { cpu: 'Intel Core i3-12100F', board: 'H610M (LGA1700)', preco: 140 },
    { cpu: 'Xeon E5-2680 v4', board: 'X99 (LGA2011-3)', preco: 120 },
];
const SETUP_GPUS = [
    { nome: 'GTX 1060 6GB', preco: 85 },
    { nome: 'RX 580 8GB', preco: 90 },
    { nome: 'GTX 1650 Super 4GB', preco: 100 },
    { nome: 'GTX 1660 Super 6GB', preco: 140 },
    { nome: 'RTX 3050 8GB', preco: 150 },
    { nome: 'RX 6600 8GB', preco: 160 },
];
const SETUP_RAMS = [
    { nome: '16GB DDR4 2666MHz (2x8GB)', preco: 30 },
    { nome: '16GB DDR4 3200MHz (2x8GB)', preco: 40 },
    { nome: '32GB DDR4 3200MHz (2x16GB)', preco: 65 },
];
const SETUP_DISCOS = [
    { nome: 'SSD 480GB SATA', preco: 30 },
    { nome: 'SSD 512GB NVMe', preco: 35 },
    { nome: 'SSD 1TB NVMe', preco: 55 },
];
const SETUP_FONTES = [
    { nome: '500W 80 Plus Bronze', preco: 35 },
    { nome: '600W 80 Plus White', preco: 40 },
    { nome: '550W 80 Plus Bronze', preco: 45 },
];
const SETUP_CAIXAS = [
    { nome: 'Caixa ATX usada', preco: 20 },
    { nome: 'Caixa mATX simples', preco: 25 },
    { nome: 'Caixa ATX com 3 ventoinhas', preco: 35 },
];
const SETUP_COOLERS = [
    { nome: 'Cooler stock', preco: 0 },
    { nome: 'Cooler torre 4 heatpipes', preco: 20 },
];

function criarMensagemSetup() {
    const combo = sortear(SETUP_COMBOS);
    const gpu = sortear(SETUP_GPUS);
    const ram = sortear(SETUP_RAMS);
    const disco = sortear(SETUP_DISCOS);
    const fonte = sortear(SETUP_FONTES);
    const caixa = sortear(SETUP_CAIXAS);
    const cooler = sortear(SETUP_COOLERS);
    const itens = [
        [`CPU + Motherboard: ${combo.cpu} + ${combo.board}`, combo.preco],
        [`Placa gráfica: ${gpu.nome}`, gpu.preco],
        [`RAM: ${ram.nome}`, ram.preco],
        [`Armazenamento: ${disco.nome}`, disco.preco],
        [`Fonte: ${fonte.nome}`, fonte.preco],
        [`Caixa: ${caixa.nome}`, caixa.preco],
        [`Cooler: ${cooler.nome}`, cooler.preco],
    ];
    const total = itens.reduce((soma, [, preco]) => soma + preco, 0);
    const linhas = itens.map(([nome, preco]) => `${EMOJI_INFORMACAO} **${nome}** — ${preco > 0 ? `${preco} €` : 'incluído'}`);
    const container = new ContainerBuilder()
        .setAccentColor(COR_INVISIVEL)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
            `# ${EMOJI_FERRAMENTAS} SETUP BARATA ALEATÓRIA\n` +
            `Saiu uma configuração de PC barata e aleatória:\n\n` +
            linhas.join('\n') + `\n\n` +
            `${EMOJI_CARRINHO} **Total estimado:** **${total} €**\n` +
            `-# Preços aproximados do mercado usado/entrada em Portugal. Escreve \`!setup\` outra vez para sortear outro PC.`
        ));
    return { components: [container], flags: MessageFlags.IsComponentsV2 };
}

// ==========================================
// MENSAGENS
// ==========================================
client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;

    if (message.channel.id === config.canalBan) {
        try {
            const membro = await message.guild.members.fetch(message.author.id);
            if (membro.bannable) {
                await membro.ban({ reason: 'Auto-Ban: Mensagem no canal proibido.' });
                await message.delete().catch(() => {});
            }
        } catch (err) { console.log('❌ Erro ao banir:', err); }
        return;
    }

    const texto = message.content.trim().toLowerCase();
    const pedidoSensi = message.content.trim().match(/^!sensi(?:\s+(.+))?$/i);
    if (pedidoSensi) {
        const rato = (pedidoSensi[1] || '').trim();
        if (!rato) {
            await message.reply(criarMensagemSensi()).catch(() => {});
        } else {
            message.channel.sendTyping().catch(() => {});
            const payload = await criarMensagemSensiRato(rato);
            await message.reply(payload).catch(() => {});
        }
        return;
    }
    if (texto === '!setup') {
        await message.reply(criarMensagemSetup()).catch(() => {});
        return;
    }

    const userId = message.author.id;
    const agora = Date.now();
    const userData = spamMap.get(userId) || { timestamps: [] };
    userData.timestamps.push(agora);
    userData.timestamps = userData.timestamps.filter(ts => agora - ts < 3000);

    if (userData.timestamps.length >= 5) {
        try {
            const membro = await message.guild.members.fetch(userId);
            const msgs = await message.channel.messages.fetch({ limit: 10 });
            const msgsParaApagar = msgs.filter(m => m.author.id === userId && agora - m.createdTimestamp < 5000);
            await message.channel.bulkDelete(msgsParaApagar, true).catch(() => {});
            await membro.timeout(10 * 60 * 1000, 'Spam detectado.').catch(() => {});

            const logBan = message.guild.channels.cache.get(config.canalLogsBan);
            if (logBan) {
                const container = new ContainerBuilder()
                    .setAccentColor(COR_ERRO)
                    .addSectionComponents(
                        new SectionBuilder()
                            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🚫 Spam Detectado\n> **${message.author.tag}** recebeu castigo de 10 minutos.\n\n**Canal:** <#${message.channel.id}>\n\u200B`))
                            .setThumbnailAccessory(message.author.displayAvatarURL({ dynamic: true }))
                    )
                    .addSeparatorComponents(new SeparatorBuilder())
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${EMOJI_ID} ID: \`${userId}\` • Ação Automática.`));
                await logBan.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
            }
            spamMap.delete(userId);
        } catch (err) { console.log('❌ Erro anti-spam:', err); }
        return;
    }
    spamMap.set(userId, userData);
});

// ==========================================
// INTERAÇÕES
// ==========================================
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

    // CAPTCHA
    if (interaction.isStringSelectMenu() && interaction.customId === 'captcha_verificacao') {
        const desafio = captchaDB.get(interaction.user.id);
        if (!desafio || desafio.expiraEm < Date.now()) {
            captchaDB.delete(interaction.user.id);
            return interaction.reply({ content: '⏰ **Este desafio expirou.** Volta ao painel e clica outra vez em **Responder**.', flags: MessageFlags.Ephemeral });
        }
        if (interaction.values[0] === desafio.codigo) {
            captchaDB.delete(interaction.user.id);
            try {
                if (config.cargoNaoVerificado) await interaction.member.roles.remove(config.cargoNaoVerificado).catch(() => {});
                await interaction.member.roles.add(config.cargoVerificado).catch(() => {});
                await interaction.reply({ content: '✅ **Verificação concluída com sucesso!** Bem-vindo(a) ao servidor.', flags: MessageFlags.Ephemeral });
                setTimeout(() => interaction.message.delete().catch(() => {}), 2000);
            } catch {
                await interaction.reply({ content: `${EMOJI_ERRADO} Erro ao verificar. Contacta a staff.`, flags: MessageFlags.Ephemeral });
            }
        } else {
            await interaction.reply({ content: `${EMOJI_ERRADO} **Código incorreto!** Tenta outra vez.`, flags: MessageFlags.Ephemeral });
        }
        return;
    }

    // MENU TICKETS → MODAL
    if (interaction.isStringSelectMenu() && interaction.customId === 'menu_tickets') {
        const modal = new ModalBuilder().setCustomId('ticket_subject:' + interaction.values[0]).setTitle('Abrir ticket');
        const assunto = new TextInputBuilder()
            .setCustomId('assunto_ticket')
            .setLabel('Qual é o assunto do ticket?')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('Explica brevemente como podemos ajudar...')
            .setMinLength(3)
            .setMaxLength(500)
            .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(assunto));
        await interaction.showModal(modal);
        return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'avaliar_nota') {
        const nota = Number(interaction.values[0]);
        const modal = new ModalBuilder()
            .setCustomId(`avaliar_comentario:${nota}`)
            .setTitle('Deixa a tua avaliação');
        const comentario = new TextInputBuilder()
            .setCustomId('comentario_avaliacao')
            .setLabel('O que achaste do servidor?')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('Escreve aqui o teu comentário...')
            .setMinLength(2)
            .setMaxLength(1000)
            .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(comentario));
        await interaction.showModal(modal);
        return;
    }

    // CRIAÇÃO DO TICKET
    if (interaction.isModalSubmit() && interaction.customId.startsWith('ticket_subject:')) {
        const tipos = {
            atendimento: { nome: 'Atendimento', categoria: config.categoriaSuporte },
            suporte: { nome: 'Suporte', categoria: config.categoriaSuporte },
            parceria: { nome: 'Parceria', categoria: config.categoriaSuporte }
        };
        const tipo = interaction.customId.slice('ticket_subject:'.length);
        const dados = tipos[tipo];
        if (!dados) return interaction.reply({ content: 'Categoria inválida.', flags: MessageFlags.Ephemeral });

        const assuntoTicket = interaction.fields.getTextInputValue('assunto_ticket').trim();
        const nomeUsuario = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20) || interaction.user.id.slice(-4);
        const ticketId = require('crypto').randomBytes(5).toString('hex').toUpperCase();

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        let canalTicket;
        try {
            canalTicket = await interaction.guild.channels.create({
                name: `ticket-${tipo}-${nomeUsuario}`,
                type: ChannelType.GuildText,
                parent: dados.categoria,
                topic: `Ticket ${ticketId} • ${dados.nome}`,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
                    { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.EmbedLinks] }
                ]
            });
        } catch {
            return interaction.editReply({ content: 'Não consegui criar o canal do ticket. Verifica as permissões e a categoria.' });
        }

        await interaction.editReply({ content: `✅ Ticket criado: <#${canalTicket.id}>` });

        const imagemServidor = interaction.guild.iconURL({ size: 256 }) || interaction.client.user.displayAvatarURL();
        const botoes = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('ticket_resp:' + ticketId).setLabel('Responsável').setEmoji(EMOJI_RESP).setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('ticket_painel:' + ticketId).setLabel('Painel Admin').setEmoji(EMOJI_PAINEL).setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('ticket_sair:' + ticketId).setLabel('Sair do Ticket').setEmoji(EMOJI_SAIR).setStyle(ButtonStyle.Secondary)
        );

        const mensagemTicket = new ContainerBuilder().setAccentColor(0xFFFFFF)
            .addSectionComponents(new SectionBuilder()
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                    `**${EMOJI_TICKET} TICKET ABERTO**\n\n` +
                    `Olá <@${interaction.user.id}>, seja bem-vindo ao seu ticket.\n\n` +
                    `Aqui você poderá falar diretamente com a nossa equipa, os responsáveis pelo seu atendimento já estão cientes da sua abertura e irão esclarecer todas as suas dúvidas o mais rápido possível. Basta aguardar que logo você será atendido.`
                ))
                .setThumbnailAccessory(new ThumbnailBuilder().setURL(imagemServidor))
            )
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                `${EMOJI_CATEGORIA} **Categoria do Atendimento**\n\`${dados.nome}\`\n` +
                `${EMOJI_ID} **ID do Ticket**\n\`${ticketId}\`\n` +
                `${EMOJI_QUESTAO} **Assunto do Ticket**\n\`${assuntoTicket}\``
            ))
            .addSeparatorComponents(new SeparatorBuilder())
            .addActionRowComponents(botoes);

        await canalTicket.send({
            components: [mensagemTicket],
            flags: MessageFlags.IsComponentsV2,
            allowedMentions: { users: [interaction.user.id] }
        });
        return;
    }

    // MODAIS ADMIN
    if (interaction.isModalSubmit()) {
        if (interaction.customId.startsWith('avaliar_comentario:')) {
            const nota = Number(interaction.customId.slice('avaliar_comentario:'.length));
            const comentario = interaction.fields.getTextInputValue('comentario_avaliacao').trim();
            if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
                return interaction.reply({ content: 'A nota da avaliação é inválida.', flags: MessageFlags.Ephemeral });
            }

            const avaliacao = new ContainerBuilder()
                .setAccentColor(0xFFFFFF)
                .addSectionComponents(
                    new SectionBuilder()
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                            `# ${EMOJI_AVALIAR} Nova Avaliação\n` +
                            `**Avaliação de <@${interaction.user.id}>**\n\n` +
                            `**Nota:** ${'⭐'.repeat(nota)} (${nota}/5)\n\n` +
                            `**Comentário:**\n${comentario}`
                        ))
                        .setThumbnailAccessory(interaction.user.displayAvatarURL({ size: 256 }))
                )
                .addSeparatorComponents(new SeparatorBuilder())
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${EMOJI_ID} ID: \`${interaction.user.id}\``))
                .addSeparatorComponents(new SeparatorBuilder())
                .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(GIF_PAINEL)));

            try {
                const canalAvaliacao = interaction.guild.channels.cache.get(config.canalAvaliacao)
                    || await interaction.guild.channels.fetch(config.canalAvaliacao);
                if (!canalAvaliacao?.isTextBased() || typeof canalAvaliacao.send !== 'function') {
                    throw new Error(`O canal de avaliação ${config.canalAvaliacao} não é um canal de texto enviável.`);
                }
                await canalAvaliacao.send({
                    components: [avaliacao],
                    flags: MessageFlags.IsComponentsV2,
                    allowedMentions: { parse: [] }
                });
                await interaction.reply({ content: 'Obrigado pela tua avaliação!', flags: MessageFlags.Ephemeral });
            } catch (error) {
                console.error('Erro ao publicar avaliação:', error);
                await interaction.reply({ content: 'Não consegui publicar a avaliação no canal configurado.', flags: MessageFlags.Ephemeral });
            }
            return;
        }

        if (interaction.customId.startsWith('modal_add:')) {
            const userId = interaction.fields.getTextInputValue('user_id').trim();
            try {
                await interaction.channel.permissionOverwrites.edit(userId, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true });
                await interaction.reply({ content: `✅ Membro <@${userId}> adicionado ao ticket.`, flags: MessageFlags.Ephemeral });
            } catch {
                await interaction.reply({ content: `${EMOJI_ERRADO} Não consegui adicionar. Verifica o ID.`, flags: MessageFlags.Ephemeral });
            }
            return;
        }
        if (interaction.customId.startsWith('modal_remove:')) {
            const userId = interaction.fields.getTextInputValue('user_id').trim();
            try {
                await interaction.channel.permissionOverwrites.delete(userId);
                await interaction.reply({ content: `✅ Membro <@${userId}> removido do ticket.`, flags: MessageFlags.Ephemeral });
            } catch {
                await interaction.reply({ content: `${EMOJI_ERRADO} Não consegui remover o membro.`, flags: MessageFlags.Ephemeral });
            }
            return;
        }
        if (interaction.customId.startsWith('modal_rename:')) {
            let novoNome = interaction.fields.getTextInputValue('novo_nome').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
            if (!novoNome) return interaction.reply({ content: `${EMOJI_ERRADO} Nome inválido.`, flags: MessageFlags.Ephemeral });
            try {
                await interaction.channel.setName(novoNome);
                await interaction.reply({ content: `✅ Canal renomeado para \`${novoNome}\`.`, flags: MessageFlags.Ephemeral });
            } catch {
                await interaction.reply({ content: `${EMOJI_ERRADO} Não consegui renomear o canal.`, flags: MessageFlags.Ephemeral });
            }
            return;
        }
    }

    // BOTÕES
    if (interaction.isButton()) {
        if (interaction.customId === 'explicar_verificacao') {
            await interaction.reply({
                content: 'O desafio verifica se você é humano antes de liberar o acesso ao servidor. Ele ajuda a prevenir contas falsas, bots e ataques de spam.',
                flags: MessageFlags.Ephemeral
            });
            return;
        }
        if (interaction.customId === 'iniciar_desafio') {
            const codigo = gerarCodigoCaptcha();
            captchaDB.set(interaction.user.id, { codigo, expiraEm: Date.now() + CAPTCHA_TTL_MS });
            const opcoes = [codigo];
            while (opcoes.length < 5) {
                const fake = gerarCodigoCaptcha();
                if (!opcoes.includes(fake)) opcoes.push(fake);
            }
            opcoes.sort(() => Math.random() - 0.5);
            const menu = new StringSelectMenuBuilder()
                .setCustomId('captcha_verificacao')
                .setPlaceholder('Selecione a opção correta...')
                .addOptions(opcoes.map(opt => new StringSelectMenuOptionBuilder().setLabel(opt).setValue(opt)));
            const nomeCaptcha = `captcha-${interaction.id}.png`;
            const container = new ContainerBuilder()
                .setAccentColor(COR_INVISIVEL)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`${EMOJI_PESQUISA} **${interaction.user.username}**, selecione a opção correspondente ao código da imagem abaixo:`))
                .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(`attachment://${nomeCaptcha}`)))
                .addActionRowComponents(new ActionRowBuilder().addComponents(menu));
            await interaction.reply({
                files: [{ attachment: criarImagemCaptcha(codigo), name: nomeCaptcha }],
                components: [container],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }

        if (interaction.customId.startsWith('ticket_painel:')) {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) {
                return interaction.reply({ content: 'Só a equipa pode abrir o painel administrativo.', flags: MessageFlags.Ephemeral });
            }
            const ticketId = interaction.customId.split(':')[1];
            const row1 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId(`fechar_ticket:${ticketId}`).setLabel('Fechar Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger),
                new ButtonBuilder().setCustomId(`transcript:${ticketId}`).setLabel('Gerar Transcript').setEmoji(EMOJI_PASTA).setStyle(ButtonStyle.Secondary)
            );
            const row2 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId(`add_member:${ticketId}`).setLabel('Adicionar Membro').setEmoji('➕').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId(`remove_member:${ticketId}`).setLabel('Remover Membro').setEmoji('➖').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId(`rename_ticket:${ticketId}`).setLabel('Renomear').setEmoji('✏️').setStyle(ButtonStyle.Secondary)
            );
            const imagemServidor = interaction.guild.iconURL({ size: 256 }) || interaction.client.user.displayAvatarURL();
            const container = new ContainerBuilder()
                .setAccentColor(0xFFFFFF)
                .addSectionComponents(
                    new SectionBuilder()
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                            `# ${EMOJI_PAINEL} Painel Administrativo do Ticket\n` +
                            `Escolhe uma ação para gerir este atendimento.`
                        ))
                        .setThumbnailAccessory(new ThumbnailBuilder().setURL(imagemServidor))
                )
                .addSeparatorComponents(new SeparatorBuilder())
                .addActionRowComponents(row1)
                .addActionRowComponents(row2)
                .addSeparatorComponents(new SeparatorBuilder())
                .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(GIF_PAINEL)));
            await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral });
            return;
        }

        if (interaction.customId.startsWith('fechar_ticket:')) {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({ content: 'Sem permissão.', flags: MessageFlags.Ephemeral });
            await interaction.reply({ content: '🔒 A gerar transcript e a fechar o ticket...', flags: MessageFlags.Ephemeral });
            try {
                const transcript = await discordTranscripts.createTranscript(interaction.channel, { limit: -1, fileName: `transcript-${interaction.channel.name}.html`, returnType: 'attachment' });
                const canalTrans = interaction.guild.channels.cache.get(config.canalTranscript);
                if (canalTrans) await canalTrans.send({ content: `${EMOJI_PASTA} Transcript do ticket **${interaction.channel.name}** (fechado por ${interaction.user.tag})`, files: [transcript] });
                setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
            } catch { interaction.channel.delete().catch(() => {}); }
            return;
        }

        if (interaction.customId.startsWith('transcript:')) {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({ content: 'Sem permissão.', flags: MessageFlags.Ephemeral });
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            try {
                const transcript = await discordTranscripts.createTranscript(interaction.channel, { limit: -1, fileName: `transcript-${interaction.channel.name}.html`, returnType: 'attachment' });
                const canalTrans = interaction.guild.channels.cache.get(config.canalTranscript);
                if (canalTrans) await canalTrans.send({ content: `${EMOJI_PASTA} Transcript do ticket **${interaction.channel.name}** (gerado por ${interaction.user.tag})`, files: [transcript] });
                await interaction.editReply({ content: '✅ Transcript gerado e enviado no canal de logs.' });
            } catch { await interaction.editReply({ content: `${EMOJI_ERRADO} Erro ao gerar o transcript.` }); }
            return;
        }

        if (interaction.customId.startsWith('add_member:')) {
            const modal = new ModalBuilder().setCustomId(`modal_add:${interaction.customId.split(':')[1]}`).setTitle('Adicionar membro');
            const input = new TextInputBuilder().setCustomId('user_id').setLabel('ID do usuário').setStyle(TextInputStyle.Short).setPlaceholder('Cola o ID aqui').setRequired(true);
            modal.addComponents(new ActionRowBuilder().addComponents(input));
            await interaction.showModal(modal);
            return;
        }
        if (interaction.customId.startsWith('remove_member:')) {
            const modal = new ModalBuilder().setCustomId(`modal_remove:${interaction.customId.split(':')[1]}`).setTitle('Remover membro');
            const input = new TextInputBuilder().setCustomId('user_id').setLabel('ID do usuário').setStyle(TextInputStyle.Short).setPlaceholder('Cola o ID aqui').setRequired(true);
            modal.addComponents(new ActionRowBuilder().addComponents(input));
            await interaction.showModal(modal);
            return;
        }
        if (interaction.customId.startsWith('rename_ticket:')) {
            const modal = new ModalBuilder().setCustomId(`modal_rename:${interaction.customId.split(':')[1]}`).setTitle('Renomear ticket');
            const input = new TextInputBuilder().setCustomId('novo_nome').setLabel('Novo nome do canal').setStyle(TextInputStyle.Short).setPlaceholder('ticket-exemplo').setRequired(true);
            modal.addComponents(new ActionRowBuilder().addComponents(input));
            await interaction.showModal(modal);
            return;
        }

        if (interaction.customId.startsWith('ticket_resp:')) {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({ content: 'Só a equipa pode assumir este ticket.', flags: MessageFlags.Ephemeral });
            const componentes = interaction.message.components.map(c => c.toJSON());
            const atualizar = comp => {
                if (comp.custom_id === interaction.customId) {
                    comp.label = 'Responsável: ' + (interaction.member?.displayName || interaction.user.username);
                    comp.disabled = true;
                }
                if (Array.isArray(comp.components)) comp.components.forEach(atualizar);
            };
            componentes.forEach(atualizar);
            await interaction.update({ components: componentes });
            return;
        }

        if (interaction.customId.startsWith('ticket_sair:')) {
            await interaction.channel.permissionOverwrites.delete(interaction.user.id);
            await interaction.reply({ content: 'Você saiu do ticket.', flags: MessageFlags.Ephemeral });
            return;
        }
    }

    // COMANDOS SLASH
    if (interaction.commandName === 'avaliar') {
        const menu = new StringSelectMenuBuilder()
            .setCustomId('avaliar_nota')
            .setPlaceholder('Escolhe uma nota de 1 a 5')
            .addOptions(
                new StringSelectMenuOptionBuilder().setLabel('1 estrela — Muito mau').setValue('1').setEmoji('⭐'),
                new StringSelectMenuOptionBuilder().setLabel('2 estrelas — Mau').setValue('2').setEmoji('⭐'),
                new StringSelectMenuOptionBuilder().setLabel('3 estrelas — Razoável').setValue('3').setEmoji('⭐'),
                new StringSelectMenuOptionBuilder().setLabel('4 estrelas — Bom').setValue('4').setEmoji('⭐'),
                new StringSelectMenuOptionBuilder().setLabel('5 estrelas — Excelente').setValue('5').setEmoji('⭐')
            );
        const painel = new ContainerBuilder()
            .setAccentColor(0xFFFFFF)
            .addSectionComponents(
                new SectionBuilder()
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                        `# ${EMOJI_AVALIAR} Avalia a tua experiência\n` +
                        `A tua opinião ajuda-nos a melhorar o servidor. Escolhe uma nota e deixa um comentário.`
                    ))
                    .setThumbnailAccessory(new ThumbnailBuilder().setURL(interaction.guild.iconURL({ size: 256 }) || interaction.client.user.displayAvatarURL()))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addActionRowComponents(new ActionRowBuilder().addComponents(menu))
            .addSeparatorComponents(new SeparatorBuilder())
            .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(GIF_PAINEL)));
        await interaction.reply({ components: [painel], flags: MessageFlags.IsComponentsV2 });
        return;
    }

    if (interaction.commandName === 'painel-ticket') {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const menu = new StringSelectMenuBuilder()
            .setCustomId('menu_tickets')
            .setPlaceholder('Selecione a categoria de atendimento:')
            .addOptions(
                new StringSelectMenuOptionBuilder().setLabel('Atendimento').setDescription('Atendimento, ajuda e dúvidas.').setValue('atendimento').setEmoji(EMOJI_TICKET),
                new StringSelectMenuOptionBuilder().setLabel('Suporte').setDescription('Suporte e pós-compra.').setValue('suporte').setEmoji(EMOJI_FERRAMENTAS),
                new StringSelectMenuOptionBuilder().setLabel('Parceria').setDescription('Solicitar ou fechar parcerias.').setValue('parceria').setEmoji(EMOJI_PARCEIRA)
            );
        const container = new ContainerBuilder().setAccentColor(0xFFFFFF)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                `# ${EMOJI_TICKET} CENTRAL DE ATENDIMENTO\nBem-vindo à central de suporte da **${interaction.guild.name}**. Selecione uma das opções abaixo para iniciar o atendimento com a nossa equipa.\n\n` +
                `### ${EMOJI_INFORMACAO} INFORMAÇÕES IMPORTANTES\n` +
                `> Não abra tickets sem necessidade.\n> Evite marcações excessivas.\n> Explique a sua solicitação com clareza.\n> Aguarde até que a equipa assuma o atendimento.

Canal para abrir tickets: <#${config.canalPainelTicket}>`
            ))
            .addSeparatorComponents(new SeparatorBuilder())
            .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL('attachment://ticket-banner.png')))
            .addSeparatorComponents(new SeparatorBuilder())
            .addActionRowComponents(new ActionRowBuilder().addComponents(menu));
        try {
            const canalTickets = await interaction.guild.channels.fetch(config.canalPainelTicket);
            if (!canalTickets?.isTextBased() || typeof canalTickets.send !== 'function') {
                throw new Error('O ID configurado não corresponde a um canal de texto.');
            }

            const permissoes = canalTickets.permissionsFor(interaction.client.user);
            if (!permissoes?.has([
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.AttachFiles
            ])) {
                throw new Error('Faltam permissões para publicar o painel em #ticket.');
            }

            await canalTickets.send({
                files: [{ attachment: criarBannerTicket(), name: 'ticket-banner.png' }],
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });
            await interaction.editReply({ content: `✅ Painel de tickets enviado em <#${config.canalPainelTicket}>.` });
        } catch (error) {
            console.error(`Não foi possível publicar o painel de tickets em ${config.canalPainelTicket}:`, error);
            await interaction.editReply({ content: `${EMOJI_ERRADO} Erro ao enviar o painel em <#${config.canalPainelTicket}>. Verifica as permissões e os logs.` });
        }
        return;
    }

    if (interaction.commandName === 'painel-verificacao') {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# ${EMOJI_CONFIRMAR} Verificação de Segurança\nConfirme que você é um humano respondendo a um **DESAFIO** de segurança.`))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                `**Atenção!**\n` +
                `> • Você tem **10 MINUTOS** para responder esse desafio corretamente;\n` +
                `> • Preste atenção no desafio, se errar será kickado do servidor;\n` +
                `> • Você não precisa em momento algum vincular sua conta para responder o desafio;\n\u200B`
            ))
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('iniciar_desafio').setLabel('Responder').setEmoji(EMOJI_CONFIRMAR).setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setCustomId('explicar_verificacao').setLabel('Porque responder a esse desafio?').setEmoji(EMOJI_QUESTAO).setStyle(ButtonStyle.Secondary)
                )
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(GIF_PAINEL)));
        try {
            await interaction.channel.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
            await interaction.editReply({ content: '✅ Painel de verificação enviado.' });
        } catch {
            await interaction.editReply({ content: `${EMOJI_ERRADO} Não consegui enviar o painel. Verifica as permissões do bot neste canal.` });
        }
        return;
    }

    if (interaction.commandName === 'painel-ban') {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const icone = interaction.guild?.iconURL({ size: 256 }) || interaction.client.user.displayAvatarURL();
        const avisoBan = new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle('NÃO MANDE MENSAGEM AQUI')
            .setDescription(
                `Canal criado para banir contas com grab.\n` +
                `**NÃO MANDE MENSAGEM AQUI** Caso mande, tomará punições indesejadas.`
            )
            .setThumbnail(icone);
        let canalAlvo;
        try {
            canalAlvo = interaction.guild.channels.cache.get(config.canalBan)
                || await interaction.guild.channels.fetch(config.canalBan);
        } catch (error) {
            console.error(`Não foi possível localizar o canal de ban ${config.canalBan}:`, error);
            await interaction.editReply({ content: `${EMOJI_ERRADO} Não encontrei o canal de ban configurado (<#${config.canalBan}>). Confere o ID e se o bot tem acesso ao canal.` });
            return;
        }
        if (!canalAlvo?.isTextBased() || typeof canalAlvo.send !== 'function') {
            await interaction.editReply({ content: `${EMOJI_ERRADO} O canal configurado (<#${config.canalBan}>) não aceita mensagens.` });
            return;
        }
        const permissoesBot = canalAlvo.permissionsFor(interaction.client.user);
        if (!permissoesBot?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages])) {
            await interaction.editReply({ content: `${EMOJI_ERRADO} O bot não tem **Ver Canal** e **Enviar Mensagens** em <#${canalAlvo.id}>. Ajusta essas permissões nas configurações do canal e tenta novamente.` });
            return;
        }
        try {
            await canalAlvo.send({ embeds: [avisoBan] });
            await interaction.editReply({ content: `✅ Painel de banimento enviado em ${canalAlvo}.` });
        } catch (error) {
            console.error(`Erro ao enviar o painel de banimento em ${canalAlvo.id}:`, error);
            await interaction.editReply({ content: `${EMOJI_ERRADO} Falha ao enviar o painel em <#${canalAlvo.id}>. Confere as permissões do bot e os detalhes do erro no terminal.` });
        }
        return;
    }

    if (interaction.commandName === 'regras') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 👑 REGRAS\nEstas são as regras do servidor: ao entrar no mesmo e participar da comunidade, você concorda com todas.`))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                `**1. Arquivos**\nNão nos responsabilizamos por arquivos de terceiros.\n\n` +
                `**2. Comportamento**\nÉ dever de todos manter o respeito com qualquer membro desta comunidade. Sendo proibido qualquer tipo de crime como: racismo, gordofobia, pedofilia e etc.\n\n` +
                `**3. Arquivos maliciosos**\nÉ proibido qualquer tipo de arquivo contendo: pedofilia, gore, fotos ou dados de terceiros e etc.\n\n` +
                `**4. Divulgação de serviços**\nÉ proibida a divulgação de qualquer serviço no servidor, sem o consentimento da staff.\n\n` +
                `**5. Uso dos canais**\nÉ o dever de todos o uso correto de todos os canais, sem bançucar ou algo do gênero.\n\n` +
                `**6. Hack ou apologia**\nÉ estritamente proibido o uso ou apologia a hack, cheat e etc, dentro deste servidor.\n\n` +
                `**7. Regra do bom senso**\nExigimos total respeito a todos os membros e regras (mesmo que não estejam aqui citadas, regras para uma boa convivência enquadram-se nas regras de bom senso) todas cabíveis a punição, ou até ao banimento sem volta ao servidor.`
            ));
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        return;
    }

    if (interaction.commandName === 'redes') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# Fica por perto 🤍\nVídeos, lives e um pouco do meu dia a dia.\nSegue as minhas redes e vem fazer parte da comunidade.`))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`**TikTok**\nhttps://www.tiktok.com/@noxdu7\n\n**Instagram**\nhttps://www.instagram.com/_.rafaeldu7/`));
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        return;
    }

    if (interaction.commandName === 'live') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# Estamos em direto 🔴\nA live já começou! Vem conversar e acompanhar o direto.\nA tua presença faz a diferença 🤍\n\n● Live online`))
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setLabel('Entrar na live').setURL('https://www.tiktok.com/@noxdu7/live').setStyle(ButtonStyle.Link)
                )
            );
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        return;
    }

    if (interaction.commandName === 'video') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# Vídeo novo acabou de sair 🎬\nQuem puder ir dar uma força 🙌\nPassa por lá, deixa o teu gosto e diz o que achaste!\n\n**Novo conteúdo**\n[Ver vídeo no TikTok](https://www.tiktok.com/@noxdu7)`));
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        return;
    }

    if (interaction.commandName === 'precisionfix') {
        try {
            await interaction.reply(criarMensagemPainelLoja({
                imagem: 'precisionfix.jpg',
                criarPainel: criarPainelPrecisionfix
            }));
        } catch (error) {
            console.error('Não foi possível publicar o painel Precisionfix:', error);
            const content = `${EMOJI_ERRADO} Não foi possível publicar o painel Precisionfix.`;
            if (interaction.replied || interaction.deferred) {
                await interaction.editReply({ content }).catch(() => {});
            } else {
                await interaction.reply({ content, flags: MessageFlags.Ephemeral }).catch(() => {});
            }
        }
        return;
    }

    if (interaction.commandName === 'loja') {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const destinos = [
            {
                id: config.canalLojaMira,
                nome: 'Mira',
                produto: { imagem: 'nox-crosshair.png', criarPainel: criarPainelMira }
            },
            {
                id: config.canalLojaOtimizacao,
                nome: 'Otimização',
                produto: { imagem: 'thumbnail_nox_psycho_final.png', criarPainel: criarPainelOtimizacao }
            }
        ];
        const canaisValidos = [];
        const resultados = [];

        for (const destino of destinos) {
            try {
                const canal = await interaction.guild.channels.fetch(destino.id);
                if (!canal?.isTextBased() || typeof canal.send !== 'function') {
                    throw new Error('O ID configurado não corresponde a um canal que aceita mensagens.');
                }

                const permissoes = canal.permissionsFor(interaction.client.user);
                if (!permissoes?.has([
                    PermissionFlagsBits.ViewChannel,
                    PermissionFlagsBits.SendMessages,
                    PermissionFlagsBits.AttachFiles
                ])) {
                    throw new Error('O bot precisa de Ver Canal, Enviar Mensagens e Anexar Ficheiros.');
                }

                canaisValidos.push({ ...destino, canal });
            } catch (error) {
                console.error(`Não foi possível preparar o canal de ${destino.nome} (${destino.id}):`, error);
                resultados.push({ ...destino, erro: error instanceof Error ? error.message : String(error) });
            }
        }

        const envios = await Promise.all(canaisValidos.map(async destino => {
            try {
                await destino.canal.send(criarMensagemPainelLoja(destino.produto));
                return { ...destino, sucesso: true };
            } catch (error) {
                console.error(`Não foi possível publicar o painel de ${destino.nome} em ${destino.id}:`, error);
                return { ...destino, erro: error instanceof Error ? error.message : String(error) };
            }
        }));
        resultados.push(...envios);

        const resposta = resultados.map(resultado => resultado.sucesso
            ? `✅ ${resultado.nome}: enviado em <#${resultado.id}>`
            : `${EMOJI_ERRADO} ${resultado.nome}: <#${resultado.id}> — ${resultado.erro}`
        );
        await interaction.editReply({ content: resposta.join('\n') });
        return;
    }
});

process.on('unhandledRejection', error => console.error('Unhandled rejection:', error));
client.login(process.env.TOKEN);
