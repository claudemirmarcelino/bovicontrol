# BoviControl
Aplicativo de controle pecuário em Expo/React Native, TypeScript e Spring Boot (Java 21).

## Status da etapa de retomada
- Cadastro e login locais reais; senhas BCrypt, tokens aleatórios persistidos somente como hash, expiração em 12 horas e logout revogável.
- API de animais (listagem, detalhe, criação, edição, exclusão), com dados isolados por produtor. Brincos únicos por produtor, datas e pesos validados. Foto opcional limitada a 2 MB, guardada no banco por enquanto.
- Frontend conectado à API, proteção de rotas e armazenamento de sessão: SecureStore no Android/iOS; sessionStorage no navegador.
- Lotes, eventos, relatórios, consumo de sal e integração GPS/Storage ainda são próximos passos. O ID de lote no formulário de animal é provisório nesta etapa.
- Os documentos antigos de 2025 são registros históricos e não refletem necessariamente a implementação atual.

## Executar no Windows
Requisitos: JDK 21, Node.js 22 (com npm) e Git. O backend oficial está em `demo/`; o POM e wrappers da raiz são legados.

Terminal 1 (backend, banco H2 local persistente, sem acessar o Supabase):
```powershell
cd demo
.\mvnw.cmd spring-boot:run
```
Por padrão, o servidor escuta em 127.0.0.1:8080 e o banco local fica em `demo/.bovi-data/` (ignorado no Git).

Terminal 2 (frontend, a partir da raiz do projeto):
```powershell
cd bovicontrol_front
npm.cmd ci
$env:EXPO_PUBLIC_API_URL="http://127.0.0.1:8080"
npm.cmd run web
```
Abra a URL informada pelo Expo (geralmente http://localhost:8081). Crie sua própria conta; não existem credenciais padrão. Para o celular físico, 127.0.0.1 é o próprio celular: configure a URL de uma API acessível na rede privada e avalie a exposição antes de alterar o endereço de escuta do backend.

## Testes
```powershell
cd demo
.\mvnw.cmd test
cd ..\bovicontrol_front
npx.cmd tsc --noEmit
npx.cmd expo export --platform web
```
O teste HTTP automatizado usa H2 em memória, sem dados reais: cadastro, senha e token armazenados de forma segura, login incorreto, expiração, logout, CRUD e isolamento por produtor.

## PostgreSQL/Supabase: etapa separada
Não utilize a senha antiga exposta no histórico. A aplicação oferece um perfil `postgres`, que exige DB_URL, DB_USERNAME e DB_PASSWORD como variáveis de ambiente e valida o esquema sem alterá-lo. O arquivo `demo/src/main/resources/db/schema-postgres.sql` é um rascunho de migração para revisão e aplicação autorizada no banco correto, não é executado automaticamente. Ele usa tabelas bovi_*, sem migrar nem sobrescrever tabelas antigas. A conexão deve pertencer a um papel de servidor dedicado; nenhuma credencial do banco deve ir ao frontend.

Antes de publicar para usuários reais, revisar migração e permissões PostgreSQL/RLS, TLS, limitação de tentativas, recuperação/verificação de contas, armazenamento de fotos, dependências e testes em dispositivo físico. O ambiente local não deve ser exposto na internet.
