require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { 
    Client, GatewayIntentBits, Partials, REST, Routes, 
    SlashCommandBuilder, ChannelType, PermissionFlagsBits, EmbedBuilder,
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    ContainerBuilder, SectionBuilder, TextDisplayBuilder, 
    SeparatorBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder,
    MessageFlags, StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
    ModalBuilder, TextInputBuilder, TextInputStyle, ThumbnailBuilder
} = require('discord.js');
const {
    AudioPlayerStatus,
    createAudioPlayer,
    createAudioResource,
    entersState,
    joinVoiceChannel,
    StreamType,
    VoiceConnectionStatus
} = require('@discordjs/voice');
const ffmpegPath = require('ffmpeg-static');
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

const XP_RANKS = [
    { name: 'Aprendiz I', threshold: 500, roleId: '1561471681904508999' },
    { name: 'Aprendiz II', threshold: 2500, roleId: '1561471651303002122' },
    { name: 'Aprendiz III', threshold: 5500, roleId: '1561471612111560714' },
    { name: 'Mestre I', threshold: 10000, roleId: '1561471574257701035' },
    { name: 'Mestre II', threshold: 20000, roleId: '1561471537591091250' },
    { name: 'Mestre III', threshold: 40000, roleId: '1561471421257879572' },
    { name: 'Veterano I', threshold: 60000, roleId: '1561471416996462834' },
    { name: 'Veterano II', threshold: 85000, roleId: '1561471352995848305' },
    { name: 'Veterano III', threshold: 125000, roleId: '1561471233688735824' }
];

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
const xpDB = new Map();
const XP_FILE = path.join(__dirname, 'xp.json');

try {
    if (fs.existsSync(XP_FILE)) {
        const savedXp = JSON.parse(fs.readFileSync(XP_FILE, 'utf8'));
        for (const [key, value] of Object.entries(savedXp)) {
            if (Number.isSafeInteger(value) && value >= 0) xpDB.set(key, value);
        }
    }
} catch (error) {
    console.error('❌ Erro ao carregar os dados de XP:', error);
}

function xpKey(guildId, userId) {
    return `${guildId}:${userId}`;
}

function persistXp() {
    try {
        fs.writeFileSync(XP_FILE, JSON.stringify(Object.fromEntries(xpDB), null, 2));
    } catch (error) {
        console.error('❌ Erro ao guardar os dados de XP:', error);
    }
}

function getCurrentRank(xp) {
    return [...XP_RANKS].reverse().find(rank => xp >= rank.threshold) || null;
}

function getNextRank(xp) {
    return XP_RANKS.find(rank => xp < rank.threshold) || null;
}

async function awardXp(member, amount) {
    const key = xpKey(member.guild.id, member.id);
    const totalXp = (xpDB.get(key) || 0) + amount;
    xpDB.set(key, totalXp);
    persistXp();

    const rolesToAdd = XP_RANKS
        .filter(rank => totalXp >= rank.threshold && !member.roles.cache.has(rank.roleId))
        .map(rank => rank.roleId);

    if (rolesToAdd.length > 0) {
        try {
            await member.roles.add(rolesToAdd, 'Cargo de nível de XP alcançado.');
        } catch (error) {
            console.error(`❌ Erro ao atribuir cargos de XP a ${member.user.tag}:`, error);
        }
    }
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});

const MUSIC_DIR = path.join(__dirname, 'music');
const MUSIC_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.flac', '.m4a']);
const MUSIC_EQUALIZERS = {
    flat: null,
    bass: 'equalizer=f=80:width_type=h:width=80:g=6',
    vocal: 'equalizer=f=2000:width_type=h:width=1000:g=4'
};
const musicQueues = new Map();

