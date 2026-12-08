require('dotenv').config();
const { 
    Client, GatewayIntentBits, Partials, REST, Routes, 
    SlashCommandBuilder, ChannelType, PermissionFlagsBits, 
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    ContainerBuilder, SectionBuilder, TextDisplayBuilder, 
    SeparatorBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder,
    MessageFlags, StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
    ModalBuilder, TextInputBuilder, TextInputStyle, ThumbnailBuilder
} = require('discord.js');
const discordTranscripts = require('discord-html-transcripts');

// ==========================================
// CONFIGURAÇÕES
// ==========================================
const config = {
    canalBan: "1578648674685161482",
    categoriaVendas: "1568308808424489112",
    categoriaSuporte: "1568308808424489112",
    canalContadorVoz: "1567307867466498164",
    canalLogsBan: "1578648674685161482",
    canalLogsSaida: "1568353700068597770",
    canalLogsEntrada: "1568355243824254976",
    canalTranscript: "1562143825298980895",
    
    // SISTEMA DE VERIFICAÇÃO
    canalVerificacao: "1579091089250582618", // Canal onde o painel será enviado
    cargoNaoVerificado: "1579121292324380712", // Cargo que a pessoa recebe ao entrar (restrito)
    cargoVerificado: "1560785907509108787" // Cargo que a pessoa recebe ao passar no captcha
};

const COR_INVISIVEL = 0x2B2D31;
const COR_ERRO = 0xED4245;
const COR_SUCESSO = 0x57F287;

// EMOJIS PERSONALIZADOS (o bot tem de estar no servidor onde foram criados)
const EMOJI_ID = '<:Identificao:1579565527108689980>';
const EMOJI_CATEGORIA = '<:Categoria:1579564654534074510>';
const EMOJI_INFORMACAO = '<:Informao:1579601214507589762>';

const { createCanvas } = require('@napi-rs/canvas');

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

// ==========================================
// CAPTCHA — imagem gerada pelo próprio bot
// ==========================================
function criarImagemCaptcha(codigo) {
    const largura = 500, altura = 150;
    const canvas = createCanvas(largura, altura);
    const ctx = canvas.getContext('2d');

    // Fundo escuro
    ctx.fillStyle = '#2B2D31';
    ctx.fillRect(0, 0, largura, altura);

    // Código branco, centrado (formato: E6P GUJ)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(codigo, largura / 2, altura / 2 + 4);

    // Risco por cima do código
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(55, altura / 2 + 22);
    ctx.lineTo(largura - 55, altura / 2 - 24);
    ctx.stroke();

    return canvas.toBuffer('image/png');
}

function gerarCodigoCaptcha() {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    for (let i = 0; i < 7; i++) {
        if (i === 3) codigo += ' '; // formato: XXX XXX
        else codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    return codigo;
}

const CAPTCHA_TTL_MS = 10 * 60 * 1000; // 10 minutos
const captchaDB = new Map(); // userId -> { codigo, expiraEm }

const spamMap = new Map();
const xpDB = new Map();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});

// ==========================================
// 1. REGISTRO DE COMANDOS SLASH
// ==========================================
const commands = [
    new SlashCommandBuilder().setName('regras').setDescription('Mostra as regras do servidor.'),
    new SlashCommandBuilder().setName('xp').setDescription('Mostra o seu XP atual.'),
    new SlashCommandBuilder().setName('redes').setDescription('Mostra as redes sociais.'),
    new SlashCommandBuilder().setName('live').setDescription('Avisa que a live começou.'),
    new SlashCommandBuilder().setName('video').setDescription('Avisa que um novo vídeo saiu.'),
    new SlashCommandBuilder().setName('loja').setDescription('Mostra a loja de mira fixa.'),
    new SlashCommandBuilder().setName('painel-ticket').setDescription('Cria o painel de tickets.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('painel-verificacao').setDescription('Envia o painel de verificação para o canal.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('painel-ban').setDescription('Envia o painel de aviso do canal de banimentos.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map(cmd => cmd.toJSON());

client.once('clientReady', async () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
        console.log('✅ Comandos registrados com sucesso.');
    } catch (error) { 
        console.error('❌ Erro ao registrar comandos:', error); 
    }
});

// ==========================================
// 2. ENTRADA DE MEMBROS
// ==========================================
client.on('guildMemberAdd', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    // Dá o cargo inicial (Não Verificado)
    if (config.cargoNaoVerificado && config.cargoNaoVerificado !== config.canalVerificacao) {
        await member.roles.add(config.cargoNaoVerificado).catch(() => {});
    }

    const canalLog = member.guild.channels.cache.get(config.canalLogsEntrada);
    if (canalLog) {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addSectionComponents(
                new SectionBuilder()
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 📥 Novo Membro\n> **${member.user.tag}** entrou no servidor.\n\u200B`))
                    .setThumbnailAccessory(member.displayAvatarURL({ dynamic: true }))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${EMOJI_ID} ID: \`${member.id}\` • Seja bem-vindo!`));
        await canalLog.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }
});

