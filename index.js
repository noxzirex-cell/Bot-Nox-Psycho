require('dotenv').config();
const { 
    Client, GatewayIntentBits, Partials, REST, Routes, 
    SlashCommandBuilder, ChannelType, PermissionFlagsBits, 
    ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder 
} = require('discord.js');

// ==========================================
// CONFIGURAÇÕES
// ==========================================
const config = {
    canalPunicao: "1566206192823312404", 
    canalLogsBan: "1578648674685161482", 
    canalContadorVoz: "1567307867466498164",
    categoriaVendas: "1567997524759941212", 
    categoriaSuporte: "1568308808424489112" 
};

// Cor Cinza Escuro para as bordas (Efeito "Transparente" no tema escuro)
const COR_BORDA = 0x2B2D31; 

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

// Sistema de XP temporário (Em memória)
const xpDB = new Map();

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
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map(cmd => cmd.toJSON());

client.once('ready', async () => {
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
// 2. EVENTOS DE MENSAGEM (Auto-Ban e XP)
// ==========================================
client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;

    // --- PUNIÇÃO AUTOMÁTICA (AUTO-BAN) ---
    if (message.channel.id === config.canalPunicao) {
        try {
            const membro = await message.guild.members.fetch(message.author.id);
            
            if (membro.bannable) {
                await membro.ban({ reason: 'Auto-Ban: Mensagem enviada no canal restrito.' });
                console.log(`🔨 Banido: ${message.author.tag} (Auto-Ban).`);

                const embedAviso = new EmbedBuilder()
                    .setColor(0xFF0000) // Mantive o Vermelho para avisos de ban (mais urgente)
                    .setTitle('🔨 Auto-Ban Executado')
                    .setDescription(`O utilizador **${message.author.tag}** (\`${message.author.id}\`) foi banido automaticamente.`)
                    .addFields(
                        { name: '📍 Canal', value: `<#${message.channel.id}>`, inline: true },
                        { name: '📝 Motivo', value: 'Enviou mensagem no canal proibido.', inline: true },
                        { name: '💬 Mensagem Apagada', value: `\`\`\`${message.content.substring(0, 100) || "Sem texto (Apenas mídia)"}\`\`\`` }
                    )
                    .setFooter({ text: 'Sistema de Auto-Moderação', iconURL: client.user.displayAvatarURL() })
                    .setTimestamp();

                const canalLogs = message.guild.channels.cache.get(config.canalLogsBan);
                if (canalLogs && config.canalLogsBan !== "COLOQUE_O_ID_DO_CANAL_DE_LOGS_AQUI") {
                    await canalLogs.send({ embeds: [embedAviso] });
                } else {
                    await message.channel.send({ embeds: [embedAviso] });
                }
            } else {
                const embedErro = new EmbedBuilder()
                    .setColor(0xFFA500)
                    .setTitle('⚠️ Falha ao Banir')
                    .setDescription(`O utilizador ${message.author} enviou mensagem no canal proibido, mas **eu não tenho permissão para o banir**.`);
                await message.channel.send({ embeds: [embedErro] });
            }
        } catch (err) { 
            console.log('❌ Erro ao banir:', err); 
        }
        return;
    }

    // --- SISTEMA DE XP ---
    const userId = message.author.id;
    let xpAtual = xpDB.get(userId) || 0;
    xpAtual += 10; 
    xpDB.set(userId, xpAtual);
});

// ==========================================
// 3. CONTADOR DE MEMBROS NO CANAL DE VOZ
// ==========================================
async function atualizarContadorVoz(guild) {
    const canal = guild.channels.cache.get(config.canalContadorVoz);
    if (!canal || config.canalContadorVoz === "COLOQUE_O_ID_DO_CANAL_DE_VOZ_AQUI") return;
    try {
        await canal.setName(`👥 Membros: ${guild.memberCount}`);
    } catch (e) { console.log('Erro ao atualizar contador de voz.'); }
}

client.on('guildMemberAdd', member => atualizarContadorVoz(member.guild));
client.on('guildMemberRemove', member => atualizarContadorVoz(member.guild));

