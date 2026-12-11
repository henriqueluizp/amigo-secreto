# Amigo Secreto — a grande revelação

Apresentação animada: abertura, regras, pistas, suspeitos, plantão de notícias, duas portas com vídeo e o nome.

## Como rodar

```bash
npm install     # só na primeira vez
npm run dev     # abre em http://localhost:5173
```

Funciona sem internet depois do `npm install`.

## No dia (telão)

| Ação | Teclado / mouse |
| --- | --- |
| Avançar | seta direita, espaço, Enter, passador de slides ou clique |
| Voltar | seta esquerda ou Backspace |
| Abrir porta | clique nela, ou tecla `1` / `2` |
| Fechar o vídeo e voltar às portas | `Esc` |
| Tela cheia | `F` |
| Ligar/desligar som | `M` |
| Recomeçar | `Home` |
| Suspeitos: eliminar o próximo nome | espaço, seta direita ou clique (um por vez) |
| Portas: pular a contagem regressiva | espaço ou clique |
| Suspeitos: pular direto para as finalistas | `P` ou o botão no canto |

### Comandos secretos (para disparar ao vivo)

| Tecla | O que faz |
| --- | --- |
| `C` | explosão de confete |
| `B` | buzina |
| `T` | tela tremendo |
| `X` | flash de câmera ("diga xis"; o `F` já é a tela cheia) |
| `R` | rufar de tambor com pancada no fim |
| `A` | aplausos |
| `N` | os nomes da galera atravessam a tela |

A intensidade da bagunça de fundo e do tremor fica em `caos`, no `src/config.js`.

- O som só começa depois do primeiro clique ou tecla (regra do navegador).
- Nas portas, o "avançar" só funciona depois que uma porta for aberta.
- O endereço guarda a tela atual (ex.: `http://localhost:5173/#portas`), útil para ensaiar.

## Trocar o conteúdo

Tudo fica em **`src/config.js`**: textos, pistas, manchete, suspeitos, rótulos das portas e o **nome** final.
Salvou, a tela atualiza.

- Suspeitos: `suspeitos` (quem aparece), `finalistas` (quem sobra), `eliminacoes` (ordem, frase, efeito e `profissao`, opcional), `detalhesFinalistas` e `drama` (textos da tela).
- Efeitos por profissão ficam em `src/suspeitos-profissoes.js`; o som de mesmo nome, no fim de `src/som.js`.

- `manchete: null` pula o plantão; `suspeitos: []` pula os suspeitos.
- Pistas: `tipo` pode ser `"texto"`, `"cor"` (campo `cor`) ou `"icone"` (campo `icone`).

## Trocar os vídeos

Substitua os dois arquivos, mantendo os nomes:

- `public/videos/porta-1.mp4`
- `public/videos/porta-2.mp4`

Use MP4 (H.264 + AAC), de preferência 16:9. Os atuais são de exemplo. Se um arquivo faltar, aparece uma tela "o vídeo ainda está no forno".

## Fotos (opcionais)

Coloque em `public/fotos/`: `pista-1.jpg`, `pista-3.jpg`, `pista-4.jpg`, `manchete.jpg`, `presenteado.jpg`.
A pista da câmera usa o mural `camera-1.jpg` a `camera-4.jpg` (lista `fotos` em `src/config.js`).
Sem o arquivo, a tela aparece normalmente sem foto.

## Imagens de cenário

Em `public/images/` (`bg-abertura`, `bg-portas`, `textura-pista`, `porta-1`, `porta-2`, todas `.png`). Sem elas, o site usa um visual desenhado em CSS.
Se trocar a arte de uma porta, ajuste as medidas do recorte da folha em `src/style.css` (bloco "Portas com imagem").

## Atenção ao publicar

O nome do amigo secreto vai dentro do site. Se for colocar na internet, não compartilhe o link antes da festa.
