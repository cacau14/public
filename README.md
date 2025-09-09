# APR Digital - Sistema Completo com Firebase e PDF

## 📋 Descrição
Sistema completo de Análise Preliminar de Riscos (APR) com integração ao Firebase para armazenamento de dados e geração de PDF para download.

## 🚀 Funcionalidades Implementadas

### ✅ Funcionalidades Principais
- **💾 Salvar Formulário no Firebase**: Salva todos os dados do formulário no Firestore
- **📄 Gerar e Baixar PDF**: Converte o formulário preenchido em PDF e faz download
- **📋 Carregar Formulários Salvos**: Lista e carrega formulários salvos anteriormente
- **🧹 Limpar Formulário**: Limpa todos os campos do formulário
- **🎨 Canvas para Desenho**: Área para desenhar diagramas unifilares
- **📱 Design Responsivo**: Funciona em desktop e mobile

### 🔧 Recursos Técnicos
- Integração completa com Firebase Firestore
- Geração de PDF usando jsPDF e html2canvas
- Interface moderna com loading e modais
- Validação de campos e feedback visual
- Armazenamento de desenhos do canvas
- Sistema de backup e recuperação de dados

## 📁 Estrutura dos Arquivos

```
apr-firebase/
├── index.html          # Página principal do formulário
├── script.js           # JavaScript com todas as funcionalidades
├── style.css           # Estilos CSS completos
├── package.json        # Configurações do projeto
└── README.md          # Esta documentação
```

## 🔥 Configuração do Firebase

### 1. Configuração Atual
O sistema está configurado com suas credenciais do Firebase:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyCQQWT2XdMS5QtG2bbEM7-bIf_YeoNYs-k",
  authDomain: "apr-digital-519e1.firebaseapp.com",
  projectId: "apr-digital-519e1",
  storageBucket: "apr-digital-519e1.firebasestorage.app",
  messagingSenderId: "88640537861",
  appId: "1:88640537861:web:a2b2c3fc9d829822ede36c",
  measurementId: "G-ZX13Z3VY8Y"
};
```

### 2. Configuração do Firestore
Certifique-se de que o Firestore está habilitado no seu projeto Firebase:
1. Acesse o [Console do Firebase](https://console.firebase.google.com/)
2. Selecione seu projeto "apr-digital-519e1"
3. Vá em "Firestore Database"
4. Configure as regras de segurança (para desenvolvimento):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

## 🖥️ Como Executar

### Método 1: Servidor Local Python
```bash
cd apr-firebase
python3 -m http.server 8000
```
Acesse: http://localhost:8000

### Método 2: Live Server (VS Code)
1. Instale a extensão "Live Server" no VS Code
2. Clique com botão direito no `index.html`
3. Selecione "Open with Live Server"

### Método 3: Servidor Web
Faça upload dos arquivos para qualquer servidor web (Apache, Nginx, etc.)

## 📝 Como Usar

### 1. Preenchendo o Formulário
- Preencha todos os campos necessários
- Marque os riscos identificados (SIM/NÃO)
- Descreva as medidas de controle
- Use o canvas para desenhar diagramas

### 2. Salvando no Firebase
- Clique em "💾 Salvar Formulário no Firebase"
- O sistema salvará todos os dados incluindo desenhos
- Receberá confirmação com ID do documento

### 3. Gerando PDF
- Clique em "📄 Gerar e Baixar PDF"
- O sistema capturará todo o formulário
- PDF será baixado automaticamente

### 4. Carregando Formulários
- Clique em "📋 Carregar Formulários Salvos"
- Selecione um formulário da lista
- Dados serão carregados automaticamente

## 🔧 Funcionalidades Técnicas

### Coleta de Dados
```javascript
function collectFormData() {
    // Coleta todos os inputs, textareas, checkboxes e radio buttons
    // Inclui dados do canvas como base64
    // Adiciona timestamp e metadados
}
```

### Salvamento no Firebase
```javascript
async function saveFormData() {
    // Salva no collection "apr_forms"
    // Inclui validação e tratamento de erros
    // Mostra feedback visual para o usuário
}
```

### Geração de PDF
```javascript
async function generatePDF() {
    // Usa html2canvas para capturar o formulário
    // Converte para PDF com jsPDF
    // Suporte a múltiplas páginas
    // Nome automático baseado nos dados
}
```

## 🎨 Personalização

### Cores e Estilos
Edite o arquivo `style.css` para personalizar:
- Cores dos botões
- Layout do formulário
- Estilos do modal
- Responsividade

### Campos do Formulário
Para adicionar novos campos:
1. Adicione o HTML no `index.html`
2. O JavaScript coletará automaticamente
3. Ajuste o CSS se necessário

## 🐛 Solução de Problemas

### Erro de Conexão Firebase
- Verifique se o Firestore está habilitado
- Confirme as regras de segurança
- Teste a conectividade com a internet

### PDF não Gera
- Verifique se os CDNs estão carregando
- Teste em navegador atualizado
- Verifique o console para erros

### Formulário não Salva
- Confirme a configuração do Firebase
- Verifique as permissões do Firestore
- Teste com dados simples primeiro

## 📊 Estrutura dos Dados no Firebase

```javascript
{
  id: "APR_1234567890_abc123",
  titulo: "APR - Local Exemplo - 2025-08-26",
  timestamp: "2025-08-26T11:59:00.000Z",
  criadoEm: Timestamp,
  data: "2025-08-26",
  hora: "11:59",
  local: "Local Exemplo",
  atividade: "Manutenção Exemplo",
  // ... todos os outros campos do formulário
  canvasData: "data:image/png;base64,..." // Desenho do canvas
}
```

## 🔒 Segurança

### Recomendações para Produção
1. Configure regras de segurança adequadas no Firestore
2. Implemente autenticação de usuários
3. Use HTTPS sempre
4. Valide dados no lado servidor

### Regras de Firestore Recomendadas
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /apr_forms/{document} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 📱 Compatibilidade

### Navegadores Suportados
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### Dispositivos
- Desktop (Windows, Mac, Linux)
- Tablets (iPad, Android)
- Smartphones (iOS, Android)

## 🆘 Suporte

Para problemas ou dúvidas:
1. Verifique o console do navegador (F12)
2. Confirme a configuração do Firebase
3. Teste com dados simples
4. Verifique a conectividade

## 📈 Próximas Melhorias

- [ ] Autenticação de usuários
- [ ] Histórico de versões
- [ ] Exportação para Excel
- [ ] Notificações por email
- [ ] Dashboard de relatórios
- [ ] Integração com APIs externas

---

**Desenvolvido com ❤️ para facilitar o trabalho de segurança**

