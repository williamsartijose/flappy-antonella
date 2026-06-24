# Flappy Antonella

Jogo web infantil e colorido para navegador. O jogador ajuda a **Antonella**, um passarinho fofo, a voar entre obstáculos coloridos. Feito com **HTML**, **CSS** e **JavaScript puro** (Canvas API), sem backend e sem banco de dados.

## Como jogar

1. Clique em **Começar** (ou pressione **Espaço**).
2. Clique na tela, toque no telemóvel ou pressione **Espaço** para a Antonella voar.
3. Passe pelos obstáculos sem bater — cada obstáculo ultrapassado vale **1 ponto**.
4. Se bater no chão, no teto ou num obstáculo, o jogo termina.
5. Clique em **Jogar novamente** para tentar outra vez.

## Como rodar localmente

### Opção 1 — Abrir direto no navegador

1. Descarregue ou clone esta pasta.
2. Abra o ficheiro `index.html` com duplo clique (Chrome, Firefox, Edge, Safari).

> Em alguns navegadores, abrir ficheiros locais funciona bem para este jogo porque não há pedidos a servidores externos.

### Opção 2 — Servidor local (recomendado)

Com **Node.js** instalado:

```bash
npx serve .
```

Ou com **Python 3**:

```bash
python -m http.server 8080
```

Depois abra no navegador: `http://localhost:8080`

### Opção 3 — Extensão Live Server (VS Code / Cursor)

1. Instale a extensão **Live Server**.
2. Clique com o botão direito em `index.html` → **Open with Live Server**.

## Como hospedar grátis no GitHub Pages

1. Crie uma conta em [GitHub](https://github.com) (se ainda não tiver).

2. Crie um repositório novo, por exemplo `flappy-antonella`.

3. Envie os ficheiros do projeto para o repositório:

   ```bash
   git init
   git add index.html style.css script.js README.md
   git commit -m "Adiciona jogo Flappy Antonella"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/flappy-antonella.git
   git push -u origin main
   ```

4. No GitHub, vá em **Settings** → **Pages**.

5. Em **Source**, escolha:
   - **Branch:** `main`
   - **Folder:** `/ (root)`

6. Clique em **Save**. Em 1–2 minutos o site ficará disponível em:

   ```
   https://SEU_USUARIO.github.io/flappy-antonella/
   ```

7. Partilhe esse link para a criança jogar no telemóvel ou no computador!

## Estrutura dos ficheiros

```
JogoAntonella/
├── index.html    # Estrutura da página e telas de menu
├── style.css     # Estilos responsivos e botões
├── script.js     # Lógica do jogo e desenho no Canvas
└── README.md     # Este ficheiro
```

## Como personalizar

### Alterar o nome do jogo

| Onde | O que mudar |
|------|-------------|
| `index.html` | Texto `<h1 class="game-title">`, `<title>` e `meta description` |
| `style.css` | Comentário no topo (opcional) |
| `script.js` | Comentário no topo (opcional) |

### Alterar cores

No ficheiro `script.js`, edite o objeto **`CONFIG`** no início:

```javascript
const CONFIG = {
  skyTop: "#87ceeb",        // Cor do céu (topo)
  skyBottom: "#b8e6ff",     // Cor do céu (base)
  groundColor: "#7ec850",   // Cor da grama
  birdBody: "#ffd93d",      // Corpo da Antonella
  birdWing: "#ff9f43",      // Asas
  birdBeak: "#ff6b35",      // Bico
  obstacleColors: ["#ff9ff3", "#feca57", ...], // Cores dos obstáculos
};
```

No `style.css`, pode alterar as cores dos botões (`.btn-primary`) e do título (`.game-title`).

### Alterar o personagem

A Antonella é desenhada com formas no Canvas na função **`drawBird()`** em `script.js`. Pode:

- Mudar o tamanho: altere `birdRadius` em `CONFIG`.
- Mudar cores: propriedades `birdBody`, `birdBelly`, `birdWing`, etc.
- Mudar o visual: edite círculos, elipses e triângulos dentro de `drawBird()`.

Exemplo — passarinho maior:

```javascript
birdRadius: 28,  // em CONFIG
```

### Alterar dificuldade

No objeto `CONFIG` em `script.js`:

| Propriedade | Efeito |
|-------------|--------|
| `gravity` | Gravidade (maior = cai mais rápido) |
| `jumpForce` | Força do salto (mais negativo = salta mais alto) |
| `pipeGap` | Espaço entre obstáculos (maior = mais fácil) |
| `pipeSpeed` | Velocidade dos obstáculos (maior = mais difícil) |
| `pipeSpawnInterval` | Intervalo entre obstáculos (maior = mais espaçados) |

### Alterar textos dos botões

Em `index.html`:

- `Começar` → botão `#startBtn`
- `Jogar novamente` → botão `#restartBtn`
- `Fim de jogo!` → título na tela de game over

## Tecnologias utilizadas

- HTML5
- CSS3 (layout responsivo, `clamp()` para tipografia fluida)
- JavaScript ES6+ (Canvas API, `requestAnimationFrame`)
- Sem frameworks, sem backend, sem dependências

## Licença

Projeto livre para uso pessoal e educativo. Não utiliza imagens, sons ou marcas de jogos comerciais existentes.

---

Feito com carinho para a Antonella voar alto!
