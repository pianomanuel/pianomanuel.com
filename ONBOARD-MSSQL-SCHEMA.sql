-- USS onboard MSSQL secondary, D1 main. Schema only, no data/secrets.
CREATE TABLE MemoryBit(id UNIQUEIDENTIFIER PRIMARY KEY, conversation_id NVARCHAR(128), jira_key NVARCHAR(32), confluence_url NVARCHAR(512), github_ref NVARCHAR(256), db_tag NVARCHAR(128), visibility NVARCHAR(16), created_at DATETIME2, row_ver ROWVERSION);
CREATE TABLE Command(id UNIQUEIDENTIFIER PRIMARY KEY, seq BIGINT, command_text NVARCHAR(MAX), status NVARCHAR(32), created_at DATETIME2);
CREATE TABLE SyncOutbox(id UNIQUEIDENTIFIER PRIMARY KEY, entity NVARCHAR(64), entity_id UNIQUEIDENTIFIER, direction NVARCHAR(16), payload_hash CHAR(64), synced_at DATETIME2);
CREATE TABLE JiraLink(jira_key NVARCHAR(32) PRIMARY KEY, memory_id UNIQUEIDENTIFIER, sprint NVARCHAR(128));
CREATE TABLE PostSeries(id INT PRIMARY KEY, title NVARCHAR(256), minutes INT, status NVARCHAR(32));