function getMusicQueue(guildId) {
    let queue = musicQueues.get(guildId);
    if (queue) return queue;

    queue = {
        player: createAudioPlayer(),
        tracks: [],
        currentTrack: null,
        currentProcess: null,
        currentResource: null,
        connection: null,
        voiceChannelId: null,
        volume: 0.5,
        equalizer: 'flat',
        stopping: false
    };

    queue.player.on(AudioPlayerStatus.Idle, () => {
        if (queue.stopping) return;
        queue.currentTrack = null;
        queue.currentProcess = null;
        queue.currentResource = null;
        void playNextTrack(queue);
    });
    queue.player.on('error', error => {
        console.error('❌ Erro no leitor de música:', error);
        queue.currentProcess?.kill();
        queue.player.stop(true);
    });

    musicQueues.set(guildId, queue);
    return queue;
}

function findMusicTracks(search) {
    fs.mkdirSync(MUSIC_DIR, { recursive: true });

    const query = search.trim().toLocaleLowerCase();
    return fs.readdirSync(MUSIC_DIR, { withFileTypes: true })
        .filter(entry => entry.isFile() && MUSIC_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
        .map(entry => ({
            name: path.parse(entry.name).name,
            filePath: path.join(MUSIC_DIR, entry.name)
        }))
        .filter(track => track.name.toLocaleLowerCase().includes(query));
}

function playNextTrack(queue) {
    if (queue.stopping || queue.currentTrack) return;
    if (!ffmpegPath) {
        console.error('❌ FFmpeg não está disponível. Reinstala as dependências do bot.');
        return;
    }

    let track;
    while (queue.tracks.length > 0) {
        track = queue.tracks.shift();
        if (fs.existsSync(track.filePath)) break;
        console.error(`❌ Ficheiro de música não encontrado: ${track.filePath}`);
        track = null;
    }
    if (!track) return;

    queue.currentTrack = track;
    const args = ['-nostdin', '-hide_banner', '-loglevel', 'error', '-i', track.filePath, '-vn'];
    const equalizer = MUSIC_EQUALIZERS[queue.equalizer];
    if (equalizer) args.push('-af', equalizer);
    args.push('-f', 's16le', '-ar', '48000', '-ac', '2', 'pipe:1');

    try {
        const decoder = spawn(ffmpegPath, args, { stdio: ['ignore', 'pipe', 'ignore'] });
        queue.currentProcess = decoder;
        decoder.once('error', error => {
            console.error(`❌ Erro ao abrir "${track.name}":`, error);
            queue.player.stop(true);
            if (queue.currentTrack === track) {
                queue.currentTrack = null;
                queue.currentProcess = null;
                queue.currentResource = null;
                setImmediate(() => playNextTrack(queue));
            }
        });

        const resource = createAudioResource(decoder.stdout, {
            inputType: StreamType.Raw,
            inlineVolume: true
        });
        resource.volume.setVolume(queue.volume);
        queue.currentResource = resource;
        queue.player.play(resource);
    } catch (error) {
        console.error(`❌ Erro ao iniciar "${track.name}":`, error);
        queue.currentTrack = null;
        queue.currentProcess = null;
        void playNextTrack(queue);
    }
}

async function connectMusicToVoice(interaction, queue) {
    const member = await interaction.guild.members.fetch(interaction.user.id);
    const voiceChannel = member.voice.channel;
    if (!voiceChannel) throw new Error('Entra primeiro num canal de voz.');

    const permissions = voiceChannel.permissionsFor(interaction.client.user);
    if (!permissions?.has([PermissionFlagsBits.Connect, PermissionFlagsBits.Speak])) {
        throw new Error('Preciso das permissões **Ligar** e **Falar** nesse canal.');
    }
    if (queue.currentTrack && queue.voiceChannelId !== voiceChannel.id) {
        throw new Error('Já estou a tocar música noutro canal de voz.');
    }

    if (
        !queue.connection ||
        queue.connection.state.status === VoiceConnectionStatus.Destroyed ||
        queue.voiceChannelId !== voiceChannel.id
    ) {
        queue.connection?.destroy();
        queue.connection = joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: interaction.guild.id,
            adapterCreator: interaction.guild.voiceAdapterCreator
        });
        queue.voiceChannelId = voiceChannel.id;
        queue.connection.subscribe(queue.player);
        queue.connection.on('error', error => console.error('❌ Erro na ligação de voz:', error));
    }

    try {
        await entersState(queue.connection, VoiceConnectionStatus.Ready, 20_000);
    } catch (error) {
        queue.connection.destroy();
        queue.connection = null;
        queue.voiceChannelId = null;
        throw new Error('Não consegui ligar ao canal de voz. Confere as permissões e tenta novamente.');
    }

    return member;
}

