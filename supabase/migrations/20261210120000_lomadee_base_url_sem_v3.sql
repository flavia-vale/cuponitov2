-- Sync da Lomadee falhando com 404 "Cannot GET /v3/affiliate/campaigns" (09/12/2026): o cadastro do provedor
-- ainda guardava https://api.lomadee.com.br/v3 (API antiga). A API atual não tem /v3; o Espelha Grupos
-- (wabot, src/modules/affiliate-networks/lomadee/client.js) usa https://api.lomadee.com.br e a chave em x-api-key.
-- O código também tira o /v3 sozinho (api/sync-lomadee.ts); esta migration só alinha o cadastro. Idempotente.
UPDATE public.integration_providers
SET base_url = 'https://api.lomadee.com.br',
    updated_at = now()
WHERE slug = 'lomadee'
  AND base_url IS DISTINCT FROM 'https://api.lomadee.com.br';
