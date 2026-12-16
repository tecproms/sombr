# ELISA Pro — Desktop (.exe para Windows)

Software de engenharia acústica e plano de corte inspirado no **ELISA (PowerX)**, construído com **Electron** + **Visualizador 3D CAD**.

## Recursos
- **4 tipos de caixa:** Dutada (Bass-Reflex), Selada, Band-Pass 4ª Ordem e Euclides.
- **Visualização 3D CAD interativa:** arraste para girar 360°, scroll para zoom, modo Raio-X (wireframe) com falantes, divisórias e dutos.
- **Analisador Acústico:** Resposta de Frequência (dB), Excursão do Cone (mm vs Xmax), Cabin Gain e Crossover HPF/LPF.
- **Dutos:** Triângulo, Régua e Circular com cálculo de velocidade do ar (`m/s`).
- **Arquivos nativos:** Salvar/Abrir projetos `.elisa` e exportar **PDF técnico** com plano de corte.

## Como rodar e gerar o `.exe` no Windows

1. Instale o [Node.js 20+](https://nodejs.org/).
2. Abra o terminal na pasta `elisa-pro-desktop` e instale as dependências:
   ```bash
   npm install
   ```
3. Para testar o programa diretamente:
   ```bash
   npm start
   ```
4. Para gerar o executável **`.exe` portátil** (na pasta `dist/`):
   ```bash
   npm run build:portable
   ```
   Ou para gerar o **instalador completo (`.exe` NSIS)**:
   ```bash
   npm run build:win
   ```