async function handleMusicCommand(interaction) {
    if (!interaction.guild) {
        await interaction.reply({ content: 'Este comando só pode ser usado num servidor.', flags: MessageFlags.Ephemeral });
        return;
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const subcommand = interaction.options.getSubcommand();
    const queue = getMusicQueue(interaction.guild.id);

    if (subcommand === 'tocar') {
        const query = interaction.options.getString('faixa', true);
        const matches = findMusicTracks(query);
        const exactMatch = matches.find(track => track.name.toLocaleLowerCase() === query.trim().toLocaleLowerCase());
        if (exactMatch) matches.splice(0, matches.length, exactMatch);
        if (matches.length === 0) {
            await interaction.editReply(`Não encontrei **${query}**. Coloca ficheiros autorizados na pasta \`music\` e tenta novamente.`);
            return;
        }
        if (matches.length > 1) {
            await interaction.editReply(`Encontrei várias faixas: ${matches.slice(0, 8).map(track => `\`${track.name}\``).join(', ')}. Escreve um nome mais específico.`);
            return;
        }
        if (!ffmpegPath) {
            await interaction.editReply('FFmpeg não está instalado. Instala as dependências do bot e tenta novamente.');
            return;
        }

        try {
            await connectMusicToVoice(interaction, queue);
        } catch (error) {
            await interaction.editReply(error.message);
            return;
        }

        const track = matches[0];
        queue.tracks.push(track);
        const startsNow = !queue.currentTrack;
        if (startsNow) playNextTrack(queue);
        await interaction.editReply(startsNow
            ? `🎵 A tocar **${track.name}**.`
            : `🎶 **${track.name}** adicionada à fila.`);
        return;
    }

    if (subcommand === 'entrar') {
        try {
            await connectMusicToVoice(interaction, queue);
            await interaction.editReply('🔊 Ligado ao teu canal de voz.');
        } catch (error) {
            await interaction.editReply(error.message);
        }
        return;
    }

    if (subcommand === 'fila') {
        const upcoming = queue.tracks.slice(0, 10).map((track, index) => `${index + 1}. ${track.name}`);
        const current = queue.currentTrack ? `🎵 A tocar: **${queue.currentTrack.name}**\n` : '';
        await interaction.editReply(current + (upcoming.length ? `\n**A seguir:**\n${upcoming.join('\n')}` : '\nA fila está vazia.'));
        return;
    }

    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!queue.voiceChannelId || member.voice.channelId !== queue.voiceChannelId) {
        await interaction.editReply('Entra no mesmo canal de voz do bot para controlar a música.');
        return;
    }

    if (subcommand === 'sair') {
        queue.stopping = true;
        queue.tracks.length = 0;
        queue.currentProcess?.kill();
        queue.currentProcess = null;
        queue.currentTrack = null;
        queue.currentResource = null;
        queue.player.stop(true);
        queue.connection?.destroy();
        queue.connection = null;
        queue.voiceChannelId = null;
        queue.stopping = false;
        await interaction.editReply('⏹️ Música parada e bot desligado da call.');
        return;
    }

    if (subcommand === 'pausar') {
        await interaction.editReply(queue.player.pause()
            ? '⏸️ Música pausada.'
            : 'Não há música a tocar para pausar.');
        return;
    }

    if (subcommand === 'continuar') {
        await interaction.editReply(queue.player.unpause()
            ? '▶️ Música retomada.'
            : 'Não há música pausada para retomar.');
        return;
    }

    if (subcommand === 'saltar') {
        if (!queue.currentTrack) {
            await interaction.editReply('Não há música a tocar para saltar.');
            return;
        }
        queue.currentProcess?.kill();
        queue.currentProcess = null;
        queue.player.stop(true);
        await interaction.editReply('⏭️ Música saltada.');
        return;
    }

    if (subcommand === 'volume') {
        const volume = interaction.options.getInteger('percentagem', true);
        queue.volume = volume / 100;
        if (queue.currentResource?.volume) queue.currentResource.volume.setVolume(queue.volume);
        await interaction.editReply(`🔉 Volume definido para **${volume}%**.`);
        return;
    }

    if (subcommand === 'equalizador') {
        queue.equalizer = interaction.options.getString('modo', true);
        await interaction.editReply(`🎚️ Equalizador **${queue.equalizer}** definido; aplica-se a partir da próxima faixa.`);
        return;
    }
}

const commands = [
    new SlashCommandBuilder().setName('regras').setDescription('Mostra as regras do servidor.'),
    new SlashCommandBuilder().setName('xp').setDescription('Consulta o seu XP e os níveis.')
        .addSubcommand(subcommand => subcommand
            .setName('ver')
            .setDescription('Mostra o seu XP atual.'))
        .addSubcommand(subcommand => subcommand
            .setName('niveis')
            .setDescription('Mostra os níveis e XP necessários.')),
    new SlashCommandBuilder().setName('musica').setDescription('Toca música autorizada na call.')
        .addSubcommand(subcommand => subcommand
            .setName('tocar')
            .setDescription('Procura uma faixa na biblioteca local.')
            .addStringOption(option => option
                .setName('faixa')
                .setDescription('Nome do ficheiro de música na pasta music.')
                .setRequired(true)))
        .addSubcommand(subcommand => subcommand.setName('entrar').setDescription('Liga o bot ao teu canal de voz.'))
        .addSubcommand(subcommand => subcommand.setName('pausar').setDescription('Pausa a música.'))
        .addSubcommand(subcommand => subcommand.setName('continuar').setDescription('Retoma a música.'))
        .addSubcommand(subcommand => subcommand.setName('saltar').setDescription('Salta para a próxima faixa.'))
        .addSubcommand(subcommand => subcommand.setName('fila').setDescription('Mostra a fila de músicas.'))
        .addSubcommand(subcommand => subcommand.setName('sair').setDescription('Para a música e desliga da call.'))
        .addSubcommand(subcommand => subcommand
            .setName('volume')
            .setDescription('Define o volume.')
            .addIntegerOption(option => option
                .setName('percentagem')
                .setDescription('Volume entre 0 e 100.')
                .setMinValue(0)
                .setMaxValue(100)
                .setRequired(true)))
        .addSubcommand(subcommand => subcommand
            .setName('equalizador')
            .setDescription('Escolhe o equalizador para a próxima faixa.')
            .addStringOption(option => option
                .setName('modo')
                .setDescription('Preset do equalizador.')
                .addChoices(
                    { name: 'Flat', value: 'flat' },
                    { name: 'Bass', value: 'bass' },
                    { name: 'Vocal', value: 'vocal' }
                )
                .setRequired(true))),
    new SlashCommandBuilder().setName('redes').setDescription('Mostra as redes sociais.'),
    new SlashCommandBuilder().setName('live').setDescription('Avisa que a live começou.'),
    new SlashCommandBuilder().setName('video').setDescription('Avisa que um novo vídeo saiu.'),
    new SlashCommandBuilder().setName('loja').setDescription('Publica os painéis nos canais da loja.')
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

    try {
        const member = message.member || await message.guild.members.fetch(userId);
        await awardXp(member, 10);
    } catch (error) {
        console.error(`❌ Erro ao atribuir XP de mensagem a ${userId}:`, error);
    }
});

let awardingVoiceXp = false;
setInterval(async () => {
    if (awardingVoiceXp) return;
    awardingVoiceXp = true;

    try {
        for (const guild of client.guilds.cache.values()) {
            for (const voiceState of guild.voiceStates.cache.values()) {
                const member = voiceState.member;
                const channel = voiceState.channel;
                if (
                    !member ||
                    member.user.bot ||
                    !channel?.isVoiceBased() ||
                    voiceState.selfMute ||
                    voiceState.serverMute ||
                    voiceState.selfDeaf ||
                    voiceState.serverDeaf ||
                    channel.members.filter(channelMember => !channelMember.user.bot).size < 2
                ) {
                    continue;
                }

                try {
                    await awardXp(member, 20);
                } catch (error) {
                    console.error(`❌ Erro ao atribuir XP de voz a ${member.id}:`, error);
                }
            }
        }
    } catch (error) {
        console.error('❌ Erro ao verificar XP de voz:', error);
    } finally {
        awardingVoiceXp = false;
    }
}, 30_000);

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

    if (interaction.commandName === 'xp') {
        const subcommand = interaction.options.getSubcommand();
        if (subcommand === 'ver') {
            if (!interaction.guild) {
                await interaction.reply({ content: 'Este comando só pode ser usado num servidor.', flags: MessageFlags.Ephemeral });
                return;
            }

            const xp = xpDB.get(xpKey(interaction.guild.id, interaction.user.id)) || 0;
            const currentRank = getCurrentRank(xp);
            const nextRank = getNextRank(xp);
            const progress = nextRank
                ? `Faltam **${(nextRank.threshold - xp).toLocaleString('pt-PT')} XP** para **${nextRank.name}**.`
                : 'Já alcançaste o nível máximo!';
            const container = new ContainerBuilder()
                .setAccentColor(COR_INVISIVEL)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                    `# ✨ O teu XP\n` +
                    `**XP total:** ${xp.toLocaleString('pt-PT')}\n` +
                    `**Nível atual:** ${currentRank?.name || 'Sem nível'}\n\n` +
                    progress
                ));
            await interaction.reply({
                components: [container],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }

        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# ✨ Níveis`))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                `🔴 **/veterano III** 125.000 XP - Silenciar e ensurdecer outros membros.\n` +
                `🔴 **/veterano II** 85.000 XP - Poder mover outros membros de call.\n` +
                `🔴 **/veterano I** 60.000 XP - Usar figurinhas externas e criar expressões.\n\n` +
                `🟡 **/mestre III** 40.000 XP - Acesso aos emojis externos.\n` +
                `🟡 **/mestre II** 20.000 XP - Mais 1.0x no multiplicador.\n` +
                `🟡 **/mestre I** 10.000 XP - Usar efeitos sonoros externos.\n\n` +
                `🟣 **/aprendiz III** 5.500 XP - Acesso aos efeitos sonoros do Discord.\n` +
                `🟣 **/aprendiz II** 2.500 XP - Mais 1.0x no multiplicador.\n` +
                `🟣 **/aprendiz I** 500 XP - Cor diferente no nome.`
            ))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                `Ganhe mais **XP** interagindo no servidor\n` +
                `Para ver o seu XP digite \`/xp ver\` no canal #cmds\n` +
                `Todas as permissões concedidas em níveis menores se mantêm.`
            ));
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        return;
    }

    if (interaction.commandName === 'musica') {
        try {
            await handleMusicCommand(interaction);
        } catch (error) {
            console.error('❌ Erro ao executar o comando de música:', error);
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply('Não consegui executar o comando de música. O erro foi registado no terminal do bot.');
            } else {
                await interaction.reply({
                    content: 'Não consegui executar o comando de música. O erro foi registado no terminal do bot.',
                    flags: MessageFlags.Ephemeral
                });
            }
        }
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