client.on('guildMemberRemove', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    const canalLog = member.guild.channels.cache.get(config.canalLogsSaida);
    if (canalLog) {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addSectionComponents(
                new SectionBuilder()
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 📤 Membro Saiu\n> **${member.user.tag}** saiu do servidor.\n\u200B`))
                    .setThumbnailAccessory(member.displayAvatarURL({ dynamic: true }))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${EMOJI_ID} ID: \`${member.id}\` • Até à próxima.`));
        await canalLog.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }
});

// ==========================================
// 3. MODERAÇÃO E XP
// ==========================================
client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;

    if (message.channel.id === config.canalBan) {
        try {
            const membro = await message.guild.members.fetch(message.author.id);
            if (membro.bannable) {
                await membro.ban({ reason: 'Auto-Ban: Mensagem no canal proibido.' });
                await message.delete().catch(() => {});
                
                const logBan = message.guild.channels.cache.get(config.canalLogsBan);
                if (logBan) {
                    const container = new ContainerBuilder()
                        .setAccentColor(COR_ERRO)
                        .addSectionComponents(
                            new SectionBuilder()
                                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🔨 Auto-Ban Executado\n> **${message.author.tag}** foi banido.\n\n**Motivo:** Mensagem no canal proibido.\n\u200B`))
                                .setThumbnailAccessory(message.author.displayAvatarURL({ dynamic: true }))
                        )
                        .addSeparatorComponents(new SeparatorBuilder())
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${EMOJI_ID} ID: \`${message.author.id}\` • Ação Automática.`));
                    await logBan.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
                }
            }
        } catch (err) { console.log('❌ Erro ao banir:', err); }
        return;
    }

    // Anti-Spam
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

    let xpAtual = xpDB.get(userId) || 0;
    xpDB.set(userId, xpAtual + 10);
});

