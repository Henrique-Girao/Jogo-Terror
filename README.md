# Casa Errada

**[Baixar o jogo para computador · Casa-Errada.zip](https://raw.githubusercontent.com/Henrique-Girao/Jogo-Terror/jogavel/Casa-Errada.zip)** &nbsp; · &nbsp; [Ver versões e mudanças](https://github.com/Henrique-Girao/Jogo-Terror/releases)

![Tela de abertura de Casa Errada](docs/imagens/capa.jpg)

**Ashford, Maine. Sábado, 12 de outubro de 1996.** Henry Mercer tem a casa toda para si. Antes da chuva, ele precisa recolher as cartas, pôr a roupa na máquina e tirar uma foto para a irmã. No alto da escada, a lâmpada queimou outra vez. Isso pode esperar.

Jogo de terror psicológico em primeira pessoa, em português brasileiro, para um jogador. Explore os quatro pavimentos da casa, examine as duas faces de uma foto, revele um negativo e descubra quem está do outro lado da linha. A campanha tem sete capítulos e um desfecho único.

| O hall de entrada | A cozinha |
| --- | --- |
| ![Relógio, aparador e escadaria](docs/imagens/hall.jpg) | ![A cozinha ao entardecer](docs/imagens/cozinha.jpg) |
| ![O relógio pelo visor da câmera instantânea](docs/imagens/visor.jpg) | ![O rádio de Henry sintonizado em 93,1 FM](docs/imagens/radio.jpg) |

## Jogar

Baixe **Casa-Errada.zip** no link acima, extraia o arquivo e abra **Casa-Errada.html** em um navegador moderno com WebGL 2 e aceleração gráfica. A edição portátil inclui imagens, fontes, áudio e o modelo 3D. Dispensa instalação e acesso à internet.

A experiência foi concebida para computador, mouse e teclado. Há controles de toque. Fones de ouvido ajudam a localizar ruídos em outros cômodos. Em **Opções**, ajuste a sensibilidade, o campo de visão, o brilho, a resolução, as legendas de sons, o tamanho do texto e o movimento da câmera. A suavização de clarões vem ativa. A opção **Mostrar a lanterna na mão** controla a presença do objeto no canto da tela. O feixe continua disponível nos dois modos.

O jogo salva o progresso neste navegador ao concluir ações e durante a exploração. **Continuar** retoma o último ponto salvo. Na edição portátil, preserve o nome e o local do arquivo e use o mesmo navegador e perfil. Janelas privativas e algumas políticas para arquivos locais podem restringir o armazenamento.

Antes de atualizar o jogo, abra **Pausa → Partidas → Salvar cópia**. Guarde o arquivo JSON. No menu principal, selecione o ícone de disquete, escolha **Abrir arquivo** e confira o capítulo antes de confirmar. A cópia contém as fotos e pistas da última ação concluída. É possível usá-la mesmo quando o navegador bloqueia o salvamento automático.

Depois dos créditos, abra **Mesa de luz** no menu principal para rever as imagens da história e o álbum da partida concluída. Use as setas ou as miniaturas. A opção **Salvar foto** baixa um JPEG. A partir da edição 1.1, o disquete também permite guardar a campanha concluída inteira. Ao restaurar essa cópia, o jogo abre a galeria. Guarde a cópia antes de iniciar uma nova campanha.

> Contém tensão psicológica, sons súbitos, luzes oscilantes e referências a violência e consumo de álcool.

## Controles

| Ação | Teclas ou mouse |
| --- | --- |
| Andar, apressar o passo, abaixar | W A S D, Shift, C |
| Olhar | Mouse ou setas. Segure Alt para ajuste fino. |
| Usar o objeto no centro, avançar uma fala | E ou clique |
| Abrir o caderno e ver tarefas | J ou Tab |
| Consultar a planta | M |
| Ver as pistas no caderno | Q com o caderno aberto |
| Levantar e baixar a câmera instantânea | V depois de buscá-la no escritório |
| Fotografar pelo visor | E ou clique |
| Ver o álbum | V com o caderno aberto |
| Virar, ampliar uma pista | R, Z |
| Rolar uma página ou mover uma ampliação | Setas, Page Up e Page Down |
| Pedir dica durante uma atividade | H |
| Ligar ou desligar a lanterna | F |
| Pausar ou voltar | P para pausar, Esc para voltar ou pausar |

Se o navegador não capturar o cursor, arraste o mouse para olhar ou marque **Olhar arrastando o mouse** em Opções. No toque, deslize do lado esquerdo para andar e do direito para olhar. Use o botão de ação quando estiver de frente para um objeto. As dicas no caderno são opcionais. Selecione uma tarefa pendente para acompanhá-la durante a exploração. A planta indica sua posição e a direção do olhar em azul. O ponto vermelho indica o andar de destino. Para examinar uma ampliação com a lupa, clique ou toque na foto. No teclado, mova a lupa com as setas e marque com **E**.

## Executar a partir do código

Use Node.js 22.12 ou posterior e npm. As malhas, os mapas de luz e os arquivos de áudio já estão no repositório.

```sh
npm ci
npm run dev
```

Abra o endereço informado pelo Vite, normalmente [localhost:3000](http://localhost:3000). Para produzir a edição de distribuição, use `npm run build`. O diretório `dist` recebe duas formas de execução.

- Abra `dist/Casa-Errada.html` como arquivo único.
- Para hospedar em HTTP, sirva `dist` com `index.html` na raiz. Use `npm run preview` para conferir localmente.

## Verificação e manutenção

- `npm test` verifica as colisões, a progressão, as ordens da rotina e a navegação até o fim.
- `npm run typecheck` verifica os módulos TypeScript.
- `npm run test:game` inicia um servidor local isolado e testa o percurso com Chromium. Defina `CHROME` com o caminho do executável se ele estiver fora de `/usr/bin/chromium`. Após compilar, acrescente `-- --portable` para verificar também o HTML autônomo.
- [Guia técnico](docs/desenvolvimento.md) descreve os recursos pré-calculados, o áudio e os testes específicos.
- [Roteiro de produção](docs/roteiro.md) contém **revelações do enredo e do final**.

## Créditos

Conceito original de Henrique Girão. Adaptação, implementação e modelagem procedural com Codex. Imagens de apoio e fotogramas criados com ferramentas da OpenAI. Trilha e efeitos sintetizados para o jogo. Falas pré-gravadas com a voz sintética Faber, em português brasileiro, processadas para cada fonte sonora. As [licenças de terceiros](src/third-party.txt) também podem ser consultadas na tela de créditos do jogo.
