# GoAudio - Gestão de Clientes

Uma aplicação React moderna para gestão de clientes e licenças do GoAudio, construída com **React**, **TailwindCSS** e **Framer Motion**.

## 🚀 Funcionalidades

- **Gestão de Clientes**: Cadastro e visualização de clientes (Pessoa Física e Jurídica)
- **Gestão de Licenças**: Criação e monitoramento de licenças com controle de tokens
- **Interface Responsiva**: Design moderno e profissional com animações suaves
- **Filtros Dinâmicos**: Filtragem por tipo de cliente (Todos, Empresas, Fonos)
- **Modais Interativos**: Formulários dinâmicos com validação
- **Integração Supabase**: Pronto para conectar com banco de dados

## 🛠️ Tecnologias Utilizadas

- **React 19** - Framework JavaScript
- **TailwindCSS** - Framework CSS utilitário
- **Framer Motion** - Biblioteca de animações
- **Lucide React** - Ícones modernos
- **shadcn/ui** - Componentes UI
- **Supabase** - Backend como serviço
- **Vite** - Build tool e dev server

## 📦 Instalação

1. **Clone o repositório**:
   ```bash
   git clone <url-do-repositorio>
   cd goaudio-client-manager
   ```

2. **Instale as dependências**:
   ```bash
   pnpm install
   ```

3. **Configure o Supabase**:
   - Edite o arquivo `src/lib/supabaseClient.js`
   - Substitua as configurações de exemplo pelas suas credenciais:
   ```javascript
   const supabaseUrl = 'https://seu-projeto.supabase.co'
   const supabaseKey = 'sua-chave-anonima'
   ```

4. **Inicie o servidor de desenvolvimento**:
   ```bash
   pnpm run dev
   ```

## 🗄️ Estrutura do Banco de Dados

### Tabela `clientes`
```sql
CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  tipo_cliente VARCHAR(2) NOT NULL, -- 'PJ' ou 'PF'
  nome VARCHAR(255) NOT NULL,
  documento VARCHAR(20) NOT NULL,
  cidade VARCHAR(100),
  estado VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Tabela `licencas`
```sql
CREATE TABLE licencas (
  id SERIAL PRIMARY KEY,
  empresa_id INTEGER REFERENCES clientes(id),
  nome_pacote VARCHAR(255) NOT NULL,
  chave_mestra VARCHAR(255) NOT NULL,
  max_tokens INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Tabela `access_tokens`
```sql
CREATE TABLE access_tokens (
  id SERIAL PRIMARY KEY,
  licenca_id INTEGER REFERENCES licencas(id),
  token VARCHAR(255) NOT NULL,
  usado BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🔧 Configuração do Supabase

1. **Crie um novo projeto** no [Supabase](https://supabase.com)

2. **Execute as queries SQL** acima para criar as tabelas

3. **Crie a função Edge** `gerar-licenca`:
   ```sql
   -- Esta função deve ser implementada como Edge Function
   -- para gerar licenças e tokens automaticamente
   ```

4. **Configure as políticas RLS** (Row Level Security) conforme necessário

## 🎨 Personalização

### Cores e Tema
As cores podem ser personalizadas no arquivo `src/App.css` através das variáveis CSS customizadas.

### Componentes
Todos os componentes UI estão localizados em `src/components/ui/` e podem ser customizados conforme necessário.

### Animações
As animações do Framer Motion podem ser ajustadas nos componentes principais em `src/App.jsx`.

## 📱 Responsividade

A aplicação é totalmente responsiva e funciona perfeitamente em:
- 📱 Dispositivos móveis
- 📱 Tablets
- 💻 Desktops
- 🖥️ Telas grandes

## 🚀 Deploy

Para fazer o deploy da aplicação:

1. **Build de produção**:
   ```bash
   pnpm run build
   ```

2. **Preview local**:
   ```bash
   pnpm run preview
   ```

3. **Deploy**: Use serviços como Vercel, Netlify ou similar

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 🤝 Contribuição

Contribuições são bem-vindas! Por favor, abra uma issue ou envie um pull request.

## 📞 Suporte

Para suporte técnico ou dúvidas, entre em contato através dos canais oficiais do GoAudio.