// ==========================================
// 4. INTERAÇÕES E CAPTCHA
// ==========================================
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

    // --- SISTEMA DE CAPTCHA (VERIFICAÇÃO) ---
    if (interaction.isStringSelectMenu() && interaction.customId === 'captcha_verificacao') {
        const desafio = captchaDB.get(interaction.user.id);

        // Desafio inexistente ou expirado (10 minutos)
        if (!desafio || desafio.expiraEm < Date.now()) {
            captchaDB.delete(interaction.user.id);
            await interaction.reply({ content: '⏰ **Este desafio expirou.** Volta ao painel de verificação e clica outra vez em **Responder** para gerar um novo código.', ephemeral: true });
            return;
        }

        const escolha = interaction.values[0];

        if (escolha === desafio.codigo) {
            captchaDB.delete(interaction.user.id);
            try {
                if (config.cargoNaoVerificado) {
                    await interaction.member.roles.remove(config.cargoNaoVerificado).catch(() => {});
                }
                await interaction.member.roles.add(config.cargoVerificado).catch(() => {});

                await interaction.reply({ content: '✅ **Verificação concluída com sucesso!** Bem-vindo(a) ao servidor.', ephemeral: true });
                setTimeout(() => interaction.message.delete().catch(() => {}), 2000);
            } catch (error) {
                console.error(error);
                await interaction.reply({ content: '❌ Erro ao tentar verificar-te. Contacta a staff.', ephemeral: true });
            }
        } else {
            await interaction.reply({ content: '❌ **Código incorreto!** Tenta outra vez.', ephemeral: true });
        }
        return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'menu_tickets') {
        const modal = new ModalBuilder().setCustomId('ticket_subject:' + interaction.values[0]).setTitle('Abrir ticket');
        const assunto = new TextInputBuilder().setCustomId('assunto_ticket').setLabel('Qual é o assunto do ticket?')
            .setStyle(TextInputStyle.Paragraph).setPlaceholder('Explica brevemente como podemos ajudar...')
            .setMinLength(3).setMaxLength(500).setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(assunto));
        await interaction.showModal(modal);
        return;
    }
    if (interaction.isModalSubmit() && interaction.customId.startsWith('ticket_subject:')) {
        const tipos = {
            atendimento: { nome: 'Atendimento', categoria: config.categoriaSuporte, emoji: '💬' },
            compra: { nome: 'Realizar Compra', categoria: config.categoriaVendas, emoji: '🛒' },
            suporte: { nome: 'Suporte', categoria: config.categoriaSuporte, emoji: '🛠️' },
            parceria: { nome: 'Parceria', categoria: config.categoriaSuporte, emoji: '🤝' }
        };
        const tipo = interaction.customId.slice('ticket_subject:'.length);
        const dados = tipos[tipo];
        if (!dados) { await interaction.reply({ content: 'Categoria de ticket inválida.', ephemeral: true }); return; }
        const assuntoTicket = interaction.fields.getTextInputValue('assunto_ticket').trim();
        const nomeUsuario = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20) || interaction.user.id.slice(-4);
        const ticketId = require('crypto').randomBytes(5).toString('hex').toUpperCase();
        await interaction.deferReply({ ephemeral: true });
        let canalTicket;
        try {
            canalTicket = await interaction.guild.channels.create({
                name: 'ticket-' + tipo + '-' + nomeUsuario,
                type: ChannelType.GuildText,
                parent: dados.categoria,
                topic: 'Ticket ' + ticketId + ' • ' + dados.nome,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
                    { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.EmbedLinks] }
                ]
            });
        } catch (error) {
            console.error('Erro ao criar o canal do ticket:', error);
            await interaction.editReply({ content: 'Não consegui criar o canal do ticket. Verifica as permissões e a categoria configurada.' });
            return;
        }

        await interaction.editReply({ content: '✅ Ticket criado: <#' + canalTicket.id + '>' });
        try {
            const imagemServidor = interaction.guild.iconURL({ size: 256 }) || interaction.client.user.displayAvatarURL();
            const botoes = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('ticket_resp:' + ticketId).setLabel('Responsável').setEmoji('🧑‍💼').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('ticket_painel:' + ticketId).setLabel('Painel Admin').setEmoji('💻').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('ticket_sair:' + ticketId).setLabel('Sair do Ticket').setEmoji('🚪').setStyle(ButtonStyle.Secondary)
            );
            const mensagemTicket = new ContainerBuilder().setAccentColor(0xFFFFFF)
                .addSectionComponents(new SectionBuilder()
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                        '**🎫 TICKET ABERTO**\n\n' +
                        'Olá ' + interaction.user + ', seja bem-vindo ao seu ticket.\n\n' +
                        'Aqui você poderá falar diretamente com a nossa equipa, os responsáveis pelo seu atendimento já estão cientes da sua abertura e irão esclarecer todas as suas dúvidas o mais rápido possível. Basta aguardar que logo você será atendido.'
                    ))
                    .setThumbnailAccessory(new ThumbnailBuilder().setURL(imagemServidor))
                )
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                    `${EMOJI_CATEGORIA} **Categoria do Atendimento**\n\`\`\`${dados.nome}\`\`\`\n` +
                    `${EMOJI_ID} **ID do Ticket**\n\`\`\`${ticketId}\`\`\`\n` +
                    `${EMOJI_INFORMACAO} **Assunto do Ticket**\n\`\`\`${assuntoTicket}\`\`\``
                ))
                .addSeparatorComponents(new SeparatorBuilder())
                .addActionRowComponents(botoes);
            await canalTicket.send({
                components: [mensagemTicket],
                flags: MessageFlags.IsComponentsV2,
                allowedMentions: { users: [interaction.user.id] }
            });
        } catch (error) {
            console.error('Erro ao enviar a mensagem inicial do ticket:', error);
            await interaction.followUp({ content: 'O canal foi criado em ' + canalTicket + ', mas não consegui enviar a mensagem inicial. A equipa deve verificar as permissões do bot.', ephemeral: true });
            return;
        }
        return;
    }
    // --- BOTÕES ---
    if (interaction.isButton()) {
        // Botão "Responder" do painel de verificação
        if (interaction.customId === 'iniciar_desafio') {
            const codigo = gerarCodigoCaptcha();
            // A resposta certa fica guardada pelo bot durante 10 minutos (nunca aparece na mensagem)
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
                .addOptions(
                    opcoes.map(opt => new StringSelectMenuOptionBuilder().setLabel(opt).setValue(opt))
                );

            const container = new ContainerBuilder()
                .setAccentColor(COR_INVISIVEL)
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`➡️ **${interaction.user.username}**, selecione a opção correspondente ao código da imagem abaixo:`)
                )
                .addMediaGalleryComponents(
                    new MediaGalleryBuilder().addItems(
                        new MediaGalleryItemBuilder().setURL('attachment://captcha.png')
                    )
                )
                .addActionRowComponents(
                    new ActionRowBuilder().addComponents(menu)
                );

            await interaction.reply({
                files: [{ attachment: criarImagemCaptcha(codigo), name: 'captcha.png' }],
                components: [container],
                flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral
            });
            return;
        }

        if (interaction.customId === 'abrir_vendas' || interaction.customId === 'abrir_suporte') {
            const tipo = interaction.customId === 'abrir_vendas' ? 'compra' : 'suporte';
            const modal = new ModalBuilder().setCustomId('ticket_subject:' + tipo).setTitle('Abrir ticket');
            const assunto = new TextInputBuilder().setCustomId('assunto_ticket').setLabel('Qual é o assunto do ticket?')
                .setStyle(TextInputStyle.Paragraph).setPlaceholder('Explica brevemente como podemos ajudar...')
                .setMinLength(3).setMaxLength(500).setRequired(true);
            modal.addComponents(new ActionRowBuilder().addComponents(assunto)); await interaction.showModal(modal); return;
        }
        if (interaction.customId.startsWith('ticket_resp:')) {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) {
                await interaction.reply({ content: 'Só a equipa pode assumir este ticket.', ephemeral: true });
                return;
            }
            const componentes = interaction.message.components.map(component => component.toJSON());
            let botaoEncontrado = false;
            const atualizarBotao = componente => {
                if (componente.custom_id === interaction.customId) {
                    componente.label = 'Responsável: ' + ((interaction.member && interaction.member.displayName) || interaction.user.username);
                    componente.disabled = true;
                    botaoEncontrado = true;
                }
                if (Array.isArray(componente.components)) componente.components.forEach(atualizarBotao);
            };
            componentes.forEach(atualizarBotao);
            if (!botaoEncontrado) {
                await interaction.reply({ content: 'Não encontrei o botão de responsável nesta mensagem.', ephemeral: true });
                return;
            }
            await interaction.update({ components: componentes });
            return;
        }
        if (interaction.customId.startsWith('ticket_painel:')) {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) {
                await interaction.reply({ content: 'Só a equipa pode abrir o painel administrativo.', ephemeral: true });
                return;
            }
            await interaction.reply({ content: 'Painel admin em construção.', ephemeral: true });
            return;
        }
        if (interaction.customId.startsWith('ticket_sair:')) {
            await interaction.channel.permissionOverwrites.delete(interaction.user.id);
            await interaction.reply({ content: 'Você saiu do ticket.', ephemeral: true });
            return;
        }
        if (interaction.customId === 'ticket_claim' || interaction.customId.startsWith('ticket_claim:')) {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) { await interaction.reply({ content: 'Só a equipa pode assumir este ticket.', ephemeral: true }); return; }
            const donoId = interaction.customId.startsWith('ticket_claim:')
                ? interaction.customId.slice('ticket_claim:'.length)
                : ((interaction.channel.topic || '').match(/ticket-owner:(\d+)/) || [])[1];
            if (!donoId) { await interaction.reply({ content: 'Não foi possível identificar o dono deste ticket.', ephemeral: true }); return; }
            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('ticket_claimed:' + donoId).setLabel('Responsável! ' + (interaction.user.globalName || interaction.user.username)).setEmoji('🖐️').setStyle(ButtonStyle.Secondary).setDisabled(true),
                new ButtonBuilder().setCustomId('ticket_admin').setLabel('Painel Admin').setEmoji('💻').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('ticket_leave:' + donoId).setLabel('Sair do Ticket').setEmoji('🚪').setStyle(ButtonStyle.Secondary)
            ); await interaction.update({ components: [row] }); return;
        }
        if (interaction.customId === 'ticket_admin') {
            if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) { await interaction.reply({ content: 'Só a equipa pode abrir o painel administrativo.', ephemeral: true }); return; }
            const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger));
            await interaction.reply({ content: 'Painel administrativo do ticket:', components: [row], ephemeral: true }); return;
        }
        if (interaction.customId.startsWith('ticket_leave:')) {
            const donoId = interaction.customId.slice('ticket_leave:'.length);
            if (interaction.user.id !== donoId) { await interaction.reply({ content: 'Só quem abriu o ticket pode sair por este botão.', ephemeral: true }); return; }
            await interaction.channel.permissionOverwrites.delete(donoId);
            await interaction.reply({ content: 'Saíste do ticket e já não tens acesso a este canal.', ephemeral: true }); return;
        }        if (interaction.customId === 'fechar_ticket') {
            await interaction.reply('🔒 A gerar transcript e a fechar o ticket em 3 segundos...');
            try {
                const transcript = await discordTranscripts.createTranscript(interaction.channel, { limit: -1, fileName: `transcript-${interaction.channel.name}.html`, returnType: 'attachment' });
                const canalTrans = interaction.guild.channels.cache.get(config.canalTranscript);
                if (canalTrans) await canalTrans.send({ content: `📄 Transcript do ticket **${interaction.channel.name}** (Fechado por ${interaction.user.tag})`, files: [transcript] });
                setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
            } catch (err) {
                console.log('❌ Erro ao gerar transcript:', err);
                interaction.channel.delete().catch(() => {});
            }
        }
        return;
    }

    // --- COMANDOS SLASH ---
    if (interaction.commandName === 'painel-verificacao') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# ✅ Verificação de Segurança\nConfirme que você é um humano respondendo a um **DESAFIO** de segurança.`)
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    `**Atenção!**\n` +
                    `> • Você tem **10 MINUTOS** para responder esse desafio corretamente;\n` +
                    `> • Preste atenção no desafio, se errar será kickado do servidor;\n` +
                    `> • Você não precisa em momento algum vincular sua conta para responder o desafio;\n\u200B`
                )
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('iniciar_desafio').setLabel('Responder').setEmoji('✅').setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setLabel('Porque responder a esse desafio?').setURL('https://discord.com').setStyle(ButtonStyle.Secondary)
                )
            );

        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        return;
    }

    if (interaction.commandName === 'painel-ban') {
        const icone = interaction.guild?.iconURL({ size: 256 }) || interaction.client.user.displayAvatarURL();
        const container = new ContainerBuilder()
            .setAccentColor(COR_ERRO)
            .addSectionComponents(
                new SectionBuilder()
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                            `# NÃO MANDE MENSAGEM AQUI\nCanal criado para banir contas com grab.\n\n` +
                            `**NÃO MANDE MENSAGEM AQUI** Caso mande, tomará punições indesejadas.\n\u200B`
                        )
                    )
                    .setThumbnailAccessory(icone)
            );

        // Envia para o canal configurado em canalBan; se não existir, usa o canal atual
        let canalAlvo = interaction.channel;
        if (config.canalBan) {
            const canalConfigurado = interaction.guild.channels.cache.get(config.canalBan)
                || await interaction.guild.channels.fetch(config.canalBan).catch(() => null);
            if (canalConfigurado && canalConfigurado.isTextBased()) canalAlvo = canalConfigurado;
        }

        try {
            await canalAlvo.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
            await interaction.reply({ content: `✅ Painel de banimento enviado para ${canalAlvo}.`, ephemeral: true });
        } catch (error) {
            console.error('❌ Erro ao enviar o painel de banimento:', error);
            await interaction.reply({ content: '❌ Não consegui enviar o painel. Verifica as permissões do bot no canal.', ephemeral: true });
        }
        return;
    }

    if (interaction.commandName === 'regras') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 👑 REGRAS\nEstas são as regras do servidor: ao entrar no mesmo e participar da comunidade, você concorda com todas.`))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    `**1. Arquivos**\nNão nos responsabilizamos por arquivos de terceiros.\n\n` +
                    `**2. Comportamento**\nÉ dever de todos manter o respeito com qualquer membro desta comunidade. Sendo proibido qualquer tipo de crime como: racismo, gordofobia, pedofilia e etc.\n\n` +
                    `**3. Arquivos maliciosos**\nÉ proibido qualquer tipo de arquivo contendo: pedofilia, gore, fotos ou dados de terceiros e etc.\n\n` +
                    `**4. Divulgação de serviços**\nÉ proibida a divulgação de qualquer serviço no servidor, sem o consentimento da staff.\n\n` +
                    `**5. Uso dos canais**\nÉ o dever de todos o uso correto de todos os canais, sem bançucar ou algo do gênero.\n\n` +
                    `**6. Hack ou apologia**\nÉ estritamente proibido o uso ou apologia a hack, cheat e etc, dentro deste servidor.\n\n` +
                    `**7. Regra do bom senso**\nExigimos total respeito a todos os membros e regras (mesmo que não estejam aqui citadas, regras para uma boa convivência enquadram-se nas regras de bom senso) todas cabíveis a punição, ou até ao banimento sem volta ao servidor.`
                )
            );
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }

    if (interaction.commandName === 'xp') {
        const userXp = xpDB.get(interaction.user.id) || 0;
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# ✨ Níveis`))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    `🔴 **/veterano III** 125.000 XP - Silenciar e ensurdecer outros membros.\n` +
                    `🔴 **/veterano II** 85.000 XP - Poder mover outros membros de call.\n` +
                    `🔴 **/veterano I** 60.000 XP - Usar figurinhas externas e criar expressões.\n\n` +
                    `🟡 **/mestre III** 40.000 XP - Acesso aos emojis externos.\n` +
                    `🟡 **/mestre II** 20.000 XP - Mais 1.0x no multiplicador.\n` +
                    `🟡 **/mestre I** 10.000 XP - Usar efeitos sonoros externos.\n\n` +
                    `🟣 **/aprendiz III** 5.500 XP - Acesso aos efeitos sonoros do Discord.\n` +
                    `🟣 **/aprendiz II** 2.500 XP - Mais 1.0x no multiplicador.\n` +
                    `🟣 **/aprendiz I** 500 XP - Cor diferente no nome.`
                )
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    `Ganhe mais **XP** interagindo no servidor\n` +
                    `Para ver o seu XP digite \`/xp ver\` no canal #cmds\n` +
                    `Todas as permissões concedidas em níveis menores se mantêm.`
                )
            );
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }

    if (interaction.commandName === 'redes') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# Fica por perto 🤍\nVídeos, lives e um pouco do meu dia a dia.\nSegue as minhas redes e vem fazer parte da comunidade.`))
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`**TikTok**\nhttps://www.tiktok.com/@noxdu7\n\n**Instagram**\nhttps://www.instagram.com/_.rafaeldu7/`));
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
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
    }

    if (interaction.commandName === 'video') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# Vídeo novo acabou de sair 🎬\nQuem puder ir dar uma força 🙌\nPassa por lá, deixa o teu gosto e diz o que achaste!\n\n**Novo conteúdo**\n[Ver vídeo no TikTok](https://www.tiktok.com/@noxdu7)`));
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }

    if (interaction.commandName === 'loja') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_INVISIVEL)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# Nox Crosshair\nA tua mira, o teu estilo.\n\n**Adquira seu aim abaixo** ⬇️`))
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('comprar_mira').setLabel('Comprar').setEmoji('🛒').setStyle(ButtonStyle.Success)
                )
            );
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }

    if (interaction.commandName === 'painel-ticket') {
        const menu = new StringSelectMenuBuilder().setCustomId('menu_tickets').setPlaceholder('Selecione a categoria de atendimento:')
            .addOptions(
                new StringSelectMenuOptionBuilder().setLabel('Atendimento').setDescription('Atendimento, ajuda e dúvidas.').setValue('atendimento'),
                new StringSelectMenuOptionBuilder().setLabel('Realizar Compra').setDescription('Comprar produtos ou serviços.').setValue('compra'),
                new StringSelectMenuOptionBuilder().setLabel('Suporte').setDescription('Suporte e pós-compra.').setValue('suporte'),
                new StringSelectMenuOptionBuilder().setLabel('Parceria').setDescription('Solicitar ou fechar parcerias.').setValue('parceria')
            );
        const container = new ContainerBuilder().setAccentColor(0xFFFFFF)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                '# CENTRAL DE ATENDIMENTO\nBem-vindo à central de suporte da ' + interaction.guild.name + '. Selecione uma das opções abaixo para iniciar o atendimento com a nossa equipa.\n\n' +
                `### ${EMOJI_INFORMACAO} INFORMAÇÕES IMPORTANTES\n` +
                '> Não abra tickets sem necessidade.\n> Evite marcações excessivas.\n> Explique a sua solicitação com clareza.\n> Aguarde até que a equipa assuma o atendimento.'
            ))
            .addSeparatorComponents(new SeparatorBuilder())
            .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL('attachment://ticket-banner.png')))
            .addSeparatorComponents(new SeparatorBuilder())
            .addActionRowComponents(new ActionRowBuilder().addComponents(menu));
        await interaction.reply({ files: [{ attachment: criarBannerTicket(), name: 'ticket-banner.png' }], components: [container], flags: MessageFlags.IsComponentsV2 });
    }
});

process.on('unhandledRejection', error => {
    console.error('Unhandled promise rejection:', error);
});

client.login(process.env.TOKEN);
