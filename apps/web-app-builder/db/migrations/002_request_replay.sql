CREATE TABLE IF NOT EXISTS builder_request_nonces (
  tenant_id uuid NOT NULL,
  request_id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, request_id)
);
CREATE INDEX IF NOT EXISTS builder_request_nonces_expiry_idx ON builder_request_nonces(expires_at);
ALTER TABLE builder_request_nonces ENABLE ROW LEVEL SECURITY;
ALTER TABLE builder_request_nonces FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS builder_request_nonces_tenant_policy ON builder_request_nonces;
CREATE POLICY builder_request_nonces_tenant_policy ON builder_request_nonces
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