// ==========================================
// 4. INTERAÇÕES (Comandos e Botões de Ticket)
// ==========================================
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isButton()) return;

    // --- SISTEMA DE TICKETS ---
    if (interaction.isButton()) {
        if (interaction.customId === 'abrir_vendas' || interaction.customId === 'abrir_suporte') {
            const isVendas = interaction.customId === 'abrir_vendas';
            const tipo = isVendas ? 'Vendas' : 'Suporte';
            const categoria = isVendas ? config.categoriaVendas : config.categoriaSuporte;

            if(categoria.includes("COLOQUE_O_ID")) {
                return interaction.reply({ content: '⚠️ O administrador ainda não configurou a categoria para este ticket.', ephemeral: true });
            }

            const canalTicket = await interaction.guild.channels.create({
                name: `🎫-${tipo.toLowerCase()}-${interaction.user.username}`,
                type: ChannelType.GuildText,
                parent: categoria,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
                    { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
                ]
            });

            await interaction.reply({ content: `✅ Ticket de ${tipo} aberto! Vá para <#${canalTicket.id}>`, ephemeral: true });
            
            const rowFechar = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒')
            );
            
            const embedTicket = new EmbedBuilder()
                .setColor(COR_BORDA) // Borda Cinza
                .setTitle(`Ticket de ${tipo}`)
                .setDescription(`Olá ${interaction.user}, aguarde que a equipe irá atender você em breve.`);

            await canalTicket.send({ embeds: [embedTicket], components: [rowFechar] });
        }

        if (interaction.customId === 'fechar_ticket') {
            await interaction.reply('🔒 Fechando ticket em 3 segundos...');
            setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
        }
        return;
    }

    // --- COMANDOS SLASH ---
    if (interaction.commandName === 'regras') {
        const embed = new EmbedBuilder()
            .setColor(COR_BORDA) // Borda Cinza
            .setTitle('👑 **REGRAS DO SERVIDOR**')
            .setDescription('*Estas são as regras do servidor. Ao entrar no mesmo e participar da comunidade, **você concorda com todas**.*\n\u200B') 
            .addFields(
                { name: '📁 **1. Arquivos**', value: 'Não nos responsabilizamos por arquivos de terceiros.\n\u200B' },
                { name: '🤝 **2. Comportamento**', value: 'É dever de todos manter o respeito com qualquer membro desta comunidade. Sendo proibido qualquer tipo de crime como: racismo, gordofobia, pedofilia, etc.\n\u200B' },
                { name: '⚠️ **3. Arquivos maliciosos**', value: 'É proibido qualquer tipo de arquivo contendo: pedofilia, gore, fotos ou dados de terceiros, etc.\n\u200B' },
                { name: '📢 **4. Divulgação de serviços**', value: 'É proibida a divulgação de qualquer serviço no servidor, sem o consentimento da staff.\n\u200B' },
                { name: '💬 **5. Uso dos canais**', value: 'É o dever de todos o uso correto de todos os canais, sem bagunçar ou algo do gênero.\n\u200B' },
                { name: '🚫 **6. Hack ou apologia**', value: 'É estritamente proibido o uso ou apologia a hack, cheat e etc, dentro deste servidor.\n\u200B' },
                { name: '🧠 **7. Regra do bom senso**', value: 'Exigimos total respeito a todos os membros e regras (mesmo que não estejam aqui citadas, regras para uma boa convivência enquadram-se nas regras de bom senso) todas cabíveis a punição, ou até ao banimento sem volta ao servidor.' }
            )
            .setFooter({ text: 'Nox Psycho • Boa estadia!', iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }

    // --- COMANDO DE XP COM O DESIGN DA IMAGEM ---
    if (interaction.commandName === 'xp') {
        const userXp = xpDB.get(interaction.user.id) || 0;

        const embedXp = new EmbedBuilder()
            .setColor(COR_BORDA) // Borda Cinza
            .setTitle('✨ Níveis')
            .setDescription(
                '🔴 **/veterano III** 125.000 XP - Silenciar e ensurdecer outros membros.\n' +
                '🔴 **/veterano II** 85.000 XP - Poder mover outros membros de call.\n' +
                '🔴 **/veterano I** 60.000 XP - Usar figurinhas externas e criar expressões.\n\n' +
                '🟡 **/mestre III** 40.000 XP - Acesso aos emojis externos.\n' +
                '🟡 **/mestre II** 20.000 XP - Mais 1.0x no multiplicador.\n' +
                '🟡 **/mestre I** 10.000 XP - Usar efeitos sonoros externos.\n\n' +
                '🟣 **/aprendiz III** 5.500 XP - Acesso aos efeitos sonoros do Discord.\n' +
                '🟣 **/aprendiz II** 2.500 XP - Mais 1.0x no multiplicador.\n' +
                '🟣 **/aprendiz I** 500 XP - Cor diferente no nome.\n\n' +
                'Ganhe mais **XP** interagindo no servidor\n' +
                'Para ver o seu XP digite `/xp ver` no canal #cmds\n' +
                'Todas as permissões concedidas em níveis menores se mantêm.'
            )
            .setFooter({ text: `O teu XP atual: ${userXp} XP`, iconURL: interaction.user.displayAvatarURL() });

        await interaction.reply({ embeds: [embedXp] });
    }

    if (interaction.commandName === 'redes') {
        const embed = new EmbedBuilder()
            .setColor(COR_BORDA)
            .setTitle('Fica por perto 🤍')
            .setDescription('Vídeos, lives e um pouco do meu dia a dia.\nSegue as minhas redes e vem fazer parte da comunidade.')
            .addFields(
                { name: 'TikTok', value: '[Clique aqui](https://www.tiktok.com/@noxdu7)', inline: true },
                { name: 'Instagram', value: '[Clique aqui](https://www.instagram.com/_.rafaeldu7/)', inline: true }
            )
            .setImage('COLOQUE_O_LINK_DA_IMAGEM_AQUI'); 
        await interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === 'live') {
        const embed = new EmbedBuilder()
            .setColor(COR_BORDA)
            .setTitle('Estamos em direto 🔴')
            .setURL('https://www.tiktok.com/@noxdu7/live')
            .setDescription('A live já começou! Vem conversar e acompanhar o direto.\nA tua presença faz a diferença 🤍\n\n● Live online')
            .setImage('COLOQUE_O_LINK_DA_IMAGEM_AQUI'); 
        await interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === 'video') {
        const embed = new EmbedBuilder()
            .setColor(COR_BORDA)
            .setTitle('Vídeo novo acabou de sair 🎬')
            .setURL('https://www.tiktok.com/@noxdu7')
            .setDescription('Quem puder ir dar uma força 🙌\nPassa por lá, deixa o teu gosto e diz o que achaste!\n\n**Novo conteúdo**\n[Ver vídeo no TikTok](https://www.tiktok.com/@noxdu7)')
            .setImage('COLOQUE_O_LINK_DA_IMAGEM_AQUI'); 
        await interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === 'loja') {
        const embed = new EmbedBuilder()
            .setColor(COR_BORDA)
            .setTitle('Nox Crosshair')
            .setDescription('**Adquira seu aim abaixo** ⬇️')
            .setImage('COLOQUE_O_LINK_DA_IMAGEM_AQUI'); 
        
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('comprar_mira').setLabel('Comprar').setEmoji('🛒').setStyle(ButtonStyle.Success)
        );
        await interaction.reply({ embeds: [embed], components: [row] });
    }

    if (interaction.commandName === 'painel-ticket') {
        const embed = new EmbedBuilder()
            .setColor(COR_BORDA)
            .setTitle('Central de Atendimento')
            .setDescription('Selecione o tipo de ticket abaixo para abrir um canal privado com a equipa.');
        
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('abrir_vendas').setLabel('Vendas').setEmoji('🛒').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('abrir_suporte').setLabel('Suporte').setEmoji('🛠️').setStyle(ButtonStyle.Secondary)
        );
        await interaction.reply({ embeds: [embed], components: [row] });
    }
});

process.on('unhandledRejection', error => {
    console.error('Unhandled promise rejection:', error);
});

client.login(process.env.TOKEN);
